import { parseArs } from '../../../domain/values';

export type EditablePriceItem = {
  id?: string;
  productId: string;
  name: string;
  presentationId: string | null;
  priceCents: number;
};

export function addPriceListItem(
  items: EditablePriceItem[],
  product: { id: string; name: string },
  value: string,
  presentation?: { id: string; name: string },
): EditablePriceItem[] {
  if (
    items.some(
      (item) => item.productId === product.id && item.presentationId === (presentation?.id ?? null),
    )
  )
    throw new Error('El artículo ya está en la lista.');
  const priceCents = parseArs(value);
  if (priceCents <= 0) throw new Error('El precio debe ser mayor a cero.');
  return [
    ...items,
    {
      productId: product.id,
      name: presentation ? `${product.name} · ${presentation.name}` : product.name,
      presentationId: presentation?.id ?? null,
      priceCents,
    },
  ];
}
