import { request as httpRequest } from 'node:http';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, it } from 'vitest';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { WebWorkerClient } from '../../src/server/rpc';
import {initialPlan} from '../../src/shared/exploration';
import { AuthService } from '../../src/worker/auth/service';
import type { Product } from '../../src/shared/catalog';

async function fixture(openingQuantity = 1) {
  const directory = mkdtempSync(join(tmpdir(), 'perla-concurrency-qa-'));
  const options = {
    databasePath: join(directory, 'pos.sqlite'),
    backupDirectory: join(directory, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  };
  const runtime = new ServerRuntime(options);
  new AuthService(runtime.database).bootstrap({
    username: 'jefe',
    name: 'Dueña',
    password: 'Prueba-Perla-2026!',
  });
  runtime.close();
  const rpc = new WebWorkerClient(resolve('dist/api/worker.cjs'), options);
  await rpc.ready;
  const app = await createServer(
    { origin: 'http://pos.test', production: false, trustProxy: false, logger: false,databasePath:options.databasePath,explorationReaderPath:resolve('dist/api/explore-reader.cjs') },
    rpc,
  );
  const login = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    headers: { host: 'pos.test', origin: 'http://pos.test' },
    payload: { username: 'jefe', password: 'Prueba-Perla-2026!' },
  });
  expect(login.statusCode).toBe(200);
  const headers = {
    host: 'pos.test',
    origin: 'http://pos.test',
    cookie: (login.headers['set-cookie'] as string).split(';')[0]!,
    'x-csrf-token': login.json().value.csrfToken as string,
  };
  const request = (url: string, payload?: object, method: 'GET' | 'POST' | 'PUT' = 'POST') =>
    app.inject({ method, url: '/api/v1/' + url, headers, ...(payload ? { payload } : {}) });
  const call = async (url: string, payload?: object, method: 'GET' | 'POST' | 'PUT' = 'POST') => {
    const response = await request(url, payload, method);
    expect(response.statusCode, response.body).toBe(200);
    return response.json().value;
  };
  const terminal = await call('terminals', { name: 'Caja QA', active: true });
  await call('auth/terminal', { terminalId: terminal.id });
  const shift = await call('cash/open', {
    terminalId: terminal.id,
    openingCashCents: 10000,
    operationKey: randomUUID(),
  });
  const flags = await call('settings/features', undefined, 'GET');
  await call(
    'settings/features',
    {
      expectedRevision: flags.revision,
      enabled: { STOCK_CONTROL: true, RETURNS: true },
    },
    'PUT',
  );
  const product: Product = await call('products', {
    sku: 'QA',
    barcode: '000123456789',
    name: 'Última unidad',
    category: null,
    saleUnit: 'UNIT',
    priceCents: 1000,
    active: true,
    trackStock: true,
    minStockBase: 0,
  });
  const stock = await call('stock/opening', {
    productId: product.id,
    countedBase: openingQuantity,
    expectedRevision: 0,
    expectedProductRevision: product.revision,
    reason: 'Última unidad',
    operationKey: randomUUID(),
  });
  const body = () => ({
    checkoutKey: randomUUID(),
    lines: [
      {
        lineId: randomUUID(),
        productId: product.id,
        quantityBase: 1,
        expectedProductRevision: stock.productRevision,
        expectedPriceCents: 1000,
      },
    ],
    discount: { type: 'NONE' },
  });
  return {
    app,
    call,
    request,
    product,
    shift,
    body,
    async close() {
      await app.close();
      await rpc.close();
      rmSync(directory, { recursive: true, force: true });
    },
  };
}

it('HTTP concurrente: dos ventas distintas de la última unidad guardan solo una y un ingreso', async () => {
  const f = await fixture();
  try {
    const inputs = [f.body(), f.body()].map((body) => ({
      ...body,
      payments: [{ method: 'CASH', amountCents: 1000 }],
    }));
    const responses = await Promise.all(inputs.map((input) => f.request('sales', input)));
    expect(responses.filter((response) => response.statusCode === 200)).toHaveLength(1);
    expect(responses.filter((response) => !response.json().ok)).toHaveLength(1);
    expect((await f.call('stock/' + f.product.id, undefined, 'GET')).quantityBase).toBe(0);
    const stored = await Promise.all(
      inputs.map((input) => f.call('sales/by-key/' + input.checkoutKey, undefined, 'GET')),
    );
    expect(stored.filter(Boolean)).toHaveLength(1);
    const closed = await f.call('cash/close', {
      shiftId: f.shift.id,
      countedCashCents: 11000,
      operationKey: randomUUID(),
    });
    expect(closed).toMatchObject({ expectedCashCents: 11000, differenceCents: 0 });
  } finally {
    await f.close();
  }
});

