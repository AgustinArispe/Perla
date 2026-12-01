import { z } from 'zod';
import { PurchaseReceiveSchema } from './purchases';

export const LinkedSupplierReceiptSchema = PurchaseReceiveSchema.safeExtend({
  allocations: z
    .array(
      z.strictObject({
        lineId: z.string().min(1),
        invoiceLineId: z.string().min(1),
        quantityBase: z.number().int().positive().max(1_000_000_000),
        amountCents: z.number().int().nonnegative().max(9_999_999_999),
      }),
    )
    .min(1)
    .max(100),
});

const signedMoney = z.number().int().min(-9_999_999_999).max(9_999_999_999);
export const SupplierInvoicePeriodAdjustmentSchema = z.strictObject({
  operationKey: z.uuid(),
  invoiceLineId: z.string().min(1),
  businessDate: z.iso.date(),
  reason: z.string().trim().min(3).max(240),
});
export const SupplierInvoiceInventoryGroupSchema = z.strictObject({
  operationKey: z.uuid(),
  productId: z.string().min(1),
  lines: z
    .array(
      z.strictObject({ invoiceLineId: z.string().min(1), expectedDifferenceCents: signedMoney }),
    )
    .min(1)
    .max(100),
  expectedStockRevision: z.number().int().nonnegative(),
  expectedCostRevision: z.number().int().nonnegative(),
  confirmedInventoryValueCents: z.number().int().min(0).max(9_999_999_999),
  reason: z.string().trim().min(3).max(240),
});
export const SupplierInvoiceInventoryValuationSchema = z.strictObject({
  operationKey: z.uuid(),
  invoiceLineId: z.string().min(1),
  expectedDifferenceCents: signedMoney,
  expectedStockRevision: z.number().int().nonnegative(),
  expectedCostRevision: z.number().int().nonnegative(),
  confirmedInventoryValueCents: z.number().int().min(0).max(9_999_999_999),
  reason: z.string().trim().min(3).max(240),
});
export const SupplierInvoiceCostReviewSchema = z.strictObject({
  operationKey: z.uuid(),
  invoiceLineId: z.string().min(1),
  expectedDifferenceCents: signedMoney,
  inventoryCents: signedMoney,
  periodCents: signedMoney,
  reason: z.string().trim().min(3).max(240),
});

export const SupplierInvoiceCreateSchema = z.strictObject({
  operationKey: z.uuid(),
  supplierId: z.string().min(1),
  businessDate: z.iso.date(),
  dueOn: z.iso.date().nullable().optional(),
  externalType: z.string().trim().min(1).max(20),
  externalNumber: z.string().trim().min(1).max(100),
  amountCents: z.number().int().min(1).max(9_999_999_999),
  lines: z
    .array(
      z.strictObject({
        productId: z.string().min(1).nullable(),
        quantityBase: z.number().int().positive().max(1_000_000_000),
        amountCents: z.number().int().nonnegative().max(9_999_999_999),
        receipts: z
          .array(
            z.strictObject({
              receiptLineId: z.string().min(1),
              quantityBase: z.number().int().positive().max(1_000_000_000),
              amountCents: z.number().int().nonnegative().max(9_999_999_999),
            }),
          )
          .max(100)
          .optional(),
      }),
    )
    .min(1)
    .max(100)
    .optional(),
});
export type SupplierInvoiceCreate = z.infer<typeof SupplierInvoiceCreateSchema>;

export const SupplierInvoiceMatchSchema = z.strictObject({
  operationKey: z.uuid(),
  allocations: z
    .array(
      z.strictObject({
        invoiceLineId: z.string().min(1),
        receiptLineId: z.string().min(1),
        quantityBase: z.number().int().positive().max(1_000_000_000),
        amountCents: z.number().int().nonnegative().max(9_999_999_999),
      }),
    )
    .min(1)
    .max(100),
});

export type SupplierInvoiceMatch = z.infer<typeof SupplierInvoiceMatchSchema>;
