import { expect, test } from 'vitest';
import { PriceListDocumentSaveSchema } from '../../src/shared/price-lists';

test('contrato de listas valida renglones duplicados y conservación de presentación', () => {
  const item = { productId: 'aa48c908-d1f7-4d52-97db-6080e2237891', presentationId: null, priceCents: 900 };
  const input = { name: 'Mayorista', active: true, validFrom: null, validUntil: null, allowPromotion: false, items: [item] };
  expect(PriceListDocumentSaveSchema.parse(input).items).toEqual([item]);
  expect(PriceListDocumentSaveSchema.safeParse({ ...input, items: [item, item] }).success).toBe(false);
  expect(PriceListDocumentSaveSchema.safeParse({ ...input, validFrom: '2026-12-01', validUntil: '2026-11-01' }).success).toBe(false);
});
