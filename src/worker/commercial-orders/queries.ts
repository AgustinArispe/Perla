import {stockPlan} from './sources';
import type Database from 'better-sqlite3';
import { CommercialListSchema } from '../../shared/commercial-orders';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';

const cursorSchema = z.strictObject({
  createdAt: z.string(),
  id: z.uuid(),
  kind: z.enum(['QUOTE', 'ORDER']),
});
const listSchema = CommercialListSchema;

export class CommercialOrderQueries {
  constructor(private readonly db: Database.Database) {}
  detail(id: string, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN', 'SUPERVISOR'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Sin permiso para consultar pedidos.');
    const validId = z.uuid().parse(id);
    const document = this.db
      .prepare(
        `SELECT d.id,d.kind,d.status,d.revision,d.customer_id AS customerId,p.name AS customerName,
          d.created_at_utc AS createdAt,d.valid_until AS validUntil,d.conditions,d.is_orc AS isOrc,d.customer_reference AS customerReference,
          (SELECT id FROM commercial_documents child WHERE child.source_quote_id=d.id) AS associatedOrderId,d.source_quote_id AS sourceQuoteId,d.source_version_id AS sourceVersionId
        FROM commercial_documents d LEFT JOIN parties p ON p.id=d.customer_id WHERE d.id=?`,
      )
      .get(validId);
    if (!document) throw new DomainError('NOT_FOUND', 'El documento no existe.');
    const lines = this.db
      .prepare(
        `SELECT l.id,l.presentation,coalesce(a.allocated,0) AS allocatedBase,l.product_id AS productId,l.product_name AS productName,(SELECT sku FROM products WHERE id=l.product_id) AS sku,l.unit,l.quantity_base AS quantityBase,l.unit_price_cents AS unitPriceCents,COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) + coalesce(a.delivered,0) AS deliveredBase,COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.line_id=l.id),0) + coalesce(a.reserved,0) AS reservedBase FROM commercial_lines l LEFT JOIN commercial_allocations a ON a.line_id=l.id WHERE l.document_id=? ORDER BY l.position LIMIT 101`,
      )
      .all(validId);
    if (lines.length > 100)
      throw new DomainError('VALIDATION', 'El documento supera el límite de renglones.');
    const deliveries = this.db
      .prepare(
        `SELECT s.id,s.number,s.business_date AS date,s.status,s.total_cents AS totalCents,
        n.id AS noteId,n.number AS noteNumber,COALESCE(a.balance_cents,0) AS balanceCents
        FROM sales s LEFT JOIN delivery_notes n ON n.sale_id=s.id AND n.status<>'CANCELLED'
        LEFT JOIN customer_receivables a ON a.sale_id=s.id
        WHERE s.document_type='SALE' AND s.id IN (
          SELECT i.sale_id FROM sale_items i JOIN commercial_lines l ON l.id=i.commercial_line_id
          WHERE l.document_id=?
        ) ORDER BY s.business_date,s.number`,
      )
      .all(validId);
    const related = this.db
      .prepare(
        `SELECT id,customer_reference AS reference,CASE WHEN is_orc THEN 'ORC' WHEN kind='QUOTE' THEN 'COT' ELSE 'PED' END code FROM commercial_documents WHERE origin_id=? OR id=(SELECT origin_id FROM commercial_documents WHERE id=?) ORDER BY created_at_utc DESC,id`,
      )
      .all(validId, validId);
    const header = document as {kind:string;isOrc:number};
    const plan = header.kind==='ORDER' && !header.isOrc ? stockPlan(this.db,id,actor) : null;
    return { document, related, lines, plan, ...(deliveries.length ? { deliveries } : {}) };
  }
  list(raw: z.input<typeof listSchema>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN', 'SUPERVISOR'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Sin permiso para consultar pedidos.');
    const input = listSchema.parse(raw);
    let cursor: z.infer<typeof cursorSchema> | undefined;
    if (input.cursor) {
      try {
        cursor = cursorSchema.parse(
          JSON.parse(Buffer.from(input.cursor, 'base64url').toString('utf8')),
        );
      } catch {
        throw new DomainError('VALIDATION', 'La página solicitada no es válida.');
      }
      if (cursor.kind !== input.kind)
        throw new DomainError('VALIDATION', 'La página no corresponde a este listado.');
    }
    const args: string[] = [];
    let stateClause = '';
    if (input.status === 'ALLOCATED' || input.status === 'UNALLOCATED') {
      const remaining = 'EXISTS (SELECT 1 FROM commercial_lines l LEFT JOIN commercial_allocations a ON a.line_id=l.id WHERE l.document_id=d.id AND l.quantity_base>coalesce(a.allocated,0))';
      stateClause = " AND d.status='ACCEPTED' AND " + (input.status === 'ALLOCATED' ? 'NOT ' : '') + remaining;
      if (input.kind === 'QUOTE' && input.status === 'UNALLOCATED') {
        stateClause += ` AND d.valid_until >= date('now','-3 hours')
          AND NOT EXISTS (SELECT 1 FROM commercial_documents ped WHERE ped.source_quote_id=d.id)`;
      }
    } else if (input.referenced && (input.status === 'TO_DISPATCH' || input.status === 'DISPATCHED')) {
      const pending = 'EXISTS (SELECT 1 FROM commercial_lines l LEFT JOIN commercial_allocations a ON a.line_id=l.id WHERE l.document_id=d.id AND l.quantity_base>coalesce(a.delivered,0))';
      stateClause = " AND d.status='ACCEPTED' AND " + (input.status === 'DISPATCHED' ? 'NOT ' : '') + pending;
    } else if (input.status === 'TO_DISPATCH') {
      stateClause = " AND d.status IN ('CONFIRMED','PARTIAL')";
    } else if (input.status) {
      stateClause = ' AND effectiveStatus=?';
      args.push(input.status);
    }
    const rows = this.db
      .prepare(
        `SELECT d.id,d.kind,
          CASE WHEN d.kind='QUOTE' AND d.status IN ('DRAFT','SENT') AND d.valid_until < date('now','-3 hours') THEN 'EXPIRED' ELSE d.status END AS effectiveStatus,
          d.status,d.revision,d.customer_id AS customerId,p.name AS customerName,
          (SELECT sum(CASE l.unit WHEN 'KG' THEN (l.quantity_base*l.unit_price_cents+500)/1000
             ELSE l.quantity_base*l.unit_price_cents END) FROM commercial_lines l WHERE l.document_id=d.id) AS totalCents,
          d.created_at_utc AS createdAt,d.valid_until AS validUntil,d.customer_reference AS customerReference FROM commercial_documents d LEFT JOIN parties p ON p.id=d.customer_id WHERE d.kind=? AND d.is_orc=? ${stateClause} AND instr(lower((CASE d.kind WHEN 'QUOTE' THEN 'COT ' ELSE 'PED ' END) || d.id || ' ' || coalesce(p.name,'') || ' ORC ' || coalesce(d.customer_reference,'')),lower(?)) > 0 AND (? IS NULL OR (d.created_at_utc,d.id)<(?,?)) ORDER BY d.created_at_utc DESC,d.id DESC LIMIT ?`,
      )
      .all(
        input.kind,
        input.referenced ? 1 : 0,
        ...args,
        input.search ?? '',
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.id ?? null,
        input.limit + 1,
      ) as {
      id: string;
      kind: 'QUOTE' | 'ORDER';
      status: string;
      revision: number;
      customerId: string | null;
      customerName: string | null;
      createdAt: string;
      validUntil: string | null;
    }[];
    const items = rows.slice(0, input.limit);
    const last = items.at(-1);
    return {
      items,
      nextCursor:
        rows.length > input.limit && last
          ? Buffer.from(
              JSON.stringify({ createdAt: last.createdAt, id: last.id, kind: input.kind }),
            ).toString('base64url')
          : null,
    };
  }
}
