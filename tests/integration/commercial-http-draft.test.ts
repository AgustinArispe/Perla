import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { request } from 'node:http';
import { expect, test } from 'vitest';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { StockService } from '../../src/worker/stock/service';
import { CommercialOrderService } from '../../src/worker/commercial-orders/service';

test('entregas concurrentes con stock finito y consultas simultáneas no sobrevenden', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-commercial-load-'));
  const benchDb = process.env.PERLA_COMMERCE_HTTP_BENCH_DB;
  if (benchDb && !resolve(benchDb).startsWith(`${resolve('.data/query-benchmarks')}${sep}`))
    throw new Error('La medición requiere un fixture aislado de benchmark');
  const runtime = new ServerRuntime({
    databasePath: benchDb ? resolve(benchDb) : join(directory, 'db.sqlite'),
    backupDirectory: join(directory, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const auth = new AuthService(runtime.database);
  const password = benchDb ? 'Benchmark-Only-2026!' : 'Prueba-Perla-2026!';
  const username = benchDb ? 'benchmark' : 'jefe';
  const owner = benchDb
    ? auth.login({ username, password }).user
    : auth.bootstrap({ name: 'Dueña', username, password }).user;
  if (
    !runtime.database
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'")
      .get()
  )
    runtime.database.exec(
      readFileSync('src/worker/db/migrations/049_commercial_documents_draft.sql', 'utf8'),
    );
  runtime.database
    .prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES('CUSTOMER_ORDERS',1,?,'ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
    )
    .run(new Date().toISOString());
  for (const feature of ['STOCK_RESERVATIONS', 'PARTIAL_DELIVERIES'])
    runtime.database
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES (?,1,?,'ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
      )
      .run(feature, new Date().toISOString());
  runtime.database
    .prepare(
      "UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key IN ('DELIVERY_NOTES_SALES','STOCK_CONTROL')",
    )
    .run();
  const catalog = new CatalogRepository(runtime.database);
  const product = catalog.save({
    sku: `LOAD-${randomUUID()}`,
    barcode: null,
    name: 'Producto carga',
    saleUnit: 'UNIT',
    priceCents: 100,
    category: null,
    active: true,
    trackStock: true,
    minStockBase: 0,
  });
  const stock = new StockService(runtime.database, catalog);
  stock.opening({
    productId: product.id,
    countedBase: 10,
    expectedRevision: 0,
    expectedProductRevision: product.revision,
    reason: 'Inicio',
    operationKey: randomUUID(),
  });
  const orders = new CommercialOrderService(runtime.database);
  const inputs = Array.from({ length: 5 }, () => {
    const order = orders.createOrder(
      {
        operationKey: randomUUID(),
        customerId: null,
        lines: [{ productId: product.id, quantityBase: 3, unitPriceCents: 100 }],
      },
      owner,
    );
    const confirmed = orders.confirmOrder(order.id, order.revision, owner);
    const line = runtime.database
      .prepare('SELECT id FROM commercial_lines WHERE document_id=?')
      .get(order.id) as { id: string };
    return {
      orderId: order.id,
      expectedRevision: confirmed.revision,
      operationKey: randomUUID(),
      locationId: '00000000-0000-4000-8000-000000000022',
      recipient: 'Cliente',
      items: [{ lineId: line.id, quantityBase: 3 }],
      payments: [{ method: 'DEBIT', amountCents: 300 }],
    };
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
      payload: { username, password },
    });
    const headers = {
      ...base,
      cookie: (login.headers['set-cookie'] as string).split(';')[0]!,
      'x-csrf-token': login.json().value.csrfToken as string,
    };
    const address = await app.listen({ host: '127.0.0.1', port: 0 });
    const send = (path: string, method: string, payload?: unknown) =>
      new Promise<number>((resolve, reject) => {
        const req = request(
          `${address}${path}`,
          {
            method,
            headers: { ...headers, ...(payload ? { 'content-type': 'application/json' } : {}) },
          },
          (response) => {
            response.resume();
            response.on('end', () => resolve(response.statusCode ?? 0));
          },
        );
        req.on('error', reject);
        req.end(payload ? JSON.stringify(payload) : undefined);
      });
    const start = performance.now();
    const [deliveries, reads] = await Promise.all([
      Promise.all(
        inputs.map((payload) => send('/api/v1/commercial-orders/deliver', 'POST', payload)),
      ),
      Promise.all(Array.from({ length: 5 }, () => send('/api/v1/products?limit=10', 'GET'))),
    ]);
    console.info(
      `Carga HTTP local por red: 5 entregas + 5 consultas con stock: ${(performance.now() - start).toFixed(1)} ms`,
    );
    expect(deliveries.filter((status) => status === 200)).toHaveLength(3);
    expect(reads.every((status) => status === 200)).toBe(true);
    expect(
      runtime.database
        .prepare('SELECT quantity_base AS n FROM inventory_balances WHERE product_id=?')
        .get(product.id),
    ).toEqual({ n: 1 });
    expect(
      runtime.database
        .prepare("SELECT COUNT(*) n FROM sale_items WHERE product_id=? AND document_type='SALE'")
        .get(product.id),
    ).toEqual({ n: 3 });
  } finally {
    await app.close();
    await runtime.close();
    rmSync(directory, { recursive: true, force: true });
  }
}, 30000);

test('presupuestos HTTP exige sesión y función habilitada, y permite listar en esquema temporal', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'perla-commercial-http-'));
  const runtime = new ServerRuntime({
    databasePath: join(directory, 'db.sqlite'),
    backupDirectory: join(directory, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const auth = new AuthService(runtime.database);
  const password = 'Prueba-Perla-2026!';
  auth.bootstrap({ name: 'Dueña', username: 'jefe', password });
  const product = new CatalogRepository(runtime.database).save({
    sku: 'HTTP-QUO',
    barcode: null,
    name: 'Producto',
    saleUnit: 'UNIT',
    priceCents: 100,
    category: null,
    active: true,
    trackStock: false,
    minStockBase: 0,
  });
  const app = await createServer(
    { origin: 'http://pos.test', production: false, trustProxy: false, logger: false },
    runtime,
  );
  try {
    const base = { host: 'pos.test', origin: 'http://pos.test' };
    expect((await app.inject({ url: '/api/v1/commercial-quotes', headers: base })).statusCode).toBe(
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
    const forged = await app.inject({
      method: 'POST',
      url: '/api/v1/commercial-orders/deliver',
      headers,
      payload: {
        orderId: randomUUID(),
        expectedRevision: 1,
        operationKey: randomUUID(),
        locationId: randomUUID(),
        recipient: 'Cliente',
        items: [{ lineId: randomUUID(), quantityBase: 1 }],
        payments: [],
        terminalId: randomUUID(),
      },
    });
    expect(forged.statusCode).toBe(400);
    expect((await app.inject({ url: '/api/v1/commercial-quotes', headers })).statusCode).toBe(403);
    runtime.database
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES('QUOTATIONS',1,?,'ACTIVE')",
      )
      .run(new Date().toISOString());
    const created = await app.inject({
      method: 'POST',
      url: '/api/v1/commercial-quotes',
      headers,
      payload: {
        operationKey: randomUUID(),
        customerId: null,
        validUntil: '2099-12-31',
        lines: [{ productId: product.id, quantityBase: 2, unitPriceCents: 100 }],
      },
    });
    expect(created.statusCode).toBe(200);
    const listed = await app.inject({ url: '/api/v1/commercial-quotes?limit=1', headers });
    expect(listed.statusCode).toBe(200);
    expect(listed.json().value.items).toHaveLength(1);
    runtime.database
      .prepare(
        "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES('CUSTOMER_ORDERS',1,?,'ACTIVE')",
      )
      .run(new Date().toISOString());
    for (const feature of ['STOCK_RESERVATIONS', 'PARTIAL_DELIVERIES'])
      runtime.database
        .prepare(
          "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES (?,1,?,'ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
        )
        .run(feature, new Date().toISOString());
    runtime.database
      .prepare(
        "UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key='DELIVERY_NOTES_SALES'",
      )
      .run();
    const locations = await app.inject({ url: '/api/v1/commercial-orders/locations', headers });
    expect(locations.statusCode).toBe(200);
    expect(
      locations
        .json()
        .value.some(
          (location: { id: string }) => location.id === '00000000-0000-4000-8000-000000000022',
        ),
    ).toBe(true);
    const orderResponse = await app.inject({
      method: 'POST',
      url: '/api/v1/commercial-orders',
      headers,
      payload: {
        operationKey: randomUUID(),
        customerId: null,
        lines: [{ productId: product.id, quantityBase: 2, unitPriceCents: 80 }],
      },
    });
    expect(orderResponse.statusCode).toBe(200);
    const order = orderResponse.json().value;
    const confirmed = await app.inject({
      method: 'POST',
      url: '/api/v1/commercial-orders/confirm',
      headers,
      payload: { id: order.id, expectedRevision: order.revision },
    });
    expect(confirmed.statusCode).toBe(200);
    const detail = await app.inject({ url: `/api/v1/commercial-orders/${order.id}`, headers });
    expect(detail.statusCode).toBe(200);
    const input = {
      orderId: order.id,
      expectedRevision: confirmed.json().value.revision,
      operationKey: randomUUID(),
      locationId: '00000000-0000-4000-8000-000000000022',
      recipient: 'Cliente',
      items: [{ lineId: detail.json().value.lines[0].id, quantityBase: 1 }],
      payments: [
        { method: 'DEBIT', amountCents: 50 },
        { method: 'TRANSFER', amountCents: 30 },
      ],
    };
    const start = performance.now();
    const concurrent = await Promise.all(
      Array.from({ length: 5 }, () =>
        app.inject({
          method: 'POST',
          url: '/api/v1/commercial-orders/deliver',
          headers,
          payload: input,
        }),
      ),
    );
    const elapsed = performance.now() - start;
    const delivered = concurrent[0]!;
    expect(delivered.statusCode).toBe(200);
    expect(concurrent.map((response) => response.statusCode)).toEqual([200, 200, 200, 200, 200]);
    expect(new Set(concurrent.map((response) => response.json().value.sale.id)).size).toBe(1);
    console.info(
      `Cinco solicitudes simultáneas de entrega idempotente (HTTP inyectado): ${elapsed.toFixed(1)} ms`,
    );
    const retried = await app.inject({
      method: 'POST',
      url: '/api/v1/commercial-orders/deliver',
      headers,
      payload: input,
    });
    expect(retried.statusCode).toBe(200);
    expect(retried.json().value.sale.id).toBe(delivered.json().value.sale.id);
    expect(runtime.database.prepare('SELECT count(*) AS n FROM sales').get()).toEqual({ n: 1 });
    expect(
      runtime.database
        .prepare('SELECT method,amount_cents FROM sale_order_payments ORDER BY method')
        .all(),
    ).toEqual([
      { method: 'DEBIT', amount_cents: 50 },
      { method: 'TRANSFER', amount_cents: 30 },
    ]);
  } finally {
    await app.close();
    await runtime.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
