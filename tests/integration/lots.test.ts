import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { LotService } from '../../src/worker/lots/service';
import { DraftRepository } from '../../src/worker/drafts';
import { SalesService } from '../../src/worker/sales/service';
import { ReturnService } from '../../src/worker/returns/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { traceLot } from '../../src/worker/lots/trace';
import { exportExcel } from '../../src/server/excel';
import ExcelJS from 'exceljs';
import { PeriodLockService } from '../../src/worker/accounts/period-locks';

function fixture() {
  const db = openDatabase(':memory:');
  const actor = new AuthService(db).bootstrap({
    name: 'Dueña',
    username: 'jefe',
    password: 'Prueba-Perla-2026!',
  }).user;
  const catalog = new CatalogRepository(db);
  const stock = new StockService(db, catalog);
  const product = catalog.save({
    sku: 'MER-01',
    barcode: null,
    name: 'Merluza congelada',
    category: 'Pescados',
    saleUnit: 'KG',
    priceCents: 900000,
    active: true,
    trackStock: true,
    minStockBase: 500,
  });
  stock.opening({
    productId: product.id,
    countedBase: 0,
    reason: 'Inicio sin mercadería',
    operationKey: randomUUID(),
    expectedRevision: 0,
    expectedProductRevision: product.revision,
  });
  return { db, actor, product, lots: new LotService(db) };
}

