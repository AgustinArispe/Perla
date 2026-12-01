import type Database from 'better-sqlite3';
import { featureAllowedByPlan } from '../plans/service';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import { FundsService } from './service';

/** Called inside the originating payment transaction. */
export function linkAccountPayment(
  db: Database.Database,
  input: { method: string; fundAccountId?: string | undefined; operationKey: string },
  paymentId: string,
  actor: User,
  allowAdvance = false,
) {
  const enabled = db
    .prepare("SELECT enabled FROM business_features WHERE feature_key='MANUAL_TREASURY'")
    .get() as { enabled: number } | undefined;
  if (!enabled?.enabled || !featureAllowedByPlan(db, 'MANUAL_TREASURY')) {
    if (input.fundAccountId) throw new DomainError('FORBIDDEN', 'Fondos está desactivado.');
    return;
  }
  if (input.method === 'CASH') {
    if (input.fundAccountId)
      throw new DomainError('VALIDATION', 'El efectivo se registra en la caja.');
    return;
  }
  if (!input.fundAccountId)
    throw new DomainError('VALIDATION', 'Elegí una cuenta de fondos para este movimiento.');
  new FundsService(db).linkPayment(
    { accountId: input.fundAccountId, paymentId, operationKey: input.operationKey },
    actor,
    true,
    allowAdvance,
  );
}
