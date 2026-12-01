import { z } from 'zod';

export const SupplierReturnDraftSchema = z
  .object({
    operationKey: z.string().min(1).max(120),
    supplierId: z.string().min(1),
    reason: z.string().trim().min(3).max(240),
    lines: z
      .array(
        z
          .object({
            purchaseItemId: z.string().min(1),
            lotId: z.string().min(1).optional(),
            quantityBase: z.number().int().positive().max(1_000_000_000),
          })
          .strict(),
      )
      .min(1)
      .max(100),
  })
  .strict();

export const SupplierReturnCancelSchema = z.strictObject({
  returnId: z.string().min(1),
  expectedRevision: z.number().int().positive(),
  operationKey: z.string().min(1).max(120),
  reason: z.string().trim().min(3).max(240),
});

export const SupplierReturnSendSchema = z.strictObject({
  returnId: z.string().min(1),
  locationId: z.string().min(1),
  expectedRevision: z.number().int().positive(),
  operationKey: z.string().min(1).max(120),
});

export const SupplierReturnNonfinancialSchema = z.strictObject({
  returnLineId: z.string().min(1),
  operationKey: z.string().min(1).max(120),
  kind: z.enum(['REJECTED', 'LOSS']),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  reason: z.string().trim().min(3).max(240),
});

export const SupplierReturnPhysicalSchema = z.strictObject({
  returnLineId: z.uuid(),
  operationKey: z.uuid(),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  reason: z.string().trim().min(3).max(240),
});

export const SupplierReturnCreditSchema = z.strictObject({
  returnLineId: z.string().min(1),
  invoiceId: z.string().min(1),
  operationKey: z.string().min(1).max(120),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  amountCents: z.number().int().positive().max(9_999_999_999),
  reason: z.string().trim().min(3).max(240),
});

export const SupplierReturnReplacementSchema = z.strictObject({
  returnLineId: z.string().min(1),
  replacementItemId: z.string().min(1),
  operationKey: z.string().min(1).max(120),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  reason: z.string().trim().min(3).max(240),
});

export const SupplierReturnListSchema = z.strictObject({
  supplierId: z.uuid(),
  status: z.enum(['DRAFT', 'SENT', 'CLOSED', 'CANCELLED']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().min(1).max(2000).optional(),
});

export const SupplierReturnDetailSchema = z.strictObject({ returnId: z.uuid() });

export const SupplierReturnCreditBalanceSchema = SupplierReturnCreditSchema.omit({
  invoiceId: true,
});
export const SupplierReturnCreditApplySchema = z.strictObject({
  creditId: z.uuid(),
  invoiceId: z.uuid(),
  amountCents: z.number().int().positive().max(9_999_999_999),
  operationKey: z.uuid(),
});
export const SupplierReturnCreditReverseSchema = z.strictObject({
  applicationId: z.uuid(),
  operationKey: z.uuid(),
  reason: z.string().trim().min(3).max(240),
});
export const SupplierReturnCreditHistorySchema = z.strictObject({
  creditId: z.uuid(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().max(1000).optional(),
});
