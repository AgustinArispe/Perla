import { mkdtempSync, rmSync, rmdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { CommercialOrderService } from '../../src/worker/commercial-orders/service';
import { DraftReservations } from '../../src/worker/commercial-orders/reservations';
import { StockRepository } from '../../src/worker/stock/repository';
import { StockService } from '../../src/worker/stock/service';
import { LotService } from '../../src/worker/lots/service';
import { SalesService } from '../../src/worker/sales/service';
import { DraftRepository } from '../../src/worker/drafts';
import { LocationTransferService } from '../../src/worker/locations/service';

test('dos pedidos no pueden reservar más que el stock disponible', () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-reservations-'));
  const path = join(directory, 'test.sqlite');
  const db = openDatabase(path);
  let other: ReturnType<typeof openDatabase> | undefined;
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const p = new CatalogRepository(db).save({
      sku: 'RES1',
      barcode: null,
      name: 'Producto',
      saleUnit: 'UNIT',
      priceCents: 100,
      category: null,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    const locationId = '00000000-0000-4000-8000-000000000022';
    db.prepare('UPDATE products SET stock_initialized=1 WHERE id=?').run(p.id);
    db.prepare(
      'INSERT INTO location_inventory_balances(location_id,product_id,quantity_base,revision) VALUES (?,?,10,1)',
    ).run(locationId, p.id);
    db.prepare(
      'INSERT INTO inventory_balances(product_id,quantity_base,revision) VALUES (?,10,1)',
    ).run(p.id);
    const orders = new CommercialOrderService(db, () => '2026-10-31');
    const make = () => {
      const q = orders.createQuote(
        {
          operationKey: randomUUID(),
          customerId: null,
          validUntil: '2099-12-31',
          lines: [{ productId: p.id, quantityBase: 6, unitPriceCents: 100 }],
        },
        owner,
      );
      orders.acceptQuote(q.id, q.revision, owner);
      const order = orders.convertQuote(q.id, randomUUID(), owner);
      orders.confirmOrder(order.id, order.revision, owner);
      return (
        db.prepare('SELECT id FROM commercial_lines WHERE document_id=?').get(order.id) as {
          id: string;
        }
      ).id;
    };
    const a = make(),
      b = make(),
      r = new DraftReservations(db);
    other = openDatabase(path);
    other.pragma('busy_timeout=1');
    const competing = new DraftReservations(other);
    const key = randomUUID();
    const first = db
      .transaction(() => {
        const result = r.reserve(a, locationId, 2, key, 2, owner);
        expect(() => competing.reserve(b, locationId, 9, randomUUID(), 2, owner)).toThrow(
          /locked|busy/i,
        );
        return result;
      })
      .immediate();
    expect(r.reserve(a, locationId, 2, key, 2, owner)).toEqual(first);
    expect(() => r.reserve(a, locationId, 5, key, 2, owner)).toThrow(/identificador/i);
    expect(r.reserve(a, locationId, 4, randomUUID(), 3, owner).quantityBase).toBe(6);
    expect(() => r.reserve(b, locationId, 6, randomUUID(), 2, owner)).toThrow(/disponible/i);
    expect(() => r.reserve(a, locationId, 1, randomUUID(), 2, owner)).toThrow(/cambió/i);
    expect(r.available(p.id, locationId)).toBe(4);
    expect(() => db.transaction(() => r.assertCanRemove(p.id, locationId, 5))()).toThrow(
      /reservad/i,
    );
    expect(() => db.transaction(() => r.assertCanRemove(p.id, locationId, 4))()).not.toThrow();
    const catalog = new CatalogRepository(db);
    const stock = new StockService(db, catalog);
    const sales = new SalesService(db, catalog, stock, new DraftRepository(db));
    expect(() =>
      sales.complete({
        checkoutKey: randomUUID(),
        lines: [
          {
            lineId: randomUUID(),
            productId: p.id,
            quantityBase: 5,
            expectedProductRevision: p.revision,
            expectedPriceCents: 100,
          },
        ],
        discount: { type: 'NONE' },
        payments: [{ method: 'DEBIT', amountCents: 500 }],
      }),
    ).toThrow(/reservad/i);
    expect(db.prepare('SELECT count(*) n FROM sales').get()).toEqual({ n: 0 });
    const repo = new StockRepository(db);
    const current = new StockService(db, new CatalogRepository(db)).get(p.id);
    const movement = {
      productId: p.id,
      locationId,
      deltaBase: -5,
      nextBase: 5,
      revision: 2,
      kind: 'SALE' as const,
      reason: 'Venta',
      operationKey: randomUUID(),
      hash: 'hash',
      result: current,
    };
    expect(() => db.transaction(() => repo.appendWithinTransaction(movement))()).toThrow(
      /reservad/i,
    );
    expect(repo.balance(p.id, locationId)?.quantity_base).toBe(10);
    expect(() =>
      db.transaction(() => repo.appendWithinTransaction({ ...movement, physicalCount: true }))(),
    ).not.toThrow();
    expect(repo.balance(p.id, locationId)?.quantity_base).toBe(5);
    expect(() => db.transaction(() => r.assertCanRemove(p.id, locationId, 1))()).toThrow(
      /reservad/i,
    );
    expect(() => r.release(a, locationId, '', owner, randomUUID(), 4)).toThrow();
    const order = db
      .prepare(
        'SELECT d.id,d.revision FROM commercial_documents d JOIN commercial_lines l ON l.document_id=d.id WHERE l.id=?',
      )
      .get(a) as { id: string; revision: number };
    expect(() => orders.cancelOrder(order.id, order.revision, '', owner)).toThrow();
    orders.cancelOrder(order.id, order.revision, 'Cancelación de pedido', owner);
    expect(r.available(p.id, locationId)).toBe(5);
    const lots = new LotService(db);
    lots.enable(p.id, owner);
    const [lotA, lotB] = lots.reconcile({
      productId: p.id,
      operationKey: randomUUID(),
      actor: owner,
      lots: [
        { code: 'A', expiresOn: '2099-01-01', quantityBase: 3 },
        { code: 'B', expiresOn: '2099-02-01', quantityBase: 2 },
      ],
    });
    expect(() => r.reserve(b, locationId, 2, randomUUID(), 2, owner)).toThrow(/lote/i);
    db.prepare("UPDATE inventory_lots SET status='BLOCKED' WHERE id=?").run(lotB!.id);
    expect(() => r.reserve(b, locationId, 1, randomUUID(), 2, owner, lotB!.id)).toThrow(
      /disponible/i,
    );
    db.prepare("UPDATE inventory_lots SET status='ACTIVE',expires_on='2000-01-01' WHERE id=?").run(
      lotB!.id,
    );
    expect(() => r.reserve(b, locationId, 1, randomUUID(), 2, owner, lotB!.id)).toThrow(
      /disponible/i,
    );
    db.prepare("UPDATE inventory_lots SET expires_on='2099-02-01' WHERE id=?").run(lotB!.id);
    r.reserve(b, locationId, 2, randomUUID(), 2, owner, lotA!.id);
    const destination = randomUUID();
    db.prepare(
      "INSERT INTO locations(id,name,code,active,is_default,revision,created_at_utc,updated_at_utc) VALUES (?, 'Depósito prueba','TEST',1,0,1,'2026-01-01','2026-01-01')",
    ).run(destination);
    const transfers = new LocationTransferService(db, catalog);
    expect(() =>
      db.transaction(() => {
        const transfer = transfers.dispatch(
          {
            operationKey: randomUUID(),
            fromLocationId: locationId,
            toLocationId: destination,
            note: '',
            items: [{ productId: p.id, quantityBase: 3 }],
          },
          owner,
        );
        const transferred = db
          .prepare(
            'SELECT i.lot_id,i.dispatched_base FROM stock_transfer_item_lots i JOIN stock_transfer_items t ON t.id=i.transfer_item_id WHERE t.transfer_id=? ORDER BY i.rowid',
          )
          .all(transfer.id);
        expect(transferred).toEqual([
          { lot_id: lotA!.id, dispatched_base: 1 },
          { lot_id: lotB!.id, dispatched_base: 2 },
        ]);
        throw new Error('revertir prueba');
      })(),
    ).toThrow('revertir prueba');
    const allocated = lots.allocate({
      productId: p.id,
      quantityBase: 3,
      businessDate: '2026-10-31',
      operationKey: randomUUID(),
      actor: owner,
      locationId,
    });
    expect(allocated).toEqual([
      { lotId: lotA!.id, code: 'A', quantityBase: 1 },
      { lotId: lotB!.id, code: 'B', quantityBase: 2 },
    ]);
    expect(() =>
      lots.allocate({
        productId: p.id,
        quantityBase: 1,
        businessDate: '2026-10-31',
        operationKey: randomUUID(),
        actor: owner,
        locationId,
      }),
    ).toThrow(/suficiente/i);
  } finally {
    other?.close();
    db.close();
    for (const suffix of ['', '-wal', '-shm']) rmSync(path + suffix, { force: true });
    rmdirSync(directory);
  }
});
