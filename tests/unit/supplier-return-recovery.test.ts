import { expect, test } from 'vitest';
import { remainingRecovery } from '../../src/domain/supplier-return-recovery';

test('el recupero parcial conserva pendiente y rechaza resolver más de lo enviado', () => {
  expect(remainingRecovery(3, [2])).toBe(1);
  expect(remainingRecovery(3, [2, 1])).toBe(0);
  expect(() => remainingRecovery(3, [2, 2])).toThrow();
  expect(() => remainingRecovery(3, [0])).toThrow();
  expect(() => remainingRecovery(3, [1.5])).toThrow();
});
