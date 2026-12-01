import { createHash, randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import type { InventoryLot, LotProductStatus } from '../../shared/lots';
import { PeriodLockService } from '../accounts/period-locks';

export interface LotAllocation {
  lotId: string;
  code: string;
  quantityBase: number;
}
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export class LotService {
  /** Reingreso físico del mismo lote, incluso si está bloqueado. */
  receiveSupplierReturn(input: {
    lotId: string;
    purchaseItemId: string;
    quantityBase: number;
    locationId: string;
    operationKey: string;
    reason: string;
    actor: User;
  }): void {
    if (!this.db.inTransaction) throw new Error('El reingreso requiere una transacción activa.');
    const lot = this.get(input.lotId);
    const next = lot.quantityBase + input.quantityBase;
    const now = new Date().toISOString();
    this.operation(input.operationKey, digest(input), 'ALLOCATION', null, now);
    this.changeLocal(lot.id, input.quantityBase, input.locationId);
    this.db
      .prepare(
        'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
      )
      .run(next, now, lot.id);
    this.movement({
      lotId: lot.id,
      delta: input.quantityBase,
      next,
      kind: 'ADJUSTMENT',
      reason: input.reason,
      operationKey: input.operationKey,
      actor: input.actor,
      now,
      locationId: input.locationId,
      purchaseItemId: input.purchaseItemId,
    });
  }
  /** Salida trazable; el bloqueo del lote no impide devolverlo al proveedor. */
  returnToSupplier(input: {
    lotId: string;
    purchaseItemId: string;
    quantityBase: number;
    locationId: string;
    operationKey: string;
    reason: string;
    actor: User;
  }): void {
    if (!this.db.inTransaction) throw new Error('La devolución requiere una transacción activa.');
    const received = this.db
      .prepare(
        "SELECT COALESCE(SUM(delta_base),0) n FROM lot_movements WHERE purchase_item_id=? AND lot_id=? AND kind='RECEIPT'",
      )
      .get(input.purchaseItemId, input.lotId) as { n: number };
    const sent = this.db
      .prepare(
        "SELECT COALESCE(SUM(l.quantity_base-COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind='RETURNED'),0)),0) n FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id WHERE l.purchase_item_id=? AND l.lot_id=? AND r.status IN ('SENT','CLOSED')",
      )
      .get(input.purchaseItemId, input.lotId) as { n: number };
    if (input.quantityBase <= 0 || sent.n + input.quantityBase > received.n)
      throw new DomainError('VALIDATION', 'La cantidad supera lo recibido de este lote.');
    const lot = this.get(input.lotId);
    const next = lot.quantityBase - input.quantityBase;
    if (next < 0)
      throw new DomainError('INSUFFICIENT_STOCK', 'El lote no tiene existencia suficiente.');
    const now = new Date().toISOString();
    this.operation(input.operationKey, digest(input), 'ALLOCATION', null, now);
    this.changeLocal(lot.id, -input.quantityBase, input.locationId);
    this.db
      .prepare(
        'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
      )
      .run(next, now, lot.id);
    this.movement({
      lotId: lot.id,
      delta: -input.quantityBase,
      next,
      kind: 'ADJUSTMENT',
      reason: input.reason,
      operationKey: input.operationKey,
      actor: input.actor,
      now,
      locationId: input.locationId,
      purchaseItemId: input.purchaseItemId,
    });
  }
  private readonly hasReservations: boolean;
  constructor(private readonly db: Database.Database) {
    this.hasReservations = Boolean(
      db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='stock_reservations'")
        .get(),
    );
  }
  private defaultLocationId(): string {
    return (this.db.prepare('SELECT id FROM locations WHERE is_default=1').get() as { id: string })
      .id;
  }
  private changeLocal(
    lotId: string,
    delta: number,
    locationId?: string,
    reservationsChecked = false,
  ) {
    const id = locationId ?? this.defaultLocationId();
    const row = this.db
      .prepare(
        'SELECT quantity_base,revision FROM location_lot_balances WHERE location_id=? AND lot_id=?',
      )
      .get(id, lotId) as { quantity_base: number; revision: number } | undefined;
    const next = (row?.quantity_base ?? 0) + delta;
    if (this.hasReservations && delta < 0 && !reservationsChecked) {
      const reserved = this.db
        .prepare(
          'SELECT COALESCE(SUM(quantity_base),0) n FROM stock_reservations WHERE location_id=? AND lot_id=?',
        )
        .get(id, lotId) as { n: number };
      if (reserved.n > 0 && next < reserved.n)
        throw new DomainError('INSUFFICIENT_STOCK', 'El lote tiene mercadería reservada.');
    }
    if (next < 0)
      throw new DomainError(
        'INSUFFICIENT_STOCK',
        'No hay cantidad suficiente de ese lote en la ubicación.',
      );
    this.db
      .prepare(
        'INSERT INTO location_lot_balances(location_id,lot_id,quantity_base,revision) VALUES (?,?,?,?) ON CONFLICT(location_id,lot_id) DO UPDATE SET quantity_base=excluded.quantity_base,revision=excluded.revision',
      )
      .run(id, lotId, next, (row?.revision ?? 0) + 1);
  }

  enabled(productId: string): boolean {
    return Boolean(
      (
        this.db
          .prepare('SELECT enabled FROM lot_product_settings WHERE product_id=?')
          .get(productId) as { enabled: number } | undefined
      )?.enabled,
    );
  }

  status(productId: string): LotProductStatus {
    const product = this.db.prepare('SELECT id FROM products WHERE id=?').get(productId);
    if (!product) throw new DomainError('NOT_FOUND', 'El producto no existe.');
    const settings = this.db
      .prepare('SELECT enabled,reconciled FROM lot_product_settings WHERE product_id=?')
      .get(productId) as { enabled: number; reconciled: number } | undefined;
    const balance = this.db
      .prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?')
      .get(productId) as { quantity_base: number | null } | undefined;
    return {
      productId,
      enabled: Boolean(settings?.enabled),
      reconciled: Boolean(settings?.reconciled),
      stockQuantityBase: balance?.quantity_base ?? null,
      lots: settings?.enabled ? this.list(productId) : [],
    };
  }

  enable(productId: string, actor: User): void {
    const product = this.db
      .prepare('SELECT track_stock,stock_initialized FROM products WHERE id=?')
      .get(productId) as { track_stock: number; stock_initialized: number } | undefined;
    if (!product) throw new DomainError('NOT_FOUND', 'El producto no existe.');
    if (!product.track_stock || !product.stock_initialized)
      throw new DomainError('VALIDATION', 'El producto necesita control y conteo de stock.');
    const quantity =
      (
        this.db
          .prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?')
          .get(productId) as { quantity_base: number } | undefined
      )?.quantity_base ?? 0;
    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE products SET lots_enabled=1,lots_reconciled=COALESCE(lots_reconciled,?),
         lots_revision=COALESCE(lots_revision,0)+1,lots_updated_at_utc=?,lots_actor_user_id=?,lots_actor_name=? WHERE id=?`,
      )
      .run(Number(quantity === 0), now, actor.id, actor.name, productId);
  }

  get(id: string): InventoryLot {
    const row = this.db
      .prepare(
        'SELECT id,product_id AS productId,code,expires_on AS expiresOn,status,quantity_base AS quantityBase,revision,created_at_utc AS createdAt,updated_at_utc AS updatedAt FROM inventory_lots WHERE id=?',
      )
      .get(id) as InventoryLot | undefined;
    if (!row) throw new DomainError('NOT_FOUND', 'El lote no existe.');
    return row;
  }

  list(productId: string): InventoryLot[] {
    return this.db
      .prepare(
        'SELECT id,product_id AS productId,code,expires_on AS expiresOn,status,quantity_base AS quantityBase,revision,created_at_utc AS createdAt,updated_at_utc AS updatedAt FROM inventory_lots WHERE product_id=? ORDER BY expires_on IS NULL,expires_on,created_at_utc,id',
      )
      .all(productId) as InventoryLot[];
  }

  reconcile(input: {
    productId: string;
    operationKey: string;
    actor: User;
    lots: { code: string; expiresOn: string | null; quantityBase: number }[];
  }): InventoryLot[] {
    const normalized = input.lots.map((lot) => ({ ...lot, code: lot.code.trim().toUpperCase() }));
    const payloadHash = digest({ ...input, lots: normalized, actor: input.actor.id });
    return this.db
      .transaction(() => {
        const replay = this.replay<InventoryLot[]>(input.operationKey, payloadHash);
        if (replay) return replay;
        new PeriodLockService(this.db).assertOpen(
          new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
            new Date(),
          ),
        );
        const settings = this.db
          .prepare('SELECT enabled,reconciled FROM lot_product_settings WHERE product_id=?')
          .get(input.productId) as { enabled: number; reconciled: number } | undefined;
        if (!settings?.enabled)
          throw new DomainError('VALIDATION', 'Activá lotes para este producto.');
        if (settings.reconciled)
          throw new DomainError('VALIDATION', 'El producto ya tiene sus lotes reconciliados.');
        if (
          !normalized.length ||
          new Set(normalized.map((lot) => lot.code)).size !== normalized.length
        )
          throw new DomainError('VALIDATION', 'Ingresá lotes con códigos diferentes.');
        for (const lot of normalized)
          if (
            !lot.code ||
            lot.code.length > 80 ||
            !Number.isSafeInteger(lot.quantityBase) ||
            lot.quantityBase <= 0 ||
            (lot.expiresOn !== null && !/^\d{4}-\d{2}-\d{2}$/.test(lot.expiresOn))
          )
            throw new DomainError('VALIDATION', 'Revisá los datos de los lotes actuales.');
        const expected = (
          this.db
            .prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?')
            .get(input.productId) as { quantity_base: number } | undefined
        )?.quantity_base;
        const total = normalized.reduce((sum, lot) => sum + lot.quantityBase, 0);
        if (expected === undefined || total !== expected)
          throw new DomainError(
            'VALIDATION',
            `La distribución debe sumar exactamente ${expected ?? 0}.`,
          );
        const now = new Date().toISOString();
        this.operation(input.operationKey, payloadHash, 'RECONCILIATION', [], now);
        const result: InventoryLot[] = [];
        for (const lot of normalized) {
          const id = randomUUID();
          this.db
            .prepare(
              "INSERT INTO inventory_lots(id,product_id,code,expires_on,status,quantity_base,revision,created_at_utc,updated_at_utc) VALUES (?,?,?,?,'ACTIVE',?,1,?,?)",
            )
            .run(id, input.productId, lot.code, lot.expiresOn, lot.quantityBase, now, now);
          this.movement({
            lotId: id,
            delta: lot.quantityBase,
            next: lot.quantityBase,
            kind: 'ADJUSTMENT',
            reason: 'Distribución inicial de existencias',
            operationKey: input.operationKey,
            actor: input.actor,
            now,
            locationId: this.defaultLocationId(),
          });
          result.push(this.get(id));
          this.changeLocal(id, lot.quantityBase);
        }
        this.db
          .prepare(
            'UPDATE products SET lots_reconciled=1,lots_revision=lots_revision+1,lots_updated_at_utc=?,lots_actor_user_id=?,lots_actor_name=? WHERE id=?',
          )
          .run(now, input.actor.id, input.actor.name, input.productId);
        this.db
          .prepare(
            "UPDATE operation_results SET result_json=? WHERE scope='LOTS' AND operation_key=?",
          )
          .run(JSON.stringify(result), input.operationKey);
        return result;
      })
      .immediate();
  }

  receive(input: {
    productId: string;
    code: string;
    expiresOn: string | null;
    quantityBase: number;
    operationKey: string;
    actor: User;
    purchaseItemId?: string;
    locationId?: string;
  }): InventoryLot {
    if (!this.enabled(input.productId))
      throw new DomainError('VALIDATION', 'Activá lotes para este producto.');
    if (!Number.isSafeInteger(input.quantityBase) || input.quantityBase <= 0)
      throw new DomainError('VALIDATION', 'La cantidad del lote debe ser positiva.');
    const code = input.code.trim().toUpperCase();
    if (!code || code.length > 80)
      throw new DomainError('VALIDATION', 'El código de lote no es válido.');
    if (input.expiresOn && !/^\d{4}-\d{2}-\d{2}$/.test(input.expiresOn))
      throw new DomainError('VALIDATION', 'La fecha de vencimiento no es válida.');
    const payloadHash = digest({ ...input, actor: input.actor.id });
    return this.db
      .transaction(() => {
        const replay = this.replay<InventoryLot>(input.operationKey, payloadHash);
        if (replay) return replay;
        const settings = this.db
          .prepare('SELECT reconciled FROM lot_product_settings WHERE product_id=? AND enabled=1')
          .get(input.productId) as { reconciled: number } | undefined;
        if (!settings?.reconciled)
          throw new DomainError(
            'VALIDATION',
            'Distribuí primero las existencias actuales en lotes.',
          );
        const now = new Date().toISOString();
        const row = this.db
          .prepare(
            'SELECT id,quantity_base,revision,expires_on FROM inventory_lots WHERE product_id=? AND code=?',
          )
          .get(input.productId, code) as
          | { id: string; quantity_base: number; revision: number; expires_on: string | null }
          | undefined;
        if (row && row.expires_on !== input.expiresOn)
          throw new DomainError('REVISION_CONFLICT', 'El lote ya existe con otro vencimiento.');
        const id = row?.id ?? randomUUID();
        const next = (row?.quantity_base ?? 0) + input.quantityBase;
        if (!Number.isSafeInteger(next) || next > 1_000_000_000)
          throw new DomainError('VALIDATION', 'La cantidad del lote supera el límite.');
        if (row)
          this.db
            .prepare(
              'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(next, now, id);
        else
          this.db
            .prepare(
              "INSERT INTO inventory_lots(id,product_id,code,expires_on,status,quantity_base,revision,created_at_utc,updated_at_utc) VALUES (?,?,?,?,'ACTIVE',?,1,?,?)",
            )
            .run(id, input.productId, code, input.expiresOn, next, now, now);
        const result = this.get(id);
        this.changeLocal(id, input.quantityBase, input.locationId);
        this.operation(input.operationKey, payloadHash, 'RECEIPT', result, now);
        this.movement({
          lotId: id,
          delta: input.quantityBase,
          next,
          kind: 'RECEIPT',
          reason: 'Ingreso de lote',
          operationKey: input.operationKey,
          actor: input.actor,
          now,
          locationId: input.locationId ?? this.defaultLocationId(),
          ...(input.purchaseItemId ? { purchaseItemId: input.purchaseItemId } : {}),
        });
        return result;
      })
      .immediate();
  }

  allocate(input: {
    productId: string;
    quantityBase: number;
    businessDate: string;
    operationKey: string;
    actor: User;
    saleItemId?: string;
    locationId?: string;
    preferredLots?: { lotId: string; quantityBase: number }[];
  }): LotAllocation[] {
    const payloadHash = digest({ ...input, actor: input.actor.id });
    return this.db
      .transaction(() => {
        const replay = this.replay<LotAllocation[]>(input.operationKey, payloadHash);
        if (replay) return replay;
        if (!this.enabled(input.productId)) return [];
        const locationId = input.locationId ?? this.defaultLocationId();
        const lots = this.db
          .prepare(
            `SELECT l.id,l.code,lb.quantity_base ${this.hasReservations ? '- COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.location_id=lb.location_id AND r.lot_id=l.id),0)' : ''} AS quantity_base FROM inventory_lots l JOIN location_lot_balances lb ON lb.lot_id=l.id AND lb.location_id=?
             WHERE l.product_id=? AND l.status='ACTIVE' AND lb.quantity_base>0 AND (l.expires_on IS NULL OR l.expires_on>=?)
             ORDER BY l.expires_on IS NULL,l.expires_on,l.created_at_utc,l.id`,
          )
          .all(locationId, input.productId, input.businessDate) as {
          id: string;
          code: string;
          quantity_base: number;
        }[];
        if (lots.reduce((sum, lot) => sum + Math.max(0, lot.quantity_base), 0) < input.quantityBase)
          throw new DomainError(
            'INSUFFICIENT_STOCK',
            'No hay cantidad suficiente en lotes disponibles.',
          );
        const required = new Map<string, number>();
        for (const preferred of input.preferredLots ?? []) {
          if (!Number.isSafeInteger(preferred.quantityBase) || preferred.quantityBase <= 0)
            throw new DomainError('VALIDATION', 'Cantidad de lote inválida.');
          required.set(
            preferred.lotId,
            (required.get(preferred.lotId) ?? 0) + preferred.quantityBase,
          );
        }
        if ([...required.values()].reduce((a, b) => a + b, 0) > input.quantityBase)
          throw new DomainError('VALIDATION', 'La reserva supera la entrega.');
        for (const [id, quantity] of required) {
          if ((lots.find((lot) => lot.id === id)?.quantity_base ?? 0) < quantity)
            throw new DomainError('INSUFFICIENT_STOCK', 'Un lote reservado no está disponible.');
        }
        const quantities = new Map(required);
        let unassigned = input.quantityBase - [...required.values()].reduce((a, b) => a + b, 0);
        for (const lot of lots) {
          const amount = Math.min(
            unassigned,
            Math.max(0, lot.quantity_base - (quantities.get(lot.id) ?? 0)),
          );
          if (amount) quantities.set(lot.id, (quantities.get(lot.id) ?? 0) + amount);
          unassigned -= amount;
        }
        let remaining = input.quantityBase;
        const result: LotAllocation[] = [];
        const now = new Date().toISOString();
        this.operation(input.operationKey, payloadHash, 'ALLOCATION', result, now);
        for (const lot of lots) {
          if (!remaining) break;
          const quantity = quantities.get(lot.id) ?? 0;
          if (!quantity) continue;
          const globalNext = this.get(lot.id).quantityBase - quantity;
          this.db
            .prepare(
              'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(globalNext, now, lot.id);
          this.changeLocal(lot.id, -quantity, locationId, true);
          this.movement({
            lotId: lot.id,
            delta: -quantity,
            next: globalNext,
            kind: 'SALE',
            reason: 'Asignación automática FEFO',
            operationKey: input.operationKey,
            actor: input.actor,
            now,
            locationId,
            ...(input.saleItemId ? { saleItemId: input.saleItemId } : {}),
          });
          if (input.saleItemId)
            this.db
              .prepare(
                'INSERT INTO sale_item_lots(sale_item_id,lot_id,quantity_base) VALUES (?,?,?)',
              )
              .run(input.saleItemId, lot.id, quantity);
          result.push({ lotId: lot.id, code: lot.code, quantityBase: quantity });
          remaining -= quantity;
        }
        this.db
          .prepare(
            "UPDATE operation_results SET result_json=? WHERE scope='LOTS' AND operation_key=?",
          )
          .run(JSON.stringify(result), input.operationKey);
        return result;
      })
      .immediate();
  }

  setBlocked(lotId: string, blocked: boolean, actor: User): InventoryLot {
    const lot = this.get(lotId);
    this.db
      .prepare('UPDATE inventory_lots SET status=?,revision=revision+1,updated_at_utc=? WHERE id=?')
      .run(blocked ? 'BLOCKED' : 'ACTIVE', new Date().toISOString(), lot.id);
    void actor;
    return this.get(lot.id);
  }

  restoreSaleItem(input: {
    saleItemId: string;
    quantityBase: number;
    operationKey: string;
    actor: User;
    returnItemId?: string;
  }): LotAllocation[] {
    const payloadHash = digest({ ...input, actor: input.actor.id });
    return this.db
      .transaction(() => {
        const replay = this.replay<LotAllocation[]>(input.operationKey, payloadHash);
        if (replay) return replay;
        const allocations = this.db
          .prepare(
            `SELECT sil.lot_id id,l.code,sil.quantity_base-COALESCE((SELECT SUM(ril.quantity_base) FROM sale_return_item_lots ril JOIN sale_return_items ri ON ri.id=ril.return_item_id WHERE ril.lot_id=sil.lot_id AND ri.sale_item_id=sil.sale_item_id),0) available
             FROM sale_item_lots sil JOIN inventory_lots l ON l.id=sil.lot_id
             WHERE sil.sale_item_id=? ORDER BY l.expires_on IS NULL,l.expires_on,l.created_at_utc,l.id`,
          )
          .all(input.saleItemId) as { id: string; code: string; available: number }[];
        if (allocations.reduce((sum, lot) => sum + lot.available, 0) < input.quantityBase)
          throw new DomainError(
            'VALIDATION',
            'La cantidad supera la asignación original de lotes.',
          );
        const now = new Date().toISOString();
        const result: LotAllocation[] = [];
        this.operation(input.operationKey, payloadHash, 'ALLOCATION', result, now);
        let remaining = input.quantityBase;
        for (const allocation of allocations) {
          if (!remaining) break;
          const quantity = Math.min(remaining, allocation.available);
          const lot = this.get(allocation.id);
          const next = lot.quantityBase + quantity;
          this.db
            .prepare(
              'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(next, now, lot.id);
          const location =
            (
              this.db
                .prepare(
                  "SELECT location_id FROM stock_movements WHERE sale_item_id=? AND kind='SALE' LIMIT 1",
                )
                .get(input.saleItemId) as { location_id: string | null } | undefined
            )?.location_id ?? undefined;
          this.changeLocal(lot.id, quantity, location);
          this.movement({
            lotId: lot.id,
            delta: quantity,
            next,
            kind: 'RETURN',
            reason: 'Reingreso de venta',
            operationKey: input.operationKey,
            actor: input.actor,
            now,
            locationId: location ?? this.defaultLocationId(),
            saleItemId: input.saleItemId,
            ...(input.returnItemId ? { returnItemId: input.returnItemId } : {}),
          });
          if (input.returnItemId)
            this.db
              .prepare(
                'INSERT INTO sale_item_lots(sale_item_id,lot_id,quantity_base) VALUES (?,?,?)',
              )
              .run(input.returnItemId, lot.id, quantity);
          result.push({ lotId: lot.id, code: lot.code, quantityBase: quantity });
          remaining -= quantity;
        }
        this.db
          .prepare(
            "UPDATE operation_results SET result_json=? WHERE scope='LOTS' AND operation_key=?",
          )
          .run(JSON.stringify(result), input.operationKey);
        return result;
      })
      .immediate();
  }

  canReversePurchaseItem(purchaseItemId: string): { reversible: boolean; reason?: string } {
    const movements = this.db
      .prepare(
        "SELECT sequence,lot_id FROM lot_movements WHERE purchase_item_id=? AND kind='RECEIPT'",
      )
      .all(purchaseItemId) as { sequence: number; lot_id: string }[];
    for (const movement of movements) {
      const later = this.db
        .prepare('SELECT 1 FROM lot_movements WHERE lot_id=? AND sequence>? LIMIT 1')
        .get(movement.lot_id, movement.sequence);
      if (later)
        return { reversible: false, reason: 'El lote de esta compra ya tuvo movimientos.' };
    }
    return { reversible: true };
  }

  reversePurchaseItem(
    purchaseItemId: string,
    operationKey: string,
    actor: User,
    reason: string,
  ): void {
    const payloadHash = digest({ purchaseItemId, operationKey, actor: actor.id, reason });
    this.db
      .transaction(() => {
        const existing = this.db
          .prepare('SELECT payload_hash FROM lot_operations WHERE operation_key=?')
          .get(operationKey) as { payload_hash: string } | undefined;
        if (existing) {
          if (existing.payload_hash !== payloadHash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La clave corresponde a otra operación de lotes.',
            );
          return;
        }
        const check = this.canReversePurchaseItem(purchaseItemId);
        if (!check.reversible) throw new DomainError('REVISION_CONFLICT', check.reason!);
        const movements = this.db
          .prepare(
            "SELECT lot_id,delta_base FROM lot_movements WHERE purchase_item_id=? AND kind='RECEIPT'",
          )
          .all(purchaseItemId) as { lot_id: string; delta_base: number }[];
        const now = new Date().toISOString();
        this.operation(operationKey, payloadHash, 'VOID', null, now);
        for (const movement of movements) {
          const lot = this.get(movement.lot_id);
          const next = lot.quantityBase - movement.delta_base;
          if (next < 0)
            throw new DomainError('REVISION_CONFLICT', 'El lote no tiene existencia suficiente.');
          this.db
            .prepare(
              'UPDATE inventory_lots SET quantity_base=?,revision=revision+1,updated_at_utc=? WHERE id=?',
            )
            .run(next, now, lot.id);
          this.changeLocal(lot.id, -movement.delta_base);
          this.movement({
            lotId: lot.id,
            delta: -movement.delta_base,
            next,
            kind: 'VOID',
            reason,
            operationKey,
            actor,
            now,
            locationId: this.defaultLocationId(),
            purchaseItemId,
          });
        }
      })
      .immediate();
  }

  private replay<T>(key: string, payloadHash: string): T | null {
    const row = this.db
      .prepare('SELECT payload_hash,result_json FROM lot_operations WHERE operation_key=?')
      .get(key) as { payload_hash: string; result_json: string } | undefined;
    if (!row) return null;
    if (row.payload_hash !== payloadHash)
      throw new DomainError(
        'IDEMPOTENCY_CONFLICT',
        'La clave corresponde a otra operación de lotes.',
      );
    return JSON.parse(row.result_json) as T;
  }

  private operation(
    key: string,
    payloadHash: string,
    kind: 'RECEIPT' | 'ALLOCATION' | 'RECONCILIATION' | 'VOID',
    result: unknown,
    now: string,
  ) {
    this.db
      .prepare(
        "INSERT INTO operation_results(scope,operation_key,payload_hash,kind,result_json,created_at_utc) VALUES ('LOTS',?,?,?,?,?)",
      )
      .run(key, payloadHash, kind, JSON.stringify(result), now);
  }

  private movement(input: {
    lotId: string;
    delta: number;
    next: number;
    kind: 'RECEIPT' | 'SALE' | 'RETURN' | 'VOID' | 'WASTE' | 'ADJUSTMENT';
    reason: string;
    operationKey: string;
    actor: User;
    now: string;
    saleItemId?: string;
    purchaseItemId?: string;
    returnItemId?: string;
    locationId?: string;
  }) {
    this.db
      .prepare(
        'INSERT INTO lot_movements(id,lot_id,delta_base,balance_after_base,kind,reason,operation_key,sale_item_id,purchase_item_id,return_item_id,actor_user_id,actor_name,created_at_utc,location_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      )
      .run(
        randomUUID(),
        input.lotId,
        input.delta,
        input.next,
        input.kind,
        input.reason,
        input.operationKey,
        input.saleItemId ?? null,
        input.purchaseItemId ?? null,
        input.returnItemId ?? null,
        input.actor.id,
        input.actor.name,
        input.now,
        input.locationId ?? null,
      );
  }
}
