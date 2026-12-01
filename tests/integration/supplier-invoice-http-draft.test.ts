import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { FeatureService } from '../../src/worker/features/service';
import { ServerRuntime } from '../../src/server/runtime';
import { createServer } from '../../src/server/app';

test('facturas exige sesión, función habilitada y admite alta idempotente por HTTP', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-invoice-'));
  const path = join(directory, 'db.sqlite');
  const db = openDatabase(path);
  const auth = new AuthService(db);
  const password = 'Prueba-Factura-2026!';
  const owner = auth.bootstrap({ name: 'Jefe', username: 'jefe', password });

  const features = new FeatureService(db);
  features.change(
    {
      expectedRevision: features.status().revision,
      enabled: { SUPPLIERS_PURCHASES: true, SUPPLIER_ACCOUNTS: true, PURCHASE_INVOICING: true },
    },
    owner.user,
  );
  const supplierId = randomUUID();
  db.prepare(
    'INSERT INTO parties(id,name,search_name,active,revision,credit_enabled,credit_limit_cents,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,?,?,1,1,0,0,0,1,?,?)',
  ).run(supplierId, 'Proveedor', 'proveedor', new Date().toISOString(), new Date().toISOString());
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
    expect((await app.inject({ url: '/api/v1/supplier-invoices', headers: base })).statusCode).toBe(
      401,
    );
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
    const payload = {
      operationKey: randomUUID(),
      supplierId,
      businessDate: '2026-10-01',
      externalType: 'B',
      externalNumber: '1-22',
      amountCents: 500,
    };
    const created = await app.inject({
      method: 'POST',
      url: '/api/v1/supplier-invoices',
      headers,
      payload,
    });
    expect(created.statusCode, created.body).toBe(200);
    const retry = await app.inject({
      method: 'POST',
      url: '/api/v1/supplier-invoices',
      headers,
      payload,
    });
    expect(retry.json()).toEqual(created.json());
    const listed = await app.inject({
      url: `/api/v1/supplier-invoices?supplierId=${supplierId}`,
      headers,
    });
    expect(listed.statusCode, listed.body).toBe(200);
    expect(listed.json().value.items).toHaveLength(1);
    const detail = await app.inject({
      url: `/api/v1/supplier-invoices/detail?invoiceId=${created.json().value.id}&afterPosition=-1`,
      headers,
    });
    expect(detail.statusCode, detail.body).toBe(200);
    expect(detail.json().value.lines).toEqual([]);
    const review = {
      operationKey: randomUUID(),
      invoiceLineId: randomUUID(),
      expectedDifferenceCents: 200,
      inventoryCents: 100,
      periodCents: 100,
      reason: 'Documentación revisada',
    };
    const valuation = {
      operationKey: randomUUID(),
      invoiceLineId: randomUUID(),
      expectedDifferenceCents: 200,
      expectedStockRevision: 1,
      expectedCostRevision: 0,
      confirmedInventoryValueCents: 1000,
      reason: 'Valoración respaldada',
    };
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/supplier-invoices/inventory-valuation',
          headers: base,
          payload: valuation,
        })
      ).statusCode,
    ).toBe(403);
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/supplier-invoices/cost-review',
          headers: base,
          payload: review,
        })
      ).statusCode,
    ).toBe(403);
    const missing = await app.inject({
      method: 'POST',
      url: '/api/v1/supplier-invoices/cost-review',
      headers,
      payload: review,
    });
    expect(missing.statusCode).toBe(404);
  } finally {
    await app.close();
    await runtime.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
