import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { expect, test } from 'vitest';

test('borrador de presentaciones protege códigos y pertenencia de productos', () => {
  const db = new Database(':memory:');
  try {
    db.pragma('foreign_keys = ON');
    db.exec(`CREATE TABLE parties(id TEXT PRIMARY KEY) STRICT; CREATE TABLE products(id TEXT PRIMARY KEY,barcode TEXT,internal_barcode TEXT) STRICT;
      CREATE TABLE sales(id TEXT PRIMARY KEY) STRICT; CREATE TABLE sale_items(id TEXT PRIMARY KEY) STRICT; CREATE TABLE purchase_items(id TEXT PRIMARY KEY) STRICT;
      CREATE TABLE supplier_invoices(id TEXT PRIMARY KEY) STRICT;
      CREATE TABLE expenses(id TEXT PRIMARY KEY) STRICT;
      INSERT INTO products VALUES('p1','0001',NULL),('p2',NULL,'0002');`);
    db.exec(readFileSync('src/worker/db/migrations/052_wholesale_draft.sql', 'utf8'));
    expect(() =>
      db
        .prepare("INSERT INTO product_presentations VALUES('a','p1','Caja','0002',12,NULL,1,1)")
        .run(),
    ).toThrow();
    db.prepare(
      "INSERT INTO product_presentations VALUES('a','p1','Caja','0003',12,NULL,1,1)",
    ).run();
    expect(() => db.prepare("UPDATE products SET barcode='0003' WHERE id='p2'").run()).toThrow();
    db.prepare("INSERT INTO price_lists VALUES('l','Mayorista',1,NULL,NULL,0,1)").run();
    expect(() =>
      db.prepare("INSERT INTO price_list_items VALUES('i','l','p2','a',100)").run(),
    ).toThrow();
  } finally {
    db.close();
  }
});
