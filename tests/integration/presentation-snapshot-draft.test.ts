import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { expect, test } from 'vitest';
import { recordPresentationSnapshot } from '../../src/worker/products/presentation-snapshot';

test('instantánea histórica de venta conserva factor tras editar presentación', () => {
  const db = new Database(':memory:');
  try {
    db.pragma('foreign_keys = ON');
    db.exec(`CREATE TABLE parties(id TEXT PRIMARY KEY) STRICT; CREATE TABLE products(id TEXT PRIMARY KEY,barcode TEXT,internal_barcode TEXT) STRICT;
      CREATE TABLE sales(id TEXT PRIMARY KEY) STRICT; CREATE TABLE supplier_invoices(id TEXT PRIMARY KEY) STRICT; CREATE TABLE expenses(id TEXT PRIMARY KEY) STRICT;
      CREATE TABLE sale_items(id TEXT PRIMARY KEY,product_id TEXT,quantity_base INTEGER) STRICT;
      CREATE TABLE purchase_items(id TEXT PRIMARY KEY,product_id TEXT,quantity_base INTEGER) STRICT;
      INSERT INTO products VALUES('p',NULL,NULL); INSERT INTO sale_items VALUES('line','p',24); INSERT INTO purchase_items VALUES('purchase','p',24);`);
    db.exec(readFileSync('src/worker/db/migrations/052_wholesale_draft.sql', 'utf8'));
    db.exec("INSERT INTO product_presentations VALUES('pack','p','Caja',NULL,12,1200,1,1)");
    expect(() => recordPresentationSnapshot(db, 'SALE', 'line', 'p', 'pack', 1, 2, 1200)).toThrow();
    db.transaction(() => recordPresentationSnapshot(db, 'SALE', 'line', 'p', 'pack', 1, 2, 1200))();
    db.transaction(() =>
      recordPresentationSnapshot(db, 'PURCHASE', 'purchase', 'p', 'pack', 1, 2, 900),
    )();
    db.exec(
      "UPDATE product_presentations SET factor_base=24,price_cents=2400,revision=2 WHERE id='pack'",
    );
    expect(
      db
        .prepare(
          "SELECT presentation_factor_base AS factor,presentation_count AS count,presentation_price_cents AS price FROM sale_items WHERE id='line'",
        )
        .get(),
    ).toEqual({ factor: 12, count: 2, price: 1200 });
    expect(
      db
        .prepare(
          "SELECT presentation_factor_base AS factor,presentation_count AS count,presentation_price_cents AS price FROM purchase_items WHERE id='purchase'",
        )
        .get(),
    ).toEqual({ factor: 12, count: 2, price: 900 });
    expect(() =>
      db.transaction(() =>
        recordPresentationSnapshot(db, 'SALE', 'line', 'p', 'pack', 1, 2, 1200),
      )(),
    ).toThrow();
  } finally {
    db.close();
  }
});