describe('lotes FEFO', () => {
  it('impide reconciliar lotes en un período cerrado y conserva reintentos', () => {
    const f = fixture();
    try {
      const stock = new StockService(f.db, new CatalogRepository(f.db));
      const current = stock.get(f.product.id);
      stock.count({
        productId: f.product.id,
        countedBase: 1000,
        reason: 'Conteo inicial',
        operationKey: randomUUID(),
        expectedRevision: current.revision,
        expectedProductRevision: current.productRevision,
      });
      f.lots.enable(f.product.id, f.actor);
      const input = {
        productId: f.product.id,
        operationKey: randomUUID(),
        actor: f.actor,
        lots: [{ code: 'A', expiresOn: null, quantityBase: 1000 }],
      };
      const locks = new PeriodLockService(f.db);
      locks.close({ through: '9999-12-31', expectedRevision: 0 }, f.actor);
      expect(() => f.lots.reconcile(input)).toThrow('cerrado');
      locks.reopen({ expectedRevision: 1, reason: 'Reabrir para corregir' }, f.actor);
      const result = f.lots.reconcile(input);
      locks.close({ through: '9999-12-31', expectedRevision: 2 }, f.actor);
      expect(f.lots.reconcile(input)).toEqual(result);
    } finally {
      f.db.close();
    }
  });
  it('consulta una página de trazabilidad entre mil movimientos sintéticos sin escanear otros lotes', () => {
    const f = fixture();
    try {
      f.lots.enable(f.product.id, f.actor);
      const operationKey = randomUUID();
      const lot = f.lots.receive({
        productId: f.product.id,
        code: 'BENCH',
        expiresOn: null,
        quantityBase: 1,
        operationKey,
        actor: f.actor,
      });
      const stmt = f.db.prepare(
        "INSERT INTO lot_movements(id,lot_id,delta_base,balance_after_base,kind,reason,operation_key,actor_user_id,actor_name,created_at_utc) VALUES (?,?,1,1,'ADJUSTMENT','Prueba',?,?,?,?)",
      );
      f.db.transaction(() => {
        for (let i = 0; i < 1000; i++)
          stmt.run(
            randomUUID(),
            lot.id,
            operationKey,
            f.actor.id,
            f.actor.name,
            new Date(1700000000000 + i).toISOString(),
          );
      })();
      const queryPlan = f.db
        .prepare(
          'EXPLAIN QUERY PLAN SELECT * FROM lot_movements WHERE lot_id=? ORDER BY sequence DESC LIMIT 50',
        )
        .all(lot.id) as { detail: string }[];
      expect(queryPlan.some((row) => row.detail.includes('INDEX'))).toBe(true);
      const timings = Array.from({ length: 100 }, () => {
        const start = performance.now();
        expect(traceLot(f.db, { lotId: lot.id, limit: 50 }).items).toHaveLength(50);
        return performance.now() - start;
      }).sort((a, b) => a - b);
      process.stdout.write(
        `Trazabilidad 1.001 movimientos: p50 ${timings[49]!.toFixed(2)} ms, p95 ${timings[94]!.toFixed(2)} ms, p99 ${timings[98]!.toFixed(2)} ms\n`,
      );
      expect(timings[94]).toBeLessThan(100);
    } finally {
      f.db.close();
    }
  });
  it('recibe y revierte una línea distribuida en dos lotes sin duplicar stock', async () => {
    const f = fixture();
    try {
      f.lots.enable(f.product.id, f.actor);
      const catalog = new CatalogRepository(f.db);
      const stock = new StockService(f.db, catalog);
      const purchases = new PurchaseService(
        f.db,
        catalog,
        stock,
        () => true,
        f.lots,
        () => true,
      );
      const supplier = purchases.saveSupplier({ name: 'Puerto del Sur' });
      const product = catalog.get(f.product.id);
      const input = {
        receiptKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-02',
        lines: [
          {
            lineId: randomUUID(),
            productId: product.id,
            quantityBase: 1000,
            unitCostCents: 500000,
            expectedProductRevision: product.revision,
            lots: [
              { code: 'A', expiresOn: '2026-12-01', quantityBase: 400 },
              { code: 'B', expiresOn: '2026-12-02', quantityBase: 600 },
            ],
          },
        ],
      };
      expect(() =>
        purchases.receive(
          { ...input, lines: [{ ...input.lines[0]!, quantityBase: 999 }] },
          f.actor,
        ),
      ).toThrow();
      expect(stock.get(product.id).quantityBase).toBe(0);
      const purchase = purchases.receive(input, f.actor);
      expect(purchases.receive(input, f.actor).id).toBe(purchase.id);
      expect(stock.get(product.id).quantityBase).toBe(1000);
      const conflicting = {
        ...input,
        receiptKey: randomUUID(),
        lines: [
          {
            ...input.lines[0]!,
            lineId: randomUUID(),
            lots: [
              { code: 'NUEVO', expiresOn: null, quantityBase: 400 },
              { code: 'B', expiresOn: '2027-01-01', quantityBase: 600 },
            ],
          },
        ],
      };
      expect(() => purchases.receive(conflicting, f.actor)).toThrow('otro vencimiento');
      expect(stock.get(product.id).quantityBase).toBe(1000);
      expect(f.lots.list(product.id).some((lot) => lot.code === 'NUEVO')).toBe(false);
      const firstLot = f.lots.list(product.id).find((lot) => lot.code === 'A')!;
      const location = (
        f.db.prepare('SELECT id FROM locations WHERE is_default=1').get() as { id: string }
      ).id;
      expect(traceLot(f.db, { lotId: firstLot.id, limit: 50 }).items).toMatchObject([
        { kind: 'RECEIPT', quantityBase: 400, actorName: f.actor.name, locationId: location },
      ]);
      expect(
        traceLot(f.db, { lotId: firstLot.id, limit: 50, locationId: location }).items,
      ).toHaveLength(1);
      expect(
        traceLot(f.db, { lotId: firstLot.id, limit: 50, locationId: randomUUID() }).items,
      ).toHaveLength(0);
      f.db.prepare('UPDATE lot_movements SET location_id=NULL WHERE lot_id=?').run(firstLot.id);
      expect(traceLot(f.db, { lotId: firstLot.id, limit: 50 }).items[0]?.locationName).toBeNull();
      expect(
        traceLot(f.db, { lotId: firstLot.id, limit: 50, locationId: location }).items,
      ).toHaveLength(0);
      expect(traceLot(f.db, { lotId: firstLot.id, limit: 50, toDate: '2000-01-01' }).items).toEqual(
        [],
      );
      const exported = await exportExcel(
        f.db,
        { dataset: 'lotTrace', filters: { lotId: firstLot.id } },
        (operation, payload) => {
          if (operation === 'settings.get') return { businessName: 'Perla' };
          expect(operation).toBe('lots.trace');
          return traceLot(f.db, payload as Parameters<typeof traceLot>[1]);
        },
      );
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(exported.content as never);
      expect(workbook.getWorksheet('Movimientos de lote')?.rowCount).toBe(2);
      expect(
        f.lots
          .list(product.id)
          .map((l) => l.quantityBase)
          .sort((a, b) => a - b),
      ).toEqual([400, 600]);
      purchases.void(
        { purchaseId: purchase.id, operationKey: randomUUID(), reason: 'Carga duplicada' },
        f.actor,
      );
      expect(stock.get(product.id).quantityBase).toBe(0);
      expect(f.lots.list(product.id).every((l) => l.quantityBase === 0)).toBe(true);
    } finally {
      f.db.close();
    }
  });
  it('repone el lote original al anular una venta completa', () => {
    const f = fixture();
    try {
      f.lots.enable(f.product.id, f.actor);
      const lot = f.lots.receive({
        productId: f.product.id,
        code: 'ANULA-01',
        expiresOn: '2026-12-01',
        quantityBase: 500,
        operationKey: randomUUID(),
        actor: f.actor,
      });
      const catalog = new CatalogRepository(f.db);
      const stock = new StockService(f.db, catalog);
      const balance = stock.get(f.product.id);
      stock.record({
        productId: f.product.id,
        deltaBase: 500,
        kind: 'RECEIPT',
        reason: 'Ingreso',
        operationKey: randomUUID(),
        expectedRevision: balance.revision,
        expectedProductRevision: balance.productRevision,
      });
      const sales = new SalesService(
        f.db,
        catalog,
        stock,
        new DraftRepository(f.db),
        () => true,
        f.lots,
        () => true,
      );
      const product = catalog.get(f.product.id);
      const sale = sales.complete(
        {
          checkoutKey: randomUUID(),
          lines: [
            {
              lineId: randomUUID(),
              productId: product.id,
              quantityBase: 250,
              expectedProductRevision: product.revision,
              expectedPriceCents: product.priceCents,
            },
          ],
          discount: { type: 'NONE' },
          payments: [{ method: 'CASH', amountCents: 225000 }],
        },
        f.actor,
      );
      expect(f.lots.get(lot.id).quantityBase).toBe(250);
      sales.void(
        { saleId: sale.id, operationKey: randomUUID(), reason: 'Venta equivocada' },
        f.actor,
      );
      expect(f.lots.get(lot.id).quantityBase).toBe(500);
    } finally {
      f.db.close();
    }
  });

  it('revierte una recepción por lote sólo si no tuvo movimientos posteriores', () => {
    const f = fixture();
    try {
      f.lots.enable(f.product.id, f.actor);
      const catalog = new CatalogRepository(f.db);
      const stock = new StockService(f.db, catalog);
      const purchases = new PurchaseService(
        f.db,
        catalog,
        stock,
        () => true,
        f.lots,
        () => true,
      );
      const supplier = purchases.saveSupplier({ name: 'Puerto del Sur' });
      const product = catalog.get(f.product.id);
      const purchase = purchases.receive(
        {
          receiptKey: randomUUID(),
          supplierId: supplier.id,
          businessDate: '2026-10-02',
          lines: [
            {
              lineId: randomUUID(),
              productId: product.id,
              quantityBase: 500,
              unitCostCents: 500000,
              expectedProductRevision: product.revision,
              lotCode: 'COMPRA-01',
              expiresOn: '2026-12-20',
            },
          ],
        },
        f.actor,
      );
      expect(f.lots.list(product.id)[0]?.quantityBase).toBe(500);
      expect(purchases.previewVoid(purchase.id).reversible).toBe(true);
      purchases.void(
        { purchaseId: purchase.id, operationKey: randomUUID(), reason: 'Carga duplicada' },
        f.actor,
      );
      expect(f.lots.list(product.id)[0]?.quantityBase).toBe(0);
    } finally {
      f.db.close();
    }
  });

  it('conecta venta y devolución con el lote histórico sin cambiar Caja cuando no aplica', () => {
    const f = fixture();
    try {
      f.lots.enable(f.product.id, f.actor);
      const lot = f.lots.receive({
        productId: f.product.id,
        code: 'VENTA-01',
        expiresOn: '2026-12-01',
        quantityBase: 500,
        operationKey: randomUUID(),
        actor: f.actor,
      });
      const balance = new StockService(f.db, new CatalogRepository(f.db)).get(f.product.id);
      new StockService(f.db, new CatalogRepository(f.db)).record({
        productId: f.product.id,
        deltaBase: 500,
        kind: 'RECEIPT',
        reason: 'Ingreso de lote',
        operationKey: randomUUID(),
        expectedRevision: balance.revision,
        expectedProductRevision: balance.productRevision,
      });
      const catalog = new CatalogRepository(f.db);
      const stock = new StockService(f.db, catalog);
      const sales = new SalesService(
        f.db,
        catalog,
        stock,
        new DraftRepository(f.db),
        () => true,
        f.lots,
        () => true,
      );
      const product = catalog.get(f.product.id);
      const sale = sales.complete(
        {
          checkoutKey: randomUUID(),
          lines: [
            {
              lineId: randomUUID(),
              productId: product.id,
              quantityBase: 250,
              expectedProductRevision: product.revision,
              expectedPriceCents: product.priceCents,
            },
          ],
          discount: { type: 'NONE' },
          payments: [{ method: 'CASH', amountCents: 225000 }],
        },
        f.actor,
      );
      expect(f.lots.get(lot.id).quantityBase).toBe(250);
      expect(f.db.prepare('SELECT quantity_base FROM sale_item_lots').get()).toEqual({
        quantity_base: 250,
      });
      const returns = new ReturnService(f.db, stock, sales, f.lots, () => true);
      returns.confirm(
        {
          saleId: sale.id,
          operationKey: randomUUID(),
          reason: 'Reingreso parcial',
          refundMethod: 'CASH',
          items: [{ saleItemId: sale.items[0]!.id, quantityBase: 100, disposition: 'RESTOCK' }],
        },
        f.actor,
      );
      expect(f.lots.get(lot.id).quantityBase).toBe(350);
    } finally {
      f.db.close();
    }
  });

  it('exige distribuir el stock existente antes de habilitar operaciones por lote', () => {
    const db = openDatabase(':memory:');
    try {
      const actor = new AuthService(db).bootstrap({
        name: 'Dueña',
        username: 'jefe',
        password: 'Prueba-Perla-2026!',
      }).user;
      const catalog = new CatalogRepository(db);
      const stock = new StockService(db, catalog);
      const product = catalog.save({
        sku: 'CAL-01',
        barcode: null,
        name: 'Calamar',
        category: 'Mariscos',
        saleUnit: 'KG',
        priceCents: 800000,
        active: true,
        trackStock: true,
        minStockBase: 200,
      });
      stock.opening({
        productId: product.id,
        countedBase: 500,
        reason: 'Conteo inicial',
        operationKey: randomUUID(),
        expectedRevision: 0,
        expectedProductRevision: product.revision,
      });
      const lots = new LotService(db);
      lots.enable(product.id, actor);
      expect(() =>
        lots.receive({
          productId: product.id,
          code: 'NUEVO',
          expiresOn: null,
          quantityBase: 100,
          operationKey: randomUUID(),
          actor,
        }),
      ).toThrow('Distribuí');
      lots.reconcile({
        productId: product.id,
        operationKey: randomUUID(),
        actor,
        lots: [
          { code: 'ACTUAL-A', expiresOn: '2026-11-01', quantityBase: 300 },
          { code: 'ACTUAL-B', expiresOn: null, quantityBase: 200 },
        ],
      });
      expect(lots.list(product.id).map((lot) => lot.quantityBase)).toEqual([300, 200]);
    } finally {
      db.close();
    }
  });

  it('asigna primero el vencimiento más próximo y deja sin fecha para el final', () => {
    const f = fixture();
    try {
      f.lots.enable(f.product.id, f.actor);
      const late = f.lots.receive({
        productId: f.product.id,
        code: 'LOTE-TARDE',
        expiresOn: '2026-12-20',
        quantityBase: 500,
        operationKey: randomUUID(),
        actor: f.actor,
      });
      const early = f.lots.receive({
        productId: f.product.id,
        code: 'LOTE-PRONTO',
        expiresOn: '2026-11-10',
        quantityBase: 300,
        operationKey: randomUUID(),
        actor: f.actor,
      });
      const undated = f.lots.receive({
        productId: f.product.id,
        code: 'SIN-FECHA',
        expiresOn: null,
        quantityBase: 400,
        operationKey: randomUUID(),
        actor: f.actor,
      });
      expect(
        f.lots.allocate({
          productId: f.product.id,
          quantityBase: 650,
          businessDate: '2026-10-02',
          operationKey: randomUUID(),
          actor: f.actor,
        }),
      ).toEqual([
        { lotId: early.id, code: 'LOTE-PRONTO', quantityBase: 300 },
        { lotId: late.id, code: 'LOTE-TARDE', quantityBase: 350 },
      ]);
      expect(f.lots.get(undated.id).quantityBase).toBe(400);
      expect(f.lots.get(late.id).quantityBase).toBe(150);
      expect(traceLot(f.db, { lotId: early.id, limit: 50 }).items).toEqual(
        expect.arrayContaining([expect.objectContaining({ kind: 'SALE', quantityBase: -300 })]),
      );
      expect(traceLot(f.db, { lotId: late.id, limit: 50 }).items).toEqual(
        expect.arrayContaining([expect.objectContaining({ kind: 'SALE', quantityBase: -350 })]),
      );
    } finally {
      f.db.close();
    }
  });

  it('no vende vencidos o bloqueados y no deja un movimiento parcial', () => {
    const f = fixture();
    try {
      f.lots.enable(f.product.id, f.actor);
      const expired = f.lots.receive({
        productId: f.product.id,
        code: 'VENCIDO',
        expiresOn: '2026-09-30',
        quantityBase: 500,
        operationKey: randomUUID(),
        actor: f.actor,
      });
      const blocked = f.lots.receive({
        productId: f.product.id,
        code: 'BLOQUEADO',
        expiresOn: '2026-12-01',
        quantityBase: 500,
        operationKey: randomUUID(),
        actor: f.actor,
      });
      f.lots.setBlocked(blocked.id, true, f.actor);
      expect(() =>
        f.lots.allocate({
          productId: f.product.id,
          quantityBase: 1,
          businessDate: '2026-10-02',
          operationKey: randomUUID(),
          actor: f.actor,
        }),
      ).toThrow('lotes disponibles');
      expect(f.lots.get(expired.id).quantityBase).toBe(500);
      expect(f.lots.get(blocked.id).quantityBase).toBe(500);
    } finally {
      f.db.close();
    }
  });
});
