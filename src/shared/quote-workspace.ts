import { z } from 'zod';
import type { Customer } from './customers';
import type { Product } from './catalog';

const line = z.strictObject({
  lineId: z.uuid().optional(),
  productId: z.uuid(),
  catalogPrice: z.number().int().nonnegative(),
  unit: z.enum(['KG', 'UNIT']),
  quantity: z.string().max(32),
  price: z.string().max(32),
  presentation: z.string().max(160),
});
export const quoteBody = z.strictObject({
  customerId: z.uuid().nullable(),
  validUntil: z.union([z.literal(''), z.iso.date()]),
  conditions: z.string().max(2000),
  lines: z.array(line).max(100),
  source: z.strictObject({ id: z.uuid(), revision: z.number().int().positive() }).nullable(),
});
const id = z.uuid(),
  revision = z.number().int().nonnegative();
export const workspaceCommand = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('list') }),
  z.strictObject({ action: z.literal('load'), id }),
  z.strictObject({
    action: z.literal('save'),
    id,
    revision,
    title: z.string().trim().min(1).max(100),
    body: quoteBody,
  }),
  z.strictObject({ action: z.literal('confirm'), id, revision, body: quoteBody, operationKey: id }),
  z.strictObject({ action: z.literal('discard'), id, revision }),
  z.strictObject({
    action: z.literal('resolve'),
    products: z.array(z.string().trim().min(1).max(120)).max(12),
    customer: z.string().max(140),
  }),
  z.strictObject({ action: z.literal('fromDocument'), id, version: z.boolean() }),
]);
export type QuoteBody = z.infer<typeof quoteBody>;
export type EditorLine = {
  lineId: string;
  product: Product;
  quantity: string;
  price: string;
  presentation?: string;
};
export type EditorDraft = {
  customer: Customer | null;
  lines: EditorLine[];
  validUntil: string;
  conditions: string;
};
export type SavedQuote = { id: string; title: string; revision: number; updated: string };
export type PreparedQuote = EditorDraft & { source: QuoteBody['source']; warnings: string[] };
export type LoadedQuote = SavedQuote & { draft: PreparedQuote };
export type QuoteMatches = { products: Record<string, Product[]>; customers: Customer[] };
