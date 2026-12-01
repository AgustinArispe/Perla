import { expect, test } from 'vitest';
import {
  returnQuantity,
  replacementLine,
} from '../../src/renderer/features/purchases/supplier-return-selection';

test('valida cantidades contra la recepción y conserva gramos para productos por peso', () => {
  expect(returnQuantity('1,5', 'KG', 2000)).toBe(1500);
  expect(returnQuantity('2', 'UNIT', 2)).toBe(2);
  expect(() => returnQuantity('3', 'UNIT', 2)).toThrow();
  expect(() => returnQuantity('0', 'UNIT', 2)).toThrow();
});

test('sólo ofrece una reposición del mismo producto y exige cantidad válida', () => {
  expect(replacementLine('1', 'UNIT', 3, 'prod-a', 'prod-a', 'line-a')).toEqual({
    replacementItemId: 'line-a',
    quantityBase: 1,
  });
  expect(() => replacementLine('1', 'UNIT', 3, 'prod-a', 'prod-b', 'line-b')).toThrow(
    'mismo producto',
  );
  expect(() => replacementLine('4', 'UNIT', 3, 'prod-a', 'prod-a', 'line-a')).toThrow();
});
