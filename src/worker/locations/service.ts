import { normalizeSearch } from '../../domain/values';
import { createHash, randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import {
  LocationSaveSchema,
  TransferCancelSchema,
  TransferDispatchSchema,
  TransferListSchema,
  TransferReceiveSchema,
  TransferRequestSchema,
  TransferRequestCloseSchema,
  type StockTransferRequest,
  type Location,
  type LocationSaveInput,
  type StockTransfer,
  type TransferCancelInput,
  type TransferDispatchInput,
  type TransferReceiveInput,
} from '../../shared/locations';
import { TerminalLocationSchema } from '../../shared/locations';
import { stockState } from '../../domain/inventory';
import type { LocationPerformance, LocationSummary, LocationSummaryRequest } from '../../shared/location-reports';
import { CatalogRepository } from '../products/repository';
import { StockRepository } from '../stock/repository';
import { PeriodLockService } from '../accounts/period-locks';

const currentBusinessDate = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

export function mayOperateLocation(actor: User, locationId: string): boolean {
  return actor.role === 'OWNER' || actor.role === 'ADMIN' || !actor.locationIds?.length ||
    actor.locationIds.includes(locationId);
}

function requireLocation(actor: User, locationId: string): void {
  if (!mayOperateLocation(actor, locationId))
    throw new DomainError('FORBIDDEN', 'Tu usuario no tiene permiso para operar en esta ubicación.');
}

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export class LocationTransferService {
  private readonly ledger: StockRepository;
  private readonly hasReservations: boolean;
  constructor(
    private readonly db: Database.Database,
    private readonly catalog: CatalogRepository,
  ) {
    this.ledger = new StockRepository(db);
    this.hasReservations = Boolean(
      db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='stock_reservations'")
        .get(),
    );
  }

  inventory(input: {
    locationId: string;
    query: string;
    limit: number;
    offset: number;
  }, actor?: User): import('../../shared/locations').LocationInventory {
    if (actor) requireLocation(actor, input.locationId);
    this.location(input.locationId);
    const pattern = `%${normalizeSearch(input.query).replace(/[\\%_]/g, (value) => `\\${value}`)}%`;
    const where =
      "p.active=1 AND p.track_stock=1 AND p.stock_initialized=1 AND (p.search_name LIKE ? ESCAPE '\\' OR bocha_search(p.sku) LIKE ? ESCAPE '\\' OR p.barcode LIKE ? ESCAPE '\\' OR p.internal_barcode LIKE ? ESCAPE '\\')";
    const total = (
      this.db
        .prepare(`SELECT COUNT(*) total FROM products p WHERE ${where}`)
        .get(pattern, pattern, pattern, pattern) as { total: number }
    ).total;
    const items = this.db
      .prepare(
        `SELECT p.id AS productId,p.name,p.sku,p.barcode,p.sale_unit AS unit,COALESCE(b.quantity_base,0) AS quantityBase FROM products p LEFT JOIN location_inventory_balances b ON b.product_id=p.id AND b.location_id=? WHERE ${where} ORDER BY p.search_name,p.id LIMIT ? OFFSET ?`,
      )
      .all(
        input.locationId,
        pattern,
        pattern,
        pattern,
        pattern,
        input.limit,
        input.offset,
      ) as import('../../shared/locations').LocationInventory['items'];
    return { total, items };
  }

  listLocations(actor?: User): Location[] {
    return (
      this.db
        .prepare(
          'SELECT id,name,code,active,is_default AS isDefault,revision,kind,requests_enabled AS requestsEnabled FROM locations ORDER BY is_default DESC,name',
        )
        .all() as (Omit<Location, 'active' | 'isDefault' | 'requestsEnabled'> & {
        active: number;
        isDefault: number;
        requestsEnabled: number;
      })[]
    ).map((row) => ({
      ...row,
      active: Boolean(row.active),
      isDefault: Boolean(row.isDefault),
      requestsEnabled: Boolean(row.requestsEnabled),
      ...(actor ? { canOperate: mayOperateLocation(actor, row.id) } : {}),
    }));
  }

  summary(input: LocationSummaryRequest): LocationSummary {
    const rows = this.db
      .prepare(
        `WITH margin_lines AS (
        SELECT s.location_id,i.net_cents AS net,i.cost_cents AS cost
        FROM sale_order_items i JOIN sale_orders s ON s.id=i.sale_id
        WHERE s.local_month=@month AND s.status='COMPLETED'
        UNION ALL
        SELECT s.location_id,-i.net_cents,-i.cost_cents
        FROM sale_return_items i JOIN sale_returns r ON r.id=i.return_id
        JOIN sale_orders s ON s.id=r.sale_id WHERE r.local_month=@month AND r.status='CONFIRMED'
      ), margins AS (
        SELECT location_id,SUM(CASE WHEN cost IS NOT NULL THEN net-cost ELSE 0 END) margin,
        COUNT(CASE WHEN cost IS NULL THEN 1 END) missing_cost FROM margin_lines GROUP BY location_id
      ), waste AS (
        SELECT m.location_id,SUM(CASE WHEN p.sale_unit='UNIT' THEN -m.delta_base ELSE 0 END) waste_units,
        SUM(CASE WHEN p.sale_unit='KG' THEN -m.delta_base ELSE 0 END) waste_grams
        FROM stock_movements m JOIN products p ON p.id=m.product_id
        WHERE m.kind='WASTE' AND m.business_date>=@month||'-01' AND m.business_date<date(@month||'-01','+1 month')
        GROUP BY m.location_id
      ), attributed_expenses AS (
        SELECT location_id,SUM(amount_cents) expenses FROM expenses WHERE status='POSTED'
          AND business_date>=@month||'-01' AND business_date<date(@month||'-01','+1 month') GROUP BY location_id
      ), shifts AS (
        SELECT location_id,SUM(difference_cents) cash_difference,COUNT(*) closed_shifts FROM register_shifts
        WHERE status='CLOSED' AND strftime('%Y-%m',closed_at_utc,'-3 hours')=@month GROUP BY location_id
      )
      SELECT l.id,l.name,l.active,l.kind,m.margin,m.missing_cost,w.waste_units,w.waste_grams,
      c.cash_difference,c.closed_shifts,e.expenses, EXISTS(SELECT 1 FROM terminal_locations tl JOIN terminals t ON t.id=tl.terminal_id WHERE tl.location_id=l.id AND t.active=1) hasTerminal,
      COALESCE((SELECT SUM(CASE WHEN s.status='COMPLETED' THEN s.total_cents ELSE 0 END) FROM sale_orders s WHERE s.location_id=l.id AND s.local_month=@month),0)-
      COALESCE((SELECT SUM(r.total_cents) FROM sale_returns r JOIN sale_orders s ON s.id=r.sale_id WHERE r.status='CONFIRMED' AND s.location_id=l.id AND r.local_month=@month),0) net,
      COALESCE((SELECT COUNT(*) FROM sale_orders s WHERE s.location_id=l.id AND s.local_month=@month AND s.status='COMPLETED'),0) sales,
      COALESCE((SELECT SUM(CASE WHEN p.sale_unit='UNIT' THEN b.quantity_base ELSE 0 END) FROM location_inventory_balances b JOIN products p ON p.id=b.product_id WHERE b.location_id=l.id AND p.active=1 AND p.track_stock=1),0) units,
      COALESCE((SELECT SUM(CASE WHEN p.sale_unit='KG' THEN b.quantity_base ELSE 0 END) FROM location_inventory_balances b JOIN products p ON p.id=b.product_id WHERE b.location_id=l.id AND p.active=1 AND p.track_stock=1),0) grams,
      COALESCE((SELECT COUNT(*) FROM location_inventory_balances b JOIN products p ON p.id=b.product_id WHERE b.location_id=l.id AND p.active=1 AND p.track_stock=1 AND p.stock_initialized=1 AND b.quantity_base<=p.min_stock_base),0) low,
      COALESCE((SELECT COUNT(*) FROM stock_transfers t WHERE t.from_location_id=l.id AND t.status='IN_TRANSIT'),0) outgoing,
      COALESCE((SELECT COUNT(*) FROM stock_transfers t WHERE t.to_location_id=l.id AND t.status='IN_TRANSIT'),0) incoming
      FROM locations l LEFT JOIN margins m ON m.location_id=l.id LEFT JOIN waste w ON w.location_id=l.id
      LEFT JOIN shifts c ON c.location_id=l.id LEFT JOIN attributed_expenses e ON e.location_id=l.id ORDER BY l.is_default DESC,l.name`,
      )
      .safeIntegers(true)
      .all({ month: input.month }) as Record<string, bigint | string>[];
    const integer = (value: bigint | string | undefined) => {
      const number = Number(value ?? 0);
      if (!Number.isSafeInteger(number))
        throw new DomainError('VALIDATION', 'El resumen supera el rango permitido.');
      return number;
    };
    const locations = rows.map((row) => {
      const netCents = integer(row.net),
        saleCount = integer(row.sales);
      return {
        id: String(row.id),
        name: String(row.name),
        active: Boolean(integer(row.active)),
        kind: String(row.kind) as Location['kind'],
        marginCents: integer(row.margin),
        missingCostLines: integer(row.missing_cost),
        wasteUnits: integer(row.waste_units),
        wasteGrams: integer(row.waste_grams),
        cashDifferenceCents: integer(row.cash_difference),
        closedShiftCount: integer(row.closed_shifts),
        expensesCents: integer(row.expenses),
        estimatedResultCents: integer(row.margin) - integer(row.expenses),
        hasTerminal: Boolean(integer(row.hasTerminal)),
        netCents,
        saleCount,
        averageCents: saleCount ? Math.round(netCents / saleCount) : 0,
        quantityUnits: integer(row.units),
        quantityGrams: integer(row.grams),
        lowStockCount: integer(row.low),
        outgoingTransfers: integer(row.outgoing),
        incomingTransfers: integer(row.incoming),
      };
    });
    const netCents = locations.reduce((sum, row) => sum + row.netCents, 0),
      saleCount = locations.reduce((sum, row) => sum + row.saleCount, 0);
    const performanceKeys = ['marginCents', 'missingCostLines', 'wasteUnits', 'wasteGrams',
      'cashDifferenceCents', 'closedShiftCount', 'expensesCents', 'estimatedResultCents'] as const;
    const performance = Object.fromEntries(
      performanceKeys.map((key) => [key, locations.reduce((sum, location) => sum + location[key], 0)]),
    ) as unknown as LocationPerformance;
    const unattributed = this.db.prepare(
      `SELECT COUNT(*) n,COALESCE(SUM(difference_cents),0) difference FROM register_shifts
      WHERE location_id IS NULL AND status='CLOSED' AND strftime('%Y-%m',closed_at_utc,'-3 hours')=?`,
    ).get(input.month) as { n: number; difference: number };
    const generalExpenses = (this.db.prepare(
      `SELECT COALESCE(SUM(amount_cents),0) cents FROM expenses WHERE location_id IS NULL AND status='POSTED'
        AND business_date>=@month||'-01' AND business_date<date(@month||'-01','+1 month')`,
    ).get({ month: input.month }) as { cents: number }).cents;
    return {
      month: input.month,
      generalExpensesCents: generalExpenses,
      unattributedClosedShifts: unattributed.n,
      total: {
        ...performance,
        expensesCents: performance.expensesCents + generalExpenses,
        estimatedResultCents: performance.estimatedResultCents - generalExpenses,
        closedShiftCount: performance.closedShiftCount + unattributed.n,
        cashDifferenceCents: performance.cashDifferenceCents + unattributed.difference,
        netCents,
        saleCount,
        averageCents: saleCount ? Math.round(netCents / saleCount) : 0,
        lowStockCount: locations.reduce((sum, row) => sum + row.lowStockCount, 0),
        inTransitCount: (
          this.db
            .prepare("SELECT COUNT(*) n FROM stock_transfers WHERE status='IN_TRANSIT'")
            .get() as { n: number }
        ).n,
      },
      locations,
    };
  }

  saveLocation(raw: LocationSaveInput): Location {
    const input = LocationSaveSchema.parse(raw);
    const current = input.id ? this.location(input.id) : undefined;
    const kind = input.kind ?? current?.kind ?? 'STORE';
    const requestsEnabled = kind === 'STORE' && (input.requestsEnabled ?? current?.requestsEnabled ?? false);
    const now = new Date().toISOString();
    if (!current) {
      const id = randomUUID();
      try {
        this.db
          .prepare(
            'INSERT INTO locations(id,name,code,active,is_default,revision,created_at_utc,updated_at_utc,kind,requests_enabled) VALUES (?,?,?,?,0,1,?,?,?,?)',
          )
          .run(id, input.name, input.code, Number(input.active), now, now, kind, Number(requestsEnabled));
      } catch {
        throw new DomainError('VALIDATION', 'Ya existe una ubicación con ese nombre o código.');
      }
      return this.location(id);
    }
    if (!input.expectedRevision || input.expectedRevision !== current.revision)
      throw new DomainError(
        'REVISION_CONFLICT',
        'La ubicación cambió. Actualizá antes de guardar.',
      );
    if (current.isDefault && !input.active)
      throw new DomainError('VALIDATION', 'La ubicación principal debe permanecer activa.');
    if (kind === 'WAREHOUSE' && this.db.prepare('SELECT 1 FROM terminal_locations WHERE location_id=?').get(current.id))
      throw new DomainError('VALIDATION', 'Reasigná las cajas de esta ubicación antes de convertirla en depósito.');
    if (!input.active || kind !== current.kind) {
      const pending = this.db.prepare(
        `SELECT 1 FROM stock_transfer_requests r
        WHERE (r.from_location_id=@id OR r.to_location_id=@id) AND
        ((r.closed_at_utc IS NULL AND EXISTS(SELECT 1 FROM stock_transfer_request_balances b
        WHERE b.request_id=r.id AND b.covered_base<b.requested_base))
        OR EXISTS(SELECT 1 FROM stock_transfers t WHERE t.request_id=r.id AND t.status='IN_TRANSIT')) LIMIT 1`,
      ).get({ id: current.id });
      if (pending) throw new DomainError('VALIDATION', 'Resolvé los pedidos internos pendientes antes de cambiar la ubicación.');
    }
    try {
      const changed = this.db
        .prepare(
          'UPDATE locations SET name=?,code=?,active=?,revision=revision+1,updated_at_utc=?,kind=?,requests_enabled=? WHERE id=? AND revision=?',
        )
        .run(input.name, input.code, Number(input.active), now, kind, Number(requestsEnabled), current.id, input.expectedRevision);
      if (!changed.changes)
        throw new DomainError(
          'REVISION_CONFLICT',
          'La ubicación cambió. Actualizá antes de guardar.',
        );
    } catch (error) {
      if (error instanceof DomainError) throw error;
      throw new DomainError('VALIDATION', 'Ya existe una ubicación con ese nombre o código.');
    }
    return this.location(current.id);
  }

  assignTerminal(raw: unknown): Location {
    const input = TerminalLocationSchema.parse(raw);
    const location = this.location(input.locationId);
    if (!location.active) throw new DomainError('INACTIVE', 'La ubicación está inactiva.');
    if (location.kind === 'WAREHOUSE')
      throw new DomainError('VALIDATION', 'Asigná la caja a un local de venta.');
    if (this.db.prepare("SELECT 1 FROM register_shifts WHERE terminal_id=? AND status='OPEN' AND location_id IS NOT ?").get(input.terminalId, location.id))
      throw new DomainError('VALIDATION', 'Cerrá el turno antes de cambiar la ubicación de la caja.');
    const terminal = this.db
      .prepare('SELECT id FROM terminals WHERE id=? AND active=1')
      .get(input.terminalId);
    if (!terminal) throw new DomainError('NOT_FOUND', 'No se encontró la terminal activa.');
    this.db
      .prepare(
        'INSERT INTO terminal_locations(terminal_id,location_id,updated_at_utc) VALUES (?,?,?) ON CONFLICT(terminal_id) DO UPDATE SET location_id=excluded.location_id,updated_at_utc=excluded.updated_at_utc',
      )
      .run(input.terminalId, input.locationId, new Date().toISOString());
    return location;
  }

  dispatch(raw: TransferDispatchInput, actor: User): StockTransfer {
    const input = TransferDispatchSchema.parse(raw);
    requireLocation(actor, input.fromLocationId);
    const payloadHash = hash(input);
    const replay = this.replay(input.operationKey, payloadHash);
    if (replay) return replay;
    const work = () => {
      const second = this.replay(input.operationKey, payloadHash);
      if (second) return second;
      new PeriodLockService(this.db).assertOpen(currentBusinessDate());
      const from = this.location(input.fromLocationId);
      const to = this.location(input.toLocationId);
      if (!from.active || !to.active)
        throw new DomainError('INACTIVE', 'Origen y destino deben estar activos.');
      if (input.requestId) {
        const request = this.requestDetail(input.requestId);
        if (request.closedAt || request.fromLocationId !== from.id || request.toLocationId !== to.id)
          throw new DomainError('VALIDATION', 'El traslado no corresponde a un pedido interno abierto.');
        if (input.items.some((item) => item.quantityBase > (request.pendingBaseByProduct[item.productId] ?? 0)))
          throw new DomainError('VALIDATION', 'La cantidad a enviar supera el pendiente del pedido.');
      }
      const now = new Date().toISOString();
      const transferId = randomUUID();
      const number = (
        this.db.prepare('SELECT COALESCE(MAX(number),0)+1 n FROM stock_transfers').get() as {
          n: number;
        }
      ).n;
      this.db
        .prepare(
          "INSERT INTO stock_transfers(id,number,from_location_id,to_location_id,status,note,dispatched_by,dispatched_by_name,dispatched_at_utc,revision,request_id) VALUES (?,?,?,?,'IN_TRANSIT',?,?,?,?,1,?)",
        )
        .run(transferId, number, from.id, to.id, input.note, actor.id, actor.name, now, input.requestId ?? null);
      for (const line of input.items) {
        const product = this.catalog.get(line.productId);
        if (!product.trackStock || !product.stockInitialized)
          throw new DomainError(
            'VALIDATION',
            `${product.name} necesita un conteo de stock antes de trasladarse.`,
          );
        const balance = this.ledger.balance(product.id, from.id);
        const available = balance?.quantity_base ?? 0;
        if (available < line.quantityBase)
          throw new DomainError(
            'INSUFFICIENT_STOCK',
            `No hay stock suficiente de ${product.name} en ${from.name}.`,
          );
        const itemId = randomUUID();
        const cost = this.db
          .prepare(
            'SELECT method,rate_micros_per_base rate FROM product_cost_states WHERE product_id=?',
          )
          .get(product.id) as { method: string; rate: number } | undefined;
        this.db
          .prepare(
            'INSERT INTO stock_transfer_items(id,transfer_id,product_id,sku,product_name,unit,dispatched_base,cost_method,cost_rate_micros_per_base) VALUES (?,?,?,?,?,?,?,?,?)',
          )
          .run(
            itemId,
            transferId,
            product.id,
            product.sku,
            product.name,
            product.saleUnit,
            line.quantityBase,
            cost?.method ?? null,
            cost?.rate ?? null,
          );
        this.dispatchLots(itemId, product.id, from.id, line.quantityBase);
        const next = available - line.quantityBase;
        this.ledger.appendWithinTransaction({
          productId: product.id,
          locationId: from.id,
          deltaBase: -line.quantityBase,
          nextBase: next,
          revision: (balance?.revision ?? 0) + 1,
          kind: 'ADJUSTMENT',
          reason: `Traslado N.º ${number} despachado`,
          operationKey: `${input.operationKey}:${product.id}:OUT`,
          hash: payloadHash,
          result: {
            productId: product.id,
            name: product.name,
            sku: product.sku,
            barcode: product.barcode,
            unit: product.saleUnit,
            quantityBase: next,
            minStockBase: product.minStockBase,
            initialized: true,
            trackStock: true,
            active: product.active,
            revision: (balance?.revision ?? 0) + 1,
            productRevision: product.revision,
            state: stockState(true, true, next, product.minStockBase),
          },
          transferId,
          transferItemId: itemId,
          timestamp: now,
        });
      }
      const result = this.detail(transferId);
      this.event(transferId, 'DISPATCHED', input.operationKey, payloadHash, result, actor, now);
      return result;
    };
    return this.db.inTransaction ? work() : this.db.transaction(work).immediate();
  }

  receive(raw: TransferReceiveInput, actor: User): StockTransfer {
    const input = TransferReceiveSchema.parse(raw);
    requireLocation(actor, this.detail(input.transferId).toLocationId);
    const payloadHash = hash(input);
    const replay = this.replay(input.operationKey, payloadHash);
    if (replay) return replay;
    const work = () => {
      const second = this.replay(input.operationKey, payloadHash);
      if (second) return second;
      new PeriodLockService(this.db).assertOpen(currentBusinessDate());
      const transfer = this.detail(input.transferId);
      if (transfer.status !== 'IN_TRANSIT')
        throw new DomainError('REVISION_CONFLICT', 'El traslado ya no está en tránsito.');
      if (
        input.items.length !== transfer.items.length ||
        new Set(input.items.map((i) => i.productId)).size !== input.items.length
      )
        throw new DomainError(
          'VALIDATION',
          'Informá la recepción de todos los productos una sola vez.',
        );
      const now = new Date().toISOString();
      for (const item of transfer.items) {
        const received = input.items.find((line) => line.productId === item.productId);
        if (!received) throw new DomainError('VALIDATION', `Falta confirmar ${item.productName}.`);
        if (received.receivedBase > item.dispatchedBase)
          throw new DomainError(
            'VALIDATION',
            `La cantidad recibida de ${item.productName} supera la despachada.`,
          );
        const product = this.catalog.get(item.productId);
        const balance = this.ledger.balance(item.productId, transfer.toLocationId);
        const next = (balance?.quantity_base ?? 0) + received.receivedBase;
        this.db
          .prepare('UPDATE stock_transfer_items SET received_base=?,difference_base=? WHERE id=?')
          .run(received.receivedBase, item.dispatchedBase - received.receivedBase, item.id);
        this.receiveLots(item.id, transfer.toLocationId, received.receivedBase);
        if (received.receivedBase > 0)
          this.ledger.appendWithinTransaction({
            productId: item.productId,
            locationId: transfer.toLocationId,
            deltaBase: received.receivedBase,
            nextBase: next,
            revision: (balance?.revision ?? 0) + 1,
            kind: 'ADJUSTMENT',
            reason: `Traslado N.º ${transfer.number} recibido`,
            operationKey: `${input.operationKey}:${item.productId}:IN`,
            hash: payloadHash,
            result: {
              productId: product.id,
              name: product.name,
              sku: product.sku,
              barcode: product.barcode,
              unit: product.saleUnit,
              quantityBase: next,
              minStockBase: product.minStockBase,
              initialized: true,
              trackStock: true,
              active: product.active,
              revision: (balance?.revision ?? 0) + 1,
              productRevision: product.revision,
              state: stockState(true, true, next, product.minStockBase),
            },
            transferId: transfer.id,
            transferItemId: item.id,
            timestamp: now,
          });
      }
      this.db
        .prepare(
          "UPDATE stock_transfers SET status='RECEIVED',received_by=?,received_by_name=?,received_at_utc=?,revision=revision+1 WHERE id=? AND status='IN_TRANSIT'",
        )
        .run(actor.id, actor.name, now, transfer.id);
      const result = this.detail(transfer.id);
      this.event(transfer.id, 'RECEIVED', input.operationKey, payloadHash, result, actor, now);
      return result;
    };
    return this.db.inTransaction ? work() : this.db.transaction(work).immediate();
  }

  cancel(raw: TransferCancelInput, actor: User): StockTransfer {
    const input = TransferCancelSchema.parse(raw);
    requireLocation(actor, this.detail(input.transferId).fromLocationId);
    const payloadHash = hash(input);
    const replay = this.replay(input.operationKey, payloadHash);
    if (replay) return replay;
    const work = () => {
      const second = this.replay(input.operationKey, payloadHash);
      if (second) return second;
      new PeriodLockService(this.db).assertOpen(currentBusinessDate());
      const transfer = this.detail(input.transferId);
      if (transfer.status !== 'IN_TRANSIT')
        throw new DomainError(
          'REVISION_CONFLICT',
          'Solo se puede cancelar mercadería que sigue en tránsito.',
        );
      const now = new Date().toISOString();
      for (const item of transfer.items) {
        const product = this.catalog.get(item.productId);
        const balance = this.ledger.balance(item.productId, transfer.fromLocationId);
        const next = (balance?.quantity_base ?? 0) + item.dispatchedBase;
        this.restoreLots(item.id, transfer.fromLocationId);
        this.ledger.appendWithinTransaction({
          productId: item.productId,
          locationId: transfer.fromLocationId,
          deltaBase: item.dispatchedBase,
          nextBase: next,
          revision: (balance?.revision ?? 0) + 1,
          kind: 'ADJUSTMENT',
          reason: `Traslado N.º ${transfer.number} cancelado: ${input.reason}`,
          operationKey: `${input.operationKey}:${item.productId}:RESTORE`,
          hash: payloadHash,
          result: {
            productId: product.id,
            name: product.name,
            sku: product.sku,
            barcode: product.barcode,
            unit: product.saleUnit,
            quantityBase: next,
            minStockBase: product.minStockBase,
            initialized: true,
            trackStock: true,
            active: product.active,
            revision: (balance?.revision ?? 0) + 1,
            productRevision: product.revision,
            state: stockState(true, true, next, product.minStockBase),
          },
          transferId: transfer.id,
          transferItemId: item.id,
          timestamp: now,
        });
      }
      this.db
        .prepare(
          "UPDATE stock_transfers SET status='CANCELLED',cancelled_by=?,cancelled_by_name=?,cancelled_at_utc=?,cancel_reason=?,revision=revision+1 WHERE id=? AND status='IN_TRANSIT'",
        )
        .run(actor.id, actor.name, now, input.reason, transfer.id);
      const result = this.detail(transfer.id);
      this.event(transfer.id, 'CANCELLED', input.operationKey, payloadHash, result, actor, now);
      return result;
    };
    return this.db.inTransaction ? work() : this.db.transaction(work).immediate();
  }

  createRequest(raw: unknown, actor: User): StockTransferRequest {
    const input = TransferRequestSchema.parse(raw);
    requireLocation(actor, input.toLocationId);
    const payloadHash = hash(input);
    const work = () => {
      const prior = this.db.prepare(
        'SELECT id,payload_hash FROM stock_transfer_requests WHERE operation_key=?',
      ).get(input.operationKey) as { id: string; payload_hash: string } | undefined;
      if (prior) {
        if (prior.payload_hash !== payloadHash)
          throw new DomainError('IDEMPOTENCY_CONFLICT', 'Ya existe otro pedido con esta clave.');
        return this.requestDetail(prior.id);
      }
      const warehouse = this.location(input.fromLocationId);
      const store = this.location(input.toLocationId);
      if (warehouse.kind !== 'WAREHOUSE' || !warehouse.active || store.kind !== 'STORE' || !store.active || !store.requestsEnabled)
        throw new DomainError('VALIDATION', 'Elegí un depósito activo y un local habilitado para pedir mercadería.');
      const id = randomUUID();
      this.db.prepare(
        `INSERT INTO stock_transfer_requests
        (id,number,operation_key,payload_hash,from_location_id,to_location_id,note,created_by,created_at_utc)
        VALUES (?,(SELECT COALESCE(MAX(number),0)+1 FROM stock_transfer_requests),?,?,?,?,?,?,?)`,
      ).run(id, input.operationKey, payloadHash, warehouse.id, store.id, input.note, actor.id, new Date().toISOString());
      const insertLine = this.db.prepare(
        'INSERT INTO stock_transfer_request_lines VALUES (?,?,?,?,?)',
      );
      for (const line of input.items) {
        const product = this.catalog.get(line.productId);
        if (!product.trackStock || !product.active)
          throw new DomainError('VALIDATION', 'Elegí productos activos con control de stock.');
        insertLine.run(id, product.id, product.name, product.saleUnit, line.quantityBase);
      }
      return this.requestDetail(id);
    };
    return this.db.inTransaction ? work() : this.db.transaction(work).immediate();
  }

  listRequests(actor: User): StockTransferRequest[] {
    const scope = this.transferScope(actor);
    const rows = this.db.prepare(`SELECT id FROM stock_transfer_requests WHERE ${scope.sql} ORDER BY number DESC LIMIT 100`)
      .all(scope.parameters) as { id: string }[];
    return rows.map(({ id }) => this.requestDetail(id));
  }

  closeRequest(raw: unknown, actor: User): StockTransferRequest {
    const input = TransferRequestCloseSchema.parse(raw);
    const request = this.requestDetail(input.requestId);
    if (!mayOperateLocation(actor, request.fromLocationId)) requireLocation(actor, request.toLocationId);
    this.db.prepare(
      'UPDATE stock_transfer_requests SET closed_at_utc=?,closed_by=?,close_reason=? WHERE id=? AND closed_at_utc IS NULL',
    ).run(new Date().toISOString(), actor.id, input.reason, input.requestId);
    return this.requestDetail(input.requestId);
  }

  requestDetail(id: string): StockTransferRequest {
    const request = this.db.prepare(
      `SELECT r.id,r.number,r.from_location_id AS fromLocationId,f.name AS fromLocationName,
       r.to_location_id AS toLocationId,d.name AS toLocationName,r.note,r.created_at_utc AS createdAt,
       r.closed_at_utc AS closedAt,r.close_reason AS closeReason
       FROM stock_transfer_requests r JOIN locations f ON f.id=r.from_location_id
       JOIN locations d ON d.id=r.to_location_id WHERE r.id=?`,
    ).get(id) as Omit<StockTransferRequest,'lines' | 'transfers' | 'pendingBaseByProduct'> | undefined;
    if (!request) throw new DomainError('NOT_FOUND', 'No se encontró el pedido interno.');
    const lines = this.db.prepare(
      `SELECT product_id AS productId,product_name AS productName,unit,requested_base AS requestedBase,
        dispatched_base AS dispatchedBase,covered_base AS coveredBase
        FROM stock_transfer_request_balances WHERE request_id=? ORDER BY product_name,product_id`,
    ).all(id) as StockTransferRequest['lines'];
    const transfers = this.db.prepare(
      'SELECT id,number,status FROM stock_transfers WHERE request_id=? ORDER BY number',
    ).all(id) as StockTransferRequest['transfers'];
    return {
      ...request,
      lines,
      transfers,
      pendingBaseByProduct: Object.fromEntries(lines.map((line) => [line.productId, line.requestedBase - line.coveredBase])),
    };
  }

  private transferScope(actor?: User): { sql: string; parameters: Record<string, string> } {
    if (!actor || ['OWNER','ADMIN'].includes(actor.role) || !actor.locationIds?.length)
      return { sql: '1=1', parameters: {} };
    return {
      sql: '(from_location_id IN (SELECT value FROM json_each(@locations)) OR to_location_id IN (SELECT value FROM json_each(@locations)))',
      parameters: { locations: JSON.stringify(actor.locationIds) },
    };
  }

  listTransfers(raw: unknown, actor?: User): StockTransfer[] {
    const input = TransferListSchema.parse(raw);
    const scope = this.transferScope(actor);
    const where = input.status === 'ALL' ? scope.sql : `${scope.sql} AND status=@status`;
    const rows = this.db
      .prepare(`SELECT id FROM stock_transfers WHERE ${where} ORDER BY number DESC LIMIT @limit`)
      .all({ ...scope.parameters, ...(input.status === 'ALL' ? {} : { status: input.status }), limit: input.limit }) as {
      id: string;
    }[];
    return rows.map((row) => this.detail(row.id));
  }

  detail(id: string, actor?: User): StockTransfer {
    const row = this.db
      .prepare(
        `SELECT t.*,f.name from_name,d.name to_name FROM stock_transfers t JOIN locations f ON f.id=t.from_location_id JOIN locations d ON d.id=t.to_location_id WHERE t.id=?`,
      )
      .get(id) as Record<string, unknown> | undefined;
    if (!row) throw new DomainError('NOT_FOUND', 'No se encontró el traslado.');
    if (actor && !mayOperateLocation(actor, row.from_location_id as string))
      requireLocation(actor, row.to_location_id as string);
    const items = (
      this.db
        .prepare(
          'SELECT id,product_id,sku,product_name,unit,dispatched_base,received_base,difference_base,cost_method,cost_rate_micros_per_base FROM stock_transfer_items WHERE transfer_id=? ORDER BY product_name,id',
        )
        .all(id) as Record<string, unknown>[]
    ).map((item) => ({
      id: item.id as string,
      productId: item.product_id as string,
      sku: item.sku as string,
      productName: item.product_name as string,
      unit: item.unit as 'UNIT' | 'KG',
      dispatchedBase: item.dispatched_base as number,
      receivedBase: item.received_base as number | null,
      differenceBase: item.difference_base as number | null,
      costMethod: item.cost_method as string | null,
      costRateMicrosPerBase: item.cost_rate_micros_per_base as number | null,
    }));
    return {
      id: row.id as string,
      number: row.number as number,
      ...(row.request_id ? { requestId: row.request_id as string } : {}),
      fromLocationId: row.from_location_id as string,
      fromLocationName: row.from_name as string,
      toLocationId: row.to_location_id as string,
      toLocationName: row.to_name as string,
      status: row.status as StockTransfer['status'],
      note: row.note as string,
      dispatchedByName: row.dispatched_by_name as string,
      dispatchedAt: row.dispatched_at_utc as string,
      receivedByName: row.received_by_name as string | null,
      receivedAt: row.received_at_utc as string | null,
      cancelledByName: row.cancelled_by_name as string | null,
      cancelledAt: row.cancelled_at_utc as string | null,
      cancelReason: row.cancel_reason as string | null,
      revision: row.revision as number,
      items,
    };
  }

  private location(id: string): Location {
    const row = this.db
      .prepare(
        'SELECT id,name,code,active,is_default AS isDefault,revision,kind,requests_enabled AS requestsEnabled FROM locations WHERE id=?',
      )
      .get(id) as
      | (Omit<Location, 'active' | 'isDefault' | 'requestsEnabled'> & {
          active: number;
          isDefault: number;
        requestsEnabled: number;
        })
      | undefined;
    if (!row) throw new DomainError('NOT_FOUND', 'No se encontró la ubicación.');
    return {
      ...row,
      active: Boolean(row.active),
      isDefault: Boolean(row.isDefault),
      requestsEnabled: Boolean(row.requestsEnabled),
    };
  }
  private replay(key: string, payloadHash: string): StockTransfer | undefined {
    const row = this.db
      .prepare('SELECT payload_hash,result_json FROM stock_transfer_events WHERE operation_key=?')
      .get(key) as { payload_hash: string; result_json: string } | undefined;
    if (!row) return;
    if (row.payload_hash !== payloadHash)
      throw new DomainError(
        'IDEMPOTENCY_CONFLICT',
        'La clave ya corresponde a otra operación de traslado.',
      );
    return JSON.parse(row.result_json) as StockTransfer;
  }
  private event(
    transferId: string,
    kind: 'DISPATCHED' | 'RECEIVED' | 'CANCELLED',
    key: string,
    payloadHash: string,
    result: StockTransfer,
    actor: User,
    now: string,
  ) {
    this.db
      .prepare(
        'INSERT INTO stock_transfer_events(id,transfer_id,kind,operation_key,payload_hash,result_json,actor_user_id,actor_name,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?)',
      )
      .run(
        randomUUID(),
        transferId,
        kind,
        key,
        payloadHash,
        JSON.stringify(result),
        actor.id,
        actor.name,
        now,
      );
  }
  private changeLot(locationId: string, lotId: string, delta: number) {
    const row = this.db
      .prepare(
        'SELECT quantity_base,revision FROM location_lot_balances WHERE location_id=? AND lot_id=?',
      )
      .get(locationId, lotId) as { quantity_base: number; revision: number } | undefined;
    const next = (row?.quantity_base ?? 0) + delta;
    if (next < 0)
      throw new DomainError(
        'INSUFFICIENT_STOCK',
        'No hay cantidad suficiente del lote en el origen.',
      );
    this.db
      .prepare(
        'INSERT INTO location_lot_balances(location_id,lot_id,quantity_base,revision) VALUES (?,?,?,?) ON CONFLICT(location_id,lot_id) DO UPDATE SET quantity_base=excluded.quantity_base,revision=excluded.revision',
      )
      .run(locationId, lotId, next, (row?.revision ?? 0) + 1);
  }
  private dispatchLots(itemId: string, productId: string, locationId: string, quantity: number) {
    const enabled = this.db
      .prepare('SELECT enabled,reconciled FROM lot_product_settings WHERE product_id=?')
      .get(productId) as { enabled: number; reconciled: number } | undefined;
    if (!enabled?.enabled) return;
    if (!enabled.reconciled)
      throw new DomainError(
        'VALIDATION',
        'Distribuí los lotes actuales antes de trasladar el producto.',
      );
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Argentina/Buenos_Aires',
    }).format(new Date());
    const lots = this.db
      .prepare(
        `SELECT l.id,lb.quantity_base ${this.hasReservations ? '- COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.location_id=lb.location_id AND r.lot_id=l.id),0)' : ''} AS quantity_base FROM inventory_lots l JOIN location_lot_balances lb ON lb.lot_id=l.id AND lb.location_id=? WHERE l.product_id=? AND l.status='ACTIVE' AND lb.quantity_base>0 AND (l.expires_on IS NULL OR l.expires_on>=?) ORDER BY l.expires_on IS NULL,l.expires_on,l.created_at_utc,l.id`,
      )
      .all(locationId, productId, today) as {
      id: string;
      quantity_base: number;
    }[];
    if (lots.reduce((sum, lot) => sum + Math.max(0, lot.quantity_base), 0) < quantity)
      throw new DomainError(
        'INSUFFICIENT_STOCK',
        'No hay lotes disponibles suficientes en el origen.',
      );
    let remaining = quantity;
    for (const lot of lots) {
      if (!remaining) break;
      const moved = Math.min(remaining, Math.max(0, lot.quantity_base));
      if (!moved) continue;
      this.changeLot(locationId, lot.id, -moved);
      this.db
        .prepare(
          'INSERT INTO stock_transfer_item_lots(transfer_item_id,lot_id,dispatched_base) VALUES (?,?,?)',
        )
        .run(itemId, lot.id, moved);
      remaining -= moved;
    }
  }
  private receiveLots(itemId: string, locationId: string, received: number) {
    const rows = this.db
      .prepare(
        'SELECT lot_id,dispatched_base FROM stock_transfer_item_lots WHERE transfer_item_id=? ORDER BY rowid',
      )
      .all(itemId) as { lot_id: string; dispatched_base: number }[];
    let remaining = received;
    for (const row of rows) {
      const amount = Math.min(remaining, row.dispatched_base);
      const loss = row.dispatched_base - amount;
      this.db
        .prepare(
          'UPDATE stock_transfer_item_lots SET received_base=? WHERE transfer_item_id=? AND lot_id=?',
        )
        .run(amount, itemId, row.lot_id);
      if (amount) this.changeLot(locationId, row.lot_id, amount);
      if (loss)
        this.db
          .prepare(
            'UPDATE inventory_lots SET quantity_base=quantity_base-?,revision=revision+1,updated_at_utc=? WHERE id=? AND quantity_base>=?',
          )
          .run(loss, new Date().toISOString(), row.lot_id, loss);
      remaining -= amount;
    }
  }
  private restoreLots(itemId: string, locationId: string) {
    const rows = this.db
      .prepare(
        'SELECT lot_id,dispatched_base FROM stock_transfer_item_lots WHERE transfer_item_id=?',
      )
      .all(itemId) as { lot_id: string; dispatched_base: number }[];
    for (const row of rows) this.changeLot(locationId, row.lot_id, row.dispatched_base);
  }
}
