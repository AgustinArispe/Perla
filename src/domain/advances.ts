import { DomainError } from '../shared/errors';

function cents(value: number): void {
  if (!Number.isSafeInteger(value) || value < 0 || value > 9_999_999_999)
    throw new DomainError('VALIDATION', 'El importe debe expresarse en centavos enteros válidos.');
}

export function availableAdvance(
  amountCents: number,
  appliedCents: number,
  refundedCents: number,
): number {
  cents(amountCents);
  cents(appliedCents);
  cents(refundedCents);
  const available = amountCents - appliedCents - refundedCents;
  if (available < 0) throw new DomainError('VALIDATION', 'El anticipo no tiene saldo suficiente.');
  return available;
}

export function allocateAdvance(availableCents: number, debtCents: number, amountCents: number) {
  cents(availableCents);
  cents(debtCents);
  cents(amountCents);
  if (amountCents === 0 || amountCents > availableCents || amountCents > debtCents)
    throw new DomainError('VALIDATION', 'El importe supera el saldo disponible o la deuda.');
  return { availableCents: availableCents - amountCents, debtCents: debtCents - amountCents };
}
