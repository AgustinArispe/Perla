import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { snapshotSales } from '../../src/server/sales-export-snapshot';

test('el snapshot de ventas respeta fecha, estado y orden, sin incluir devoluciones', () => {
  const db = openDatabase(':memory:');
  try {
    db.prepare(
      `INSERT INTO sales(id,number,checkout_key,payload_hash,status,created_at_utc,business_date,local_month,subtotal_cents,discount_cents,total_cents,discount_json)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,
    ).run(
      'sale-1',
      1,
      'key-1',
      'hash',
      'COMPLETED',
      '2026-10-01T12:00:00Z',
      '2026-10-01',
      '2026-10',
      1000,
      0,
      1000,
      '{"type":"NONE"}',
    );
    db.prepare(
      `INSERT INTO sales(id,number,checkout_key,payload_hash,status,created_at_utc,business_date,local_month,subtotal_cents,discount_cents,total_cents,discount_json)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,
    ).run(
      'sale-2',
      2,
      'key-2',
      'hash',
      'VOIDED',
      '2026-10-02T12:00:00Z',
      '2026-10-02',
      '2026-10',
      2000,
      0,
      2000,
      '{"type":"NONE"}',
    );
    expect(
      snapshotSales(db, { fromDate: '2026-10-01', toDate: '2026-10-02', status: 'ALL' }).sales.map(
        (s) => s.number,
      ),
    ).toEqual([2, 1]);
    expect(snapshotSales(db, { fromDate: '2026-10-02', status: 'COMPLETED' }).sales).toEqual([]);
    expect(db.inTransaction).toBe(false);
  } finally {
    db.close();
  }
});
