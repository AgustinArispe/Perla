import Database from 'better-sqlite3';
import { expect, test } from 'vitest';
import { migrate, MIGRATIONS } from '../../src/worker/db/migrations';
import { CatalogRepository } from '../../src/worker/products/repository';

test('actualizar desde 62 conserva el precio, distingue IVA pendiente y respeta ediciones anteriores', () => {
  const db = new Database(':memory:');
  try {
    migrate(
      db,
      MIGRATIONS.filter((x) => x.version <= 62),
    );
    const input = {
      sku: 'IVA',
      barcode: null,
      name: 'Artículo anterior',
      category: null,
      saleUnit: 'UNIT' as const,
      priceCents: 12100,
      active: true,
      trackStock: false,
      minStockBase: 0,
    };
    const old = new CatalogRepository(db).save(input);
    migrate(db);
    const catalog = new CatalogRepository(db);
    expect(
      db.prepare('SELECT price_cents,vat_rate_id FROM products WHERE id=?').get(old.id),
    ).toEqual({ price_cents: 12100, vat_rate_id: null });
    const update = { ...input, id: old.id };
    const changed = catalog.save({ ...update, expectedRevision: old.revision, vatRateId: 5 });
    expect(changed.vatRateId).toBe(5);
    const renamed = catalog.save({
      ...update,
      name: 'Otro nombre',
      expectedRevision: changed.revision,
    });
    expect(renamed.vatRateId).toBe(5);
    catalog.save({ ...update, expectedRevision: renamed.revision, vatRateId: null });
    expect(catalog.get(old.id).vatRateId).toBeUndefined();
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});
