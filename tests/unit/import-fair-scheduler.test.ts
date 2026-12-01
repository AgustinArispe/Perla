import { expect, test } from 'vitest';
import { ImportFairScheduler } from '../../src/worker/imports/fair-scheduler';
import { openingChunkSize } from '../../src/worker/imports/opening-chunk-size';
import {
  SessionFairScheduler,
  classifyWorkerRequest,
} from '../../src/worker/imports/session-fair-scheduler';

test('micro-lotes se habilitan sólo explícitamente y permanecen acotados', () => {
  expect(openingChunkSize(undefined)).toBe(500);
  expect(openingChunkSize('1')).toBe(1);
  for (const value of ['0', '501', '2.5', 'x', '-1']) expect(openingChunkSize(value)).toBe(500);
});

test('intercala ventas y fragmentos manteniendo el orden de cada cola', () => {
  const q = new ImportFairScheduler<string>(2);
  q.enqueueImport('i1');
  q.enqueueImport('i2');
  q.enqueueInteractive('v1');
  q.enqueueInteractive('v2');
  q.enqueueInteractive('v3');
  expect([q.next(), q.next(), q.next(), q.next(), q.next()]).toEqual([
    'v1',
    'v2',
    'i1',
    'v3',
    'i2',
  ]);
  expect(q.next()).toBeUndefined();
});

test('una cola vacía no bloquea a la otra y se rechaza una cuota inválida', () => {
  expect(() => new ImportFairScheduler(0)).toThrow();
  const q = new ImportFairScheduler<string>(2);
  q.enqueueImport('i1');
  q.enqueueImport('i2');
  expect([q.next(), q.next()]).toEqual(['i1', 'i2']);
});

test('prioriza caja sin adelantar peticiones de la misma sesión ni barreras', () => {
  const q = new SessionFairScheduler<string>(2);
  q.push('i1', 'A', 'import');
  q.push('a1', 'A', 'interactive');
  q.push('b1', 'B', 'interactive');
  q.push('stop', null, 'barrier');
  q.push('c1', 'C', 'interactive');
  expect(Array.from({ length: 5 }, () => q.next())).toEqual(['b1', 'i1', 'a1', 'stop', 'c1']);
});

test('toda operación no reconocida, respaldo y restauración es barrera', () => {
  expect(classifyWorkerRequest('sales.complete', {})).toBe('interactive');
  expect(classifyWorkerRequest('control.execute', { action: 'openingImportCommit' })).toBe(
    'import',
  );
  for (const operation of [
    'backups.restore',
    'backups.create',
    'internal.shutdown',
    'auth.logout',
    'unknown',
  ])
    expect(classifyWorkerRequest(operation, {})).toBe('barrier');
});
