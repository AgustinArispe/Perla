import { DomainError } from '../shared/errors';

/** Cantidades en unidades base; cada resolución representa mercadería distinta. */
export function remainingRecovery(sent: number, resolved: readonly number[]): number {
  if (!Number.isSafeInteger(sent) || sent <= 0)
    throw new DomainError('VALIDATION', 'La cantidad enviada debe ser positiva.');
  let total = 0;
  for (const quantity of resolved) {
    if (!Number.isSafeInteger(quantity) || quantity <= 0)
      throw new DomainError('VALIDATION', 'La cantidad resuelta debe ser positiva.');
    total += quantity;
    if (!Number.isSafeInteger(total) || total > sent)
      throw new DomainError('VALIDATION', 'La resolución supera la cantidad enviada.');
  }
  return sent - total;
}
