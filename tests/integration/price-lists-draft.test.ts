import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { expect, test } from 'vitest';
import { PriceListService } from '../../src/worker/pricing/price-lists';

test('precios se consultan por lote y respetan vigencia de lista', () => {
  const db = new Database(':memory:');
  try {
    db.pragma('foreign_keys = ON');
    db.exec(`CREATE TABLE parties(id TEXT PRIMARY KEY) STRICT; CREATE TABLE products(id TEXT PRIMARY KEY,barcode TEXT,internal_barcode TEXT) STRICT;
      CREATE TABLE sales(id TEXT PRIMARY KEY) STRICT; CREATE TABLE sale_items(id TEXT PRIMARY KEY) STRICT; CREATE TABLE purchase_items(id TEXT PRIMARY KEY) STRICT; CREATE TABLE supplier_invoices(id TEXT PRIMARY KEY) STRICT; CREATE TABLE expenses(id TEXT PRIMARY KEY) STRICT;
      INSERT INTO products VALUES('p1',NULL,NULL),('p2',NULL,NULL);`);
    db.exec(readFileSync('src/worker/db/migrations/052_wholesale_draft.sql', 'utf8'));
    db.exec(`INSERT INTO price_lists VALUES('l','Mayorista',1,'2026-01-01','2026-12-31',0,1);
      INSERT INTO price_list_items VALUES('i1','l','p1',NULL,100),('i2','l','p2',NULL,200);`);
    const svc = new PriceListService(db);
    expect(svc.prices('l', '2026-11-01', ['p1', 'p2'])).toEqual({
      allowPromotion: false,
      prices: [
        { productId: 'p1', presentationId: null, priceCents: 100 },
        { productId: 'p2', presentationId: null, priceCents: 200 },
      ],
    });
    expect(svc.prices('l', '2027-01-01', ['p1'])).toBeNull();
    db.exec(`INSERT INTO product_presentations VALUES('pack','p1','Caja',NULL,12,NULL,0,1);
      INSERT INTO price_list_items VALUES('i3','l','p1','pack',900);`);
    expect(svc.prices('l', '2026-11-01', ['p1'])?.prices).toEqual([
      { productId: 'p1', presentationId: null, priceCents: 100 },
    ]);
    expect(() =>
      svc.prices(
        'l',
        '2026-11-01',
        Array.from({ length: 101 }, (_, i) => String(i)),
      ),
    ).toThrow();
  } finally {
    db.close();
  }
});
