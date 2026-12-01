import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { CatalogRepository } from '../../src/worker/products/repository';
import { snapshotProducts } from '../../src/server/product-export-snapshot';

test('selección fija conserva datos y libera snapshot antes de generar el libro', () => {
  const db = openDatabase(':memory:');
  try {
    const product = new CatalogRepository(db).save({
      name: 'Original',
      sku: 'P-1',
      barcode: null,
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const snapshot = snapshotProducts(db, [product.id]);
    expect(db.inTransaction).toBe(false);
    db.prepare('UPDATE products SET name=? WHERE id=?').run('Cambiado', product.id);
    expect(snapshot.products[0]?.name).toBe('Original');
    expect(() => snapshotProducts(db, ['missing'])).toThrow();
    expect(db.inTransaction).toBe(false);
  } finally {
    db.close();
  }
});

test('selección máxima captura 5.000 productos y mantiene el orden', () => {
  const db = openDatabase(':memory:');
  try {
    const catalog = new CatalogRepository(db);
    const ids = db.transaction(() =>
      Array.from(
        { length: 5000 },
        (_, i) =>
          catalog.save({
            name: `Producto ${i}`,
            sku: `BENCH-${i}`,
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
    const before = process.memoryUsage().heapUsed;
    const started = performance.now();
    const reversed = [...ids].reverse();
    const result = snapshotProducts(db, reversed);
    const elapsed = performance.now() - started;
    const delta = process.memoryUsage().heapUsed - before;
    expect(result.products.map((p) => p.id)).toEqual(reversed);
    expect(db.inTransaction).toBe(false);
    console.info(
      `Snapshot 5.000 productos: ${elapsed.toFixed(1)} ms; delta heap ${(delta / 1024 / 1024).toFixed(1)} MiB`,
    );
  } finally {
    db.close();
  }
}, 30000);
