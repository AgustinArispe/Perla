import type Database from 'better-sqlite3';
import { featureAllowedByPlan } from '../plans/service';
import { randomUUID } from 'node:crypto';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import { FundsService } from './service';
import { PeriodLockService } from '../accounts/period-locks';

/** Vincula el pago recién registrado dentro de la transacción de venta. */
export function linkSalePayment(
  db: Database.Database,
  payment: { method: string; fundAccountId?: string | undefined; amountCents: number },
  salePaymentId: string,
  operationKey: string,
  businessDate: string,
  actor?: User,
): void {
  const active = db
    .prepare("SELECT enabled FROM business_features WHERE feature_key='MANUAL_TREASURY'")
    .get() as { enabled: number } | undefined;
  if (!active?.enabled || !featureAllowedByPlan(db, 'MANUAL_TREASURY')) {
    if (payment.fundAccountId) throw new DomainError('FORBIDDEN', 'Fondos está desactivado.');
    return;
  }
  if (payment.method === 'CASH') {
    if (payment.fundAccountId)
      throw new DomainError('VALIDATION', 'El efectivo se registra en caja.');
    return;
  }
  if (!actor?.active || !payment.fundAccountId)
    throw new DomainError('VALIDATION', 'Elegí una cuenta de fondos para este pago.');
  const account = db
    .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
    .get(payment.fundAccountId) as { active: number; openingDate: string } | undefined;
  if (!account?.active || account.openingDate > businessDate)
    throw new DomainError('VALIDATION', 'Revisá la cuenta y la fecha.');
  if (
    db
      .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
      .get(payment.fundAccountId, businessDate)
  )
    throw new DomainError('VALIDATION', 'La cuenta tiene movimientos posteriores.');
  db.prepare(
    "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,sale_payment_id) VALUES (?,?,?,?, 'MANUAL_IN',?,?,?,?,?)",
  ).run(
    randomUUID(),
    payment.fundAccountId,
    operationKey,
    salePaymentId,
    payment.amountCents,
    businessDate,
    actor.id,
    new Date().toISOString(),
    salePaymentId,
  );
}

/** El reintegro debe salir de una cuenta existente y queda unido a su comprobante. */
export function refundSalePayment(
  db: Database.Database,
  input: {
    accountId: string;
    amountCents: number;
    operationKey: string;
    businessDate: string;
    paymentId: string;
    voidPayment?: boolean;
  },
  actor: User,
): void {
  if (!db.inTransaction || !actor.active)
    throw new DomainError('FORBIDDEN', 'No se puede registrar el reintegro.');
  new PeriodLockService(db).assertOpen(input.businessDate);
  const account = db
    .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
    .get(input.accountId) as { active: number; openingDate: string } | undefined;
  if (!account?.active || account.openingDate > input.businessDate)
    throw new DomainError('VALIDATION', 'Revisá la cuenta y la fecha del reintegro.');
  if (
    db
      .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
      .get(input.accountId, input.businessDate)
  )
    throw new DomainError('VALIDATION', 'La cuenta tiene movimientos posteriores.');
  if (new FundsService(db).balance(input.accountId) < input.amountCents)
    throw new DomainError('VALIDATION', 'La cuenta no tiene saldo suficiente para el reintegro.');
  const column = input.voidPayment ? 'sale_void_payment_id' : 'sale_payment_id';
  db.prepare(
    `INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,${column}) VALUES (?,?,?,?, 'MANUAL_OUT',?,?,?,?,?)`,
  ).run(
    randomUUID(),
    input.accountId,
    input.operationKey,
    input.paymentId,
    input.amountCents,
    input.businessDate,
    actor.id,
    new Date().toISOString(),
    input.paymentId,
  );
}
