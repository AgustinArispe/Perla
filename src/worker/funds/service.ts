import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import { CashService, operationHash } from '../operations/cash';
import { recordAudit } from '../auth/audit';
import { PeriodLockService } from '../accounts/period-locks';
import { ExpenseService } from '../expenses/service';
import {
  FundOpenSchema,
  FundTransferSchema,
  FundManualSchema,
  FundChargeSchema,
  FundChargeRefundSchema,
  FundReconcileSchema,
  FundUnreconcileSchema,
} from '../../shared/funds';

const date = z.iso.date();
const key = z.string().min(1).max(200);

// Internal draft. Not wired to the application until the whole M9 circuit is ready.
export class FundsService {
  constructor(private readonly db: Database.Database) {}

  unlinkedPayments(cursor?: { date: string; id: string }) {
    const columns = this.db.pragma('table_info(account_payments)') as { name: string }[];
    const advanceFilter = columns.some((column) => column.name === 'is_advance')
      ? 'AND p.is_advance=0 AND p.advance_parent_id IS NULL'
      : '';
    const rows = this.db
      .prepare(
        `SELECT p.id,p.business_date businessDate,p.method,p.direction,
      p.amount_cents amountCents,party.name partyName FROM account_payments p
      JOIN parties party ON party.id=p.party_id
      WHERE p.method<>'CASH' ${advanceFilter}
      AND NOT EXISTS(SELECT 1 FROM fund_movements m WHERE m.account_payment_id=p.id)
      AND NOT EXISTS(SELECT 1 FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.expense_id IS NOT NULL)
      AND (? IS NULL OR p.business_date<? OR (p.business_date=? AND p.id<?))
      ORDER BY p.business_date DESC,p.id DESC LIMIT 51`,
      )
      .all(
        cursor?.date ?? null,
        cursor?.date ?? null,
        cursor?.date ?? null,
        cursor?.id ?? null,
      ) as {
      id: string;
      businessDate: string;
      method: string;
      direction: string;
      amountCents: number;
      partyName: string;
    }[];
    const items = rows.slice(0, 50);
    const last = items.at(-1);
    return {
      items,
      nextCursor: rows.length > 50 && last ? { date: last.businessDate, id: last.id } : null,
    };
  }

  /** Link one existing non-cash account payment; never creates another payment. */
  linkPayment(
    raw: unknown,
    actor: User,
    fromAuthorizedPayment = false,
    allowAdvance = false,
  ): { id: string } {
    const input = z
      .strictObject({ accountId: key, paymentId: key, operationKey: z.uuid() })
      .parse(raw);
    if (
      !actor.active ||
      !(
        ['OWNER', 'ADMIN'].includes(actor.role) ||
        (fromAuthorizedPayment && actor.role === 'SUPERVISOR')
      )
    )
      throw new DomainError('FORBIDDEN', 'No tenés permiso para administrar fondos.');
    const hash = operationHash({ action: 'linkPayment', ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare('SELECT id,payload_hash hash FROM fund_movements WHERE operation_key=?')
          .get(input.operationKey) as { id: string; hash: string } | undefined;
        if (prior) {
          if (prior.hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otros datos.',
            );
          return { id: prior.id };
        }
        const payment = this.db
          .prepare(
            'SELECT direction,method,amount_cents amount,business_date businessDate FROM account_payments WHERE id=?',
          )
          .get(input.paymentId) as
          | { direction: 'IN' | 'OUT'; method: string; amount: number; businessDate: string }
          | undefined;
        if (!payment || payment.method === 'CASH')
          throw new DomainError('VALIDATION', 'Seleccioná un cobro o pago no efectivo válido.');
        const columns = this.db.pragma('table_info(account_payments)') as { name: string }[];
        if (
          !allowAdvance &&
          columns.some((column) => column.name === 'is_advance') &&
          this.db
            .prepare(
              'SELECT 1 FROM account_payments WHERE id=? AND (is_advance=1 OR advance_parent_id IS NOT NULL)',
            )
            .get(input.paymentId)
        )
          throw new DomainError('VALIDATION', 'Los anticipos requieren su propio circuito.');
        if (
          this.db
            .prepare(
              'SELECT 1 FROM account_payment_allocations WHERE payment_id=? AND expense_id IS NOT NULL',
            )
            .get(input.paymentId)
        )
          throw new DomainError('VALIDATION', 'Los gastos requieren su propio circuito.');
        new PeriodLockService(this.db).assertOpen(payment.businessDate);
        const account = this.db
          .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
          .get(input.accountId) as { active: number; openingDate: string } | undefined;
        if (!account?.active || account.openingDate > payment.businessDate)
          throw new DomainError('VALIDATION', 'Revisá la cuenta y la fecha.');
        if (
          this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_payment_id=?')
            .get(input.paymentId)
        )
          throw new DomainError('VALIDATION', 'El pago ya está vinculado a una cuenta.');
        if (
          this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(input.accountId, payment.businessDate)
        )
          throw new DomainError('VALIDATION', 'La cuenta tiene movimientos posteriores.');
        if (payment.direction === 'OUT' && this.balance(input.accountId) < payment.amount)
          throw new DomainError('VALIDATION', 'La cuenta no tiene saldo suficiente.');
        const id = randomUUID();
        this.db
          .prepare(
            'INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,account_payment_id) VALUES (?,?,?,?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.accountId,
            input.operationKey,
            hash,
            payment.direction === 'IN' ? 'MANUAL_IN' : 'MANUAL_OUT',
            payment.amount,
            payment.businessDate,
            actor.id,
            new Date().toISOString(),
            input.paymentId,
          );
        recordAudit(this.db, actor, 'funds.linkPayment', id);
        return { id };
      })
      .immediate();
  }

