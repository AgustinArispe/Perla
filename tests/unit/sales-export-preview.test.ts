import Database from 'better-sqlite3';
import { expect, test, vi } from 'vitest';
import { previewExcel } from '../../src/server/excel';
import { previewExportRows } from '../../src/server/export-selection';

test('vista previa de ventas conserva claves y filtros y comprueba permisos una sola vez', () => {
  const db = new Database(':memory:');
  try {
    db.exec(`CREATE TABLE business_settings(id INTEGER, business_name TEXT);
      INSERT INTO business_settings VALUES(1,'Perla');
      CREATE TABLE sales(id TEXT, number INTEGER, document_type TEXT, business_unit_name TEXT,
        business_unit_id TEXT, business_date TEXT, status TEXT, subtotal_cents INTEGER,
        discount_cents INTEGER, total_cents INTEGER);
      INSERT INTO sales VALUES('a',1,'SALE','Principal','one','2026-10-01','COMPLETED',1000,0,1000),
        ('b',2,'SALE','Principal','one','2026-10-02','VOIDED',2000,0,2000),
        ('c',3,'RETURN','Principal','one','2026-10-02','COMPLETED',3000,0,3000);`);
    const call = vi.fn(() => ({ items: [], total: 0, nextCursor: null }));
    const page = { sheet: 0, offset: 0, limit: 10 };
    const result = previewExcel(
      db,
      { request: { dataset: 'sales', filters: { statuses: ['COMPLETED', 'VOIDED'] } }, page },
      call,
    );
    const columns = [
      'number|Venta',
      'businessUnitName|Unidad operativa',
      'businessDate|Fecha|date',
      'status|Estado',
      'subtotalCents|Subtotal (ARS)|money',
      'discountCents|Descuento (ARS)|money',
      'totalCents|Total (ARS)|money',
    ];
    const rows = [
      {
        id: 'b',
        number: 2,
        businessUnitName: 'Principal',
        businessDate: '2026-10-02',
        status: 'VOIDED',
        subtotalCents: 2000,
        discountCents: 0,
        totalCents: 2000,
      },
      {
        id: 'a',
        number: 1,
        businessUnitName: 'Principal',
        businessDate: '2026-10-01',
        status: 'COMPLETED',
        subtotalCents: 1000,
        discountCents: 0,
        totalCents: 1000,
      },
    ];
    expect(result).toEqual(previewExportRows([{ name: 'Ventas', columns, rows }], 'sales', page));
    expect(call).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledWith('sales.list', { status: 'ALL', limit: 1 });
    expect(() =>
      previewExcel(db, { request: { dataset: 'sales', filters: {} }, page }, () => {
        throw new Error('FORBIDDEN');
      }),
    ).toThrow('FORBIDDEN');
  } finally {
    db.close();
  }
});
