import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import Database from 'better-sqlite3';
import { migrate, MIGRATIONS } from '../../src/worker/db/migrations';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { PurchaseService } from '../../src/worker/purchases/service';
import { SupplierAccountService } from '../../src/worker/supplier-accounts/service';
import { CashService } from '../../src/worker/operations/cash';

test('cuenta de proveedor conserva respuesta HTTP y admite pago luego de migrar factura', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-upgrade-http-'));
  const options = {
    databasePath: join(dir, 'db.sqlite'),
    backupDirectory: join(dir, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  };
  const legacy = new Database(options.databasePath);
  legacy.pragma('foreign_keys=ON');
  migrate(legacy, MIGRATIONS.filter((migration) => migration.version <= 44));
  const password = 'Prueba-Perla-2026!';
  const auth = new AuthService(legacy);
  const owner = auth.bootstrap({ name: 'Dueña', username: 'jefe', password }).user;
  const catalog = new CatalogRepository(legacy);
  const accounts = new SupplierAccountService(legacy, new CashService(legacy));
  const purchases = new PurchaseService(
    legacy,
    catalog,
    new StockService(legacy, catalog),
    () => false,
    undefined,
    () => false,
    accounts,
    () => true,
  );
  const supplier = purchases.saveSupplier({ name: 'Proveedor' });
  const product = catalog.save({
    sku: 'MIG-HTTP',
    name: 'Producto',
    barcode: null,
    category: null,
    saleUnit: 'UNIT',
    priceCents: 100,
    active: true,
    trackStock: false,
    minStockBase: 0,
  });
  purchases.receive(
    {
      receiptKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          expectedProductRevision: product.revision,
          quantityBase: 10,
          unitCostCents: 100,
        },
      ],
    },
    owner,
  );
  legacy
    .prepare(
      "UPDATE business_features SET enabled=1 WHERE feature_key IN ('SUPPLIERS_PURCHASES','SUPPLIER_ACCOUNTS')",
    )
    .run();
  const before = accounts.detail(supplier.id);
  legacy.close();
  const runtime = new ServerRuntime(options);
  const settings = {
    origin: 'http://pos.test',
    production: false,
    trustProxy: false,
    logger: false,
  } as const;
  const headers = { host: 'pos.test', origin: 'http://pos.test' };
  async function read(pay = false) {
    const app = await createServer(settings, runtime);
    try {
      const login = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        headers,
        payload: { username: 'jefe', password },
      });
      expect(login.statusCode).toBe(200);
      const session = {
        ...headers,
        cookie: (login.headers['set-cookie'] as string).split(';')[0]!,
        'x-csrf-token': login.json().value.csrfToken as string,
      };
      if (pay) {
        const payment = await app.inject({
          method: 'POST',
          url: '/api/v1/supplier-payments',
          headers: session,
          payload: {
            operationKey: randomUUID(),
            supplierId: supplier.id,
            businessDate: '2026-10-02',
            method: 'TRANSFER',
            amountCents: 400,
          },
        });
        expect(payment.statusCode, payment.body).toBe(200);
      }
      const response = await app.inject({
        url: `/api/v1/suppliers/${supplier.id}/account`,
        headers: session,
      });
      expect(response.statusCode, response.body).toBe(200);
      return response.json().value;
    } finally {
      await app.close();
    }
  }
  try {
    const after = await read();
    expect(after).toMatchObject(before);
    expect(after.balanceCents).toBe(1000);
    expect((await read(true)).balanceCents).toBe(600);
    expect(runtime.database.pragma('foreign_key_check')).toEqual([]);
  } finally {
    runtime.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
