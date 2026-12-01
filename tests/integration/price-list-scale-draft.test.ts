import { expect, test } from 'vitest';
import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { PriceListService } from '../../src/worker/pricing/price-lists';

test('una lista de 10.000 artículos se pagina y modifica sin alterar páginas ajenas', () => {
  const db = openDatabase(':memory:');
  try {
    const owner = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const list = randomUUID();
    db.prepare(
      "INSERT INTO price_lists(id,name,active,allow_promotion,revision) VALUES(?,'Escala',1,0,1)",
    ).run(list);
    const product = db.prepare(
      "INSERT INTO products(id,sku,name,search_name,sale_unit,price_cents,active,track_stock,min_stock_base,revision,created_at_utc,updated_at_utc) VALUES(?,?,?,?,'UNIT',100,1,0,0,1,'2026-01-01','2026-01-01')",
    );
    const item = db.prepare(
      'INSERT INTO price_list_items(id,list_id,product_id,presentation_id,price_cents) VALUES(?,?,?,NULL,100)',
    );
    const products: string[] = [];
    db.transaction(() => {
      for (let i = 0; i < 10000; i++) {
        const id = randomUUID();
        products.push(id);
        product.run(id, `SCALE-${i}`, `Artículo ${i}`, `articulo ${i}`);
        item.run(randomUUID(), list, id);
      }
    })();
    const service = new PriceListService(db);
    const samples: number[] = [];
    let cursor: string | undefined;
    let count = 0;
    do {
      const start = performance.now();
      const page = service.detail(list, owner, cursor);
      samples.push(performance.now() - start);
      count += page.items.length;
      cursor = page.nextCursor ?? undefined;
    } while (cursor);
    expect(count).toBe(10000);
    expect(samples).toHaveLength(100);
    const patchStart = performance.now();
    const updated = service.patch(
      {
        id: list,
        expectedRevision: 1,
        name: 'Escala',
        active: true,
        validFrom: null,
        validUntil: null,
        allowPromotion: false,
        upsert: [{ productId: products[9999]!, presentationId: null, priceCents: 250 }],
        remove: [],
      },
      owner,
    );
    const patchMs = performance.now() - patchStart;
    expect(updated.revision).toBe(2);
    expect(
      db.prepare('SELECT count(*) AS n FROM price_list_items WHERE list_id=?').get(list),
    ).toEqual({ n: 10000 });
    expect(
      service
        .prices(list, '2026-01-01', [products[0]!, products[9999]!])
        ?.prices.map((p) => p.priceCents)
        .sort((a, b) => a - b),
    ).toEqual([100, 250]);
    const plan = db
      .prepare(
        'EXPLAIN QUERY PLAN SELECT id FROM price_list_items WHERE list_id=? AND id>? ORDER BY id LIMIT 101',
      )
      .all(list, '') as { detail: string }[];
    expect(plan.some((p) => p.detail.includes('price_list_items_page'))).toBe(true);
    samples.sort((a, b) => a - b);
    console.log(
      `Lista 10.000 en memoria: páginas p50=${samples[49]!.toFixed(2)} ms, p95=${samples[94]!.toFixed(2)} ms; edición de un artículo=${patchMs.toFixed(2)} ms`,
    );
  } finally {
    db.close();
  }
}, 30000);
