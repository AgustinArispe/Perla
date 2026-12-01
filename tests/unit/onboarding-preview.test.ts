import { describe, expect, it } from 'vitest';
import { previewOnboardingCsv } from '../../src/worker/imports/preview';

describe('vista previa de apertura', () => {
  const mapping = { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' };
  it('rechaza asignar una columna a más de un campo', () => {
    expect(() => previewOnboardingCsv(
      Buffer.from('id,nombre,tipo,importe\n1,Ana,COBRAR,1'),
      { ...mapping, name: 'id' },
    )).toThrow('Cada campo necesita una columna diferente.');
  });
  it('avisa en la vista previa si un identificador supera el límite de confirmación', () => {
    const result = previewOnboardingCsv(
      Buffer.from(`id,nombre,tipo,importe\n${'x'.repeat(201)},Ana,COBRAR,1`),
      mapping,
    );
    expect(result.rows[0]?.errors).toContain('El identificador no puede superar 200 caracteres.');
    expect(result.totalReceivableCents).toBe(0);
  });
  it('valida filas sin convertir silenciosamente decimales ni confundir saldos', () => {
    const result = previewOnboardingCsv(
      Buffer.from(
        'id,nombre,tipo,importe\n1,Ana,COBRAR,1000.00\n2,Luis,PAGAR,10.555\n3,Ana,COBRAR,-3',
      ),
      mapping,
    );
    expect(result.rows[0]).toMatchObject({
      externalId: '1',
      amountCents: 100000,
      direction: 'RECEIVABLE',
      errors: [],
    });
    expect(result.rows[1]?.errors).toContain(
      'El importe debe tener hasta dos decimales y ser positivo.',
    );
    expect(result.rows[2]?.errors.length).toBeGreaterThan(0);
    expect(result.totalReceivableCents).toBe(100000);
  });
  it('acepta separador punto y coma', () => {
    const result = previewOnboardingCsv(
      Buffer.from('id;nombre;tipo;importe\n1;Ana;COBRAR;10.50'),
      mapping,
    );
    expect(result.rows[0]?.amountCents).toBe(1050);
  });
  it('acepta importes argentinos con coma decimal sin perder centavos', () => {
    const result = previewOnboardingCsv(
      Buffer.from('id;nombre;tipo;importe\n1;Ana;COBRAR;1.234,56\n2;Luis;PAGAR;25,05'),
      mapping,
    );
    expect(result.rows.map((row) => row.amountCents)).toEqual([123456, 2505]);
    expect(result.rows.map((row) => row.errors)).toEqual([[], []]);
  });
  it('permite saldos de cliente y proveedor para el mismo tercero sin compensarlos', () => {
    const result = previewOnboardingCsv(
      Buffer.from('id,nombre,tipo,importe\n1,Ana,COBRAR,100\n1,Ana,PAGAR,25'),
      mapping,
    );
    expect(result.rows.map((row) => row.errors)).toEqual([[], []]);
    expect(result.totalReceivableCents).toBe(10000);
    expect(result.totalPayableCents).toBe(2500);
  });
  it('incluye los créditos iniciales separados en los totales de la vista previa', () => {
    const result = previewOnboardingCsv(
      Buffer.from('id,nombre,tipo,importe\n1,Ana,CREDITO_CLIENTE,3\n1,Ana,CREDITO_PROVEEDOR,2'),
      mapping,
    );
    expect(result.totalCustomerCreditCents).toBe(300);
    expect(result.totalSupplierCreditCents).toBe(200);
    expect(result.totalReceivableCents).toBe(0);
    expect(result.totalPayableCents).toBe(0);
  });
  it('avisa cuando el mismo identificador aparece con nombres distintos', () => {
    const result = previewOnboardingCsv(
      Buffer.from('id,nombre,tipo,importe\n1,Ana,COBRAR,100\n1,Luis,PAGAR,25'),
      mapping,
    );
    expect(result.rows[1]?.errors).toContain('El identificador corresponde a nombres diferentes.');
    expect(result.totalPayableCents).toBe(0);
  });
  it('marca identificadores repetidos por fila y produce hash estable ligado al mapping', () => {
    const input = Buffer.from('id,nombre,tipo,importe\n1,Ana,COBRAR,1\n1,Ana,COBRAR,2');
    const result = previewOnboardingCsv(input, mapping);
    expect(result.rows[1]?.errors).toContain('Identificador repetido en el archivo.');
    expect(result.hash).toBe(previewOnboardingCsv(input, mapping).hash);
    expect(result.hash).not.toBe(
      previewOnboardingCsv(input, { ...mapping, externalId: 'nombre', name: 'id' }).hash,
    );
  });
  it('rechaza archivos mayores de 20 MiB antes de parsear', () => {
    expect(() => previewOnboardingCsv(Buffer.alloc(20 * 1024 * 1024 + 1), mapping)).toThrow(
      '20 MiB',
    );
  });
  it('rechaza caracteres UTF-8 inválidos', () => {
    expect(() => previewOnboardingCsv(Buffer.from([0xff]), mapping)).toThrow('UTF-8');
  });
  it('rechaza un archivo sin filas de datos', () => {
    expect(() => previewOnboardingCsv(Buffer.from('id,nombre,tipo,importe\n'), mapping)).toThrow(
      'sin filas',
    );
  });
  it('rechaza encabezados duplicados o faltantes y más de 25.000 filas', () => {
    expect(() =>
      previewOnboardingCsv(Buffer.from('id,id,tipo,importe\n1,2,COBRAR,1'), mapping),
    ).toThrow('encabezado');
    expect(() =>
      previewOnboardingCsv(
        Buffer.from('id,nombre,tipo,importe\n' + '1,Ana,COBRAR,1\n'.repeat(25001)),
        mapping,
      ),
    ).toThrow('25.000');
  });
});
