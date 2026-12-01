import { z } from 'zod';
import { MAX_MONEY } from '../domain/values';

export const PriceListSaveSchema = z
  .strictObject({
    id: z.uuid().optional(),
    expectedRevision: z.number().int().positive().optional(),
    name: z.string().trim().min(1).max(100),
    active: z.boolean(),
    validFrom: z.iso.date().nullable(),
    validUntil: z.iso.date().nullable(),
    allowPromotion: z.boolean().default(false),
  })
  .refine((value) => Boolean(value.id) === Boolean(value.expectedRevision), {
    message: 'Para editar una lista se requiere su revisión.',
  })
  .refine((value) => !value.validFrom || !value.validUntil || value.validFrom <= value.validUntil, {
    message: 'La fecha final debe ser posterior o igual a la inicial.',
  });

export const PriceListItemSchema = z.strictObject({
  productId: z.uuid(),
  presentationId: z.uuid().nullable(),
  priceCents: z.number().int().min(1).max(MAX_MONEY),
});

export const PriceListPatchSchema = z
  .strictObject({
    mode: z.literal('PATCH').default('PATCH'),
    id: z.uuid(),
    expectedRevision: z.number().int().positive(),
    name: z.string().trim().min(1).max(100),
    active: z.boolean(),
    validFrom: z.iso.date().nullable(),
    validUntil: z.iso.date().nullable(),
    allowPromotion: z.boolean(),
    upsert: z.array(PriceListItemSchema).max(100),
    remove: z.array(z.uuid()).max(100),
  })
  .refine((v) => !v.validFrom || !v.validUntil || v.validFrom <= v.validUntil, {
    message: 'El período no es válido.',
  })
  .refine(
    (v) =>
      new Set(v.upsert.map((item) => `${item.productId}:${item.presentationId ?? ''}`)).size ===
        v.upsert.length && new Set(v.remove).size === v.remove.length,
    { message: 'La lista contiene cambios repetidos.' },
  );

// Shared by the transport and persistence so the list cannot be accepted with
// a different set of rules depending on how it was submitted.
export const PriceListDocumentSaveSchema = z
  .strictObject({
    id: z.uuid().optional(),
    expectedRevision: z.number().int().positive().optional(),
    name: z.string().trim().min(1).max(100),
    active: z.boolean(),
    validFrom: z.iso.date().nullable(),
    validUntil: z.iso.date().nullable(),
    allowPromotion: z.boolean(),
    items: z.array(PriceListItemSchema).max(10000),
  })
  .refine((v) => Boolean(v.id) === Boolean(v.expectedRevision), {
    message: 'La edición requiere revisión.',
  })
  .refine((v) => !v.validFrom || !v.validUntil || v.validFrom <= v.validUntil, {
    message: 'El período no es válido.',
  })
  .refine(
    (v) =>
      new Set(v.items.map((item) => `${item.productId}:${item.presentationId ?? ''}`)).size ===
      v.items.length,
    { message: 'La lista contiene artículos repetidos.' },
  );
