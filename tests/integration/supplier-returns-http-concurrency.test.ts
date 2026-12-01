import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { SupplierReturnsService } from '../../src/worker/supplier-returns/service';
import { ServerRuntime } from '../../src/server/runtime';
import { createServer } from '../../src/server/app';

test('envíos HTTP simultáneos no devuelven dos veces la misma mercadería', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-return-http-'));
  const path = join(directory, 'db.sqlite');
  const db = openDatabase(path);


  const password = 'Prueba-Perla-2026!';
  const actor = new AuthService(db).bootstrap({ username: 'jefe', name: 'Jefe', password }).user;
  const catalog = new CatalogRepository(db);
  const product = catalog.save({
    sku: 'DEVHTTP',
    barcode: null,
    name: 'Producto prueba',
    saleUnit: 'UNIT',
    priceCents: 100,
    category: null,
    active: true,
    trackStock: true,
    minStockBase: 0,
  });
  const stock = new StockService(db, catalog);
  stock.opening({
    productId: product.id,
    countedBase: 0,
    reason: 'Inicio',
    operationKey: randomUUID(),
    expectedRevision: 0,
    expectedProductRevision: product.revision,
  });
  const purchases = new PurchaseService(db, catalog, stock, () => true);
  const supplier = purchases.saveSupplier({ name: 'Proveedor prueba' });
  const purchase = purchases.receive(
    {
      receiptKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          expectedProductRevision: catalog.get(product.id).revision,
          quantityBase: 10,
          unitCostCents: 100,
        },
      ],
    },
    actor,
  );
  const item = db.prepare('SELECT id FROM purchase_items WHERE purchase_id=?').get(purchase.id) as {
    id: string;
  };
  const location = db.prepare('SELECT id FROM locations WHERE is_default=1').get() as {
    id: string;
  };
  const service = new SupplierReturnsService(db);
  const create = () =>
    service.createDraft(
      {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        reason: 'Rotura',
        lines: [{ purchaseItemId: item.id, quantityBase: 6 }],
      },
      actor,
    );
  const first = create(),
    second = create();
  db.prepare(
    "UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key IN ('STOCK_CONTROL','SUPPLIERS_PURCHASES','SUPPLIER_ACCOUNTS')",
  ).run();
  db.prepare(
    "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES ('SUPPLIER_RETURNS',1,'ACTIVE',?)",
  ).run(new Date().toISOString());
  db.close();
  const runtime = new ServerRuntime({
    databasePath: path,
    backupDirectory: join(directory, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const app = await createServer(
    { origin: 'http://pos.test', production: false, trustProxy: false, logger: false },
    runtime,
  );
  try {
    const base = { host: 'pos.test', origin: 'http://pos.test' };
    const login = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: base,
      payload: { username: 'jefe', password },
    });
    const headers = {
      ...base,
      cookie: (login.headers['set-cookie'] as string).split(';')[0]!,
      'x-csrf-token': login.json().value.csrfToken as string,
    };
    const send = (returnId: string) =>
      app.inject({
        method: 'POST',
        url: '/api/v1/supplier-returns/send',
        headers,
        payload: {
          returnId,
          locationId: location.id,
          expectedRevision: 1,
          operationKey: randomUUID(),
        },
      });
    const results = await Promise.all([send(first.id), send(second.id)]);
    expect(results.filter((result) => result.statusCode === 200)).toHaveLength(1);
    expect(results.filter((result) => result.statusCode !== 200)).toHaveLength(1);
    const verify = openDatabase(path);
    try {
      expect(
        verify
          .prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?')
          .get(product.id),
      ).toEqual({ quantity_base: 4 });
      expect(
        verify.prepare("SELECT COUNT(*) n FROM supplier_returns WHERE status='SENT'").get(),
      ).toEqual({ n: 1 });
      expect(verify.pragma('foreign_key_check')).toEqual([]);
    } finally {
      verify.close();
    }
  } finally {
    await app.close();
    await runtime.close();
    if (directory.startsWith(join(tmpdir(), 'perla-return-http-')))
      rmSync(directory, { recursive: true, force: true });
  }
});
