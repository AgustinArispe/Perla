import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { AuthService } from '../../src/worker/auth/service';
import { ExpenseService } from '../../src/worker/expenses/service';

test('HTTP protege programación de cuotas, respeta idempotencia y agenda desglosada', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-installments-http-'));
  const runtime = new ServerRuntime({
    databasePath: join(directory, 'db.sqlite'),
    backupDirectory: join(directory, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const auth = new AuthService(runtime.database);
  const password = 'Prueba-Perla-2026!';
  const actor = auth.bootstrap({ name: 'Dueña', username: 'jefe', password }).user;
  const expense = new ExpenseService(runtime.database).post(
    {
      operationKey: randomUUID(),
      businessDate: '2026-10-10',
      category: 'Servicios',
      description: 'Luz',
      amountCents: 100,
    },
    actor,
  );
  const app = await createServer(
    { origin: 'http://pos.test', production: false, trustProxy: false, logger: false },
    runtime,
  );
  try {
    const login = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: { host: 'pos.test', origin: 'http://pos.test' },
      payload: { username: 'jefe', password },
    });
    const headers = {
      host: 'pos.test',
      origin: 'http://pos.test',
      cookie: (login.headers['set-cookie'] as string).split(';')[0]!,
      'x-csrf-token': login.json().value.csrfToken as string,
    };
    const input = {
      kind: 'EXPENSE',
      obligationId: expense.id,
      dueDates: ['2026-11-10', '2026-12-10', '2027-01-10'],
      operationKey: randomUUID(),
    };
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/installments/schedule',
          headers,
          payload: input,
        })
      ).statusCode,
    ).toBe(403);
    runtime.database
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,mode,updated_at_utc) VALUES('PAYMENT_TERMS',1,'ACTIVE',?) ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
      )
      .run(new Date().toISOString());
    const scheduled = await app.inject({
      method: 'POST',
      url: '/api/v1/installments/schedule',
      headers,
      payload: input,
    });
    expect(scheduled.statusCode).toBe(200);
    const retry = await app.inject({
      method: 'POST',
      url: '/api/v1/installments/schedule',
      headers,
      payload: input,
    });
    expect(retry.json().value).toEqual(scheduled.json().value);
    const agenda = await app.inject({
      method: 'POST',
      url: '/api/v1/control',
      headers,
      payload: { area: 'operations', action: 'agenda', input: { kind: 'ALL', bucket: 'ALL' } },
    });
    expect(agenda.statusCode).toBe(200);
    expect(
      agenda
        .json()
        .value.items.filter((x: { obligationId: string }) => x.obligationId === expense.id)
        .map((x: { balanceCents: number }) => x.balanceCents),
    ).toEqual([33, 33, 34]);
    expect(agenda.json().value.summary.payableCents).toBe(100);
  } finally {
    await app.close();
    await runtime.close();
    rmSync(directory, { recursive: true, force: true });
  }
}, 30000);
