import { expect, test } from 'vitest';
import { splitVat, withVat, groupedVat } from '../../src/shared/vat';
import { ProductInputSchema } from '../../src/shared/catalog';
test.each([
  [3, 10000],
  [9, 10250],
  [8, 10500],
  [4, 11050],
  [5, 12100],
  [6, 12700],
])('IVA ARCA %i en ambos sentidos', (id, total) => {
  expect(withVat(10000, id!)).toBe(total);
  expect(splitVat(total!, id!)).toEqual({ id, base: 10000, tax: total! - 10000 });
});
test('redondeo por alícuota y conservación del total', () => {
  expect(
    groupedVat([
      { rate: 5, total: 2 },
      { rate: 5, total: 2 },
      { rate: 4, total: 11050 },
    ]),
  ).toEqual([
    { id: 5, base: 3, tax: 1 },
    { id: 4, base: 10000, tax: 1050 },
  ]);
});
test('pendiente y cero gravado son distintos; se rechazan códigos desconocidos', () => {
  const field = ProductInputSchema.shape.vatRateId;
  expect(field.parse(null)).toBeNull();
  expect(field.parse(3)).toBe(3);
  expect(() => field.parse(21)).toThrow();
  expect(() => splitVat(100, 21)).toThrow();
});
