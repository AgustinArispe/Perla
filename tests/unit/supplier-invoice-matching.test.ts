import { describe, expect, test } from 'vitest';
import {
  normalizeSupplierInvoiceNumber,
  validateInvoiceReceiptBatch,
  validateInvoiceReceiptMatch,
} from '../../src/domain/supplier-invoice-matching';

describe('conciliación de factura y recepción', () => {
  const invoice = { supplierId: 's1', productId: 'p1', quantityBase: 10, matchedBase: 4 };
  const receipt = { supplierId: 's1', productId: 'p1', quantityBase: 8, matchedBase: 2 };

  test('admite imputación parcial y devuelve saldos de ambos documentos', () => {
    expect(validateInvoiceReceiptMatch(invoice, receipt, 3)).toEqual({
      invoiceRemainingBase: 3,
      receiptRemainingBase: 3,
    });
  });

  test('rechaza cantidades inválidas y superiores al saldo de cualquiera', () => {
    for (const amount of [0, -1, 1.5, Number.NaN, 7])
      expect(() => validateInvoiceReceiptMatch(invoice, receipt, amount)).toThrow();
    expect(() => validateInvoiceReceiptMatch(invoice, { ...receipt, matchedBase: 6 }, 3)).toThrow();
  });

  test('no concilia productos o proveedores distintos', () => {
    expect(() =>
      validateInvoiceReceiptMatch(invoice, { ...receipt, supplierId: 's2' }, 1),
    ).toThrow();
    expect(() =>
      validateInvoiceReceiptMatch(invoice, { ...receipt, productId: 'p2' }, 1),
    ).toThrow();
  });

  test('rechaza estados incoherentes aun si el importe de la nueva aplicación es pequeño', () => {
    expect(() =>
      validateInvoiceReceiptMatch({ ...invoice, matchedBase: -1 }, receipt, 1),
    ).toThrow();
    expect(() => validateInvoiceReceiptMatch(invoice, { ...receipt, matchedBase: 9 }, 1)).toThrow();
    expect(() =>
      validateInvoiceReceiptMatch({ ...invoice, quantityBase: 2.5 }, receipt, 1),
    ).toThrow();
  });
});

test('normaliza número externo sin perder ceros significativos', () => {
  expect(normalizeSupplierInvoiceNumber('  A-0001-00001234  ')).toBe('A-0001-00001234');
  expect(normalizeSupplierInvoiceNumber('a-0001-00001234')).toBe('A-0001-00001234');
  expect(normalizeSupplierInvoiceNumber('A-0001-1234')).not.toBe('A-0001-00001234');
  expect(() => normalizeSupplierInvoiceNumber('   ')).toThrow();
});

test('acumula imputaciones de un lote antes de validarlas para evitar sobreconciliación', () => {
  const invoice = { id: 'i', supplierId: 's', productId: 'p', quantityBase: 10, matchedBase: 0 };
  const receipts = [
    { id: 'r1', supplierId: 's', productId: 'p', quantityBase: 6, matchedBase: 0 },
    { id: 'r2', supplierId: 's', productId: 'p', quantityBase: 6, matchedBase: 0 },
  ];
  expect(() =>
    validateInvoiceReceiptBatch([invoice], receipts, [
      { invoiceLineId: 'i', receiptLineId: 'r1', quantityBase: 6 },
      { invoiceLineId: 'i', receiptLineId: 'r2', quantityBase: 6 },
    ]),
  ).toThrow();
  expect(
    validateInvoiceReceiptBatch([invoice], receipts, [
      { invoiceLineId: 'i', receiptLineId: 'r1', quantityBase: 6 },
      { invoiceLineId: 'i', receiptLineId: 'r2', quantityBase: 4 },
    ]),
  ).toEqual({ invoiceRemaining: { i: 0 }, receiptRemaining: { r1: 0, r2: 2 } });
});