  depositFromCash(raw: unknown, actor: User): { id: string; cashMovementId: string } {
    const input = z
      .strictObject({
        accountId: key,
        shiftId: key,
        amountCents: z.number().int().positive().max(9999999999),
        operationKey: z.uuid(),
        reason: z.string().trim().min(3).max(240),
      })
      .parse(raw);
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para administrar fondos.');
    const hash = operationHash({ action: 'depositFromCash', ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare(
            'SELECT id,payload_hash hash,register_movement_id cashMovementId FROM fund_movements WHERE operation_key=?',
          )
          .get(input.operationKey) as
          { id: string; hash: string; cashMovementId: string | null } | undefined;
        if (prior) {
          if (prior.hash !== hash || !prior.cashMovementId)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otros datos.',
            );
          return { id: prior.id, cashMovementId: prior.cashMovementId };
        }
        const businessDate = new Intl.DateTimeFormat('sv-SE', {
          timeZone: 'America/Argentina/Buenos_Aires',
        }).format(new Date());
        new PeriodLockService(this.db).assertOpen(businessDate);
        const account = this.db
          .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
          .get(input.accountId) as { active: number; openingDate: string } | undefined;
        if (!account?.active || account.openingDate > businessDate)
          throw new DomainError('VALIDATION', 'Revisá la cuenta y la fecha.');
        if (
          this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(input.accountId, businessDate)
        )
          throw new DomainError('VALIDATION', 'La cuenta tiene movimientos posteriores.');
        const cash = new CashService(this.db);
        const shift = cash.detail(input.shiftId, actor);
        if (shift.status !== 'OPEN' || cash.expected(shift) < input.amountCents)
          throw new DomainError('VALIDATION', 'La caja no tiene efectivo disponible.');
        const cashMovement = cash.movement(
          {
            shiftId: input.shiftId,
            kind: 'OUT',
            amountCents: input.amountCents,
            reason: input.reason,
            operationKey: input.operationKey,
          },
          actor,
        ) as { id: string };
        const id = randomUUID();
        this.db
          .prepare(
            "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,reason,register_movement_id) VALUES (?,?,?,?,'MANUAL_IN',?,?,?,?,?,?)",
          )
          .run(
            id,
            input.accountId,
            input.operationKey,
            hash,
            input.amountCents,
            businessDate,
            actor.id,
            new Date().toISOString(),
            input.reason,
            cashMovement.id,
          );
        recordAudit(this.db, actor, 'funds.depositFromCash', id);
        return { id, cashMovementId: cashMovement.id };
      })
      .immediate();
  }

  refundCharge(raw: unknown, actor: User): { id: string; expenseId: string } {
    const input = FundChargeRefundSchema.parse(raw);
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para administrar fondos.');
    const hash = operationHash({ action: 'refundCharge', ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            'SELECT id,payload_hash hash,reverses_id FROM fund_movements WHERE operation_key=?',
          )
          .all(input.operationKey) as { id: string; hash: string; reverses_id: string | null }[];
        const original = this.db
          .prepare(
            'SELECT account_id accountId,amount_cents amountCents,expense_id expenseId,business_date businessDate FROM fund_movements WHERE id=? AND expense_id IS NOT NULL',
          )
          .get(input.movementId) as
          | { accountId: string; amountCents: number; expenseId: string; businessDate: string }
          | undefined;
        if (!original) throw new DomainError('NOT_FOUND', 'Cargo no encontrado.');
        if (previous.length) {
          if (
            previous.length !== 1 ||
            previous[0]!.hash !== hash ||
            previous[0]!.reverses_id !== input.movementId
          )
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otros datos.',
            );
          return { id: previous[0]!.id, expenseId: original.expenseId };
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        if (
          input.businessDate < original.businessDate ||
          this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(original.accountId, input.businessDate)
        )
          throw new DomainError('VALIDATION', 'Revisá la fecha del reintegro.');
        if (
          this.db.prepare('SELECT 1 FROM fund_movements WHERE reverses_id=?').get(input.movementId)
        )
          throw new DomainError('VALIDATION', 'El cargo ya fue reintegrado.');
        const payment = this.db
          .prepare(
            'SELECT p.id FROM account_payments p JOIN account_payment_allocations a ON a.payment_id=p.id WHERE a.expense_id=?',
          )
          .get(original.expenseId) as { id: string } | undefined;
        if (!payment) throw new DomainError('VALIDATION', 'El cargo no tiene pago asociado.');
        const id = randomUUID();
        this.db
          .prepare(
            "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,reason,reverses_id) VALUES (?,?,?,?,'REFUND_IN',?,?,?,?,?,?)",
          )
          .run(
            id,
            original.accountId,
            input.operationKey,
            hash,
            original.amountCents,
            input.businessDate,
            actor.id,
            new Date().toISOString(),
            input.reason,
            input.movementId,
          );
        new ExpenseService(this.db).refundPayment(
          {
            paymentId: payment.id,
            operationKey: input.operationKey,
            expectedRevision: input.expectedExpenseRevision,
            businessDate: input.businessDate,
            reason: input.reason,
          },
          actor,
        );
        recordAudit(this.db, actor, 'funds.refundCharge', id);
        return { id, expenseId: original.expenseId };
      })
      .immediate();
  }

  charge(raw: unknown, actor: User): { id: string; expenseId: string } {
    const input = FundChargeSchema.parse(raw);
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para administrar fondos.');
    const hash = operationHash({ action: 'charge', ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            'SELECT id,payload_hash hash,expense_id expenseId FROM fund_movements WHERE operation_key=?',
          )
          .all(input.operationKey) as { id: string; hash: string; expenseId: string | null }[];
        if (previous.length) {
          const first = previous[0]!;
          if (previous.length !== 1 || first.hash !== hash || !first.expenseId)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otros datos.',
            );
          return { id: first.id, expenseId: first.expenseId };
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const account = this.db
          .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
          .get(input.accountId) as { active: number; openingDate: string } | undefined;
        if (!account?.active || account.openingDate > input.businessDate)
          throw new DomainError('VALIDATION', 'Revisá la cuenta y la fecha.');
        if (
          this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(input.accountId, input.businessDate)
        )
          throw new DomainError(
            'VALIDATION',
            'La fecha es anterior a un movimiento registrado de esta cuenta.',
          );
        if (this.balance(input.accountId) < input.amountCents)
          throw new DomainError('VALIDATION', 'Saldo insuficiente.');
        const expense = new ExpenseService(this.db).post(
          {
            operationKey: input.operationKey,
            businessDate: input.businessDate,
            category: input.category,
            description: input.description,
            amountCents: input.amountCents,
            payment: {
              businessDate: input.businessDate,
              method: 'TRANSFER',
              amountCents: input.amountCents,
            },
          },
          actor,
        );
        const id = randomUUID();
        this.db
          .prepare(
            "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,reason,expense_id) VALUES (?,?,?,?,'MANUAL_OUT',?,?,?,?,?,?)",
          )
          .run(
            id,
            input.accountId,
            input.operationKey,
            hash,
            input.amountCents,
            input.businessDate,
            actor.id,
            new Date().toISOString(),
            input.description,
            expense.id,
          );
        recordAudit(this.db, actor, 'funds.charge', id);
        return { id, expenseId: expense.id };
      })
      .immediate();
  }

  accounts(cursor?: { name: string; id: string }) {
    if (cursor) z.strictObject({ name: z.string().max(120), id: key }).parse(cursor);
    const rows = this.db
      .prepare(
        `SELECT a.id,a.name,a.active,a.opening_date openingDate,
      COALESCE(SUM(CASE WHEN m.kind IN ('TRANSFER_OUT','MANUAL_OUT') THEN -m.amount_cents ELSE m.amount_cents END),0) balanceCents
      FROM fund_accounts a LEFT JOIN fund_movements m ON m.account_id=a.id
      WHERE (? IS NULL OR (a.name,a.id)>(?,?)) GROUP BY a.id ORDER BY a.name,a.id LIMIT 51`,
      )
      .all(cursor?.name ?? null, cursor?.name ?? null, cursor?.id ?? null) as {
      id: string;
      name: string;
      active: number;
      openingDate: string;
      balanceCents: number;
    }[];
    const items = rows.slice(0, 50),
      last = items.at(-1);
    return {
      items,
      nextCursor: rows.length > 50 && last ? { name: last.name, id: last.id } : null,
    };
  }

  paymentAccounts(cursor?: { name: string; id: string }) {
    if (cursor) z.strictObject({ name: z.string().max(120), id: key }).parse(cursor);
    const rows = this.db
      .prepare(
        `SELECT id,name,active FROM fund_accounts WHERE active=1
      AND (? IS NULL OR (name,id)>(?,?)) ORDER BY name,id LIMIT 51`,
      )
      .all(cursor?.name ?? null, cursor?.name ?? null, cursor?.id ?? null) as {
      id: string;
      name: string;
      active: number;
    }[];
    const items = rows.slice(0, 50),
      last = items.at(-1);
    return {
      items,
      nextCursor: rows.length > 50 && last ? { name: last.name, id: last.id } : null,
    };
  }

  movements(id: string, cursor?: { date: string; id: string }) {
    key.parse(id);
    if (cursor) z.strictObject({ date, id: key }).parse(cursor);
    this.balance(id);
    const rows = this.db
      .prepare(
        `SELECT m.id,m.kind,m.amount_cents amountCents,m.business_date businessDate,m.reconcile_reference reference,m.reconcile_date externalDate,m.reconcile_revision revision,m.expense_id expenseId,e.revision expenseRevision,EXISTS(SELECT 1 FROM fund_movements r WHERE r.reverses_id=m.id) refunded FROM fund_movements m LEFT JOIN expenses e ON e.id=m.expense_id WHERE m.account_id=? AND (? IS NULL OR (m.business_date,m.id)<(?,?)) ORDER BY m.business_date DESC,m.id DESC LIMIT 51`,
      )
      .all(id, cursor?.date ?? null, cursor?.date ?? null, cursor?.id ?? null) as {
      id: string;
      kind: string;
      amountCents: number;
      businessDate: string;
      reference: string | null;
      externalDate: string | null;
      revision: number;
    }[];
    const items = rows.slice(0, 50),
      last = items.at(-1);
    return {
      items,
      nextCursor: rows.length > 50 && last ? { date: last.businessDate, id: last.id } : null,
    };
  }

  unreconcile(raw: unknown, actor: User): { revision: number } {
    const input = FundUnreconcileSchema.parse(raw);
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para conciliar fondos.');
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            'SELECT reconcile_reference reference,reconcile_date date,business_date businessDate FROM fund_movements WHERE id=? AND reconcile_revision=? AND reconcile_reference IS NOT NULL',
          )
          .get(input.movementId, input.expectedRevision) as
          { reference: string; date: string; businessDate: string } | undefined;
        if (!previous)
          throw new DomainError('REVISION_CONFLICT', 'El movimiento cambió o no está conciliado.');
        new PeriodLockService(this.db).assertOpen(previous.businessDate);
        this.db
          .prepare(
            'UPDATE fund_movements SET reconcile_reference=NULL,reconcile_date=NULL,reconcile_revision=reconcile_revision+1 WHERE id=?',
          )
          .run(input.movementId);
        this.db
          .prepare(
            `INSERT INTO audit_events(id,event_type,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','FUND_MOVEMENT',?,'funds.unreconcile',?,'{}',?,?,?,?)`,
          )
          .run(
            randomUUID(),
            input.movementId,
            JSON.stringify(previous),
            input.reason,
            actor.id,
            actor.name,
            new Date().toISOString(),
          );
        return { revision: input.expectedRevision + 1 };
      })
      .immediate();
  }

  reconcile(raw: unknown, actor: User): { revision: number } {
    const input = FundReconcileSchema.parse(raw);
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para conciliar fondos.');
    return this.db
      .transaction(() => {
        const movement = this.db
          .prepare('SELECT business_date businessDate FROM fund_movements WHERE id=?')
          .get(input.movementId) as { businessDate: string } | undefined;
        if (!movement) throw new DomainError('NOT_FOUND', 'Movimiento no encontrado.');
        new PeriodLockService(this.db).assertOpen(movement.businessDate);
        const result = this.db
          .prepare(
            'UPDATE fund_movements SET reconcile_reference=?,reconcile_date=?,reconcile_revision=reconcile_revision+1 WHERE id=? AND reconcile_revision=? AND reconcile_reference IS NULL',
          )
          .run(input.reference, input.externalDate, input.movementId, input.expectedRevision);
        if (result.changes !== 1)
          throw new DomainError('REVISION_CONFLICT', 'El movimiento cambió o ya fue conciliado.');
        this.db
          .prepare(
            `INSERT INTO audit_events(id,event_type,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','FUND_MOVEMENT',?,'funds.reconcile',?,?,'Conciliación manual',?,?,?)`,
          )
          .run(
            randomUUID(),
            input.movementId,
            JSON.stringify({
              reference: null,
              externalDate: null,
              revision: input.expectedRevision,
            }),
            JSON.stringify({
              reference: input.reference,
              externalDate: input.externalDate,
              revision: input.expectedRevision + 1,
            }),
            actor.id,
            actor.name,
            new Date().toISOString(),
          );
        return { revision: input.expectedRevision + 1 };
      })
      .immediate();
  }

  balance(id: string): number {
    const row = this.db
      .prepare(
        `SELECT a.id, COALESCE(SUM(CASE WHEN m.kind IN ('TRANSFER_OUT','MANUAL_OUT') THEN -m.amount_cents ELSE m.amount_cents END),0) balance FROM fund_accounts a LEFT JOIN fund_movements m ON m.account_id=a.id WHERE a.id=? GROUP BY a.id`,
      )
      .get(id) as { balance: number } | undefined;
    if (!row) throw new DomainError('NOT_FOUND', 'Cuenta no encontrada.');
    return row.balance;
  }

  record(raw: unknown, actor: User): { id: string } {
    const input = FundManualSchema.parse(raw);
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para administrar fondos.');
    const hash = operationHash({ action: 'manual', ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare('SELECT id,payload_hash hash FROM fund_movements WHERE operation_key=?')
          .all(input.operationKey) as { id: string; hash: string }[];
        if (previous.length) {
          if (previous.length !== 1 || previous[0]!.hash !== hash)
            throw new DomainError('VALIDATION', 'La operación ya fue utilizada con otros datos.');
          return { id: previous[0]!.id };
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const account = this.db
          .prepare('SELECT active,opening_date openingDate FROM fund_accounts WHERE id=?')
          .get(input.accountId) as { active: number; openingDate: string } | undefined;
        if (!account?.active || account.openingDate > input.businessDate)
          throw new DomainError('VALIDATION', 'Revisá la cuenta y la fecha.');
        if (
          this.db
            .prepare('SELECT 1 FROM fund_movements WHERE account_id=? AND business_date>? LIMIT 1')
            .get(input.accountId, input.businessDate)
        )
          throw new DomainError(
            'VALIDATION',
            'La fecha es anterior a un movimiento registrado de esta cuenta.',
          );
        if (input.kind === 'MANUAL_OUT' && this.balance(input.accountId) < input.amountCents)
          throw new DomainError('VALIDATION', 'Saldo insuficiente.');
        const id = randomUUID();
        this.db
          .prepare(
            'INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc,reason) VALUES (?,?,?,?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.accountId,
            input.operationKey,
            hash,
            input.kind,
            input.amountCents,
            input.businessDate,
            actor.id,
            new Date().toISOString(),
            input.reason,
          );
        recordAudit(this.db, actor, 'funds.record', id);
        return { id };
      })
      .immediate();
  }

  open(raw: unknown, actor: User): { id: string } {
    const input = FundOpenSchema.parse(raw);
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para administrar fondos.');
    const hash = operationHash({ action: 'open', ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            'SELECT account_id id,payload_hash hash FROM fund_movements WHERE operation_key=?',
          )
          .get(input.operationKey) as { id: string; hash: string } | undefined;
        if (previous) {
          if (previous.hash !== hash)
            throw new DomainError('VALIDATION', 'La operación ya fue utilizada con otros datos.');
          return { id: previous.id };
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const id = randomUUID(),
          now = new Date().toISOString();
        this.db
          .prepare(
            'INSERT INTO fund_accounts(id,name,opening_date,opening_cents,created_at_utc,actor_user_id) VALUES (?,?,?,?,?,?)',
          )
          .run(id, input.name, input.businessDate, input.openingCents, now, actor.id);
        this.db
          .prepare(
            "INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc) VALUES (?,?,?,?,'OPENING',?,?,?,?)",
          )
          .run(
            randomUUID(),
            id,
            input.operationKey,
            hash,
            input.openingCents,
            input.businessDate,
            actor.id,
            now,
          );
        recordAudit(this.db, actor, 'funds.open', id);
        return { id };
      })
      .immediate();
  }

  transfer(raw: unknown, actor: User): { outId: string; inId: string } {
    const input = FundTransferSchema.parse(raw);
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para administrar fondos.');
    if (input.fromId === input.toId)
      throw new DomainError('VALIDATION', 'Elegí cuentas diferentes.');
    const hash = operationHash({ action: 'transfer', ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare('SELECT id,kind,payload_hash hash FROM fund_movements WHERE operation_key=?')
          .all(input.operationKey) as { id: string; kind: string; hash: string }[];
        if (previous.length) {
          const out = previous.find((row) => row.kind === 'TRANSFER_OUT'),
            incoming = previous.find((row) => row.kind === 'TRANSFER_IN');
          if (!out || !incoming || previous.some((row) => row.hash !== hash))
            throw new DomainError('VALIDATION', 'La operación ya fue utilizada con otros datos.');
          return { outId: out.id, inId: incoming.id };
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const accounts = this.db
          .prepare('SELECT id,active,opening_date openingDate FROM fund_accounts WHERE id IN (?,?)')
          .all(input.fromId, input.toId) as { id: string; active: number; openingDate: string }[];
        if (
          accounts.length !== 2 ||
          accounts.some((a) => !a.active || a.openingDate > input.businessDate)
        )
          throw new DomainError('VALIDATION', 'Revisá las cuentas y la fecha.');
        const later = this.db
          .prepare(
            'SELECT 1 FROM fund_movements WHERE account_id IN (?,?) AND business_date>? LIMIT 1',
          )
          .get(input.fromId, input.toId, input.businessDate);
        if (later)
          throw new DomainError(
            'VALIDATION',
            'La fecha es anterior a un movimiento registrado de estas cuentas.',
          );
        if (this.balance(input.fromId) < input.amountCents)
          throw new DomainError('VALIDATION', 'Saldo insuficiente.');
        const outId = randomUUID(),
          inId = randomUUID(),
          now = new Date().toISOString();
        const insert = this.db.prepare(
          'INSERT INTO fund_movements(id,account_id,operation_key,payload_hash,kind,amount_cents,business_date,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?)',
        );
        insert.run(
          outId,
          input.fromId,
          input.operationKey,
          hash,
          'TRANSFER_OUT',
          input.amountCents,
          input.businessDate,
          actor.id,
          now,
        );
        insert.run(
          inId,
          input.toId,
          input.operationKey,
          hash,
          'TRANSFER_IN',
          input.amountCents,
          input.businessDate,
          actor.id,
          now,
        );
        recordAudit(this.db, actor, 'funds.transfer', outId);
        return { outId, inId };
      })
      .immediate();
  }
}
