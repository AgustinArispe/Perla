import { CustomerService } from '../../src/worker/customers/service';
import { CashService } from '../../src/worker/operations/cash';
import { creditCustomer } from './fixtures/credit-customer';
import { performance } from 'node:perf_hooks';
import { randomUUID } from 'node:crypto';
import { resolve, sep } from 'node:path';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { CatalogRepository } from '../../src/worker/products/repository';
import { CommercialOrderService } from '../../src/worker/commercial-orders/service';
import { CommercialDeliveryService } from '../../src/worker/commercial-orders/delivery';
import { StockService } from '../../src/worker/stock/service';
import { SalesService } from '../../src/worker/sales/service';
import { DraftRepository } from '../../src/worker/drafts';
import { DeliveryNoteService } from '../../src/worker/delivery-notes/service';

test('entrega de 50 líneas: medición aislada y reconciliación', () => {
  const benchmarkPath = process.env.PERLA_COMMERCE_BENCH_DB;
  if (
    benchmarkPath &&
    !resolve(benchmarkPath).startsWith(`${resolve('.data/query-benchmarks')}${sep}`)
  )
    throw new Error('El benchmark sólo admite un fixture aislado en .data/query-benchmarks');
  const db = openDatabase(benchmarkPath ? resolve(benchmarkPath) : ':memory:');
  try {
    const auth = new AuthService(db);
    const actor = benchmarkPath
      ? auth.login({ username: 'benchmark', password: 'Benchmark-Only-2026!' }).user
      : auth.bootstrap({
          name: 'Dueña',
          username: 'jefe',
          password: 'Prueba-Perla-2026!',
        }).user;
    db.prepare(
      "UPDATE business_features SET enabled=1 WHERE feature_key='DELIVERY_NOTES_SALES'",
    ).run();
    const catalog = new CatalogRepository(db);
    const products = Array.from({ length: 50 }, (_, i) =>
      catalog.save({
        sku: `ORDER-BENCH-${i}`,
        barcode: null,
        name: `Producto ${i}`,
        saleUnit: 'UNIT',
        priceCents: 100,
        category: null,
        active: true,
        trackStock: false,
        minStockBase: 0,
      }),
    );
    const orders = new CommercialOrderService(db);
    const sales = new SalesService(
      db,
      catalog,
      new StockService(db, catalog),
      new DraftRepository(db),
      () => true, undefined, undefined, undefined, undefined, new CustomerService(db,new CashService(db)), () => true,
    );
    const delivery = new CommercialDeliveryService(db, sales, new DeliveryNoteService(db));
    const times: number[] = [];
    const warmup = benchmarkPath ? 20 : 5;
    const samples = benchmarkPath ? 200 : 20;
    for (let iteration = 0; iteration < warmup + samples; iteration++) {
      const order = orders.createOrder(
        {
          operationKey: randomUUID(),
          customerId: creditCustomer(db),
          lines: products.map((p) => ({ productId: p.id, quantityBase: 1, unitPriceCents: 100 })),
        },
        actor,
      );
      const confirmed = orders.confirmOrder(order.id, order.revision, actor);
      const items = db
        .prepare('SELECT id FROM commercial_lines WHERE document_id=? ORDER BY position')
        .all(order.id) as { id: string }[];
      const start = performance.now();
      const result = delivery.deliver(
        {
          orderId: order.id,
          expectedRevision: confirmed.revision,
          operationKey: randomUUID(),
          locationId: '00000000-0000-4000-8000-000000000022',
          recipient: 'Cliente',
          items: items.map((i) => ({ lineId: i.id, quantityBase: 1 })),
          payments: [],
        },
        actor,
      );
      const elapsed = performance.now() - start;
      expect(result.sale.totalCents).toBe(5000);
      if (iteration >= warmup) times.push(elapsed);
    }
    times.sort((a, b) => a - b);
    console.info(
      `Entrega 50 líneas, ${samples} muestras ${benchmarkPath ? 'perfil B sintético' : 'SQLite memoria'}: mediana ${times[Math.ceil(samples * 0.5) - 1]!.toFixed(1)} ms; p95 ${times[Math.ceil(samples * 0.95) - 1]!.toFixed(1)} ms; máximo ${times.at(-1)!.toFixed(1)} ms`,
    );
    expect(times).toHaveLength(samples);
  } finally {
    db.close();
  }
}, 120000);
