import { z } from 'zod';
import { PaymentSchema } from './sales';

export const CommercialLineSchema = z.strictObject({
  productId: z.uuid(),presentation:z.string().trim().max(160).optional(),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  unitPriceCents: z.number().int().nonnegative().max(9_999_999_999),
});
export const CommercialQuoteSchema = z.strictObject({
  operationKey: z.uuid(),
  customerId: z.uuid().nullable(),
  validUntil: z.iso.date(),
  conditions: z.string().trim().max(2000).nullable().optional(),
  lines: z.array(CommercialLineSchema).min(1).max(100),
});
export const CommercialOrderSchema = CommercialQuoteSchema.omit({ validUntil: true }).extend({ customerReference: z.string().trim().min(1).max(100).optional() });
export const CommercialListSchema = z.strictObject({
  kind: z.enum(['QUOTE', 'ORDER']),
  search: z.string().trim().max(120).optional(),
  status: z.enum(["DRAFT","SENT","ACCEPTED","EXPIRED","REJECTED","CANCELLED","CONFIRMED","PARTIAL","FULFILLED","UNALLOCATED","ALLOCATED","TO_DISPATCH","DISPATCHED"]).optional(),
  referenced: z.literal("1").optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().max(1000).optional(),
});
export const CommercialDocumentRevisionSchema = z.strictObject({
  id: z.uuid(),
  expectedRevision: z.number().int().positive(),
});
export const CommercialDeliverySchema = z.strictObject({
  orderId: z.uuid(),
  expectedRevision: z.number().int().positive(),
  operationKey: z.uuid(),
  locationId: z.uuid(),
  address: z.string().trim().max(300).optional(),
  recipient: z.string().trim().min(2).max(160),
  items: z
    .array(
      z.strictObject({
        lineId: z.uuid(),
        quantityBase: z.number().int().positive().max(1_000_000_000),
      }),
    )
    .min(1)
    .max(100),
  customerId: z.uuid().optional(),
  payments: z.array(PaymentSchema).max(20).default([]),
  onAccountCents: z.number().int().nonnegative().max(9_999_999_999).default(0),
  advance: z.strictObject({ paymentId: z.uuid(), amountCents: z.number().int().positive().max(9_999_999_999) }).optional(),
});
