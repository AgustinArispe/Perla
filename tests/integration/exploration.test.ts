import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { expect, it } from 'vitest';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { isolatedRead } from '../../src/server/exploration';
import { assistantSettings } from '../../src/server/assistant';
import { feedbackTickets, quoteFeedback } from '../../src/server/quote-feedback';
import { AuthService } from '../../src/worker/auth/service';
import { FeatureService } from '../../src/worker/features/service';
import { explore } from '../../src/worker/reports/explore';
import { initialPlan, localPlan, planSchema, type Scope } from '../../src/shared/exploration';
import { SECONDARY_UNIT_ID } from '../../src/shared/business-units';

const reader = resolve('dist/api/explore-reader.cjs');
const plan = {
  ...initialPlan({ from: '2026-10-01', to: '2026-10-31' }),
  group: 'product' as const,
  limit: 100,
};
it('valida fechas, ajustes locales y combinaciones antes de abrir la base', () => {
  expect(localPlan('¿Cuánto vendí ayer?', plan, '2026-03-01')?.period).toEqual({
    from: '2026-02-28',
    to: '2026-02-28',
  });
  expect(localPlan('Ventas por rubro', plan, '2026-03-01')?.group).toBe('category');
  expect(localPlan('Top 8 productos', plan, '2026-03-01')?.limit).toBe(8);
  expect(localPlan('ventas por cliente y contraseña', plan, '2026-03-01')).toBeNull();
  for (const patch of [
    { limit: 101 },
    { sql: 'select' },
    { group: 'customer' },
    { order: 'down' },
    { period: { from: '2025-01-01', to: '2026-01-02' } },
    { previous: plan.period, group: 'day' },
  ])
    expect(planSchema.safeParse({ ...plan, ...patch }).success).toBe(false);
});
it('compara ventas, limita páginas por sesión, interrumpe el lector y revalida permisos', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-explore-')),
    path = join(dir, 'store.sqlite');
  const runtime = new ServerRuntime({
    databasePath: path,
    backupDirectory: join(dir, 'backups'),
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const origin = 'http://localhost';
  let markEntered!: () => void, finishRestore!: () => void;
  const entered = new Promise<void>((resolve) => {
    markEntered = resolve;
  });
  const resume = new Promise<void>((resolve) => {
    finishRestore = resolve;
  });
  const server = await createServer(
    {
      origin,
      production: false,
      trustProxy: false,
      logger: false,
      databasePath: path,
      explorationReaderPath: reader,
    },
    {
      request: async (op, body, token) => {
        if (op === 'backups.restore') {
          markEntered();
          await resume;
          return { ok: true, value: null };
        }
        return runtime.request(op, body, token);
      },
    },
  );
  try {
    const tickets = feedbackTickets(),
      ticket = randomUUID();
    tickets.offer(ticket, 'one');
    expect(tickets.record(path, ticket, 'other', 'accepted')).toBe(false);
    expect(tickets.record(path, ticket, 'one', 'accepted')).toBe(true);
    expect(tickets.record(path, ticket, 'one', 'correction')).toBe(false);
    expect(quoteFeedback(path)).toEqual({ accepted: 1, correction: 0 });
    const db = runtime.database,
      auth = new AuthService(db),
      features = new FeatureService(db);
    const password = 'Prueba-Informe-2026!';
    const boss = auth.bootstrap({ username: 'jefe', name: 'Jefe', password });
    features.change(
      {
        expectedRevision: features.status().revision,
        enabled: {
          MONTHLY_DASHBOARD: true,
          COSTS_MARGIN: true,
          BUSINESS_UNITS: true,
          CUSTOMERS: true,
          QUOTATIONS: true,
        },
      },
      boss.user,
    );
    for (const role of ['CONSULTANT', 'SELLER'] as const)
      auth.saveUser(boss.sessionToken, {
        username: role.toLowerCase(),
        name: role,
        role,
        active: true,
        password,
        businessUnitId: SECONDARY_UNIT_ID,
      });
    const sale = randomUUID();
    db.prepare(
      "INSERT INTO sales(id,number,checkout_key,payload_hash,status,created_at_utc,business_date,local_month,subtotal_cents,discount_cents,total_cents,discount_json) VALUES(?,1,?,'h','COMPLETED','2026-10-01','2026-10-01','2026-10',10500,0,10500,'{}')",
    ).run(sale, randomUUID());
    for (let i = 0; i < 105; i++) {
      const id = randomUUID(),
        name = 'Artículo ' + i;
      db.prepare(
        "INSERT INTO products(id,sku,name,search_name,sale_unit,price_cents,active,track_stock,min_stock_base,revision,created_at_utc,updated_at_utc) VALUES(?,?,?,?,'UNIT',100,1,0,0,1,'now','now')",
      ).run(id, id, name, name);
      db.prepare(
        "INSERT INTO sale_items(id,sale_id,line_id,position,product_id,sku,name,unit,unit_price_cents,quantity_base,gross_cents,discount_cents,net_cents,cost_cents,category_name) VALUES(?,?,?,?,?,?,?,'UNIT',100,1,100,0,100,?,'Lácteos')",
      ).run(randomUUID(), sale, randomUUID(), i, id, id, name, i ? 40 : null);
    }
    const scope: Scope = {
      id: boss.user.id,
      revision: 1,
      features: 1,
      unit: null,
      locations: [],
      margin: true,
      byLocation: true,
    };
    expect(
      explore(db, { ...plan, measure: 'margin', category: 'lacteos' }, scope).total.current,
    ).toMatchObject({ value: 6240, count: 1, missing: 1, coverage: 99.04 });
    expect(explore(db, { ...plan, previous: plan.period, minimum: 2 }, scope).groups).toBe(0);
    expect(explore(db, { ...plan, previous: plan.period, order: 'down' }, scope).groups).toBe(0);
    expect(explore(db, { ...plan, product: "' OR 1=1 --" }, scope).groups).toBe(0);
    expect(explore(db, plan, { ...scope, locations: [randomUUID()] }).groups).toBe(0);
    expect(() =>
      explore(db, { ...plan, measure: 'margin' }, { ...scope, margin: false }),
    ).toThrow();
    expect(() =>
      explore(db, { ...plan, location: 'Centro' }, { ...scope, byLocation: false }),
    ).toThrow();
    await expect(
      isolatedRead(reader, path, plan, scope, new AbortController().signal, 1),
    ).rejects.toThrow();
    const controller = new AbortController();
    const stopped = isolatedRead(reader, path, plan, scope, controller.signal);
    controller.abort();
    await expect(stopped).rejects.toThrow();
    async function login(username: string) {
      const r = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        headers: { origin, host: 'localhost' },
        payload: { username, password },
      });
      expect(r.statusCode).toBe(200);
      const headers = {
        origin,
        host: 'localhost',
        cookie: 'bocha_session=' + r.cookies[0]!.value,
        'x-csrf-token': r.json().value.csrfToken,
      };
      return (payload: object, url = '/api/v1/assistant/explore') =>
        server.inject({ method: 'POST', url, headers, payload });
    }
    const ask = await login('jefe'),
      other = await login('consultant'),
      seller = await login('seller');
    const run = { action: 'run', plan, cursor: null };
    expect((await seller(run)).statusCode).toBe(403);
    expect((await other(run)).json().value.groups).toBe(0);
    expect((await ask({ ...run, actor: scope })).statusCode).toBe(400);
    const first = await ask(run);
    expect(first.statusCode, first.body).toBe(200);
    expect(first.headers['cache-control']).toBe('no-store');
    const page = first.json().value;
    expect(page.total.current).toMatchObject({ count: 1, value: 10500 });
    expect(page.groups).toBe(105);
    expect(page.rows).toHaveLength(25);
    expect(page.rows[0].productId).toMatch(/^[a-f0-9-]{36}$/);
    expect(explore(db,{...plan,group:'category'},scope).rows[0]).not.toHaveProperty('productId');
    expect((await other({ ...run, cursor: page.cursor })).statusCode).toBe(409);
    expect(
      (await ask({ ...run, plan: { ...plan, limit: 99 }, cursor: page.cursor })).statusCode,
    ).toBe(409);
    let cursor = page.cursor;
    const labels = page.rows.map((r: { label: string }) => r.label);
    for (let i = 0; i < 3; i++) {
      const next = await ask({ ...run, cursor });
      expect(next.statusCode, next.body).toBe(200);
      const value = next.json().value;
      cursor = value.cursor;
      labels.push(...value.rows.map((r: { label: string }) => r.label));
    }
    expect(cursor).toBeNull();
    expect(new Set(labels).size).toBe(100);
    expect((await ask({ ...run, cursor: page.cursor })).statusCode).toBe(409);
    const stale = (await ask(run)).json().value.cursor;
    const product = db.prepare('SELECT product_id id FROM sale_items LIMIT 1').get() as {
      id: string;
    };
    db.prepare("UPDATE sale_items SET name='Cambio' WHERE product_id=?").run(product.id);
    expect((await ask({ ...run, cursor: stale })).statusCode).toBe(409);
    const beforeRestore = (await ask({ action: 'access' })).json().value.scope;
    const backup = ask({}, '/api/v1/backups/restore').then((r) => r.statusCode);
    await entered;
    expect((await ask(run)).statusCode).toBe(409);
    finishRestore();
    expect(await backup).toBe(200);
    expect((await ask({ action: 'access' })).json().value.scope).not.toBe(beforeRestore);
    expect((await other({ ...run, cursor: stale })).statusCode).toBe(409);
    assistantSettings(path, {
      metrics: true,
      exploration: false,
      quotes: true,
      external: false,
      perMinute: 10,
      revision: 0,
    });
    expect((await ask(run)).statusCode).toBe(403);
    const feedbackId = randomUUID();
    const offer = await ask(
      { version: 1, text: '2 kg de tomate', lines: [], feedbackId },
      '/api/v1/assistant/quote',
    );
    expect(offer.statusCode, offer.body).toBe(200);
    expect(
      (await ask({ id: feedbackId, rating: 'correction' }, '/api/v1/assistant/quote-feedback'))
        .statusCode,
    ).toBe(200);
    expect(
      (await ask({ id: feedbackId, rating: 'correction' }, '/api/v1/assistant/quote-feedback'))
        .statusCode,
    ).toBe(409);
    expect(quoteFeedback(path)).toEqual({ accepted: 1, correction: 1 });
  } finally {
    await server.close();
    runtime.close();
    rmSync(dir, { recursive: true, force: true });
  }
}, 30000);
