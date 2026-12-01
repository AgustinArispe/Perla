import { expect, test } from 'vitest';
import { addPriceListItem } from '../../src/renderer/features/products/price-list-editor';

test('agrega precios en centavos y evita duplicar el mismo artículo', () => {
  const first = addPriceListItem([], { id: 'p1', name: 'Café' }, '1.234,50');
  expect(first).toEqual([
    { productId: 'p1', name: 'Café', presentationId: null, priceCents: 123450 },
  ]);
  expect(() => addPriceListItem(first, { id: 'p1', name: 'Café' }, '1')).toThrow('ya está');
  const withPack = addPriceListItem(first, { id: 'p1', name: 'Café' }, '500', {
    id: 'pack',
    name: 'Caja',
  });
  expect(withPack[1]).toMatchObject({
    productId: 'p1',
    presentationId: 'pack',
    name: 'Café · Caja',
  });
  expect(() =>
    addPriceListItem(withPack, { id: 'p1', name: 'Café' }, '500', { id: 'pack', name: 'Caja' }),
  ).toThrow('ya está');
  expect(() => addPriceListItem([], { id: 'p1', name: 'Café' }, '0')).toThrow('mayor a cero');
});
