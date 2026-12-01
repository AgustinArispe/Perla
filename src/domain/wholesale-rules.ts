import { MAX_MONEY, MAX_QUANTITY } from './values';

function positiveInteger(value: number, max: number): boolean {
  return Number.isSafeInteger(value) && value > 0 && value <= max;
}

export function toBaseQuantity(quantity: number, factor: number): number {
  if (!positiveInteger(quantity, MAX_QUANTITY) || !positiveInteger(factor, MAX_QUANTITY))
    throw new RangeError('La cantidad y el factor deben ser enteros positivos.');
  const result = quantity * factor;
  if (!positiveInteger(result, MAX_QUANTITY)) throw new RangeError('La cantidad supera el límite.');
  return result;
}

export function snapshotPresentationLine(
  presentation: {
    id: string;
    productId: string;
    factorBase: number;
    priceCents: number;
    revision: number;
    active: boolean;
  },
  productId: string,
  count: number,
  expectedRevision: number,
): {
  presentationId: string;
  presentationRevision: number;
  factorBase: number;
  presentationCount: number;
  quantityBase: number;
  unitPriceCents: number;
  totalCents: number;
} {
  if (
    !presentation.id ||
    !presentation.active ||
    presentation.productId !== productId ||
    !positiveInteger(presentation.revision, Number.MAX_SAFE_INTEGER) ||
    presentation.revision !== expectedRevision ||
    !positiveInteger(presentation.priceCents, MAX_MONEY)
  )
    throw new RangeError('Presentación inválida o desactualizada.');
  const quantityBase = toBaseQuantity(count, presentation.factorBase);
  const total = BigInt(presentation.priceCents) * BigInt(count);
  if (total > BigInt(MAX_MONEY)) throw new RangeError('El importe supera el máximo permitido.');
  return {
    presentationId: presentation.id,
    presentationRevision: presentation.revision,
    factorBase: presentation.factorBase,
    presentationCount: count,
    quantityBase,
    unitPriceCents: presentation.priceCents,
    totalCents: Number(total),
  };
}

export function resolveWholesalePrice(input: {
  catalogCents: number;
  presentationCents: number | null;
  listCents: number | null;
  listActive: boolean;
  allowPromotion: boolean;
  discountBasisPoints: number;
}): { priceCents: number; source: 'LIST' | 'PRESENTATION' | 'CATALOG'; promotionApplied: boolean } {
  for (const value of [input.catalogCents, input.presentationCents, input.listCents])
    if (value !== null && !positiveInteger(value, MAX_MONEY))
      throw new RangeError('Precio inválido.');
  if (
    !Number.isInteger(input.discountBasisPoints) ||
    input.discountBasisPoints < 0 ||
    input.discountBasisPoints > 10000
  )
    throw new RangeError('Descuento inválido.');
  const listUsed = input.listActive && input.listCents !== null;
  const source = listUsed ? 'LIST' : input.presentationCents !== null ? 'PRESENTATION' : 'CATALOG';
  const price = (
    listUsed ? input.listCents : (input.presentationCents ?? input.catalogCents)
  ) as number;
  const promotionApplied = input.discountBasisPoints > 0 && (!listUsed || input.allowPromotion);
  const discount = promotionApplied
    ? Number((BigInt(price) * BigInt(input.discountBasisPoints) + 5000n) / 10000n)
    : 0;
  return { priceCents: price - discount, source, promotionApplied };
}

export function allocateInstallments(totalCents: number, count: number): number[] {
  if (!positiveInteger(totalCents, MAX_MONEY) || !positiveInteger(count, 120) || count > totalCents)
    throw new RangeError('Importe o cantidad de cuotas inválidos.');
  const base = Math.floor(totalCents / count);
  return Array.from({ length: count }, (_, index) =>
    index === count - 1 ? totalCents - base * (count - 1) : base,
  );
}

export function applyInstallmentPayment(
  installments: readonly { id: string; dueOn: string | null; balanceCents: number }[],
  amountCents: number,
): { id: string; amountCents: number }[] {
  if (!positiveInteger(amountCents, MAX_MONEY)) throw new RangeError('Importe inválido.');
  const seen = new Set<string>();
  for (const item of installments) {
    if (
      !item.id ||
      seen.has(item.id) ||
      !Number.isSafeInteger(item.balanceCents) ||
      item.balanceCents < 0 ||
      item.balanceCents > MAX_MONEY ||
      (item.dueOn !== null && !/^\d{4}-\d{2}-\d{2}$/.test(item.dueOn))
    )
      throw new RangeError('Cuota inválida.');
    seen.add(item.id);
  }
  const sorted = [...installments].sort((a, b) =>
    a.dueOn === b.dueOn
      ? a.id.localeCompare(b.id)
      : a.dueOn === null
        ? 1
        : b.dueOn === null
          ? -1
          : a.dueOn.localeCompare(b.dueOn),
  );
  let remaining = amountCents;
  const allocations: { id: string; amountCents: number }[] = [];
  for (const item of sorted) {
    const applied = Math.min(item.balanceCents, remaining);
    if (applied > 0) allocations.push({ id: item.id, amountCents: applied });
    remaining -= applied;
    if (remaining === 0) break;
  }
  if (remaining !== 0) throw new RangeError('El pago supera el saldo.');
  return allocations;
}
