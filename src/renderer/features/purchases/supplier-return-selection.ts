import { parseQuantity } from '../../../domain/values';

export function returnQuantity(value: string, unit: 'UNIT' | 'KG', receivedBase: number): number {
  const quantity = parseQuantity(value, unit);
  if (quantity <= 0 || quantity > receivedBase)
    throw new Error('La cantidad debe ser mayor a cero y no superar lo recibido.');
  return quantity;
}

export function replacementLine(
  value: string,
  unit: 'UNIT' | 'KG',
  remainingBase: number,
  productId: string,
  replacementProductId: string,
  replacementItemId: string,
) {
  if (!replacementItemId || productId !== replacementProductId)
    throw new Error('La reposición debe corresponder al mismo producto.');
  return { replacementItemId, quantityBase: returnQuantity(value, unit, remainingBase) };
}
