import { randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { exportSelectedProducts } from '../../src/server/product-export';
import { writeFileSync } from 'node:fs';
import Database from 'better-sqlite3';

test('exportación aislada mantiene selección, códigos y autorización por sesión', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-products-stream-'));
  const path = join(dir, 'data.sqlite');
  const runtime = new ServerRuntime({
    databasePath: path,
    backupDirectory: join(dir, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const auth = new AuthService(runtime.database);
  const grant = auth.bootstrap({
    name: 'Dueña',
    username: 'owner',
    password: 'Prueba-Perla-2026!',
  });
  auth.saveUser(grant.sessionToken, {
    name: 'Vendedor',
    username: 'seller',
    role: 'SELLER',
    active: true,
    password: 'Prueba-Perla-2026!',
  });
  const catalog = new CatalogRepository(runtime.database);
  const p = catalog.save({
    name: 'Producto',
    sku: 'P-1',
    barcode: '0012345678905',
    category: null,
    saleUnit: 'UNIT',
    priceCents: 12345,
    active: true,
    trackStock: false,
    minStockBase: 0,
  });
  const server = await createServer(
    {
      origin: 'http://pos.test',
      production: false,
      trustProxy: false,
      logger: false,
      databasePath: path,
      productExportWorkerPath: resolve('dist/api/product-export-worker.cjs'),
    },
    runtime,
  );
  try {
    const base = { host: 'pos.test', origin: 'http://pos.test' };
    const login = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: base,
      payload: { username: 'owner', password: 'Prueba-Perla-2026!' },
    });
    const cookie = (login.headers['set-cookie'] as string).split(';')[0]!;
    const headers = { ...base, cookie, 'x-csrf-token': login.json().value.csrfToken as string };
    const payload = { dataset: 'products', filters: {}, selectedIds: [p.id] };
    runtime.database
      .prepare(
        `INSERT INTO sales(id,number,checkout_key,payload_hash,status,created_at_utc,business_date,local_month,subtotal_cents,discount_cents,total_cents,discount_json)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,
      )
      .run(
        'sale-stream',
        1,
        'key-stream',
        'hash',
        'COMPLETED',
        '2026-10-01T12:00:00Z',
        '2026-10-01',
        '2026-10',
        12345,
        0,
        12345,
        '{"type":"NONE"}',
      );
    expect(
      (
        await server.inject({
          method: 'POST',
          url: '/api/v1/exports/excel',
          headers: base,
          payload,
        })
      ).statusCode,
    ).toBe(403);
    const seller = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: base,
      payload: { username: 'seller', password: 'Prueba-Perla-2026!' },
    });
    const sellerHeaders = {
      ...base,
      cookie: (seller.headers['set-cookie'] as string).split(';')[0]!,
      'x-csrf-token': seller.json().value.csrfToken as string,
    };
    expect(
      (
        await server.inject({
          method: 'POST',
          url: '/api/v1/exports/excel',
          headers: sellerHeaders,
          payload,
        })
      ).statusCode,
    ).toBe(403);
    const response = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload,
    });
    expect(response.statusCode).toBe(200);
    const salesResponse = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: {
        dataset: 'sales',
        filters: { fromDate: '2026-10-01', toDate: '2026-10-01', status: 'COMPLETED' },
      },
    });
    expect(salesResponse.statusCode).toBe(200);
    const salesBook = new ExcelJS.Workbook();
    await salesBook.xlsx.load(salesResponse.rawPayload as never);
    expect(salesBook.getWorksheet('Ventas')!.getCell('G2').value).toBe(123.45);
    expect(salesBook.getWorksheet('Ventas')!.getCell('D2').value).toBe('Completada');
    const preview = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/preview',
      headers,
      payload: { request: { dataset: 'sales', filters: {} } },
    });
    expect(preview.statusCode).toBe(200);
    const selectedKey = preview.json().value.items[0].key as string;
    const selectedSale = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: { dataset: 'sales', filters: {}, selection: [selectedKey] },
    });
    expect(selectedSale.statusCode).toBe(200);
    const selectedBook = new ExcelJS.Workbook();
    await selectedBook.xlsx.load(selectedSale.rawPayload as never);
    expect(selectedBook.getWorksheet('Ventas')!.getCell('G2').value).toBe(123.45);
    const filteredSelection = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: {
        dataset: 'sales',
        filters: { statuses: ['COMPLETED', 'VOIDED'] },
        selection: [selectedKey],
      },
    });
    expect(filteredSelection.statusCode).toBe(200);
    const filteredBook = new ExcelJS.Workbook();
    await filteredBook.xlsx.load(filteredSelection.rawPayload as never);
    expect(filteredBook.getWorksheet('Ventas')!.getCell('G2').value).toBe(123.45);
    const excludedSelection = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: { dataset: 'sales', filters: { statuses: ['VOIDED'] }, selection: [selectedKey] },
    });
    expect(excludedSelection.statusCode).toBe(409);
    runtime.database
      .prepare("UPDATE sales SET business_date='2026-10-02' WHERE id='sale-stream'")
      .run();
    const staleSelection = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: { dataset: 'sales', filters: {}, selection: [selectedKey] },
    });
    expect(staleSelection.statusCode).toBe(409);
    runtime.database
      .prepare("UPDATE sales SET business_date='2026-10-01' WHERE id='sale-stream'")
      .run();
    const noSales = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: { dataset: 'sales', filters: { fromDate: '2026-10-02', status: 'COMPLETED' } },
    });
    expect(noSales.statusCode).toBe(200);
    const emptyBook = new ExcelJS.Workbook();
    await emptyBook.xlsx.load(noSales.rawPayload as never);
    expect(emptyBook.getWorksheet('Ventas')!.rowCount).toBe(1);
    const forbiddenSales = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers: sellerHeaders,
      payload: { dataset: 'sales', filters: {} },
    });
    expect(forbiddenSales.statusCode).toBe(403);
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(response.rawPayload as never);
    expect(book.getWorksheet('Perla')).toBeTruthy();
    expect(book.getWorksheet('Productos')!.getCell('C2').value).toBe('0012345678905');
    expect(book.getWorksheet('Productos')!.getCell('G2').value).toBe(123.45);
    expect(book.getWorksheet('Productos')!.getRow(1).values).not.toContain('Costo');
    const missing = await server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: { ...payload, selectedIds: ['00000000-0000-4000-8000-000000000000'] },
    });
    expect(missing.statusCode).toBe(409);
  } finally {
    await server.close();
    await runtime.close();
    rmSync(dir, { recursive: true, force: true });
  }
}, 20000);

test('cancelar una exportación detiene el worker sin esperar el timeout', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-products-cancel-'));
  const worker = join(dir, 'slow.cjs');
  writeFileSync(worker, 'setInterval(() => {}, 1000);');
  const controller = new AbortController();
  try {
    const operation = exportSelectedProducts(
      worker,
      join(dir, 'unused.sqlite'),
      [],
      controller.signal,
    );
    setTimeout(() => controller.abort(), 30);
    await expect(operation).rejects.toThrow('cancelada');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('restauración no comienza mientras una exportación lee la base', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-products-restore-'));
  const path = join(dir, 'data.sqlite');
  const worker = join(dir, 'slow.cjs');
  const ready = join(dir, 'reader-ready');
  writeFileSync(
    worker,
    `const {parentPort,workerData}=require('node:worker_threads'); const fs=require('node:fs'); const Database=require(${JSON.stringify(require.resolve('better-sqlite3'))}); const db=new Database(workerData.databasePath,{readonly:true}); db.exec('BEGIN'); db.prepare('SELECT COUNT(*) FROM products').get(); fs.writeFileSync(${JSON.stringify(ready)},'1'); setTimeout(()=>{db.exec('COMMIT');db.close();fs.writeFileSync(workerData.filename,'test');parentPort.postMessage({ok:true})},1200);`,
  );
  const runtime = new ServerRuntime({
    databasePath: path,
    backupDirectory: join(dir, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  new AuthService(runtime.database).bootstrap({
    name: 'Dueña',
    username: 'owner',
    password: 'Prueba-Perla-2026!',
  });
  const server = await createServer(
    {
      origin: 'http://pos.test',
      production: false,
      trustProxy: false,
      logger: false,
      databasePath: path,
      productExportWorkerPath: worker,
    },
    runtime,
  );
  try {
    const base = { host: 'pos.test', origin: 'http://pos.test' };
    const login = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: base,
      payload: { username: 'owner', password: 'Prueba-Perla-2026!' },
    });
    const headers = {
      ...base,
      cookie: (login.headers['set-cookie'] as string).split(';')[0]!,
      'x-csrf-token': login.json().value.csrfToken as string,
    };
    const backup = await server.inject({
      method: 'POST',
      url: '/api/v1/backups',
      headers,
      payload: {},
    });
    expect(backup.statusCode).toBe(200);
    const preview = await server.inject({
      method: 'POST',
      url: `/api/v1/backups/${backup.json().value.id}/preview`,
      headers,
      payload: {},
    });
    expect(preview.statusCode).toBe(200);
    const previewToken = preview.json().value.previewToken as string;
    const exporting = server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: {
        dataset: 'products',
        filters: {},
        selectedIds: ['00000000-0000-4000-8000-000000000000'],
      },
    });
    // Wait until the reader has actually started its SQLite snapshot.
    const marker = async () => {
      for (let i = 0; i < 100; i++) {
        if (existsSync(ready)) return;
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      throw new Error('El lector no inició su snapshot');
    };
    await marker();
    const restore = await server.inject({
      method: 'POST',
      url: '/api/v1/backups/restore',
      headers,
      payload: { previewToken, currentPassword: 'Prueba-Perla-2026!' },
    });
    expect(restore.statusCode).toBe(409);
    expect(restore.json().error.code).toBe('DB_BUSY');
    await exporting;
    const after = await server.inject({
      method: 'POST',
      url: '/api/v1/backups/restore',
      headers,
      payload: { previewToken, currentPassword: 'Prueba-Perla-2026!' },
    });
    expect(after.statusCode).toBe(200);
    expect(after.json().value.restored).toBe(true);
    expect(runtime.database.pragma('integrity_check', { simple: true })).toBe('ok');
  } finally {
    await server.close();
    await runtime.close();
    rmSync(dir, { recursive: true, force: true });
  }
}, 15000);

test('snapshot lector retiene WAL hasta terminar, luego permite checkpoint', () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-stream-wal-'));
  const path = join(dir, 'wal.sqlite');
  const writer = new Database(path);
  writer.pragma('journal_mode = WAL');
  writer.exec('CREATE TABLE records (id INTEGER PRIMARY KEY, value TEXT NOT NULL)');
  writer.pragma('wal_checkpoint(TRUNCATE)');
  const reader = new Database(path, { readonly: true, fileMustExist: true });
  try {
    reader.exec('BEGIN');
    reader.prepare('SELECT COUNT(*) FROM records').get();
    writer.transaction(() => {
      const insert = writer.prepare('INSERT INTO records(value) VALUES (?)');
      for (let i = 0; i < 500; i++) insert.run('x'.repeat(500));
    })();
    const during = writer.pragma('wal_checkpoint(PASSIVE)') as {
      log: number;
      checkpointed: number;
    }[];
    expect(during[0]!.log).toBeGreaterThan(during[0]!.checkpointed);
    reader.exec('COMMIT');
    const after = writer.pragma('wal_checkpoint(TRUNCATE)') as { busy: number; log: number }[];
    expect(after[0]).toMatchObject({ busy: 0, log: 0 });
  } finally {
    reader.close();
    writer.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('buscar productos para Caja sigue disponible durante una exportación de 1.000 seleccionados', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-products-load-'));
  const path = join(dir, 'data.sqlite');
  const runtime = new ServerRuntime({
    databasePath: path,
    backupDirectory: join(dir, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const auth = new AuthService(runtime.database);
  auth.bootstrap({ name: 'Dueña', username: 'owner', password: 'Prueba-Perla-2026!' });
  const catalog = new CatalogRepository(runtime.database);
  const ids = runtime.database.transaction(() =>
    Array.from(
      { length: 1000 },
      (_, n) =>
        catalog.save({
          name: `Producto ${n}`,
          sku: `TEST-${n}`,
          barcode: null,
          category: null,
          saleUnit: 'UNIT',
          priceCents: 100,
          active: true,
          trackStock: false,
          minStockBase: 0,
        }).id,
    ),
  )();
  const server = await createServer(
    {
      origin: 'http://pos.test',
      production: false,
      trustProxy: false,
      logger: false,
      databasePath: path,
      productExportWorkerPath: resolve('dist/api/product-export-worker.cjs'),
    },
    runtime,
  );
  try {
    const base = { host: 'pos.test', origin: 'http://pos.test' };
    const login = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: base,
      payload: { username: 'owner', password: 'Prueba-Perla-2026!' },
    });
    const cookie = (login.headers['set-cookie'] as string).split(';')[0]!;
    const headers = { ...base, cookie, 'x-csrf-token': login.json().value.csrfToken as string };
    const download = server.inject({
      method: 'POST',
      url: '/api/v1/exports/excel',
      headers,
      payload: { dataset: 'products', filters: {}, selectedIds: ids },
    });
    const search = server.inject({
      method: 'GET',
      url: '/api/v1/products?query=TEST-999',
      headers,
    });
    const [excel, found] = await Promise.all([download, search]);
    expect(excel.statusCode).toBe(200);
    expect(found.statusCode).toBe(200);
    expect(found.json().value.items).toHaveLength(1);
  } finally {
    await server.close();
    await runtime.close();
    rmSync(dir, { recursive: true, force: true });
  }
}, 30000);
