import { expect, test } from 'vitest';
import { consultantCanRead } from '../../src/domain/consultant-policy';

test('consulta del contador usa lista cerrada y excluye mutaciones y respaldos', () => {
  expect(consultantCanRead('dashboard.monthly')).toBe(true);
  expect(consultantCanRead('purchases.detail')).toBe(true);
  expect(consultantCanRead('expenses.list')).toBe(true);
  for (const operation of [
    'sales.complete',
    'customerAccounts.collect',
    'expenses.post',
    'users.save',
    'backup.create',
    'backup.restore',
    'settings.save',
    'control.execute',
    'exports.unknown',
  ]) {
    expect(consultantCanRead(operation)).toBe(false);
  }
});
