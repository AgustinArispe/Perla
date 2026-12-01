import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';

test('recepción de cajas registra unidades, costo exacto e instantánea y rechaza función apagada', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const catalog = new CatalogRepository(db);
    const purchases = new PurchaseService(db, catalog, new StockService(db, catalog), () => false);
    const supplier = purchases.saveSupplier({ name: 'Proveedor de prueba' });
    const product = catalog.save({
      sku: 'CAJA',
      barcode: null,
      name: 'Artículo',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 1000,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const id = randomUUID();
    db.prepare('INSERT INTO product_presentations VALUES(?,?,?,?,?,?,?,?)').run(
      id,
      product.id,
      'Caja 12',
      null,
      12,
      null,
      1,
      1,
    );
    const input = {
      receiptKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 24,
          unitCostCents: 75,
          expectedProductRevision: product.revision,
          presentation: { id, expectedRevision: 1, count: 2, costCents: 900 },
        },
      ],
    };
    expect(() => purchases.receive(input, owner)).toThrow();
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES('PRODUCT_PRESENTATIONS',1,'2026-10-01')",
    ).run();
    const receipt = purchases.receive(input, owner);
    expect(receipt.totalCents).toBe(1800);
    const item = db
      .prepare(
        'SELECT presentation_factor_base AS factor,presentation_count AS count,presentation_price_cents AS price FROM purchase_items WHERE purchase_id=?',
      )
      .get(receipt.id);
    expect(item).toEqual({ factor: 12, count: 2, price: 900 });
    expect(purchases.receive(input, owner).id).toBe(receipt.id);
    db.prepare('UPDATE product_presentations SET factor_base=24,revision=2 WHERE id=?').run(id);
    expect(
      db
        .prepare(
          'SELECT presentation_factor_base AS factor FROM purchase_items WHERE purchase_id=?',
        )
        .get(receipt.id),
    ).toEqual({ factor: 12 });
    expect(() =>
      purchases.receive(
        {
          ...input,
          receiptKey: randomUUID(),
          lines: [{ ...input.lines[0]!, lineId: randomUUID() }],
        },
        owner,
      ),
    ).toThrow();
    expect(() =>
      purchases.receive(
        {
          ...input,
          receiptKey: randomUUID(),
          lines: [
            {
              ...input.lines[0]!,
              lineId: randomUUID(),
              presentation: { id, expectedRevision: 2, count: 1, costCents: 901 },
            },
          ],
        },
        owner,
      ),
    ).toThrow();
  } finally {
    db.close();
  }
});
