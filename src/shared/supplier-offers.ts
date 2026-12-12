import { z } from 'zod';
import { MAX_MONEY, MAX_QUANTITY } from '../domain/values';

const cents = z.number().int().min(0).max(MAX_MONEY);
const quantity = z.number().int().positive().max(MAX_QUANTITY);
export const LineTerms = z
  .strictObject({
    pack: quantity.default(1),
    minimum: quantity.default(1),
    available: quantity.or(z.literal(0)).nullable().default(null),
    discountBps: z.number().int().min(0).max(10000).default(0),
    charge: cents.default(0),
    tiers: z
      .array(z.strictObject({ from: quantity, price: cents.positive() }))
      .max(10)
      .default([]),
    evidence: z.string().trim().max(400).default(''),
  })
  .refine(
    (l) => l.tiers.every((t, i) => !i || t.from > l.tiers[i - 1]!.from),
    'Las escalas deben estar ordenadas por cantidad.',
  );
export type LineTerms = z.infer<typeof LineTerms>;
export const OfferTerms = z.strictObject({
  currency: z.literal('ARS').default('ARS'),
  validUntil: z.iso.date().nullable().default(null),
  freight: cents.nullable().default(null),
  minimumOrder: cents.default(0),
  taxBps: z.number().int().min(0).max(10000).nullable().default(null),
  payment: z.string().trim().max(160).default(''),
  lines: z.record(z.uuid(), LineTerms).default({}),
});
export type OfferTerms = z.infer<typeof OfferTerms>;
export const OfferSelection = z.strictObject({
  orders: z
    .array(z.strictObject({ id: z.uuid(), revision: z.number().int().positive() }))
    .min(1)
    .max(12),
});
export type OfferLine = LineTerms & {
  productId: string;
  name: string;
  unit: 'KG' | 'UNIT';
  price: number | null;
  quoted: number;
  blocked: string;
};
export type Offer = {
  id: string;
  revision: number;
  reference: string;
  date: string;
  supplierId: string;
  supplier: string;
  destination: string;
  delivery: string | null;
  blocked: string;
  terms: Omit<OfferTerms, 'lines'>;
  lines: OfferLine[];
};
export type OfferBatch = { today: string; offers: Offer[] };
