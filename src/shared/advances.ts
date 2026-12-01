import { z } from 'zod';

const uuid = z.uuid();
const amount = z.number().int().positive().max(9_999_999_999);
const method = z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']);
const cashRule = (input: { method: string; shiftId?: string | undefined }) =>
  (input.method === 'CASH') === Boolean(input.shiftId);

export const AdvanceReceiveSchema = z
  .strictObject({
    operationKey: uuid,
    partyId: uuid,
    businessDate: z.iso.date(),
    direction: z.enum(['IN', 'OUT']),
    method,
    amountCents: amount,
    shiftId: uuid.optional(),
    fundAccountId: uuid.optional(),
    note: z.string().trim().min(1).max(240).optional(),
  })
  .refine(cashRule, { message: 'El efectivo requiere caja abierta; otros medios no usan caja.' });

export const AdvanceApplySchema = z.strictObject({
  operationKey: uuid,
  paymentId: uuid,
  targetKind: z.enum(['SALE', 'INVOICE']),
  targetId: uuid,
  amountCents: amount,
});

export const AdvanceReversalSchema = z.strictObject({
  operationKey: uuid,
  allocationId: z.number().int().positive(),
  reason: z.string().trim().min(3).max(240),
});

export const AdvanceRefundSchema = z
  .strictObject({
    operationKey: uuid,
    paymentId: uuid,
    businessDate: z.iso.date(),
    method,
    amountCents: amount,
    shiftId: uuid.optional(),
    fundAccountId: uuid.optional(),
    reason: z.string().trim().min(3).max(240),
  })
  .refine(cashRule, { message: 'El efectivo requiere caja abierta; otros medios no usan caja.' });