it('HTTP concurrente: editar el mismo producto con una revisión no sobreescribe la primera edición', async () => {
  const f = await fixture();
  try {
    const current: Product = await f.call('products/' + f.product.id, undefined, 'GET');
    const changes = [2000, 3000].map((priceCents) => ({
      id: current.id,
      expectedRevision: current.revision,
      sku: current.sku,
      barcode: current.barcode,
      name: current.name,
      category: current.category,
      saleUnit: current.saleUnit,
      active: true,
      trackStock: true,
      minStockBase: 0,
      priceCents,
    }));
    const responses = await Promise.all(changes.map((change) => f.request('products', change)));
    const winner = responses.find((response) => response.json().ok)!;
    expect(responses.filter((response) => response.json().ok)).toHaveLength(1);
    expect(responses.find((response) => !response.json().ok)!.json().error.code).toBe(
      'REVISION_CONFLICT',
    );
    expect(await f.call('products/' + current.id, undefined, 'GET')).toMatchObject({
      priceCents: winner.json().value.priceCents,
      revision: current.revision + 1,
    });
  } finally {
    await f.close();
  }
});

it('HTTP concurrente: dos guardados de borrador con revisión cero conservan un único carrito', async () => {
  const f = await fixture();
  try {
    const responses = await Promise.all(
      [f.body(), f.body()].map((body) =>
        f.request('checkout/draft', { body, expectedRevision: 0 }, 'PUT'),
      ),
    );
    expect(responses.filter((response) => response.json().ok)).toHaveLength(1);
    expect(responses.find((response) => !response.json().ok)!.json().error.code).toBe(
      'REVISION_CONFLICT',
    );
    const winner = responses.find((response) => response.json().ok)!.json().value;
    expect(await f.call('checkout/draft', undefined, 'GET')).toEqual(winner);
    expect((await f.call('stock/' + f.product.id, undefined, 'GET')).quantityBase).toBe(1);
  } finally {
    await f.close();
  }
});

it('HTTP concurrente: dos devoluciones diferentes de la misma unidad reintegran una sola vez', async () => {
  const f = await fixture();
  try {
    const sale = await f.call('sales', {
      ...f.body(),
      payments: [{ method: 'CASH', amountCents: 1000 }],
    });
    const inputs = [randomUUID(), randomUUID()].map((operationKey) => ({
      saleId: sale.id,
      operationKey,
      reason: 'Devolución de la única unidad',
      refundMethod: 'CASH',
      items: [{ saleItemId: sale.items[0].id, quantityBase: 1, disposition: 'RESTOCK' }],
    }));
    const responses = await Promise.all(inputs.map((input) => f.request('sales/returns', input)));
    expect(responses.filter((response) => response.json().ok)).toHaveLength(1);
    expect(await f.call('sales/' + sale.id + '/returns', undefined, 'GET')).toHaveLength(1);
    expect((await f.call('stock/' + f.product.id, undefined, 'GET')).quantityBase).toBe(1);
    expect(
      await f.call('cash/close', {
        shiftId: f.shift.id,
        countedCashCents: 10000,
        operationKey: randomUUID(),
      }),
    ).toMatchObject({ expectedCashCents: 10000, differenceCents: 0 });
  } finally {
    await f.close();
  }
});

it('HTTP concurrente: un código de barras no puede identificar dos productos nuevos', async () => {
  const f = await fixture();
  try {
    const inputs = ['A', 'B'].map((suffix) => ({
      sku: 'NUEVO-' + suffix,
      barcode: '000999888777',
      name: 'Nuevo ' + suffix,
      category: null,
      saleUnit: 'UNIT',
      priceCents: 2000,
      active: true,
      trackStock: false,
      minStockBase: 0,
    }));
    const responses = await Promise.all(inputs.map((input) => f.request('products', input)));
    expect(responses.filter((response) => response.json().ok)).toHaveLength(1);
    expect(responses.find((response) => !response.json().ok)!.json().error.code).toBe('VALIDATION');
    const winner = responses.find((response) => response.json().ok)!.json().value;
    expect(await f.call('barcodes/000999888777', undefined, 'GET')).toMatchObject({
      id: winner.id,
    });
    const list = await f.call('products?query=Nuevo&limit=30', undefined, 'GET');
    expect(list.items).toHaveLength(1);
    expect(list.items[0].id).toBe(winner.id);
  } finally {
    await f.close();
  }
});

