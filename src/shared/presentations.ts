import { z } from 'zod';
import { MAX_MONEY, MAX_QUANTITY } from '../domain/values';

export const PresentationSaveSchema = z
  .strictObject({
    id: z.uuid().optional(),
    expectedRevision: z.number().int().positive().optional(),
    productId: z.uuid(),
    name: z.string().trim().min(1).max(100),
    barcode: z
      .string()
      .trim()
      .min(1)
      .max(64)
      .regex(/^[\p{L}\p{N}._/-]+$/u)
      .nullable(),
    factorBase: z.number().int().min(1).max(MAX_QUANTITY),
    priceCents: z.number().int().min(1).max(MAX_MONEY).nullable(),
    active: z.boolean(),
  })
  .refine((value) => Boolean(value.id) === Boolean(value.expectedRevision), {
    message: 'Para editar una presentación se requiere su revisión.',
  });
export type PresentationSaveInput = z.infer<typeof PresentationSaveSchema>;
