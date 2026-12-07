import { deliverySource } from './sources';
import { createHash } from 'node:crypto';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import type { SaleDetail } from '../../shared/sales';
import { CommercialDeliverySchema } from '../../shared/commercial-orders';
import type { DeliveryNote } from '../../shared/delivery-notes';
import { DomainError } from '../../shared/errors';
import { recordAudit } from '../auth/audit';
import type { SalesService } from '../sales/service';
import type { DeliveryNoteService } from '../delivery-notes/service';

const schema = CommercialDeliverySchema;
type Input = z.input<typeof schema>;
type Result = { sale: SaleDetail; note: DeliveryNote; orderRevision: number; status: string };

/** Draft, not registered: delivery and note share a single SQLite transaction. */
export class CommercialDeliveryService {
  constructor(
    private readonly db: Database.Database,
    private readonly sales: SalesService,
    private readonly notes: DeliveryNoteService,
  ) {}
  deliver(raw: Input, actor: User, trustedTerminalId?: string): Result {
    if (!actor.active || !['OWNER', 'ADMIN', 'SUPERVISOR'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Sin permiso para entregar pedidos.');
    const input = schema.parse(raw);
    if (new Set(input.items.map((i) => i.lineId)).size !== input.items.length)
      throw new DomainError('VALIDATION', 'Hay renglones repetidos.');
    const key = `commercial.delivery:${input.operationKey}`;
    const payloadHash = createHash('sha256')
      .update(
        JSON.stringify({ ...input, actorId: actor.id, terminalId: trustedTerminalId ?? null }),
      )
      .digest('hex');
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (previous) {
          if (previous.payload_hash !== payloadHash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'Ese identificador corresponde a otra entrega.',
            );
          return JSON.parse(previous.result_json) as Result;
        }
        if (this.sales.findByCheckoutKey(input.operationKey))
          throw new DomainError(
            'IDEMPOTENCY_CONFLICT',
            'Ese identificador ya corresponde a otra venta.',
          );
        if (input.payments.length || input.onAccountCents || input.advance)
          throw new DomainError('VALIDATION', 'Registrá el pago desde Cobranzas.');
        const order = this.db
          .prepare(
            "SELECT status,revision,customer_id FROM commercial_documents WHERE id=? AND kind='ORDER'",
          )
          .get(input.orderId) as
          { status: string; revision: number; customer_id: string | null } | undefined;
        if (!order || !['CONFIRMED', 'PARTIAL'].includes(order.status))
          throw new DomainError('VALIDATION', 'El pedido no admite entregas.');
        if (order.revision !== input.expectedRevision)
          throw new DomainError('REVISION_CONFLICT', 'El pedido cambió.');
        if (order.customer_id && input.customerId && input.customerId !== order.customer_id)
          throw new DomainError('VALIDATION', 'El cliente difiere del pedido.');
        if (!order.customer_id && input.customerId) {
          const party = this.db
            .prepare('SELECT id FROM customers WHERE id=? AND active=1')
            .get(input.customerId);
          if (!party) throw new DomainError('VALIDATION', 'Cliente inválido.');
          this.db
            .prepare('UPDATE commercial_documents SET customer_id=? WHERE id=?')
            .run(input.customerId, input.orderId);
          order.customer_id = input.customerId;
        }
        if (!order.customer_id)
          throw new DomainError('VALIDATION', 'Elegí el cliente para Cobranzas.');
        const origin = deliverySource(
          this.db,
          actor,
          input.orderId,
          input.locationId,
          input.items.map((i) => i.lineId),
        );
        const reservedLots = new Map<string, { lotId: string; quantityBase: number }[]>();
        const ids = JSON.stringify(input.items.map((item) => item.lineId));
        const orderLines = this.db
          .prepare(
            `SELECT l.id,l.product_id,l.quantity_base,l.unit_price_cents,p.revision,p.price_cents,p.lots_enabled,
          COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) delivered,
          COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.line_id=l.id AND r.location_id<>?),0) other_reserved
          FROM commercial_lines l JOIN products p ON p.id=l.product_id WHERE l.document_id=? AND l.id IN (SELECT value FROM json_each(?))`,
          )
          .all(input.locationId, input.orderId, ids) as {
          id: string;
          product_id: string;
          quantity_base: number;
          unit_price_cents: number;
          revision: number;
          price_cents: number;
          lots_enabled: number | null;
          delivered: number;
          other_reserved: number;
        }[];
        const lineById = new Map(orderLines.map((line) => [line.id, line]));
        const reservationRows = this.db
          .prepare(
            `SELECT r.line_id,r.id,r.quantity_base,r.lot_id
          FROM stock_reservations r LEFT JOIN inventory_lots l ON l.id=r.lot_id
          WHERE r.location_id=? AND r.line_id IN (SELECT value FROM json_each(?))
          ORDER BY r.line_id,l.expires_on IS NULL,l.expires_on,l.created_at_utc,l.id,r.id`,
          )
          .all(input.locationId, ids) as {
          line_id: string;
          id: string;
          quantity_base: number;
          lot_id: string | null;
        }[];
        const reservationsByLine = new Map<string, typeof reservationRows>();
        for (const row of reservationRows) {
          const group = reservationsByLine.get(row.line_id) ?? [];
          group.push(row);
          reservationsByLine.set(row.line_id, group);
        }
        const deleteReservation = this.db.prepare('DELETE FROM stock_reservations WHERE id=?');
        const reduceReservation = this.db.prepare(
          'UPDATE stock_reservations SET quantity_base=quantity_base-? WHERE id=?',
        );
        const lines = input.items.map((item) => {
          const row = lineById.get(item.lineId);
          if (!row || row.delivered + item.quantityBase > row.quantity_base)
            throw new DomainError('VALIDATION', 'Cantidad mayor a la pendiente.');
          if (row.delivered + item.quantityBase + row.other_reserved > row.quantity_base)
            throw new DomainError(
              'VALIDATION',
              'Hay mercadería reservada en otra ubicación; reasignala antes de entregar.',
            );
          const reservations = reservationsByLine.get(item.lineId) ?? [];
          let remaining = item.quantityBase;
          for (const reserved of reservations) {
            if (!remaining) break;
            const consumed = Math.min(reserved.quantity_base, remaining);
            if (reserved.lot_id) {
              const preferred = reservedLots.get(item.lineId) ?? [];
              preferred.push({ lotId: reserved.lot_id, quantityBase: consumed });
              reservedLots.set(item.lineId, preferred);
            }
            if (consumed === reserved.quantity_base) deleteReservation.run(reserved.id);
            else reduceReservation.run(consumed, reserved.id);
            remaining -= consumed;
          }
          return {
            lineId: row.id,
            productId: row.product_id,
            quantityBase: item.quantityBase,
            expectedProductRevision: row.revision,
            expectedPriceCents: row.price_cents,
          };
        });
        let sale = this.sales.completeForOrder(
          {
            checkoutKey: input.operationKey,
            lines,
            discount: { type: 'NONE' },
            payments: [],
            onAccountCents: 0,
            customerId: order.customer_id,
            locationId: input.locationId,
          },
          actor,
          input.orderId,
          reservedLots,
        );
        this.db
          .prepare(
            'UPDATE sales SET actor_user_id=?,actor_name=?,terminal_id=?,register_shift_id=? WHERE id=?',
          )
          .run(actor.id, actor.name, null, null, sale.id);
        this.db
          .prepare('UPDATE stock_movements SET actor_user_id=?,actor_name=? WHERE sale_id=?')
          .run(actor.id, actor.name, sale.id);
        sale = this.sales.detail(sale.id);
        for (const item of sale.items)
          this.db
            .prepare('UPDATE sale_items SET commercial_line_id=? WHERE id=?')
            .run(item.lineId, item.id);
        if (origin.source.id !== origin.seller.id) {
          const insert = this.db.prepare(
            `INSERT INTO internal_notes(kind,sale_id,order_id,source_unit_id,seller_id,source_name,seller_name,location_name) VALUES(?,?,?,?,?,?,?,?)`,
          );
          const kinds = origin.route === 'RDT' ? ['REM', 'REE', 'RDT'] : ['REM', 'REE'];
          for (const kind of kinds) {
            insert.run(
              kind,
              sale.id,
              input.orderId,
              origin.source.id,
              origin.seller.id,
              origin.source.name,
              origin.seller.name,
              origin.location.name,
            );
          }
        }
        const note = this.notes.create(
          {
            kind: 'SALE',
            sourceId: sale.id,
            operationKey: input.operationKey,
            recipient: input.recipient,
            address: input.address ?? '',
            reference: '',
            note: '',
          },
          actor,
        );
        const remaining = this.db
          .prepare(
            `SELECT 1 FROM commercial_lines l WHERE l.document_id=? AND l.quantity_base>COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) LIMIT 1`,
          )
          .get(input.orderId);
        const status = remaining ? 'PARTIAL' : 'FULFILLED';
        this.db
          .prepare('UPDATE commercial_documents SET status=?,revision=revision+1 WHERE id=?')
          .run(status, input.orderId);
        recordAudit(this.db, actor, 'commercial.order.deliver', input.orderId);
        const result = { sale, note, orderRevision: order.revision + 1, status };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, payloadHash, JSON.stringify(result), new Date().toISOString());
        return result;
      })
      .immediate();
  }
}
