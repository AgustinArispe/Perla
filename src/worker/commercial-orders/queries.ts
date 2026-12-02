import type Database from 'better-sqlite3';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';

const cursorSchema = z.strictObject({
  createdAt: z.string(),
  id: z.uuid(),
  kind: z.enum(['QUOTE', 'ORDER']),
});
const listSchema = z.strictObject({
  kind: z.enum(['QUOTE', 'ORDER']),
  limit: z.number().int().min(1).max(100).default(50),
  cursor: z.string().max(1000).optional(),
});

export class CommercialOrderQueries {
  constructor(private readonly db: Database.Database) {}
  detail(id: string, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN', 'SUPERVISOR'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Sin permiso para consultar pedidos.');
    const validId = z.uuid().parse(id);
    const document = this.db
      .prepare(
        `SELECT d.id,d.kind,d.status,d.revision,d.customer_id AS customerId,p.name AS customerName,
          d.created_at_utc AS createdAt,d.valid_until AS validUntil,d.conditions,
          d.source_quote_id AS sourceQuoteId,d.source_version_id AS sourceVersionId
        FROM commercial_documents d LEFT JOIN parties p ON p.id=d.customer_id WHERE d.id=?`,
      )
      .get(validId);
    if (!document) throw new DomainError('NOT_FOUND', 'El documento no existe.');
    const lines = this.db
      .prepare(
        `SELECT l.id,l.product_id AS productId,l.product_name AS productName,l.unit,l.quantity_base AS quantityBase,l.unit_price_cents AS unitPriceCents,COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) AS deliveredBase,COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.line_id=l.id),0) AS reservedBase FROM commercial_lines l WHERE l.document_id=? ORDER BY l.position LIMIT 101`,
      )
      .all(validId);
    if (lines.length > 100)
      throw new DomainError('VALIDATION', 'El documento supera el límite de renglones.');
    const deliveries = this.db.prepare(
      `SELECT s.id,s.number,s.business_date AS date,s.status,s.total_cents AS totalCents,
        n.id AS noteId,n.number AS noteNumber,COALESCE(a.balance_cents,0) AS balanceCents
        FROM sales s LEFT JOIN delivery_notes n ON n.sale_id=s.id AND n.status<>'CANCELLED'
        LEFT JOIN customer_receivables a ON a.sale_id=s.id
        WHERE s.document_type='SALE' AND s.id IN (
          SELECT i.sale_id FROM sale_items i JOIN commercial_lines l ON l.id=i.commercial_line_id
          WHERE l.document_id=?
        ) ORDER BY s.business_date,s.number`,
    ).all(validId);
    return { document, lines, ...(deliveries.length ? { deliveries } : {}) };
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
    const rows = this.db
      .prepare(
        `SELECT d.id,d.kind,d.status,d.revision,d.customer_id AS customerId,p.name AS customerName,d.created_at_utc AS createdAt,d.valid_until AS validUntil FROM commercial_documents d LEFT JOIN parties p ON p.id=d.customer_id WHERE d.kind=? AND (? IS NULL OR (d.created_at_utc,d.id)<(?,?)) ORDER BY d.created_at_utc DESC,d.id DESC LIMIT ?`,
      )
      .all(
        input.kind,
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
