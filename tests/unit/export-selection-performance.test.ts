import { expect, test } from 'vitest';
import { previewExportRows, selectExportRows } from '../../src/server/export-selection';

test('conserva selección de filas duplicadas y rechaza claves obsoletas', () => {
  const sheets = [
    {
      name: 'Ventas',
      columns: ['name|Nombre'],
      rows: [{ name: 'A' }, { name: 'A' }, { name: 'B' }],
    },
  ];
  const preview = previewExportRows(sheets, 'sales', { sheet: 0, offset: 0, limit: 10 });
  const key = preview.items[1]!.key;
  expect(selectExportRows(sheets, 'sales', [key])[0]!.rows).toEqual([sheets[0]!.rows[1]]);
  expect(() => selectExportRows(sheets, 'sales', [key, 'stale'])).toThrow('cambiaron');
});

test('exportar todo no calcula claves de selección, pero conserva el límite', () => {
  const row = {
    get id(): never {
      throw new Error('No debe calcular una clave');
    },
    name: 'Artículo',
  };
  const sheets = [{ name: 'Ventas', columns: ['name|Nombre'], rows: [row] }];
  expect(selectExportRows(sheets, 'sales')).toBe(sheets);
  expect(() =>
    selectExportRows([{ name: 'Ventas', columns: [], rows: Array(50001).fill([]) }], 'sales'),
  ).toThrow('50.000');
});
