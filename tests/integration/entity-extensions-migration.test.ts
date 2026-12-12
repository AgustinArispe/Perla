import Database from 'better-sqlite3';
import { expect, test } from 'vitest';
import { MIGRATIONS, migrate } from '../../src/worker/db/migrations';

test('v65 conserva las cinco relaciones, los recibos numerados y el saldo reservado', () => {
  const db = new Database(':memory:');
  try {
    migrate(
      db,
      MIGRATIONS.filter((migration) => migration.version <= 64),
    );
    db.exec(`
      INSERT INTO users(id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc)
        VALUES ('u','dueña','Dueña','OWNER',1,'hash',1,'now','now');
      INSERT INTO parties(id,name,search_name,is_customer,created_at_utc,updated_at_utc)
        VALUES ('c','Cliente','cliente',1,'now','now');
      UPDATE commercial_plan SET plan='DORADA',revision=7,updated_at_utc='plan-date';
      INSERT INTO fiscal_profiles SELECT id,'{"test":true}' FROM business_units WHERE secondary=1;
      INSERT INTO terminals(id,name,active,revision,created_at_utc,updated_at_utc)
        VALUES ('t','Caja',1,1,'now','now');
      INSERT INTO terminal_locations SELECT 't',id,'location-date' FROM locations WHERE is_default=1;
      INSERT INTO products(id,sku,name,search_name,sale_unit,price_cents,active,track_stock,stock_initialized,min_stock_base,revision,created_at_utc,updated_at_utc)
        VALUES ('p','SKU','Producto','producto','UNIT',100,1,0,0,0,1,'now','now');
      INSERT INTO commercial_documents(id,kind,status,operation_key,payload_hash,created_at_utc,actor_id)
        VALUES ('ped','ORDER','CONFIRMED','ped','hash','now','u');
      INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents)
        VALUES ('line','ped',1,'p','Producto','UNIT',4,100);
      INSERT INTO order_sources SELECT 'line',u.id,l.id,'RDT' FROM business_units u,locations l
        WHERE u.secondary=1 AND l.is_default=1;
      INSERT INTO stock_reservations(id,line_id,location_id,quantity_base)
        SELECT 'r','line',id,2 FROM locations WHERE is_default=1;
    `);
    const paymentSql = `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,
      method,amount_cents,actor_user_id,actor_name,created_at_utc,direction,is_advance)
      VALUES (?,?,'hash','c','2026-12-08','DEBIT',100,'u','Dueña','now','IN',?)`;
    db.prepare(paymentSql).run('before', 'before', 0);
    db.exec('UPDATE collection_numbers SET number=57');
    const source = db.prepare('SELECT unit_id,location_id,route FROM order_sources').get();
    const terminal = db.prepare('SELECT * FROM terminal_locations').get();
    const throughV65 = MIGRATIONS.filter(migration => migration.version <= 65);
    migrate(db, throughV65);
    migrate(db, throughV65);
    expect(
      db
        .prepare(
          "SELECT count(*) FROM sqlite_schema WHERE type='table' AND name NOT GLOB 'sqlite_*'",
        )
        .pluck()
        .get(),
    ).toBe(95);
    expect(db.prepare('SELECT plan,revision,updated_at_utc FROM commercial_plan').get()).toEqual({
      plan: 'DORADA',
      revision: 7,
      updated_at_utc: 'plan-date',
    });
    expect(
      db.prepare('SELECT fiscal_config FROM business_units WHERE secondary=1').pluck().get(),
    ).toBe('{"test":true}');
    expect(
      db
        .prepare(
          'SELECT source_unit_id unit_id,source_location_id location_id,source_route route FROM commercial_lines',
        )
        .get(),
    ).toEqual(source);
    expect(db.prepare('SELECT * FROM terminal_locations').get()).toEqual(terminal);
    expect(
      db
        .prepare("SELECT sum(quantity_base) FROM stock_reservations WHERE line_id='line'")
        .pluck()
        .get(),
    ).toBe(2);
    expect(() => db.exec('UPDATE commercial_lines SET source_unit_id=NULL')).toThrow();
    expect(() => db.exec("DELETE FROM account_payments WHERE id='before'")).toThrow();
    expect(() => db.exec('UPDATE account_payments SET receipt_number=1')).toThrow();
    db.prepare(paymentSql).run('advance', 'advance', 1);
    db.exec('BEGIN');
    db.prepare(paymentSql).run('rolled', 'rolled', 0);
    db.exec('ROLLBACK');
    db.prepare(paymentSql).run('after', 'after', 0);
    expect(() => db.prepare(paymentSql).run('repeat', 'after', 0)).toThrow();
    expect(
      db
        .prepare('SELECT receipt_number FROM account_payments ORDER BY receipt_number')
        .pluck()
        .all(),
    ).toEqual([null, 57, 58]);
    expect(db.pragma('integrity_check', { simple: true })).toBe('ok');
    expect(db.pragma('foreign_key_check')).toEqual([]);
  } finally {
    db.close();
  }
});
