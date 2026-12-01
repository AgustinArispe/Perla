import { describe, expect, it } from 'vitest';
import { previewPartiesCsv } from '../../src/worker/imports/parties-preview';

describe('vista previa de clientes y proveedores', () => {
  const mapping = { externalId: 'codigo', name: 'nombre', role: 'tipo' };
  it('conserva cliente y proveedor del mismo tercero sin crear duplicados por nombre', () => {
    const preview = previewPartiesCsv(
      Buffer.from('codigo;nombre;tipo\n001;Ana;CLIENTE\n001;Ana;PROVEEDOR\n002;Ana;CLIENTE'),
      mapping,
    );
    expect(preview.rows.map((row) => row.errors)).toEqual([[], [], []]);
    expect(preview.rows[0]?.externalId).toBe('001');
  });
  it('detecta filas duplicadas, nombres contradictorios y roles desconocidos', () => {
    const preview = previewPartiesCsv(
      Buffer.from(
        'codigo,nombre,tipo\n1,Ana,CLIENTE\n1,Ana,CLIENTE\n1,Luis,PROVEEDOR\n2,Maria,OTRO',
      ),
      mapping,
    );
    expect(preview.rows[1]?.errors).toContain('Identificador y tipo repetidos.');
    expect(preview.rows[2]?.errors).toContain('El identificador corresponde a nombres diferentes.');
    expect(preview.rows[3]?.errors).toContain('Tipo de tercero desconocido.');
  });
  it('rechaza encabezados repetidos o mapeo ambiguo', () => {
    const input = Buffer.from('codigo,nombre,tipo\n1,Ana,CLIENTE');
    expect(() => previewPartiesCsv(input, { ...mapping, name: 'codigo' })).toThrow();
    expect(() =>
      previewPartiesCsv(Buffer.from('codigo,codigo,tipo\n1,2,CLIENTE'), mapping),
    ).toThrow();
  });
});