it.each(['venta primero', 'cierre primero'])(
  'HTTP concurrente: venta y cierre simultáneos mantienen arqueo y stock coherentes (%s)',
  async (order) => {
    const f = await fixture();
    try {
      const input = { ...f.body(), payments: [{ method: 'CASH', amountCents: 1000 }] };
      const sell = () => f.request('sales', input);
      const close = () =>
        f.request('cash/close', {
          shiftId: f.shift.id,
          countedCashCents: 10000,
          operationKey: randomUUID(),
        });
      const replies = await Promise.all(
        order === 'venta primero' ? [sell(), close()] : [close(), sell()],
      );
      const [saleResponse, closeResponse] =
        order === 'venta primero' ? replies : [replies[1]!, replies[0]!];
      expect(closeResponse!.statusCode, closeResponse!.body).toBe(200);
      const stored = await f.call('sales/by-key/' + input.checkoutKey, undefined, 'GET');
      const stock = await f.call('stock/' + f.product.id, undefined, 'GET');
      if (saleResponse!.json().ok) {
        expect(stored.id).toBe(saleResponse!.json().value.id);
        expect(stock.quantityBase).toBe(0);
        expect(closeResponse!.json().value).toMatchObject({
          expectedCashCents: 11000,
          differenceCents: -1000,
        });
      } else {
        expect(stored).toBeNull();
        expect(stock.quantityBase).toBe(1);
        expect(closeResponse!.json().value).toMatchObject({
          expectedCashCents: 10000,
          differenceCents: 0,
        });
      }
      const afterClosure = await f.request('sales', { ...input, checkoutKey: randomUUID() });
      expect(afterClosure.json().ok).toBe(false);
      expect((await f.call('stock/' + f.product.id, undefined, 'GET')).quantityBase).toBe(
        stock.quantityBase,
      );
    } finally {
      await f.close();
    }
  },
);

// Use real loopback sockets and the same public Host as the fixture's reverse proxy.
function send<T = unknown>(
  address: string,
  path: string,
  payload?: object,
  headers: Record<string, string> = {},
) {
  return new Promise<{
    status: number;
    body: { value: T; error?: { code: string } };
    cookie: string;
  }>((resolve, reject) => {
    const request = httpRequest(
      address + '/api/v1/' + path,
      {
        method: payload ? 'POST' : 'GET',
        headers: {
          host: 'pos.test',
          origin: 'http://pos.test',
          ...(payload ? { 'content-type': 'application/json' } : {}),
          ...headers,
        },
      },
      (response) => {
        let data = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => {
          data += chunk;
        });
        response.on('error', reject);
        response.on('end', () => {
          try {
            resolve({
              status: response.statusCode!,
              body: JSON.parse(data),
              cookie: response.headers['set-cookie']?.[0]?.split(';')[0] ?? '',
            });
          } catch (error) {
            reject(error);
          }
        });
      },
    );
    request.on('error', reject);
    request.end(payload ? JSON.stringify(payload) : undefined);
  });
}

