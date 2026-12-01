import { randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { AuthService } from '../../src/worker/auth/service';

test('contador puede consultar y no modificar por HTTP; revocación invalida sesión', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-consultant-'));
  const runtime = new ServerRuntime({
    databasePath: join(directory, 'db.sqlite'),
    backupDirectory: join(directory, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const auth = new AuthService(runtime.database);
  const password = 'Prueba-Contador-2026!';
  const owner = auth.bootstrap({ name: 'Jefe', username: 'jefe', password });
  runtime.database.pragma('foreign_keys=OFF');
  runtime.database
    .transaction(() =>
      runtime.database.exec(
        readFileSync('src/worker/db/migrations/048_consultant_role.sql', 'utf8'),
      ),
    )
    .immediate();
  runtime.database.pragma('legacy_alter_table=OFF');
  runtime.database.pragma('foreign_keys=ON');
  runtime.database
    .prepare("UPDATE business_features SET enabled=1 WHERE feature_key='SUPPLIERS_PURCHASES'")
    .run();
  const user = auth.saveUser(owner.sessionToken, {
    name: 'Contador',
    username: 'contador',
    password,
    role: 'CONSULTANT',
    active: true,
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
      payload: { username: user.username, password },
    });
    expect(login.statusCode).toBe(200);
    const headers = {
      ...base,
      cookie: (login.headers['set-cookie'] as string).split(';')[0]!,
      'x-csrf-token': login.json().value.csrfToken as string,
    };
    expect(
      (await app.inject({ url: '/api/v1/dashboard/monthly?month=2026-10', headers })).statusCode,
    ).toBe(200);
    expect((await app.inject({ url: '/api/v1/settings/features', headers })).statusCode).toBe(200);
    expect((await app.inject({ url: '/api/v1/users', headers })).statusCode).toBe(403);
    const exported = await app.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: { dataset: 'purchases', filters: {} },
    });
    expect(exported.statusCode, exported.body).toBe(200);
    const preview = await app.inject({ method: 'POST', url: '/api/v1/exports/preview', headers, payload: { request: { dataset: 'purchases', filters: {} } } });
    expect(preview.statusCode, preview.body).toBe(200);
    const sales = await app.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: { dataset: 'sales', filters: {} },
    });
    expect(sales.statusCode, sales.body).toBe(200);
    const report = await app.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: { dataset: 'dashboard', filters: { month: '2026-10' } },
    });
    expect(report.statusCode, report.body).toBe(200);
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/exports/excel',
          headers,
          payload: { dataset: 'users', filters: {} },
        })
      ).statusCode,
    ).toBe(403);
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/exports/preview',
          headers,
          payload: { request: { dataset: 'users', filters: {} } },
        })
      ).statusCode,
    ).toBe(403);
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/users',
          headers,
          payload: { username: 'otro', name: 'Otro', role: 'OWNER', active: true, password },
        })
      ).statusCode,
    ).toBe(403);
    auth.saveUser(owner.sessionToken, {
      id: user.id,
      expectedRevision: user.revision,
      username: user.username,
      name: user.name,
      role: 'CONSULTANT',
      active: false,
    });
    expect(
      (await app.inject({ url: '/api/v1/dashboard/monthly?month=2026-10', headers })).statusCode,
    ).toBe(401);
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/exports/excel',
          headers,
          payload: { dataset: 'purchases', filters: {} },
        })
      ).statusCode,
    ).toBe(401);
  } finally {
    await app.close();
    runtime.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
