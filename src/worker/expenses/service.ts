import { randomUUID } from 'node:crypto';
import { InstallmentService } from '../accounts/installments';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import {
  ExpensePostSchema,
  ExpenseReverseSchema,
  ExpensePaySchema,
  ExpenseListSchema,
  ExpensePaymentRefundSchema,
  ExpenseCategoriesSaveSchema,
  type Expense,
  type ExpensePost,
  type ExpenseReverse,
  type ExpensePay,
} from '../../shared/expenses';
import { CashService, operationHash } from '../operations/cash';
import { recordAudit } from '../auth/audit';
import { MonthlyReports } from '../reports/queries';
import { normalizeSearch } from '../../domain/values';
import { PeriodLockService } from '../accounts/period-locks';

const select = `SELECT id,business_date businessDate,category,description,amount_cents amountCents,
 balance_cents balanceCents,party_id partyId,reference,status,revision,actor_name actorName,
 created_at_utc createdAt,reversed_at_utc reversedAt,reverse_reason reverseReason FROM expenses`;

export class ExpenseService {
  constructor(private readonly db: Database.Database) {}
  categories() {
    const row = this.db
      .prepare("SELECT value_json value FROM app_settings WHERE key='expense_categories'")
      .get() as { value: string } | undefined;
    if (!row)
      return { revision: 0, categories: [] as { key: string; name: string; active: boolean }[] };
    return z
      .strictObject({
        revision: z.number().int().positive(),
        categories: ExpenseCategoriesSaveSchema.shape.categories,
      })
      .parse(JSON.parse(row.value));
  }
  saveCategories(raw: unknown, actor: User) {
    const input = ExpenseCategoriesSaveSchema.parse(raw);
    return this.db
      .transaction(() => {
        const current = this.categories();
        if (current.revision !== input.expectedRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'Las categorías cambiaron. Actualizá antes de guardar.',
          );
        const names = input.categories.map((category) => normalizeSearch(category.name));
        if (new Set(names).size !== names.length)
          throw new DomainError('VALIDATION', 'Ya existe una categoría con ese nombre.');
        const keys = new Set(input.categories.map((category) => category.key));
        if (current.categories.some((category) => !keys.has(category.key)))
          throw new DomainError('VALIDATION', 'Archivá las categorías en vez de eliminarlas.');
        const next = { revision: current.revision + 1, categories: input.categories };
        this.db
          .prepare(
            "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('expense_categories',?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at_utc=excluded.updated_at_utc",
          )
          .run(JSON.stringify(next), new Date().toISOString());
        recordAudit(this.db, actor, 'expenses.saveCategories', 'expense_categories');
        return next;
      })
      .immediate();
  }
  payments(expenseId: string, cursor?: { cursorAt: string; cursorId: string }) {
    this.get(expenseId);
    const rows = this.db
      .prepare(
        `SELECT p.id,p.business_date businessDate,p.method,p.amount_cents amountCents,p.refund_business_date refundDate,p.refund_reason refundReason,p.created_at_utc createdAt FROM account_payments p JOIN account_payment_allocations a ON a.payment_id=p.id WHERE a.expense_id=? AND (? IS NULL OR (p.created_at_utc,p.id)<(?,?)) ORDER BY p.created_at_utc DESC,p.id DESC LIMIT 101`,
      )
      .all(
        expenseId,
        cursor?.cursorAt ?? null,
        cursor?.cursorAt ?? null,
        cursor?.cursorId ?? null,
      ) as {
      id: string;
      createdAt: string;
      businessDate: string;
      method: string;
      amountCents: number;
      refundDate: string | null;
      refundReason: string | null;
    }[];
    const items = rows.slice(0, 100);
    const last = items.at(-1);
    return {
      items,
      nextCursor:
        rows.length > 100 && last ? { cursorAt: last.createdAt, cursorId: last.id } : null,
    };
  }
  refundPayment(raw: unknown, actor: User): Expense {
    const input = ExpensePaymentRefundSchema.parse(raw);
    const hash = operationHash({ ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const old = this.db
          .prepare(
            'SELECT id,refund_payload_hash FROM account_payments WHERE refund_operation_key=?',
          )
          .get(input.operationKey) as { id: string; refund_payload_hash: string } | undefined;
        if (old && (old.id !== input.paymentId || old.refund_payload_hash !== hash))
          throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otro reintegro.');
        const payment = this.db
          .prepare(
            `SELECT p.id,p.business_date businessDate,p.method,p.amount_cents amountCents,p.refund_operation_key refundKey,a.expense_id expenseId,a.id allocationId FROM account_payments p JOIN account_payment_allocations a ON a.payment_id=p.id WHERE p.id=? AND a.expense_id IS NOT NULL`,
          )
          .get(input.paymentId) as
          | {
              id: string;
              businessDate: string;
              method: string;
              amountCents: number;
              refundKey: string | null;
              expenseId: string;
              allocationId: number;
            }
          | undefined;
        if (!payment) throw new DomainError('NOT_FOUND', 'No se encontró el pago del gasto.');
        if (old) return this.get(payment.expenseId);
        if (
          this.db
            .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='fund_movements'")
            .get() &&
          this.db
            .prepare(
              `SELECT 1 FROM fund_movements original JOIN account_payments p ON p.id=?
          WHERE (original.account_payment_id=p.id OR (original.expense_id=? AND original.operation_key=p.operation_key))
          AND NOT EXISTS (
            SELECT 1 FROM fund_movements reversal WHERE reversal.reverses_id=original.id AND reversal.operation_key=? AND reversal.kind='REFUND_IN'
          )`,
            )
            .get(payment.id, payment.expenseId, input.operationKey)
        )
          throw new DomainError(
            'VALIDATION',
            'Este pago está vinculado a fondos y debe corregirse desde fondos.',
          );
        const expense = this.get(payment.expenseId);
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        if (input.businessDate < payment.businessDate)
          throw new DomainError('VALIDATION', 'El reintegro no puede ser anterior al pago.');
        if (expense.revision !== input.expectedRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El gasto cambió. Recargá antes de continuar.',
          );
        if (payment.refundKey || expense.status !== 'POSTED')
          throw new DomainError(
            'VALIDATION',
            'El pago ya fue reintegrado o el gasto está revertido.',
          );
        if ((payment.method === 'CASH') !== Boolean(input.shiftId))
          throw new DomainError('VALIDATION', 'El reintegro en efectivo requiere caja abierta.');
        if (input.shiftId) {
          const today = new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'America/Argentina/Buenos_Aires',
          }).format(new Date());
          if (input.businessDate !== today)
            throw new DomainError(
              'VALIDATION',
              'El reintegro en efectivo debe registrarse con la fecha de hoy.',
            );
        }
        let movementId: string | null = null;
        if (input.shiftId) {
          const movement = new CashService(this.db).movement(
            {
              shiftId: input.shiftId,
              kind: 'IN',
              amountCents: payment.amountCents,
              reason: `Reintegro de gasto: ${expense.description}`.slice(0, 240),
              operationKey: input.operationKey,
            },
            actor,
          ) as { id: string };
          movementId = movement.id;
        }
        this.db
          .prepare(
            'UPDATE account_payments SET refund_operation_key=?,refund_payload_hash=?,refund_business_date=?,refund_reason=?,refund_actor_user_id=?,refund_shift_id=?,refund_movement_id=? WHERE id=?',
          )
          .run(
            input.operationKey,
            hash,
            input.businessDate,
            input.reason,
            actor.id,
            input.shiftId ?? null,
            movementId,
            payment.id,
          );
        this.db
          .prepare(
            'UPDATE expenses SET balance_cents=balance_cents+?,revision=revision+1 WHERE id=?',
          )
          .run(payment.amountCents, expense.id);
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get() &&
          this.db
            .prepare('SELECT 1 FROM installment_allocations WHERE allocation_id=?')
            .get(payment.allocationId)
        )
          new InstallmentService(this.db).reverseAllocationWithinTransaction(payment.allocationId);
        recordAudit(this.db, actor, 'expenses.refundPayment', expense.id);
        return this.get(expense.id);
      })
      .immediate();
  }
  get(id: string): Expense {
    const row = this.db.prepare(`${select} WHERE id=?`).get(id) as Expense | undefined;
    if (!row) throw new DomainError('NOT_FOUND', 'El gasto no existe.');
    return row;
  }
  list(raw: unknown) {
    const input = ExpenseListSchema.parse(raw);
    const rows = this.db
      .prepare(
        `${select} WHERE business_date BETWEEN ? AND ? AND (? IS NULL OR business_date < ? OR (business_date = ? AND id < ?)) ORDER BY business_date DESC,id DESC LIMIT 51`,
      )
      .all(
        input.from,
        input.to,
        input.cursorDate ?? null,
        input.cursorDate ?? null,
        input.cursorDate ?? null,
        input.cursorId ?? null,
      ) as Expense[];
    const items = rows.slice(0, 50),
      last = items.at(-1);
    return {
      items,
      nextCursor:
        rows.length > 50 && last ? { cursorDate: last.businessDate, cursorId: last.id } : null,
    };
  }
  post(raw: ExpensePost, actor: User): Expense {
    const input = ExpensePostSchema.parse(raw);
    const hash = operationHash({ ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const old = this.db
          .prepare('SELECT id,payload_hash FROM expenses WHERE operation_key=?')
          .get(input.operationKey) as { id: string; payload_hash: string } | undefined;
        if (old) {
          if (old.payload_hash !== hash)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otro gasto.');
          return this.get(old.id);
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const matchingCategories = this.categories().categories.filter(
          (category) => normalizeSearch(category.name) === normalizeSearch(input.category),
        );
        if (matchingCategories.length && matchingCategories.every((category) => !category.active))
          throw new DomainError(
            'VALIDATION',
            'La categoría está archivada. Elegí una categoría activa.',
          );
        if (
          input.partyId &&
          !this.db
            .prepare('SELECT id FROM parties WHERE id=? AND active=1 AND is_supplier=1')
            .get(input.partyId)
        )
          throw new DomainError('VALIDATION', 'El proveedor no existe o está inactivo.');
        if (input.locationId && !this.db.prepare('SELECT 1 FROM locations WHERE id=? AND active=1').get(input.locationId))
          throw new DomainError('VALIDATION', 'Elegí una ubicación activa para el gasto.');
        const id = randomUUID();
        this.db
          .prepare(
            `INSERT INTO expenses(id,operation_key,payload_hash,business_date,category,description,amount_cents,balance_cents,party_id,reference,status,actor_user_id,actor_name,created_at_utc)
        VALUES (?,?,?,?,?,?,?,?,?,?,'POSTED',?,?,?)`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            input.businessDate,
            input.category,
            input.description,
            input.amountCents,
            input.amountCents,
            input.partyId ?? null,
            input.reference ?? null,
            actor.id,
            actor.name,
            new Date().toISOString(),
          );
        if (input.locationId) this.db.prepare('UPDATE expenses SET location_id=? WHERE id=?').run(input.locationId,id);
        recordAudit(this.db, actor, 'expenses.post', id);
        if (input.payment) {
          this.pay(
            {
              ...input.payment,
              expenseId: id,
              operationKey: input.operationKey,
              expectedRevision: 1,
            },
            actor,
          );
        }
        return this.get(id);
      })
      .immediate();
  }
  reverse(raw: ExpenseReverse, actor: User): Expense {
    const input = ExpenseReverseSchema.parse(raw);
    return this.db
      .transaction(() => {
        const expense = this.get(input.id);
        new PeriodLockService(this.db).assertOpen(expense.businessDate);
        if (expense.revision !== input.expectedRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El gasto cambió. Recargá antes de continuar.',
          );
        if (expense.status !== 'POSTED')
          throw new DomainError('VALIDATION', 'El gasto ya está revertido.');
        if (expense.balanceCents !== expense.amountCents)
          throw new DomainError('VALIDATION', 'Resolvé los pagos antes de revertir el gasto.');
        this.db
          .prepare(
            "UPDATE expenses SET status='REVERSED',balance_cents=0,reversed_at_utc=?,reverse_reason=?,revision=revision+1 WHERE id=?",
          )
          .run(new Date().toISOString(), input.reason, input.id);
        recordAudit(this.db, actor, 'expenses.reverse', input.id);
        return this.get(input.id);
      })
      .immediate();
  }
  pay(raw: ExpensePay, actor: User): Expense {
    const input = ExpensePaySchema.parse(raw);
    const hash = operationHash({ ...input, actorId: actor.id });
    return this.db
      .transaction(() => {
        const existing = this.db
          .prepare(
            "SELECT id,payload_hash FROM account_payments WHERE direction='OUT' AND operation_key=?",
          )
          .get(input.operationKey) as { id: string; payload_hash: string } | undefined;
        if (existing) {
          if (
            existing.payload_hash !== hash ||
            !this.db
              .prepare(
                'SELECT 1 FROM account_payment_allocations WHERE payment_id=? AND expense_id=?',
              )
              .get(existing.id, input.expenseId)
          )
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otro pago.');
          return this.get(input.expenseId);
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const expense = this.get(input.expenseId);
        if (expense.revision !== input.expectedRevision)
          throw new DomainError('REVISION_CONFLICT', 'El gasto cambió. Recargá antes de pagar.');
        if (expense.status !== 'POSTED' || input.amountCents > expense.balanceCents)
          throw new DomainError('VALIDATION', 'El importe supera el saldo pendiente.');
        let movementId: string | null = null;
        if (input.method === 'CASH') {
          const today = new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'America/Argentina/Buenos_Aires',
          }).format(new Date());
          if (input.businessDate !== today)
            throw new DomainError(
              'VALIDATION',
              'El pago en efectivo debe registrarse con la fecha de hoy.',
            );
          const movement = new CashService(this.db).movement(
            {
              shiftId: input.shiftId!,
              kind: 'OUT',
              amountCents: input.amountCents,
              reason: `Pago de gasto: ${expense.description}`.slice(0, 240),
              operationKey: input.operationKey,
            },
            actor,
          ) as { id: string };
          movementId = movement.id;
        }
        const id = randomUUID();
        this.db
          .prepare(
            `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,direction) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'OUT')`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            expense.partyId,
            input.businessDate,
            input.method,
            input.amountCents,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            movementId,
            new Date().toISOString(),
          );
        const allocation = this.db
          .prepare(
            'INSERT INTO account_payment_allocations(payment_id,expense_id,amount_cents) VALUES (?,?,?)',
          )
          .run(id, expense.id, input.amountCents);
        this.db
          .prepare(
            'UPDATE expenses SET balance_cents=balance_cents-?,revision=revision+1 WHERE id=?',
          )
          .run(input.amountCents, expense.id);
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get()
        )
          new InstallmentService(this.db).applyAllocationWithinTransaction(
            Number(allocation.lastInsertRowid),
          );
        recordAudit(this.db, actor, 'expenses.pay', expense.id);
        return this.get(expense.id);
      })
      .immediate();
  }
  total(from: string, to: string): number {
    zDates(from, to);
    const row = this.db
      .prepare(
        "SELECT COALESCE(SUM(amount_cents),0) n FROM expenses WHERE status='POSTED' AND business_date BETWEEN ? AND ?",
      )
      .get(from, to) as { n: number };
    if (!Number.isSafeInteger(row.n))
      throw new DomainError('VALIDATION', 'El total supera el rango permitido.');
    return row.n;
  }
  result(from: string, to: string) {
    zDates(from, to);
    return this.db.transaction(() => {
      const report = new MonthlyReports(this.db).period(from, to);
      const expensesCents = this.total(from, to);
      return {
        expensesCents,
        estimatedOperatingResultCents: report.profitability.grossMarginCents - expensesCents,
        coveredNetCents: report.profitability.coveredNetCents,
        missingCostLineCount: report.profitability.missingLineCount,
        coverageBasisPoints: report.profitability.coverageBasisPoints,
      };
    })();
  }
}
function zDates(from: string, to: string): void {
  if (!z.iso.date().safeParse(from).success || !z.iso.date().safeParse(to).success || from > to)
    throw new DomainError('VALIDATION', 'Rango de fechas inválido.');
}
