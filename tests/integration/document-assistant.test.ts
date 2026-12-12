import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { createServer } from '../../src/server/app';
import { ServerRuntime } from '../../src/server/runtime';
import { AuthService } from '../../src/worker/auth/service';
import { assistantSettings } from '../../src/server/assistant';
import { FeatureService } from '../../src/worker/features/service';

test('documentos por HTTP respetan perfil, familia y disponibilidad del circuito sin escrituras comerciales', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-document-test-'));
  const databasePath = join(dir, 'db.sqlite');
  const runtime = new ServerRuntime({
    databasePath,
    backupDirectory: dir,
    backupKey: randomBytes(32),
    appVersion: 'test',
  });
  const server = await createServer(
    {
      origin: 'http://pos.test',
      databasePath,
      production: false,
      trustProxy: false,
      logger: false,
    },
    runtime,
  );
  try {
    const auth = new AuthService(runtime.database);
    const password = 'Prueba-Perla-2026!';
    const grant = auth.bootstrap({ name: 'Dueña', username: 'jefe', password });
    for (const [username, role] of [
      ['super', 'SUPERVISOR'],
      ['vende', 'SELLER'],
    ] as const)
      auth.saveUser(grant.sessionToken, { name: username, username, password, role, active: true });
    const headers = { host: 'pos.test', origin: 'http://pos.test' };
    async function session(username: string) {
      const login = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        headers,
        payload: { username, password },
      });
      return {
        ...headers,
        cookie: (login.headers['set-cookie'] as string).split(';')[0]!,
        'x-csrf-token': login.json().value.csrfToken as string,
      };
    }
    const jefe = await session('jefe'),
      supervisor = await session('super'),
      seller = await session('vende');
    const ask = (headers: Record<string, string>, flow: string, text = '2 kg de tomate') =>
      server.inject({
        method: 'POST',
        url: '/api/v1/assistant/document',
        headers,
        payload: { flow, text, lines: [] },
      });
    const flags = new FeatureService(runtime.database);
    const change = (enabled: Parameters<typeof flags.change>[0]['enabled']) =>
      flags.change({ expectedRevision: flags.status().revision, enabled }, grant.user);
    change({ PREPARED_ORDERS: true });
    expect((await ask(seller, 'CAJA')).statusCode).toBe(200);
    expect((await ask(seller, 'ORC')).statusCode).toBe(403);
    expect((await ask(headers, 'PED')).statusCode).toBe(403);
    change({ PREPARED_ORDERS: false, CUSTOMERS: true, QUOTATIONS: true, CUSTOMER_ORDERS: true });
    expect((await ask(jefe, 'ORC', 'OC: ABC; 2 kg de tomate')).json()).toMatchObject({
      ok: true,
      value: { reference: 'ABC' },
    });
    expect((await ask(supervisor, 'COT_ORC', 'todo el saldo')).statusCode).toBe(200);
    expect((await ask(seller, 'CAJA')).statusCode).toBe(403);
    expect((await ask(seller, 'PED')).statusCode).toBe(403);
    expect((await ask(jefe, 'SALE', 'Recibe: Ana')).statusCode).toBe(403);
    const readOffer = (headers: Record<string, string>, text: string) =>
      server.inject({
        method: 'POST',
        url: '/api/v1/assistant/supplier-offer',
        headers,
        payload: { text, external: false },
      });
    const sample = 'Proveedor: Norte\nReferencia: A-5\nFlete: 0\n10 kg de Tomate a $100';
    change({ STOCK_CONTROL: true, SUPPLIERS_PURCHASES: true, REPLENISHMENT: true });
    const upload=(actor:Record<string,string>)=>server.inject({method:'POST',url:'/api/v1/assistant/supplier-offer/file/pdf',headers:{...actor,'content-type':'application/octet-stream'},payload:Buffer.from('not a document')});
    for(const actor of [supervisor,seller])expect((await upload(actor)).statusCode).toBe(403);
    expect((await readOffer(supervisor, sample)).statusCode).toBe(403);
    expect((await readOffer(seller, sample)).statusCode).toBe(403);
    expect((await readOffer(jefe, sample)).json()).toMatchObject({
      ok: true,
      value: {
        supplier: 'Norte',
        freight: '0',
        lines: [{ price: '100', quantity: '10', unit: 'KG' }],
      },
    });
    expect((await readOffer(jefe, '1 kg de tomate a USD 1')).statusCode).toBe(400);
    expect((await readOffer(jefe, '1 kg de tomate a $100 /un')).statusCode).toBe(400);
    const settings = assistantSettings(databasePath);
    const { reserved, metrics, exploration, quotes, ped, rem, revision, perMinute } = settings;
    assistantSettings(databasePath, {
      metrics,
      exploration,
      quotes,
      ped,
      rem,
      revision,
      perMinute,
      orc: false,
      offerImport: false,
      external: false,
    });
    expect((await ask(jefe, 'ORC')).statusCode).toBe(403);
    expect((await ask(jefe, 'PED')).statusCode).toBe(200);
    expect((await ask(jefe, 'PED', 'Distribuí cinco cajas mañana')).statusCode).toBe(400);
    expect((await readOffer(jefe, sample)).statusCode).toBe(403);
    expect((await upload(jefe)).statusCode).toBe(403);
    expect(assistantSettings(databasePath).reserved).toBe(reserved);
    change({ MONTHLY_DASHBOARD: true });
    const recipeHeaders = { url: '/api/v1/assistant/recipes', headers: jefe };
    const recipe = { recipe: 'today', month: '2026-12' };
    const catalog = await server.inject({ ...recipeHeaders, method: 'GET' });
    expect(catalog.json().value).toContain('today');
    expect(catalog.headers['cache-control']).toBe('no-store');
    for (const headers of [supervisor, seller]) {
      expect(
        (await server.inject({ ...recipeHeaders, headers, method: 'POST', payload: recipe }))
          .statusCode,
      ).toBe(403);
    }
    expect(
      (await server.inject({ ...recipeHeaders, method: 'POST', payload: recipe })).statusCode,
    ).toBe(200);
    expect(
      (
        await server.inject({
          ...recipeHeaders,
          method: 'POST',
          payload: { ...recipe, locationId: grant.user.id },
        })
      ).statusCode,
    ).toBe(400);
    change({ MONTHLY_DASHBOARD: false });
    expect(
      (await server.inject({ ...recipeHeaders, method: 'POST', payload: recipe })).statusCode,
    ).toBe(403);
    expect(runtime.database.prepare('SELECT count(*) n FROM supplier_quotations').get()).toEqual({
      n: 0,
    });
    for (const table of ['commercial_documents', 'sales', 'delivery_notes', 'stock_reservations'])
      expect(runtime.database.prepare('SELECT count(*) n FROM ' + table).get()).toEqual({ n: 0 });
  } finally {
    await server.close();
    runtime.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
