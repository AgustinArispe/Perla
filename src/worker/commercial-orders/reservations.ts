import { createHash, randomUUID } from 'node:crypto';
import { z } from 'zod';
import type Database from 'better-sqlite3';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import { availableToReserve } from '../../domain/commercial-reservations';
import { recordAudit } from '../auth/audit';

/** Not registered: safe only after all stock writers honor commitments. */
export class DraftReservations {
  constructor(private readonly db: Database.Database) {}
  available(productId: string, locationId: string) {
    const row = this.db
      .prepare(
        `SELECT COALESCE((SELECT quantity_base FROM location_inventory_balances WHERE product_id=? AND location_id=?),0) physical,
      COALESCE((SELECT sum(r.quantity_base) FROM stock_reservations r JOIN commercial_lines l ON l.id=r.line_id WHERE l.product_id=? AND r.location_id=?),0) reserved`,
      )
      .get(productId, locationId, productId, locationId) as { physical: number; reserved: number };
    return availableToReserve(Math.max(0, row.physical), row.reserved);
  }
  assertCanRemove(productId: string, locationId: string, quantity: number) {
    if (!this.db.inTransaction) throw new Error('El control de reserva requiere transacción.');
    if (!Number.isSafeInteger(quantity) || quantity <= 0)
      throw new DomainError('VALIDATION', 'Cantidad inválida.');
    if (quantity > this.available(productId, locationId))
      throw new DomainError(
        'INSUFFICIENT_STOCK',
        'Hay mercadería reservada; revisá la disponibilidad.',
      );
  }
  release(
    lineId: string,
    locationId: string,
    reason: string,
    actor: User,
    operationKey: string,
    expectedRevision: number,
  ) {
    if (!actor.active || !['OWNER', 'ADMIN', 'SUPERVISOR'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Sin permiso.');
    if (reason.trim().length < 3 || reason.trim().length > 240)
      throw new DomainError('VALIDATION', 'Indicá el motivo de liberación.');
    z.uuid().parse(operationKey);
    z.number().int().positive().parse(expectedRevision);
    const key = `commercial.release:${operationKey}`;
    const payloadHash = createHash('sha256')
      .update(
        JSON.stringify({
          lineId,
          locationId,
          reason: reason.trim(),
          actorId: actor.id,
          expectedRevision,
        }),
      )
      .digest('hex');
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (replay) {
          if (replay.payload_hash !== payloadHash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'Ese identificador corresponde a otra operación.',
            );
          return JSON.parse(replay.result_json) as { orderRevision: number };
        }
        const rows = this.db
          .prepare(
            'SELECT id,lot_id,quantity_base FROM stock_reservations WHERE line_id=? AND location_id=?',
          )
          .all(lineId, locationId) as {
          id: string;
          lot_id: string | null;
          quantity_base: number;
        }[];
        if (!rows.length) throw new DomainError('NOT_FOUND', 'Reserva inexistente.');
        const order = this.db
          .prepare(
            `SELECT d.id,d.revision FROM commercial_documents d JOIN commercial_lines l ON l.document_id=d.id WHERE l.id=? AND d.kind='ORDER' AND d.status IN ('CONFIRMED','PARTIAL')`,
          )
          .get(lineId) as { id: string; revision: number } | undefined;
        if (!order) throw new DomainError('VALIDATION', 'El pedido no admite cambios de reserva.');
        if (order.revision !== expectedRevision)
          throw new DomainError('REVISION_CONFLICT', 'El pedido cambió.');
        this.db
          .prepare('DELETE FROM stock_reservations WHERE line_id=? AND location_id=?')
          .run(lineId, locationId);
        this.db
          .prepare('UPDATE commercial_documents SET revision=revision+1 WHERE id=?')
          .run(order.id);
        this.db
          .prepare(
            "INSERT INTO audit_events(event_type,id,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES ('DETAIL',?,?,?,?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            'stock_reservation',
            lineId,
            'commercial.reservation.release',
            JSON.stringify({ lineId, locationId, reservations: rows }),
            JSON.stringify({ lineId, locationId, active: false }),
            reason.trim(),
            actor.id,
            actor.name,
            new Date().toISOString(),
          );
        const result = { orderRevision: order.revision + 1 };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, payloadHash, JSON.stringify(result), new Date().toISOString());
        return result;
      })
      .immediate();
  }
  reserve(
    lineId: string,
    locationId: string,
    quantity: number,
    operationKey: string,
    expectedRevision: number,
    actor: User,
    lotId?: string,
  ) {
    if (!actor.active || !['OWNER', 'ADMIN', 'SUPERVISOR'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Sin permiso.');
    if (!Number.isSafeInteger(quantity) || quantity <= 0)
      throw new DomainError('VALIDATION', 'Cantidad inválida.');
    z.uuid().parse(operationKey);
    z.number().int().positive().parse(expectedRevision);
    const key = `commercial.reserve:${operationKey}`;
    const payloadHash = createHash('sha256')
      .update(
        JSON.stringify({
          lineId,
          locationId,
          quantity,
          expectedRevision,
          actorId: actor.id,
          lotId: lotId ?? null,
        }),
      )
      .digest('hex');
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (replay) {
          if (replay.payload_hash !== payloadHash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'Ese identificador ya corresponde a otra operación.',
            );
          return JSON.parse(replay.result_json) as {
            id: string;
            quantityBase: number;
            orderRevision: number;
          };
        }
        if(this.db.prepare('SELECT 1 FROM commercial_lines WHERE id=? AND source_location_id<>?').get(lineId,locationId))
          throw new DomainError('VALIDATION','Reservá en el depósito del pedido.');
        const line = this.db
          .prepare(
            `SELECT l.product_id,l.quantity_base,d.id order_id,d.revision,p.lots_enabled,p.lots_reconciled,p.track_stock,p.stock_initialized, COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) delivered FROM commercial_lines l JOIN commercial_documents d ON d.id=l.document_id JOIN products p ON p.id=l.product_id WHERE l.id=? AND d.kind='ORDER' AND d.status IN ('CONFIRMED','PARTIAL')`,
          )
          .get(lineId) as
          | {
              product_id: string;
              order_id: string;
              revision: number;
              quantity_base: number;
              delivered: number;
              lots_enabled: number | null;
              lots_reconciled: number | null;
              track_stock: number;
              stock_initialized: number;
            }
          | undefined;
        if (!line || !line.track_stock || !line.stock_initialized)
          throw new DomainError('VALIDATION', 'Pedido o stock no disponible.');
        if (line.revision !== expectedRevision)
          throw new DomainError('REVISION_CONFLICT', 'El pedido cambió.');
        if (line.lots_enabled && !lotId)
          throw new DomainError('VALIDATION', 'Elegí un lote disponible.');
        if (line.lots_enabled && !line.lots_reconciled)
          throw new DomainError('VALIDATION', 'Reconciliá el stock por lote antes de reservar.');
        if (!line.lots_enabled && lotId)
          throw new DomainError('VALIDATION', 'El producto no controla lotes.');
        if (lotId) {
          z.uuid().parse(lotId);
          const today = new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'America/Argentina/Buenos_Aires',
          }).format(new Date());
          const lot = this.db
            .prepare(
              `SELECT b.quantity_base - COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.location_id=b.location_id AND r.lot_id=b.lot_id),0) available FROM inventory_lots l JOIN location_lot_balances b ON b.lot_id=l.id WHERE l.id=? AND l.product_id=? AND b.location_id=? AND l.status='ACTIVE' AND (l.expires_on IS NULL OR l.expires_on>=?)`,
            )
            .get(lotId, line.product_id, locationId, today) as { available: number } | undefined;
          if (!lot || lot.available < quantity)
            throw new DomainError('INSUFFICIENT_STOCK', 'El lote no tiene cantidad disponible.');
        }
        const existing = this.db
          .prepare(
            'SELECT COALESCE(sum(quantity_base),0) n FROM stock_reservations WHERE line_id=?',
          )
          .get(lineId) as { n: number };
        if (
          existing.n + quantity + line.delivered > line.quantity_base ||
          quantity > this.available(line.product_id, locationId)
        )
          throw new DomainError('VALIDATION', 'No hay cantidad disponible para reservar.');
        const existingLocation = this.db
          .prepare(
            'SELECT id,quantity_base FROM stock_reservations WHERE line_id=? AND location_id=? AND lot_id IS ?',
          )
          .get(lineId, locationId, lotId ?? null) as
          { id: string; quantity_base: number } | undefined;
        const id = existingLocation?.id ?? randomUUID();
        if (existingLocation)
          this.db
            .prepare('UPDATE stock_reservations SET quantity_base=quantity_base+? WHERE id=?')
            .run(quantity, id);
        else
          this.db
            .prepare(
              'INSERT INTO stock_reservations(id,line_id,location_id,lot_id,quantity_base) VALUES (?,?,?,?,?)',
            )
            .run(id, lineId, locationId, lotId ?? null, quantity);
        this.db
          .prepare('UPDATE commercial_documents SET revision=revision+1 WHERE id=?')
          .run(line.order_id);
        recordAudit(this.db, actor, 'commercial.reservation.create', id);
        const result = {
          id,
          quantityBase: (existingLocation?.quantity_base ?? 0) + quantity,
          orderRevision: line.revision + 1,
        };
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
