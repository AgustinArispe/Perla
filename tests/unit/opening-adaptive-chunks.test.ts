import { expect, test } from 'vitest';
import { AdaptiveOpeningChunks } from '../../src/worker/imports/opening-adaptive-chunks';

test('adapta de forma acotada el tamaño al tiempo real, sin avanzar ante un fallo', () => {
  const chunks = new AdaptiveOpeningChunks();
  expect(chunks.size()).toBe(1);
  for (let i = 0; i < 9; i++) chunks.completed(0.01);
  expect(chunks.size()).toBe(10);
  chunks.completed(20);
  expect(chunks.size()).toBe(5);
  chunks.completed(20);
  chunks.completed(20);
  chunks.completed(20);
  expect(chunks.size()).toBe(1);
  for (let i = 0; i < 100; i++) chunks.completed(0.01);
  expect(chunks.size()).toBeLessThanOrEqual(20);
  expect(chunks.size()).toBeGreaterThan(1);
});
