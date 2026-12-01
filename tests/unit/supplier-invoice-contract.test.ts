import { expect, test } from 'vitest';
import { SupplierInvoiceMatchSchema } from '../../src/shared/supplier-invoices';

test('el contrato de conciliación exige operación, líneas y cantidades válidas', () => {
  const valid = {
    operationKey: 'a93ec9c6-213e-481c-91be-3359e83b0d20',
    allocations: [
      { invoiceLineId: 'linea', receiptLineId: 'recepcion', quantityBase: 5, amountCents: 1200 },
    ],
  };
  expect(SupplierInvoiceMatchSchema.parse(valid)).toEqual(valid);
  expect(SupplierInvoiceMatchSchema.safeParse({ ...valid, allocations: [] }).success).toBe(false);
  expect(
    SupplierInvoiceMatchSchema.safeParse({
      ...valid,
      allocations: [{ ...valid.allocations[0], quantityBase: 0 }],
    }).success,
  ).toBe(false);
  expect(SupplierInvoiceMatchSchema.safeParse({ ...valid, operationKey: 'invalido' }).success).toBe(
    false,
  );
});
