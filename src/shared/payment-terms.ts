import { z } from 'zod';
import { MAX_MONEY } from '../domain/values';

export const InstallmentScheduleSchema = z
  .strictObject({
    totalCents: z.number().int().min(1).max(MAX_MONEY),
    dueDates: z.array(z.iso.date()).min(1).max(120),
  })
  .refine((value) => value.dueDates.length <= value.totalCents, {
    message: 'Cada cuota debe ser de al menos un centavo.',
  });
export type InstallmentScheduleInput = z.infer<typeof InstallmentScheduleSchema>;

export const ObligationInstallmentsSchema = z.strictObject({
  kind: z.enum(['SALE', 'INVOICE', 'EXPENSE']),
  obligationId: z.string().min(1).max(100),
});
export type ObligationInstallmentsInput = z.infer<typeof ObligationInstallmentsSchema>;
export const InstallmentScheduleCommandSchema = ObligationInstallmentsSchema.extend({
  dueDates: z.array(z.iso.date()).min(1).max(120),
  operationKey: z.uuid(),
}).refine((value) => value.dueDates.every((date, i) => i === 0 || date >= value.dueDates[i - 1]!), {
  message: 'Las fechas deben estar ordenadas.',
});
