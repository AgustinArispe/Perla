import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { AuthService } from '../../src/worker/auth/service';

test('HTTP protege anticipos y separa clientes de proveedores', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-advances-http-'));
  const runtime = new ServerRuntime({
    databasePath: join(dir, 'db.sqlite'),
    backupDirectory: join(dir, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const password = 'Prueba-Perla-2026!';
  new AuthService(runtime.database).bootstrap({ name: 'Dueña', username: 'jefe', password });
  const partyId = randomUUID();
  runtime.database
    .prepare(
      "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ambos','ambos',1,1,1,'now','now')",
    )
    .run(partyId);
  const app = await createServer(
    { origin: 'http://pos.test', production: false, trustProxy: false, logger: false },
    runtime,
  );
  try {
    const base = { host: 'pos.test', origin: 'http://pos.test' };
    const payload = {
      operationKey: randomUUID(),
      partyId,
      businessDate: '2026-11-01',
      direction: 'IN',
      method: 'TRANSFER',
      amountCents: 100,
    };
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/customer-advances/receive',
          headers: base,
          payload,
        })
      ).statusCode,
    ).toBe(403);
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
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/customer-advances/receive',
          headers,
          payload,
        })
      ).statusCode,
    ).toBe(403);
    runtime.database
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('CUSTOMER_ADVANCES',1,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
      )
      .run();
    const created = await app.inject({
      method: 'POST',
      url: '/api/v1/customer-advances/receive',
      headers,
      payload,
    });
    expect(created.statusCode).toBe(200);
    const repeated = await app.inject({
      method: 'POST',
      url: '/api/v1/customer-advances/receive',
      headers,
      payload,
    });
    expect(repeated.json()).toEqual(created.json());
    const paymentId = created.json().value.paymentId as string;
    runtime.database
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('SUPPLIER_ADVANCES',1,'now') ON CONFLICT(feature_key) DO UPDATE SET enabled=1",
      )
      .run();
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/supplier-advances/refund',
          headers,
          payload: {
            operationKey: randomUUID(),
            paymentId,
            businessDate: '2026-11-01',
            method: 'TRANSFER',
            amountCents: 50,
            reason: 'Prueba',
          },
        })
      ).statusCode,
    ).toBe(400);
    runtime.database
      .prepare("UPDATE business_features SET enabled=0 WHERE feature_key='SUPPLIER_ADVANCES'")
      .run();
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/customer-advances/receive',
          headers,
          payload: { ...payload, operationKey: randomUUID(), direction: 'OUT' },
        })
      ).statusCode,
    ).toBe(400);
    const list = await app.inject({
      method: 'POST',
      url: '/api/v1/customer-advances/list',
      headers,
      payload: { partyId },
    });
    expect(list.statusCode).toBe(200);
    expect(list.json().value.items).toHaveLength(1);
    const refund = await app.inject({
      method: 'POST',
      url: '/api/v1/customer-advances/refund',
      headers,
      payload: {
        operationKey: randomUUID(),
        paymentId,
        businessDate: '2026-11-01',
        method: 'TRANSFER',
        amountCents: 50,
        reason: 'Reintegro parcial',
      },
    });
    expect(refund.statusCode).toBe(200);
    const history = await app.inject({
      method: 'POST',
      url: '/api/v1/customer-advances/history',
      headers,
      payload: { paymentId },
    });
    expect(history.statusCode).toBe(200);
    expect(history.json().value.refunds.items).toEqual([
      expect.objectContaining({ amountCents: 50, reason: 'Reintegro parcial' }),
    ]);
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/supplier-advances/list',
          headers,
          payload: { partyId },
        })
      ).statusCode,
    ).toBe(200);
  } finally {
    await app.close();
    runtime.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
