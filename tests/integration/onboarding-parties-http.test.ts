import { createHash, randomBytes } from 'node:crypto';
import ExcelJS from 'exceljs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { ServerRuntime } from '../../src/server/runtime';
import { createServer } from '../../src/server/app';

test('importación de terceros exige sesión y módulo y no duplica ante reintentos', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-parties-'));
  const path = join(directory, 'db.sqlite');
  const db = openDatabase(path);
  const password = 'Prueba-Parties-2026!';
  new AuthService(db).bootstrap({ name: 'Jefe', username: 'jefe', password });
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
    const payload = {
      contentBase64: Buffer.from('id,nombre,tipo\n001,Ana Perez,CLIENTE').toString('base64'),
      mapping: { externalId: 'id', name: 'nombre', role: 'tipo' },
    };
    expect([401, 403]).toContain(
      (
        await app.inject({
          method: 'POST',
          url: '/api/v1/parties/import/preview',
          headers: base,
          payload,
        })
      ).statusCode,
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
    const blocked = await app.inject({
      method: 'POST',
      url: '/api/v1/parties/import/preview',
      headers,
      payload,
    });
    expect(blocked.statusCode).not.toBe(200);
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Datos');
    sheet.addRow(['id', 'nombre', 'tipo']);
    sheet.addRow(['0002', 'Eva López', 'CLIENTE']);
    const xlsx = Buffer.from(await workbook.xlsx.writeBuffer());
    const excelPayload = { kind: 'parties', contentBase64: xlsx.toString('base64'), mapping: payload.mapping };
    const unauthorized = await app.inject({ method: 'POST', url: '/api/v1/import/xlsx/preview', headers: base, payload: excelPayload });
    expect([401, 403]).toContain(unauthorized.statusCode);
    const disabled = await app.inject({ method: 'POST', url: '/api/v1/import/xlsx/preview', headers, payload: excelPayload });
    expect(disabled.statusCode).not.toBe(200);
    const writer = openDatabase(path);
    writer
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('OPENING_IMPORTS',1,'2026-01-01')",
      )
      .run();
    writer.close();
    const excelPreview = await app.inject({ method: 'POST', url: '/api/v1/import/xlsx/preview', headers, payload: excelPayload });
    expect(excelPreview.statusCode, excelPreview.body).toBe(200);
    expect(excelPreview.json().value.fileHash).toBe(createHash('sha256').update(xlsx).digest('hex'));
    expect(excelPreview.json().value.rows[0].externalId).toBe('0002');
    const forged = await app.inject({ method: 'POST', url: '/api/v1/import/xlsx/preview', headers, payload: { ...excelPayload, csvBase64: payload.contentBase64 } });
    expect(forged.statusCode).not.toBe(200);
    const preview = await app.inject({
      method: 'POST',
      url: '/api/v1/parties/import/preview',
      headers,
      payload,
    });
    expect(preview.statusCode, preview.body).toBe(200);
    const commit = {
      token: preview.json().value.token,
      sourceName: 'clientes.csv',
      links: { '001': null },
    };
    const saved = await app.inject({
      method: 'POST',
      url: '/api/v1/parties/import/commit',
      headers,
      payload: commit,
    });
    expect(saved.statusCode, saved.body).toBe(200);
    const retry = await app.inject({
      method: 'POST',
      url: '/api/v1/parties/import/commit',
      headers,
      payload: commit,
    });
    expect(retry.json().value).toEqual({ alreadyApplied: true, applied: 1 });
  } finally {
    await app.close();
    await runtime.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
