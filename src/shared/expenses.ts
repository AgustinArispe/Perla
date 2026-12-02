import { z } from 'zod';

export const ExpenseCategoriesSaveSchema = z
  .strictObject({
    expectedRevision: z.number().int().min(0),
    categories: z
      .array(
        z.strictObject({
          key: z.string().regex(/^[a-z0-9_-]{1,60}$/),
          name: z.string().trim().min(1).max(100),
          active: z.boolean(),
        }),
      )
      .max(100),
  })
  .refine(
    (v) => new Set(v.categories.map((c) => c.key)).size === v.categories.length,
    'Claves repetidas',
  );

export const ExpensePostSchema = z.strictObject({
  operationKey: z.uuid(),
  businessDate: z.iso.date(),
  category: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(240),
  amountCents: z.number().int().min(1).max(9999999999),
  partyId: z.uuid().nullable().optional(),
  locationId: z.uuid().optional(),
  reference: z.string().trim().min(1).max(240).nullable().optional(),
  payment: z
    .strictObject({
      businessDate: z.iso.date(),
      method: z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']),
      amountCents: z.number().int().min(1).max(9999999999),
      shiftId: z.uuid().optional(),
    })
    .refine((v) => (v.method === 'CASH') === Boolean(v.shiftId), {
      message: 'El pago en efectivo requiere caja abierta.',
    })
    .optional(),
});
export const ExpenseReverseSchema = z.strictObject({
  id: z.uuid(),
  expectedRevision: z.number().int().positive(),
  reason: z.string().trim().min(3).max(240),
});
export const ExpensePaymentRefundSchema = z.strictObject({
  paymentId: z.uuid(),
  operationKey: z.uuid(),
  expectedRevision: z.number().int().positive(),
  businessDate: z.iso.date(),
  reason: z.string().trim().min(3).max(240),
  shiftId: z.uuid().optional(),
});
export const ExpenseListSchema = z
  .strictObject({
    from: z.iso.date(),
    to: z.iso.date(),
    cursorDate: z.iso.date().optional(),
    cursorId: z.uuid().optional(),
  })
  .refine((v) => v.from <= v.to && Boolean(v.cursorDate) === Boolean(v.cursorId));
export const ExpensePaySchema = z
  .strictObject({
    expenseId: z.uuid(),
    operationKey: z.uuid(),
    expectedRevision: z.number().int().positive(),
    businessDate: z.iso.date(),
    method: z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']),
    amountCents: z.number().int().min(1).max(9999999999),
    shiftId: z.uuid().optional(),
  })
  .refine((v) => (v.method === 'CASH') === Boolean(v.shiftId), {
    message: 'El pago en efectivo requiere caja abierta.',
  });
export type ExpensePost = z.infer<typeof ExpensePostSchema>;
export type ExpenseReverse = z.infer<typeof ExpenseReverseSchema>;
export type ExpensePay = z.infer<typeof ExpensePaySchema>;
export interface Expense {
  id: string;
  businessDate: string;
  category: string;
  description: string;
  amountCents: number;
  balanceCents: number;
  partyId: string | null;
  reference: string | null;
  status: 'POSTED' | 'REVERSED';
  revision: number;
  actorName: string;
  createdAt: string;
  reversedAt: string | null;
  reverseReason: string | null;
}
