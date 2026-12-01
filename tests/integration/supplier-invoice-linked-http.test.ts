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
import { SupplierInvoiceService } from '../../src/worker/supplier-invoices/service';
import { ServerRuntime } from '../../src/server/runtime';
import { createServer } from '../../src/server/app';

test('HTTP concilia una recepción en cierre de forma atómica e idempotente', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-invoice-linked-http-'));
  const path = join(directory, 'db.sqlite');
  const db = openDatabase(path);

  const password = 'Prueba-Perla-2026!';
  const actor = new AuthService(db).bootstrap({ username: 'jefe', name: 'Jefe', password }).user;
  const catalog = new CatalogRepository(db);
  const product = catalog.save({
    sku: 'HTTP-LINK',
    barcode: null,
    name: 'Producto',
    category: null,
    saleUnit: 'UNIT',
    priceCents: 200,
    active: true,
    trackStock: true,
    minStockBase: 0,
  });
  const stock = new StockService(db, catalog);
  const opening = stock.opening({
    productId: product.id,
    countedBase: 0,
    reason: 'Inicio',
    operationKey: randomUUID(),
    expectedRevision: 0,
    expectedProductRevision: product.revision,
  });
  const purchases = new PurchaseService(db, catalog, stock, () => true);
  const supplier = purchases.saveSupplier({ name: 'Proveedor HTTP' });
  const invoices = new SupplierInvoiceService(db);
  const invoice = invoices.create(
    {
      operationKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-01',
      externalType: 'B',
      externalNumber: '1-10',
      amountCents: 1000,
      lines: [{ productId: product.id, quantityBase: 10, amountCents: 1000 }],
    },
    actor,
  );
  const invoiceLineId = invoices.detail(invoice.id).lines[0]!.id;
  for (const key of ['SUPPLIERS_PURCHASES', 'SUPPLIER_ACCOUNTS', 'PURCHASE_INVOICING'])
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES (?,1,'ACTIVE',?) ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
    ).run(key, new Date().toISOString());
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
    expect(login.statusCode).toBe(200);
    const headers = {
      ...base,
      cookie: (login.headers['set-cookie'] as string).split(';')[0]!,
      'x-csrf-token': login.json().value.csrfToken as string,
    };
    const status = await app.inject({ method: 'GET', url: '/api/v1/settings/features', headers });
    expect(status.statusCode, status.body).toBe(200);
    const revision = status.json().value.revision as number;
    const closing = await app.inject({
      method: 'PUT',
      url: '/api/v1/settings/features',
      headers,
      payload: {
        expectedRevision: revision,
        enabled: {},
        modes: { PURCHASE_INVOICING: 'CLOSING' },
      },
    });
    expect(closing.statusCode, closing.body).toBe(200);
    const off = await app.inject({
      method: 'PUT',
      url: '/api/v1/settings/features',
      headers,
      payload: {
        expectedRevision: closing.json().value.revision,
        enabled: {},
        modes: { PURCHASE_INVOICING: 'OFF' },
      },
    });
    expect(off.statusCode, off.body).toBeGreaterThanOrEqual(400);
    const unlinkedInvoice = await app.inject({
      method: 'POST',
      url: '/api/v1/supplier-invoices',
      headers,
      payload: {
        operationKey: randomUUID(),
        supplierId: supplier.id,
        businessDate: '2026-10-02',
        externalType: 'B',
        externalNumber: '1-11',
        amountCents: 1000,
        lines: [{ productId: product.id, quantityBase: 10, amountCents: 1000 }],
      },
    });
    expect(unlinkedInvoice.statusCode, unlinkedInvoice.body).toBeGreaterThanOrEqual(400);
    const lineId = randomUUID();
    const payload = {
      receiptKey: randomUUID(),
      supplierId: supplier.id,
      businessDate: '2026-10-02',
      lines: [
        {
          lineId,
          productId: product.id,
          expectedProductRevision: opening.productRevision,
          quantityBase: 10,
          unitCostCents: 100,
        },
      ],
      allocations: [{ lineId, invoiceLineId, quantityBase: 10, amountCents: 1000 }],
    };
    const send = (body: typeof payload) =>
      app.inject({
        method: 'POST',
        url: '/api/v1/supplier-invoices/receive',
        headers,
        payload: body,
      });
    const invalid = await send({
      ...payload,
      receiptKey: randomUUID(),
      allocations: [{ ...payload.allocations[0]!, invoiceLineId: randomUUID() }],
    });
    expect(invalid.statusCode).toBe(400);
    const unauthorized = await app.inject({
      method: 'POST',
      url: '/api/v1/supplier-invoices/receive',
      headers: base,
      payload,
    });
    expect(unauthorized.statusCode).toBeGreaterThanOrEqual(400);
    const missingAllocation = await send({
      ...payload,
      receiptKey: randomUUID(),
      allocations: [],
    });
    expect(missingAllocation.statusCode, missingAllocation.body).toBeGreaterThanOrEqual(400);
    const partialAllocation = await send({
      ...payload,
      receiptKey: randomUUID(),
      allocations: [{ ...payload.allocations[0]!, quantityBase: 5, amountCents: 500 }],
    });
    expect(partialAllocation.statusCode, partialAllocation.body).toBeGreaterThanOrEqual(400);
    const first = await send(payload);
    expect(first.statusCode, first.body).toBe(200);
    const retry = await send(payload);
    expect(retry.statusCode, retry.body).toBe(200);
    expect(retry.json().value.id).toBe(first.json().value.id);
    const conflict = await send({
      ...payload,
      allocations: [{ ...payload.allocations[0]!, amountCents: 999 }],
    });
    expect(conflict.statusCode).toBeGreaterThanOrEqual(400);
    const verify = openDatabase(path);
    try {
      expect(
        verify
          .prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?')
          .get(product.id),
      ).toEqual({ quantity_base: 10 });
      expect(verify.prepare('SELECT COUNT(*) n FROM invoice_receipt_allocations').get()).toEqual({
        n: 1,
      });
      expect(verify.prepare('SELECT COUNT(*) n FROM purchases').get()).toEqual({ n: 1 });
      expect(verify.pragma('foreign_key_check')).toEqual([]);
    } finally {
      verify.close();
    }
  } finally {
    await app.close();
    await runtime.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
