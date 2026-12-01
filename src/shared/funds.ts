import { z } from 'zod';

const date = z.iso.date();
const key = z.string().min(1).max(200);
export const FundLinkPaymentSchema = z.strictObject({
  accountId: key,
  paymentId: key,
  operationKey: z.uuid(),
});
export const FundDepositSchema = z.strictObject({
  accountId: key,
  amountCents: z.number().int().positive().max(9999999999),
  operationKey: z.uuid(),
  reason: z.string().trim().min(3).max(240),
});
export const FundOpenSchema = z.strictObject({
  name: z.string().trim().min(2).max(120),
  openingCents: z.number().int().min(0).max(9999999999),
  businessDate: date,
  operationKey: key,
});
export const FundTransferSchema = z.strictObject({
  fromId: key,
  toId: key,
  amountCents: z.number().int().positive().max(9999999999),
  businessDate: date,
  operationKey: key,
});
export const FundManualSchema = z.strictObject({
  accountId: key,
  kind: z.enum(['MANUAL_IN', 'MANUAL_OUT']),
  amountCents: z.number().int().positive().max(9999999999),
  businessDate: date,
  reason: z.string().trim().min(3).max(240),
  operationKey: key,
});
export const FundChargeSchema = z.strictObject({
  accountId: key,
  amountCents: z.number().int().positive().max(9999999999),
  businessDate: date,
  category: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(240),
  operationKey: z.uuid(),
});
export const FundChargeRefundSchema = z.strictObject({
  movementId: z.uuid(),
  operationKey: z.uuid(),
  expectedExpenseRevision: z.number().int().positive(),
  businessDate: date,
  reason: z.string().trim().min(3).max(240),
});
export const FundCursorSchema = z.strictObject({ name: z.string().max(120), id: key }).optional();
export const FundMovementListSchema = z.strictObject({
  id: key,
  cursor: z.strictObject({ date, id: key }).optional(),
});
export const FundReconcileSchema = z.strictObject({
  movementId: key,
  reference: z.string().trim().min(1).max(160),
  externalDate: date,
  expectedRevision: z.number().int().nonnegative(),
});
export const FundUnreconcileSchema = z.strictObject({
  movementId: key,
  reason: z.string().trim().min(3).max(240),
  expectedRevision: z.number().int().positive(),
});
export const PeriodCloseSchema = z.strictObject({
  through: date,
  expectedRevision: z.number().int().nonnegative(),
});
export const PeriodReopenSchema = z.strictObject({
  expectedRevision: z.number().int().positive(),
  reason: z.string().trim().min(3).max(240),
});
