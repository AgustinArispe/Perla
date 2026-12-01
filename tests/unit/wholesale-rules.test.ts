import { describe, expect, test } from 'vitest';
import {
  allocateInstallments,
  applyInstallmentPayment,
  snapshotPresentationLine,
  resolveWholesalePrice,
  toBaseQuantity,
} from '../../src/domain/wholesale-rules';

describe('reglas de venta mayorista', () => {
  test('una venta conserva factor y precio por presentación aunque se modifique el catálogo', () => {
    const catalog = {
      id: 'presentacion',
      productId: 'producto',
      factorBase: 12,
      priceCents: 1200,
      revision: 1,
      active: true,
    };
    const snapshot = snapshotPresentationLine(catalog, 'producto', 2, 1);
    catalog.factorBase = 24;
    catalog.priceCents = 2400;
    expect(snapshot).toEqual({
      presentationId: 'presentacion',
      presentationRevision: 1,
      factorBase: 12,
      presentationCount: 2,
      quantityBase: 24,
      unitPriceCents: 1200,
      totalCents: 2400,
    });
    expect(() => snapshotPresentationLine(catalog, 'otro', 1, 1)).toThrow();
    expect(() => snapshotPresentationLine(catalog, 'producto', 1, 2)).toThrow();
  });
  test('convierte presentaciones a unidades base sin permitir desbordes', () => {
    expect(toBaseQuantity(2, 12)).toBe(24);
    expect(toBaseQuantity(2, 500)).toBe(1000);
    expect(() => toBaseQuantity(0, 12)).toThrow();
    expect(() => toBaseQuantity(Number.MAX_SAFE_INTEGER, 2)).toThrow();
  });
  test('prioriza lista vigente y limita la acumulación de promoción', () => {
    expect(
      resolveWholesalePrice({
        catalogCents: 100,
        presentationCents: 95,
        listCents: 90,
        listActive: true,
        allowPromotion: false,
        discountBasisPoints: 1000,
      }),
    ).toEqual({ priceCents: 90, source: 'LIST', promotionApplied: false });
    expect(
      resolveWholesalePrice({
        catalogCents: 100,
        presentationCents: null,
        listCents: 90,
        listActive: true,
        allowPromotion: true,
        discountBasisPoints: 1000,
      }).priceCents,
    ).toBe(81);
    expect(
      resolveWholesalePrice({
        catalogCents: 100,
        presentationCents: 95,
        listCents: 90,
        listActive: false,
        allowPromotion: false,
        discountBasisPoints: 0,
      }).source,
    ).toBe('PRESENTATION');
  });
  test('distribuye cuotas exactamente y rechaza cuotas de cero', () => {
    expect(allocateInstallments(100, 3)).toEqual([33, 33, 34]);
    expect(allocateInstallments(5, 2)).toEqual([2, 3]);
    expect(() => allocateInstallments(2, 3)).toThrow();
    expect(() => allocateInstallments(100, 0)).toThrow();
  });
  test('aplica pago por vencimiento y luego deja sin fecha al final', () => {
    const result = applyInstallmentPayment(
      [
        { id: 'c', dueOn: null, balanceCents: 34 },
        { id: 'b', dueOn: '2026-11-02', balanceCents: 33 },
        { id: 'a', dueOn: '2026-11-01', balanceCents: 33 },
      ],
      40,
    );
    expect(result).toEqual([
      { id: 'a', amountCents: 33 },
      { id: 'b', amountCents: 7 },
    ]);
    expect(() => applyInstallmentPayment([{ id: 'a', dueOn: null, balanceCents: 1 }], 2)).toThrow();
  });
});
