import { describe, expect, test } from 'vitest';
import { allocateAdvance, availableAdvance } from '../../src/domain/advances';
import {
  AdvanceReceiveSchema,
  AdvanceApplySchema,
  AdvanceRefundSchema,
} from '../../src/shared/advances';

describe('anticipos', () => {
  test('calcula saldo y aplica parcialmente sin exceder deuda', () => {
    expect(availableAdvance(30000, 0, 0)).toBe(30000);
    expect(allocateAdvance(30000, 50000, 20000)).toEqual({
      availableCents: 10000,
      debtCents: 30000,
    });
  });
  test('rechaza saldo negativo, montos no enteros o aplicaciones excesivas', () => {
    expect(() => availableAdvance(100, 80, 21)).toThrow();
    expect(() => allocateAdvance(100, 50, 51)).toThrow();
    expect(() => allocateAdvance(100, 500, 101)).toThrow();
    expect(() => allocateAdvance(100, 500, 1.5)).toThrow();
    expect(() => allocateAdvance(100, 500, 0)).toThrow();
  });
});

test('anticipo efectivo requiere caja y los comandos no aceptan campos ajenos', () => {
  const common = {
    operationKey: '00000000-0000-4000-8000-000000000001',
    partyId: '00000000-0000-4000-8000-000000000002',
    businessDate: '2026-11-01',
    amountCents: 30000,
    direction: 'IN',
  };
  expect(AdvanceReceiveSchema.safeParse({ ...common, method: 'CASH' }).success).toBe(false);
  expect(
    AdvanceReceiveSchema.safeParse({ ...common, method: 'CASH', shiftId: common.partyId }).success,
  ).toBe(true);
  expect(
    AdvanceReceiveSchema.safeParse({ ...common, method: 'TRANSFER', shiftId: common.partyId })
      .success,
  ).toBe(false);
  expect(
    AdvanceApplySchema.safeParse({
      operationKey: common.operationKey,
      paymentId: common.partyId,
      targetKind: 'SALE',
      targetId: common.partyId,
      amountCents: 1,
      extra: true,
    }).success,
  ).toBe(false);
  expect(
    AdvanceRefundSchema.safeParse({
      operationKey: common.operationKey,
      paymentId: common.partyId,
      businessDate: common.businessDate,
      amountCents: 1,
      method: 'CASH',
      reason: 'devolución',
    }).success,
  ).toBe(false);
});
