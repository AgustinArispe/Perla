import { expect, test } from 'vitest';
import { availableToReserve } from '../../src/domain/commercial-reservations';

test('disponible excluye cantidades ya reservadas', () => {
  expect(availableToReserve(10, 6)).toBe(4);
});

test('faltantes existentes no crean disponibilidad negativa', () => {
  expect(availableToReserve(3, 6)).toBe(0);
  expect(() => availableToReserve(-1, 0)).toThrow();
});
