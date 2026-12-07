import { randomBytes, randomUUID as uuid } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import Database from 'better-sqlite3';
import { request } from 'node:http';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { createServer } from '../../src/server/app';
import { WebWorkerClient } from '../../src/server/rpc';
import { ServerRuntime } from '../../src/server/runtime';
import { AuthService } from '../../src/worker/auth/service';
import { creditCustomer } from './fixtures/credit-customer';

describe.sequential(
  'Perla local · ocho usuarios y dos servidores HTTP sobre la misma SQLite',
  () => {
    const dir = mkdtempSync(join(tmpdir(), 'perla-20-'));
    const options = {
      databasePath: join(dir, 'qa.sqlite'),
      backupDirectory: join(dir, 'copies'),
      backupKey: randomBytes(32),
      appVersion: 'test',
    };
    const runtime = new ServerRuntime(options);
    let db = runtime.database;
    const origin = 'http://pos.test',
      csrfKey = randomBytes(32);
    const password = 'Local-QA-2026!',
      locationId = '00000000-0000-4000-8000-000000000022';
    const servers: Awaited<ReturnType<typeof createServer>>[] = [],
      workers: WebWorkerClient[] = [],
      urls: string[] = [];
    const users = Array.from({ length: 8 }, (_, i) => i);
    const sessions: Record<string, string>[] = [];
    let customerId: string;
    type Reply = { status: number; cookie: string; data: ReturnType<typeof JSON.parse> };
    function send(
      i: number,
      path: string,
      body?: object,
      headers: Record<string, string> = {},
      node = i % 2,
    ) {
      return new Promise<Reply>((ok, fail) => {
        const req = request(
          urls[node] + '/api/v1/' + path,
          {
            method: body ? 'POST' : 'GET',
            headers: {
              host: 'pos.test',
              origin,
              ...(body ? { 'content-type': 'application/json' } : {}),
              ...sessions[i],
              ...headers,
            },
          },
          (res) => {
            let raw = '';
            res.setEncoding('utf8');
            res.on('data', (x) => (raw += x));
            res.on('error', fail);
            res.on('end', () => {
              try {
                ok({
                  status: res.statusCode!,
                  cookie: res.headers['set-cookie']?.[0]?.split(';')[0] ?? '',
                  data: JSON.parse(raw),
                });
              } catch (e) {
                fail(e);
              }
            });
          },
        );
        req.setTimeout(10000, () => req.destroy(new Error('HTTP timeout')));
        req.on('error', fail);
        req.end(body ? JSON.stringify(body) : undefined);
      });
    }
    function success(r: Reply) {
      expect(r.status, JSON.stringify(r.data.error)).toBe(200);
      expect(r.data.ok).toBe(true);
      return r.data.value;
    }
    function rejected(r: Reply, code = 'VALIDATION') {
      expect(r.data.error.code).toBe(code);
      expect(r.data.ok).toBe(false);
      expect([400, 403, 409, 422]).toContain(r.status);
      expect(r.data.error.retryable).toBe(false);
    }
    const call = async (path: string, body?: object) => success(await send(0, path, body));
    const row = (sql: string, ...args: unknown[]) =>
      db.prepare(sql).get(...args) as Record<string, string | number>;
    const qty = (p: string) =>
      row('SELECT quantity_base q FROM inventory_balances WHERE product_id=?', p).q;
    const count = (
      table: 'sales' | 'delivery_notes' | 'account_payments' | 'commercial_documents',
    ) => Number(row('SELECT count(*) n FROM ' + table).n);
    const snapshot = () => [count('sales'), count('delivery_notes'), count('account_payments')];
    const orders = 'commercial-orders',
      quotes = 'commercial-quotes',
      ship = orders + '/deliver',
      collect = 'customer-collections';
    async function product(amount = 10) {
      const p = await call('products', {
        sku: uuid(),
        barcode: null,
        name: 'Artículo QA',
        category: null,
        saleUnit: 'UNIT',
        priceCents: 1000,
        active: true,
        trackStock: true,
        minStockBase: 0,
      });
      await call('stock/opening', {
        productId: p.id,
        countedBase: amount,
        expectedRevision: 0,
        expectedProductRevision: p.revision,
        reason: 'Inicio QA',
        operationKey: uuid(),
      });
      return p.id as string;
    }
    const draft = (productId: string, quantityBase = 4) => ({
      operationKey: uuid(),
      customerId,
      lines: [{ productId, quantityBase, unitPriceCents: 1000 }],
    });
    const line = (id: string) =>
      String(row('SELECT id FROM commercial_lines WHERE document_id=?', id).id);
    const rev = (id: string) =>
      Number(row('SELECT revision FROM commercial_documents WHERE id=?', id).revision);
    async function ped(productId: string, n = 4) {
      const d = await call(orders, draft(productId, n));
      const c = await call(orders + '/confirm', { id: d.id, expectedRevision: d.revision });
      return {
        operationKey: uuid(),
        orderId: d.id as string,
        expectedRevision: c.revision as number,
        locationId,
        recipient: 'Cliente QA',
        items: [{ lineId: line(d.id), quantityBase: n }],
      };
    }
    const payment = (saleId: string, amountCents: number) => ({
      customerId,
      amountCents,
      operationKey: uuid(),
      businessDate: new Date().toLocaleDateString('en-CA', {
        timeZone: 'America/Argentina/Buenos_Aires',
      }),
      method: 'TRANSFER',
      allocations: [{ saleId, amountCents }],
    });
    const balance = (id: string) =>
      row('SELECT balance_cents b FROM customer_receivables WHERE sale_id=?', id).b;
    async function sale() {
      return (await call(ship, await ped(await product()))).sale.id as string;
    }
    function winners(results: Reply[], n: number, code = 'REVISION_CONFLICT') {
      const good = results.filter((r) => r.status === 200);
      expect(good.length, JSON.stringify(results.map((r) => r.data.error))).toBe(n);
      results.filter((r) => r.status !== 200).forEach((r) => rejected(r, code));
      return good.map(success);
    }
    beforeAll(async () => {
      const auth = new AuthService(db),
        owner = auth.bootstrap({ username: 'local0', name: 'Dueño QA', password });
      for (const i of users.slice(1))
        auth.saveUser(owner.sessionToken, {
          username: 'local' + i,
          name: 'Usuario ' + i,
          role: 'SUPERVISOR',
          active: true,
          password,
        });
      for (const f of [
        'QUOTATIONS',
        'CUSTOMERS',
        'CUSTOMER_CREDIT',
        'CUSTOMER_ORDERS',
        'STOCK_CONTROL',
        'STOCK_RESERVATIONS',
        'PARTIAL_DELIVERIES',
        'DELIVERY_NOTES_SALES',
      ])
        db.prepare(
          "INSERT INTO business_features(feature_key,enabled,updated_at_utc,mode) VALUES(?,1,?,'ACTIVE') ON CONFLICT(feature_key) DO UPDATE SET enabled=1,mode='ACTIVE'",
        ).run(f, new Date().toISOString());
      customerId = creditCustomer(db);
      runtime.close();
      const w = new WebWorkerClient(resolve('dist/api/worker.cjs'), options);
      workers.push(w);
      await w.ready;
      db = new Database(options.databasePath, { readonly: true });
      for (let j = 0; j < 2; j++) {
        const server = await createServer(
          { origin, csrfKey, production: false, trustProxy: false, logger: false },
          w,
        );
        servers.push(server);
        urls.push(await server.listen({ host: '127.0.0.1', port: 0 }));
      }
      await Promise.all(
        users.map(async (i) => {
          const r = await send(i, 'auth/login', { username: 'local' + i, password });
          sessions[i] = { cookie: r.cookie, 'x-csrf-token': success(r).csrfToken };
        }),
      );
    }, 30000);
    afterAll(async () => {
      for (const s of servers) await s.close();
      for (const w of workers) await w.close();
      if (db.open) db.close();
      rmSync(dir, { recursive: true, force: true });
    });
    test('01 Sesiones distintas en ambos servidores', async () => {
      expect(new Set(sessions.map((s) => s.cookie)).size).toBe(8);
      await Promise.all(
        users.map(async (i) =>
          expect(
            success(await send(i, 'auth/session', undefined, {}, 1 - (i % 2))).user.username,
          ).toBe('local' + i),
        ),
      );
    });
    test('02 CSRF de otra sesión', async () => {
      const n = count('commercial_documents');
      expect(
        (
          await send(0, orders, draft(await product()), {
            'x-csrf-token': sessions[1]!['x-csrf-token']!,
          })
        ).status,
      ).toBe(403);
      expect(count('commercial_documents')).toBe(n);
    });
    test('03 Cantidad negativa sin escrituras', async () => {
      const n = count('commercial_documents');
      rejected(await send(0, orders, draft(await product(), -1)));
      expect(count('commercial_documents')).toBe(n);
    });
    test('04 COT conserva presentación, precio y condiciones', async () => {
      const d = draft(await product());
      const q = await call(quotes, {
        ...d,
        validUntil: '2099-12-31',
        conditions: 'Retiro',
        lines: [{ ...d.lines[0], presentation: 'Caja' }],
      });
      const detail = await call(quotes + '/' + q.id);
      expect(detail.document.conditions).toBe('Retiro');
      expect(detail.lines[0]).toMatchObject({ presentation: 'Caja', unitPriceCents: 1000 });
    });
    test('05 Adjudicación parcial COT a ORC y PED', async () => {
      const q = await call(quotes, { ...draft(await product()), validUntil: '2099-12-31' });
      await call(quotes + '/accept', { id: q.id, expectedRevision: q.revision });
      const allocate = (id: string, quantity: number, reference?: string) =>
        call(orders + '/convert', {
          id,
          operationKey: uuid(),
          customerReference: reference,
          allocation: { revision: rev(id), items: [{ lineId: line(id), quantity }] },
        });
      const o = await allocate(q.id, 3, uuid()),
        p = await allocate(o.id, 2);
      expect(row('SELECT origin_id,is_orc FROM commercial_documents WHERE id=?', o.id)).toEqual({
        origin_id: q.id,
        is_orc: 1,
      });
      expect(
        row('SELECT origin_line_id,quantity_base FROM commercial_lines WHERE document_id=?', p.id),
      ).toEqual({ origin_line_id: line(o.id), quantity_base: 2 });
    });
    test('06 ORC repetida del mismo cliente', async () => {
      const d = { ...draft(await product()), customerReference: uuid() };
      await call(orders, d);
      rejected(await send(1, orders, { ...d, operationKey: uuid() }));
      expect(
        row(
          'SELECT count(*) n FROM commercial_documents WHERE customer_reference=?',
          d.customerReference,
        ).n,
      ).toBe(1);
    });
    test('07 Reserva sin salida física', async () => {
      const p = await product(),
        d = await ped(p);
      await call(orders + '/reserve', {
        lineId: line(d.orderId),
        locationId,
        quantityBase: 2,
        operationKey: uuid(),
        expectedRevision: d.expectedRevision,
      });
      expect(qty(p)).toBe(10);
      expect(rev(d.orderId)).toBe(d.expectedRevision + 1);
    });
    test('08 Dos REM parciales completan un PED', async () => {
      const p = await product(),
        d = await ped(p);
      d.items[0]!.quantityBase = 2;
      const a = await call(ship, d);
      expect(a.status).toBe('PARTIAL');
      const b = await call(ship, { ...d, operationKey: uuid(), expectedRevision: a.orderRevision });
      expect(b.status).toBe('FULFILLED');
      expect(a.note.id).not.toBe(b.note.id);
      expect(qty(p)).toBe(6);
    });
    test('09 REM genera deuda sin cobrar', async () => {
      const before = count('account_payments'),
        id = await sale();
      expect(balance(id)).toBe(4000);
      expect(count('account_payments')).toBe(before);
    });
    test('10 Rechazo de pago en despacho y reversión íntegra', async () => {
      const p = await product(),
        d = await ped(p),
        before = snapshot();
      rejected(await send(0, ship, { ...d, onAccountCents: 4000 }));
      expect(snapshot()).toEqual(before);
      expect(qty(p)).toBe(10);
      expect(rev(d.orderId)).toBe(d.expectedRevision);
    });
    test('11 Cobranza parcial y cancelación del saldo', async () => {
      const id = await sale();
      await call(collect, payment(id, 1500));
      expect(balance(id)).toBe(2500);
      await call(collect, payment(id, 2500));
      expect(balance(id)).toBe(0);
    });
    test('12 Exceso de entrega sin descontar stock', async () => {
      const p = await product(),
        d = await ped(p),
        before = snapshot();
      d.items[0]!.quantityBase = 5;
      rejected(await send(0, ship, d));
      expect(snapshot()).toEqual(before);
      expect(qty(p)).toBe(10);
    });
    test('13 Ocho altas simultáneas sin pérdidas', async () => {
      const p = await product(),
        n = count('commercial_documents');
      const ids = winners(await Promise.all(users.map((i) => send(i, orders, draft(p)))), 8).map(
        (x) => x.id,
      );
      expect(new Set(ids).size).toBe(8);
      expect(count('commercial_documents')).toBe(n + 8);
    });
    test('14 Misma revisión de PED en ocho sesiones', async () => {
      const d = await call(orders, draft(await product()));
      winners(
        await Promise.all(
          users.map((i) =>
            send(i, orders + '/confirm', { id: d.id, expectedRevision: d.revision }),
          ),
        ),
        1,
      );
      expect(rev(d.id)).toBe(d.revision + 1);
    });
    test('15 Últimas tres unidades disputadas por ocho pedidos', async () => {
      const p = await product(3),
        docs = [];
      for (let j = 0; j < users.length; j++) docs.push(await ped(p, 1));
      const n = count('delivery_notes'),
        s = count('sales');
      const good = winners(
        await Promise.all(docs.map((d, i) => send(i, ship, d))),
        3,
        'INSUFFICIENT_STOCK',
      );
      expect(new Set(good.map((x) => x.note.number)).size).toBe(3);
      expect(qty(p)).toBe(0);
      expect(count('sales')).toBe(s + 3);
      expect(count('delivery_notes')).toBe(n + 3);
    });
    test('16 Reenvíos simultáneos del mismo REM', async () => {
      const p = await product(),
        d = await ped(p),
        n = count('delivery_notes');
      const good = winners(await Promise.all(users.map((i) => send(0, ship, d, {}, i % 2))), 8);
      expect(new Set(good.map((x) => x.note.id)).size).toBe(1);
      expect(qty(p)).toBe(6);
      expect(count('delivery_notes')).toBe(n + 1);
    });
    test('17 Ocho cobros distintos sobre la misma deuda', async () => {
      const id = await sale(),
        n = count('account_payments');
      winners(await Promise.all(users.map((i) => send(i, collect, payment(id, 4000)))), 1);
      expect(balance(id)).toBe(0);
      expect(count('account_payments')).toBe(n + 1);
    });
    test('18 Mismo cobro reenviado a ambos servidores', async () => {
      const id = await sale(),
        d = payment(id, 1500),
        n = count('account_payments');
      winners(await Promise.all(users.map((i) => send(0, collect, d, {}, i % 2))), 8);
      expect(count('account_payments')).toBe(n + 1);
      expect(balance(id)).toBe(2500);
    });
    test('19 Lecturas y escrituras entrelazadas · 160 solicitudes', async () => {
      const p = await product(),
        n = count('commercial_documents');
      db.exec('BEGIN');
      try {
        expect(count('commercial_documents')).toBe(n);
        await Promise.all(
          users.map(async (i) => {
            for (let j = 0; j < 20; j++) {
              if (j % 4 === 0) success(await send(i, orders, draft(p)));
              else {
                const items = success(await send(i, orders + '?limit=10')).items;
                expect(items.length).toBeLessThanOrEqual(10);
                expect(new Set(items.map((x: { id: string }) => x.id)).size).toBe(items.length);
              }
            }
          }),
        );
        expect(count('commercial_documents')).toBe(n);
      } finally {
        db.exec('ROLLBACK');
      }
      expect(count('commercial_documents')).toBe(n + 40);
    }, 20000);
    test('20 Integridad final, claves externas y conciliación por local', () => {
      expect(db.pragma('integrity_check', { simple: true })).toBe('ok');
      expect(db.pragma('foreign_key_check')).toEqual([]);
      expect(
        db
          .prepare(
            'SELECT b.product_id FROM inventory_balances b WHERE b.quantity_base<0 OR b.quantity_base<>COALESCE((SELECT SUM(l.quantity_base) FROM location_inventory_balances l WHERE l.product_id=b.product_id),0)',
          )
          .all(),
      ).toEqual([]);
      expect(
        db
          .prepare(
            'SELECT sale_id FROM customer_receivables WHERE balance_cents<0 OR balance_cents>original_cents',
          )
          .all(),
      ).toEqual([]);
    });
  },
);