it('20 vendedores simultáneos: permisos, reintentos, última unidad y arqueos por caja', async () => {
  const count = 20;
  const explorationBench=process.env.PERLA_BENCH_EXPLORATION==='1';
  const measure = explorationBench||process.env.PERLA_BENCH_QUOTE_MVP === '1';
  const rounds = 12;
  const f = await fixture(count + 1 + (measure ? count * rounds : 0));
  try {
    const address = await f.app.listen({ host: '127.0.0.1', port: 0 });
    const users = [];
    for (let i = 0; i < count; i++) {
      const username = 'caja' + i;
      const password = 'Prueba-Perla-2026!';
      await f.call('users', {
        username,
        name: 'Caja ' + i,
        password,
        role: 'SELLER',
        active: true,
      });
      const terminal = await f.call('terminals', { name: 'Terminal ' + i, active: true });
      const login = await send<{ csrfToken: string }>(address, 'auth/login', {
        username,
        password,
      });
      expect(login.status).toBe(200);
      const headers = { cookie: login.cookie, 'x-csrf-token': login.body.value.csrfToken };
      const call = async <T = unknown>(path: string, payload?: object) => {
        const result = await send<T>(address, path, payload, headers);
        expect(result.status, JSON.stringify(result.body)).toBe(200);
        return result.body.value;
      };
      await call('auth/terminal', { terminalId: terminal.id });
      const shift = await call<{ id: string }>('cash/open', {
        terminalId: terminal.id,
        openingCashCents: 0,
        operationKey: randomUUID(),
      });
      users.push({ headers, call, shift });
    }
    expect(new Set(users.map((u) => u.headers.cookie)).size).toBe(count);
    const sale = () => ({ ...f.body(), payments: [{ method: 'CASH', amountCents: 1000 }] });
    if (measure) {
      const checkout: number[][] = [[], []];
      const reports: number[] = [];
      let peakRss = process.memoryUsage.rss();
      const month = new Date().toISOString().slice(0, 7);
      for (let round = 0; round < rounds; round++) {
        const mode = [0, 1, 1, 0][round % 4]!;
        const load = async () => {
          if (mode) {
            const start = performance.now();
            if(explorationBench)await f.call('assistant/explore',{action:'run',plan:{...initialPlan({from:month+'-01',to:month+'-28'}),group:'category'},cursor:null});
            else await f.call('dashboard/monthly?month=' + month, undefined, 'GET');
            reports.push(performance.now() - start);
          }
        };
        await Promise.all([load(), ...users.map(async user => {
          const start = performance.now();
          await user.call('sales', sale());
          checkout[mode]!.push(performance.now() - start);
          peakRss = Math.max(peakRss, process.memoryUsage.rss());
        })]);
      }
      const p95 = (ms: number[]) => Math.round(ms.sort((a,b)=>a-b)[Math.ceil(ms.length*.95)-1]!);
      console.info('PERLA_BENCH', {baseP95:p95(checkout[0]!),reportLoadP95:p95(checkout[1]!),reportP95:p95(reports),peakRssMiB:Math.round(peakRss / 1048576)});
    }
    const inputs = users.map(sale);
    const start = performance.now();
    const sales = await Promise.all(
      users.map((u, i) => u.call<{ id: string; number: number }>('sales', inputs[i]!)),
    );
    console.info('20 ventas simultáneas (ms)', Math.round(performance.now() - start));
    expect(new Set(sales.map((s) => s.id)).size).toBe(count);
    expect(new Set(sales.map((s) => s.number)).size).toBe(count);
    await Promise.all(
      users.map(async (user, i) => {
        const other = sales[(i + 1) % count]!;
        const response = await send(address, 'sales/' + other.id, undefined, user.headers);
        expect(response.status).toBe(403);
      }),
    );
    const retries = await Promise.all(
      users.map((u, i) => u.call<{ id: string; number: number }>('sales', inputs[i]!)),
    );
    expect(retries.map((s) => s.id)).toEqual(sales.map((s) => s.id));
    const stock = () => f.call('stock/' + f.product.id, undefined, 'GET');
    expect((await stock()).quantityBase).toBe(1);
    const results = await Promise.all(users.map((u) => send(address, 'sales', sale(), u.headers)));
    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(results.filter((r) => r.body.error?.code === 'INSUFFICIENT_STOCK')).toHaveLength(
      count - 1,
    );
    expect((await stock()).quantityBase).toBe(0);
    await Promise.all(
      users.map(async (u, i) => {
        const denied = await send(address, 'users', undefined, u.headers);
        expect(denied.status).toBe(403);
        const cash = (results[i]!.status === 200 ? 2000 : 1000) + (measure ? rounds * 1000 : 0);
        const close = await u.call('cash/close', {
          shiftId: u.shift.id,
          countedCashCents: cash,
          operationKey: randomUUID(),
        });
        expect(close).toMatchObject({ expectedCashCents: cash, differenceCents: 0 });
      }),
    );
  } finally {
    await f.close();
  }
}, 120000);
