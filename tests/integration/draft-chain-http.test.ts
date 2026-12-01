import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { AuthService } from '../../src/worker/auth/service';
import { openDatabase } from '../../src/worker/db/connection';

test('HTTP real protege funciones, roles y cierre con migraciones encadenadas', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-chain-http-'));
  const databasePath = join(directory, 'db.sqlite');
  const migrated = openDatabase(databasePath);
  migrated.close();
  const runtime = new ServerRuntime({
    databasePath,
    backupDirectory: join(directory, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const db = runtime.database;
  const auth = new AuthService(db);
  const password = 'Prueba-Perla-2026!';
  const owner = auth.bootstrap({ name: 'Dueña', username: 'jefe', password });
  auth.saveUser(owner.sessionToken, {
    name: 'Cajero',
    username: 'cajero',
    password,
    role: 'SELLER',
    active: true,
  });
  const app = await createServer(
    { origin: 'http://pos.test', production: false, trustProxy: false, logger: false },
    runtime,
  );
  try {
    const base = { host: 'pos.test', origin: 'http://pos.test' };
    async function credentials(username: string) {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        headers: base,
        payload: { username, password },
      });
      expect(response.statusCode).toBe(200);
      return {
        ...base,
        cookie: (response.headers['set-cookie'] as string).split(';')[0]!,
        'x-csrf-token': response.json().value.csrfToken as string,
      };
    }
    const adminHeaders = await credentials('jefe');
    const sellerHeaders = await credentials('cajero');
    const input = {
      name: 'Banco',
      openingCents: 1000,
      businessDate: '2026-11-01',
      operationKey: randomUUID(),
    };
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/funds/open',
          headers: adminHeaders,
          payload: input,
        })
      ).statusCode,
    ).toBe(403);
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('MANUAL_TREASURY',1,'now','ACTIVE'),('PERIOD_LOCKS',1,'now','ACTIVE'),('EXPENSES',1,'now','ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
    ).run();
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('PURCHASE_INVOICING',1,'now','ACTIVE'),('SUPPLIERS_PURCHASES',1,'now','ACTIVE'),('SUPPLIER_ACCOUNTS',1,'now','ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
    ).run();
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES ('CUSTOMERS',1,'now','ACTIVE'),('CUSTOMER_CREDIT',1,'now','ACTIVE'),('CUSTOMER_ADVANCES',1,'now','ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
    ).run();
    const supplierId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Proveedor','proveedor',1,0,1,'now','now')",
    ).run(supplierId);
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/funds/open',
          headers: sellerHeaders,
          payload: input,
        })
      ).statusCode,
    ).toBe(403);
    const address = await app.listen({ host: '127.0.0.1', port: 0 });
    function post(path: string, payload: unknown) {
      return new Promise<{ status: number; body: string }>((resolve, reject) => {
        const req = request(
          `${address}${path}`,
          { method: 'POST', headers: { ...adminHeaders, 'content-type': 'application/json' } },
          (response) => {
            let body = '';
            response.setEncoding('utf8');
            response.on('data', (chunk) => {
              body += chunk;
            });
            response.on('end', () => resolve({ status: response.statusCode ?? 0, body }));
          },
        );
        req.on('error', reject);
        req.end(JSON.stringify(payload));
      });
    }
    const responses = await Promise.all(
      Array.from({ length: 5 }, () => post('/api/v1/funds/open', input)),
    );
    expect(responses.map((r) => r.status)).toEqual([200, 200, 200, 200, 200]);
    expect(new Set(responses.map((r) => JSON.parse(r.body).value.id)).size).toBe(1);
    expect(db.prepare('SELECT COUNT(*) AS n FROM fund_accounts').get()).toEqual({ n: 1 });
    const expenseInput = {
      operationKey: randomUUID(),
      businessDate: '2026-11-01',
      category: 'Alquiler',
      description: 'Local',
      amountCents: 10000,
    };
    const expenseResponse = await post('/api/v1/expenses', expenseInput);
    expect(expenseResponse.status).toBe(200);
    const expense = JSON.parse(expenseResponse.body).value as { id: string; revision: number };
    const payment = {
      expenseId: expense.id,
      operationKey: randomUUID(),
      expectedRevision: expense.revision,
      businessDate: '2026-11-02',
      method: 'TRANSFER',
      amountCents: 4000,
    };
    expect((await post('/api/v1/expenses/pay', payment)).status).toBe(200);
    const invoice = {
      operationKey: randomUUID(),
      supplierId,
      businessDate: '2026-11-01',
      externalType: 'B',
      externalNumber: '1-22',
      amountCents: 500,
    };
    const invoiceResponse = await post('/api/v1/supplier-invoices', invoice);
    expect(invoiceResponse.status, invoiceResponse.body).toBe(200);
    const customerId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Cliente','cliente',1,1,0,'now','now')",
    ).run(customerId);
    const fundAccountId = JSON.parse(responses[0]!.body).value.id as string;
    const advance = {
      operationKey: randomUUID(),
      partyId: customerId,
      businessDate: '2026-11-01',
      direction: 'IN',
      method: 'TRANSFER',
      amountCents: 100,
      fundAccountId,
    };
    const advanceResponse = await post('/api/v1/customer-advances/receive', advance);
    expect(advanceResponse.status, advanceResponse.body).toBe(200);
    expect(
      (await post('/api/v1/period-locks/close', { through: '2026-11-30', expectedRevision: 0 }))
        .status,
    ).toBe(200);
    expect((await post('/api/v1/funds/open', input)).status).toBe(200);
    expect((await post('/api/v1/expenses/pay', payment)).status).toBe(200);
    expect((await post('/api/v1/supplier-invoices', invoice)).status).toBe(200);
    expect((await post('/api/v1/customer-advances/receive', advance)).status).toBe(200);
    expect(
      (await post('/api/v1/customer-advances/receive', { ...advance, operationKey: randomUUID() }))
        .status,
    ).toBe(400);
    expect(
      db
        .prepare("SELECT COUNT(*) AS n FROM account_payments WHERE party_id=? AND direction='IN'")
        .get(customerId),
    ).toEqual({ n: 1 });
    expect(
      (
        await post('/api/v1/supplier-invoices', {
          ...invoice,
          operationKey: randomUUID(),
          externalNumber: '1-23',
        })
      ).status,
    ).toBe(400);
    expect(
      db.prepare('SELECT COUNT(*) AS n FROM supplier_invoices WHERE supplier_id=?').get(supplierId),
    ).toEqual({ n: 1 });
    const rejected = await post('/api/v1/expenses/pay', {
      ...payment,
      operationKey: randomUUID(),
      expectedRevision: expense.revision + 1,
    });
    expect(rejected.status).toBe(400);
    expect(db.prepare('SELECT balance_cents FROM expenses WHERE id=?').get(expense.id)).toEqual({
      balance_cents: 6000,
    });
    expect(
      (await post('/api/v1/funds/open', { ...input, name: 'Otra', operationKey: randomUUID() }))
        .status,
    ).toBe(400);
    expect(db.prepare('SELECT COUNT(*) AS n FROM fund_accounts').get()).toEqual({ n: 1 });
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    await app.close();
    await runtime.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
