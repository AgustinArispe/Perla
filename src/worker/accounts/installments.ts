import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import { allocateInstallments, applyInstallmentPayment } from '../../domain/wholesale-rules';
import { DomainError } from '../../shared/errors';
import type { User } from '../../shared/auth';
import { recordAudit } from '../auth/audit';
import { PeriodLockService } from './period-locks';
import { ObligationInstallmentsSchema } from '../../shared/payment-terms';
import { operationHash } from '../operations/cash';

const Input = z
  .strictObject({
    kind: z.enum(['SALE', 'INVOICE', 'EXPENSE']),
    obligationId: z.string().min(1).max(100),
    operationKey: z.uuid().optional(),
    dueDates: z.array(z.iso.date()).min(1).max(120),
  })
  .refine(
    (value) =>
      value.dueDates.every((date, index) => index === 0 || date >= value.dueDates[index - 1]!),
    {
      message: 'Las fechas deben estar ordenadas.',
    },
  );
type Input = z.infer<typeof Input>;
type Installment = {
  id: string;
  position: number;
  dueOn: string;
  originalCents: number;
  balanceCents: number;
};

// Internal draft: not exposed until payments, audit, revisions and permissions are integrated.
export class InstallmentService {
  constructor(private readonly db: Database.Database) {}

  list(raw: unknown, actor: User): Installment[] {
    if (!actor.active || (actor.role !== 'OWNER' && actor.role !== 'ADMIN'))
      throw new DomainError('FORBIDDEN', 'Sólo el responsable puede consultar cuotas.');
    const input = ObligationInstallmentsSchema.parse(raw);
    const column = { SALE: 'sale_id', INVOICE: 'invoice_id', EXPENSE: 'expense_id' }[input.kind];
    return this.db
      .prepare(
        `SELECT id,position,due_on AS dueOn,original_cents AS originalCents,balance_cents AS balanceCents FROM obligation_installments WHERE ${column}=? ORDER BY position,id LIMIT 120`,
      )
      .all(input.obligationId) as Installment[];
  }

  reduceDebtWithinTransaction(
    kind: 'SALE_RETURN' | 'SALE_VOID' | 'INVOICE_VOID',
    targetId: string,
    amount: number,
  ): void {
    if (!this.db.inTransaction) throw new Error('El ajuste requiere una transacción.');
    const sale = kind !== 'INVOICE_VOID';
    const column = sale ? 'sale_id' : 'invoice_id';
    const rows = this.db
      .prepare(
        `SELECT id,due_on AS dueOn,balance_cents AS balanceCents FROM obligation_installments WHERE ${column}=? ORDER BY due_on,position,id`,
      )
      .all(targetId) as { id: string; dueOn: string; balanceCents: number }[];
    if (!rows.length) return;
    const parent = this.db
      .prepare(
        sale
          ? 'SELECT debt_balance_cents AS balance FROM sales WHERE id=?'
          : 'SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?',
      )
      .get(targetId) as { balance: number };
    if (rows.reduce((sum, row) => sum + row.balanceCents, 0) - amount !== parent.balance)
      throw new DomainError(
        'REVISION_CONFLICT',
        'Las cuotas no coinciden con el saldo de la obligación.',
      );
    const update = this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
    );
    const insert = this.db.prepare(
      'INSERT INTO installment_adjustments(id,installment_id,kind,amount_cents,created_at_utc) VALUES (?,?,?,?,?)',
    );
    for (const item of applyInstallmentPayment(rows, amount)) {
      if (update.run(item.amountCents, item.id, item.amountCents).changes !== 1)
        throw new DomainError('REVISION_CONFLICT', 'La cuota cambió.');
      insert.run(randomUUID(), item.id, kind, item.amountCents, new Date().toISOString());
    }
  }

  applySupplierCreditWithinTransaction(
    kind: 'return_settlement_id' | 'return_credit_application_id',
    id: string,
    invoiceId: string,
    amount: number,
  ): void {
    if (!this.db.inTransaction) throw new Error('La imputación requiere una transacción.');
    const rows = this.db
      .prepare(
        'SELECT id,due_on AS dueOn,balance_cents AS balanceCents FROM obligation_installments WHERE invoice_id=? ORDER BY due_on,position,id',
      )
      .all(invoiceId) as { id: string; dueOn: string; balanceCents: number }[];
    if (!rows.length) return;
    const parent = this.db
      .prepare('SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?')
      .get(invoiceId) as { balance: number };
    if (rows.reduce((sum, row) => sum + row.balanceCents, 0) - amount !== parent.balance)
      throw new DomainError(
        'REVISION_CONFLICT',
        'Las cuotas no coinciden con el saldo de la obligación.',
      );
    const update = this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
    );
    const insert = this.db.prepare(
      `INSERT INTO installment_credit_allocations(installment_id,${kind},amount_cents) VALUES(?,?,?)`,
    );
    for (const item of applyInstallmentPayment(rows, amount)) {
      if (update.run(item.amountCents, item.id, item.amountCents).changes !== 1)
        throw new DomainError('REVISION_CONFLICT', 'La cuota cambió.');
      insert.run(item.id, id, item.amountCents);
    }
  }

  reverseSupplierCreditWithinTransaction(id: string, invoiceId: string, reversedAt: string): void {
    if (!this.db.inTransaction) throw new Error('La reversión requiere una transacción.');
    const rows = this.db
      .prepare(
        'SELECT installment_id AS id,amount_cents AS amount FROM installment_credit_allocations WHERE return_credit_application_id=? AND reversed_at_utc IS NULL',
      )
      .all(id) as { id: string; amount: number }[];
    if (!rows.length) return;
    const sum = this.db
      .prepare(
        'SELECT COALESCE(SUM(balance_cents),0) AS balance FROM obligation_installments WHERE invoice_id=?',
      )
      .get(invoiceId) as { balance: number };
    const parent = this.db
      .prepare('SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?')
      .get(invoiceId) as { balance: number };
    if (sum.balance + rows.reduce((total, row) => total + row.amount, 0) !== parent.balance)
      throw new DomainError(
        'REVISION_CONFLICT',
        'Las cuotas no coinciden con el saldo de la obligación.',
      );
    const update = this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=original_cents',
    );
    const reverse = this.db.prepare(
      'UPDATE installment_credit_allocations SET reversed_at_utc=? WHERE return_credit_application_id=? AND installment_id=? AND reversed_at_utc IS NULL',
    );
    for (const row of rows) {
      if (
        update.run(row.amount, row.id, row.amount).changes !== 1 ||
        reverse.run(reversedAt, id, row.id).changes !== 1
      )
        throw new DomainError('REVISION_CONFLICT', 'La cuota cambió.');
    }
  }

  applyOpeningCreditWithinTransaction(id: string): void {
    if (!this.db.inTransaction) throw new Error('La imputación requiere una transacción.');
    const source = this.db
      .prepare(
        'SELECT sale_id,invoice_id,amount_cents FROM opening_credit_allocations WHERE id=? AND reversed_at_utc IS NULL',
      )
      .get(id) as
      { sale_id: string | null; invoice_id: string | null; amount_cents: number } | undefined;
    if (!source || (!source.sale_id && !source.invoice_id)) return;
    const column = source.sale_id ? 'sale_id' : 'invoice_id';
    const target = source.sale_id ?? source.invoice_id!;
    const rows = this.db
      .prepare(
        `SELECT id,due_on AS dueOn,balance_cents AS balanceCents FROM obligation_installments WHERE ${column}=? ORDER BY due_on,position,id`,
      )
      .all(target) as { id: string; dueOn: string; balanceCents: number }[];
    if (!rows.length) return;
    const parent = this.db
      .prepare(
        source.sale_id
          ? 'SELECT debt_balance_cents AS balance FROM sales WHERE id=?'
          : 'SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?',
      )
      .get(target) as { balance: number };
    if (
      rows.reduce((sum, row) => sum + row.balanceCents, 0) - source.amount_cents !==
      parent.balance
    )
      throw new DomainError(
        'REVISION_CONFLICT',
        'Las cuotas no coinciden con el saldo de la obligación.',
      );
    const update = this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
    );
    const insert = this.db.prepare(
      'INSERT INTO installment_credit_allocations(installment_id,opening_credit_id,amount_cents) VALUES(?,?,?)',
    );
    for (const item of applyInstallmentPayment(rows, source.amount_cents)) {
      if (update.run(item.amountCents, item.id, item.amountCents).changes !== 1)
        throw new DomainError('REVISION_CONFLICT', 'La cuota cambió.');
      insert.run(item.id, id, item.amountCents);
    }
  }

  reverseOpeningCreditWithinTransaction(id: string): void {
    if (!this.db.inTransaction) throw new Error('La reversión requiere una transacción.');
    const source = this.db
      .prepare(
        'SELECT sale_id,invoice_id,reversed_at_utc FROM opening_credit_allocations WHERE id=?',
      )
      .get(id) as
      | { sale_id: string | null; invoice_id: string | null; reversed_at_utc: string | null }
      | undefined;
    if (!source?.reversed_at_utc)
      throw new DomainError('VALIDATION', 'La imputación no está revertida.');
    const items = this.db
      .prepare(
        'SELECT installment_id AS id,amount_cents AS amount FROM installment_credit_allocations WHERE opening_credit_id=? AND reversed_at_utc IS NULL',
      )
      .all(id) as { id: string; amount: number }[];
    if (!items.length) return;
    const column = source.sale_id ? 'sale_id' : 'invoice_id';
    const target = source.sale_id ?? source.invoice_id!;
    const total = this.db
      .prepare(
        `SELECT COALESCE(SUM(balance_cents),0) AS balance FROM obligation_installments WHERE ${column}=?`,
      )
      .get(target) as { balance: number };
    const parent = this.db
      .prepare(
        source.sale_id
          ? 'SELECT debt_balance_cents AS balance FROM sales WHERE id=?'
          : 'SELECT balance_cents AS balance FROM supplier_invoices WHERE id=?',
      )
      .get(target) as { balance: number };
    if (total.balance + items.reduce((sum, item) => sum + item.amount, 0) !== parent.balance)
      throw new DomainError(
        'REVISION_CONFLICT',
        'Las cuotas no coinciden con el saldo de la obligación.',
      );
    const update = this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=original_cents',
    );
    const reverse = this.db.prepare(
      'UPDATE installment_credit_allocations SET reversed_at_utc=? WHERE opening_credit_id=? AND installment_id=? AND reversed_at_utc IS NULL',
    );
    for (const item of items) {
      if (
        update.run(item.amount, item.id, item.amount).changes !== 1 ||
        reverse.run(source.reversed_at_utc, id, item.id).changes !== 1
      )
        throw new DomainError('REVISION_CONFLICT', 'La cuota cambió.');
    }
  }

  // Must follow the parent reversal and balance restoration in the same transaction.
  reverseAllocationWithinTransaction(allocationId: number): void {
    if (!this.db.inTransaction) throw new Error('La reversión requiere una transacción.');
    const allocation = this.db
      .prepare(
        `SELECT a.sale_id,a.invoice_id,a.expense_id,a.amount_cents,
          COALESCE(a.reversed_at_utc,CASE WHEN a.expense_id IS NOT NULL AND p.refund_operation_key IS NOT NULL THEN ? END) AS reversed_at_utc
         FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.id=?`,
      )
      .get(new Date().toISOString(), allocationId) as
      | {
          sale_id: string | null;
          invoice_id: string | null;
          expense_id: string | null;
          amount_cents: number;
          reversed_at_utc: string | null;
        }
      | undefined;
    if (!allocation?.reversed_at_utc)
      throw new DomainError('VALIDATION', 'La imputación original no está revertida.');
    const target = allocation.sale_id
      ? { column: 'sale_id', id: allocation.sale_id, table: 'sales', balance: 'debt_balance_cents' }
      : allocation.invoice_id
        ? {
            column: 'invoice_id',
            id: allocation.invoice_id,
            table: 'supplier_invoices',
            balance: 'balance_cents',
          }
        : {
            column: 'expense_id',
            id: allocation.expense_id!,
            table: 'expenses',
            balance: 'balance_cents',
          };
    const items = this.db
      .prepare(
        'SELECT installment_id AS id,amount_cents AS amount FROM installment_allocations WHERE allocation_id=? AND reversed_at_utc IS NULL',
      )
      .all(allocationId) as { id: string; amount: number }[];
    if (!items.length)
      throw new DomainError('VALIDATION', 'La distribución ya fue revertida o no existe.');
    const total = this.db
      .prepare(
        `SELECT COALESCE(SUM(balance_cents),0) AS total FROM obligation_installments WHERE ${target.column}=?`,
      )
      .get(target.id) as { total: number };
    const parent = this.db
      .prepare(`SELECT ${target.balance} AS balance FROM ${target.table} WHERE id=?`)
      .get(target.id) as { balance: number } | undefined;
    if (
      !parent ||
      total.total + items.reduce((sum, item) => sum + item.amount, 0) !== parent.balance
    )
      throw new DomainError(
        'REVISION_CONFLICT',
        'Las cuotas no coinciden con el saldo de la obligación.',
      );
    const update = this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=original_cents',
    );
    const reverse = this.db.prepare(
      'UPDATE installment_allocations SET reversed_at_utc=? WHERE allocation_id=? AND installment_id=? AND reversed_at_utc IS NULL',
    );
    for (const item of items) {
      if (
        update.run(item.amount, item.id, item.amount).changes !== 1 ||
        reverse.run(allocation.reversed_at_utc, allocationId, item.id).changes !== 1
      )
        throw new DomainError('REVISION_CONFLICT', 'La cuota cambió.');
    }
  }

  // Called only in the same transaction that creates the parent allocation and updates its debt.
  applyAllocationWithinTransaction(allocationId: number): void {
    if (!this.db.inTransaction)
      throw new Error('La imputación de cuotas requiere una transacción.');
    const allocation = this.db
      .prepare(
        'SELECT sale_id,invoice_id,expense_id,amount_cents,reversed_at_utc FROM account_payment_allocations WHERE id=?',
      )
      .get(allocationId) as
      | {
          sale_id: string | null;
          invoice_id: string | null;
          expense_id: string | null;
          amount_cents: number;
          reversed_at_utc: string | null;
        }
      | undefined;
    if (!allocation || allocation.reversed_at_utc)
      throw new DomainError('VALIDATION', 'La imputación no está activa.');
    if (
      this.db
        .prepare('SELECT 1 FROM installment_allocations WHERE allocation_id=?')
        .get(allocationId)
    )
      throw new DomainError('VALIDATION', 'La imputación ya fue distribuida.');
    const target = allocation.sale_id
      ? { column: 'sale_id', id: allocation.sale_id, table: 'sales', balance: 'debt_balance_cents' }
      : allocation.invoice_id
        ? {
            column: 'invoice_id',
            id: allocation.invoice_id,
            table: 'supplier_invoices',
            balance: 'balance_cents',
          }
        : {
            column: 'expense_id',
            id: allocation.expense_id!,
            table: 'expenses',
            balance: 'balance_cents',
          };
    const rows = this.db
      .prepare(
        `SELECT id,due_on AS dueOn,balance_cents AS balanceCents FROM obligation_installments WHERE ${target.column}=? ORDER BY due_on,position,id`,
      )
      .all(target.id) as { id: string; dueOn: string; balanceCents: number }[];
    if (!rows.length) return;
    const parent = this.db
      .prepare(`SELECT ${target.balance} AS balance FROM ${target.table} WHERE id=?`)
      .get(target.id) as { balance: number } | undefined;
    const before = rows.reduce((sum, row) => sum + row.balanceCents, 0);
    if (!parent || before - allocation.amount_cents !== parent.balance)
      throw new DomainError(
        'REVISION_CONFLICT',
        'Las cuotas no coinciden con el saldo de la obligación.',
      );
    const updates = applyInstallmentPayment(rows, allocation.amount_cents);
    const update = this.db.prepare(
      'UPDATE obligation_installments SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
    );
    const insert = this.db.prepare(
      'INSERT INTO installment_allocations(allocation_id,installment_id,amount_cents) VALUES(?,?,?)',
    );
    for (const item of updates) {
      if (update.run(item.amountCents, item.id, item.amountCents).changes !== 1)
        throw new DomainError('REVISION_CONFLICT', 'La cuota cambió.');
      insert.run(allocationId, item.id, item.amountCents);
    }
  }

  schedule(raw: Input, actor: User): Installment[] {
    if (!actor.active || (actor.role !== 'OWNER' && actor.role !== 'ADMIN'))
      throw new DomainError('FORBIDDEN', 'Sólo el responsable puede programar cuotas.');
    const input = Input.parse(raw);
    const target = {
      SALE: {
        table: 'sales',
        column: 'sale_id',
        balance: 'debt_balance_cents',
        status: 'debt_status',
        expected: 'OPEN',
      },
      INVOICE: {
        table: 'supplier_invoices',
        column: 'invoice_id',
        balance: 'balance_cents',
        status: 'status',
        expected: 'POSTED',
      },
      EXPENSE: {
        table: 'expenses',
        column: 'expense_id',
        balance: 'balance_cents',
        status: 'status',
        expected: 'POSTED',
      },
    }[input.kind];
    return this.db
      .transaction(() => {
        const hash = input.operationKey ? operationHash(input) : null;
        if (input.operationKey) {
          const previous = this.db
            .prepare(
              "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
            )
            .get(input.operationKey) as { payload_hash: string; result_json: string } | undefined;
          if (previous) {
            if (previous.payload_hash !== hash)
              throw new DomainError('REVISION_CONFLICT', 'La clave ya se usó con otros datos.');
            return JSON.parse(previous.result_json) as Installment[];
          }
        }
        const today = new Intl.DateTimeFormat('sv-SE', {
          timeZone: 'America/Argentina/Buenos_Aires',
        }).format(new Date());
        new PeriodLockService(this.db).assertOpen(today);
        const obligation = this.db
          .prepare(
            `SELECT ${target.balance} AS balance FROM ${target.table} WHERE id=? AND ${target.status}=?`,
          )
          .get(input.obligationId, target.expected) as { balance: number | null } | undefined;
        if (!obligation?.balance)
          throw new DomainError('VALIDATION', 'La obligación no tiene saldo pendiente.');
        if (input.dueDates.length > obligation.balance)
          throw new DomainError('VALIDATION', 'Cada cuota debe ser de al menos un centavo.');
        if (
          this.db
            .prepare(`SELECT 1 FROM obligation_installments WHERE ${target.column}=? LIMIT 1`)
            .get(input.obligationId)
        )
          throw new DomainError('VALIDATION', 'La obligación ya tiene cuotas.');
        const amounts = allocateInstallments(obligation.balance, input.dueDates.length);
        const insert = this.db.prepare(
          `INSERT INTO obligation_installments(id,${target.column},position,due_on,original_cents,balance_cents) VALUES(?,?,?,?,?,?)`,
        );
        const installments = amounts.map((amount, index) => {
          const item = {
            id: randomUUID(),
            position: index + 1,
            dueOn: input.dueDates[index]!,
            originalCents: amount,
            balanceCents: amount,
          };
          insert.run(item.id, input.obligationId, item.position, item.dueOn, amount, amount);
          return item;
        });
        recordAudit(this.db, actor, 'installments.schedule', input.obligationId);
        if (input.operationKey)
          this.db
            .prepare(
              "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
            )
            .run(input.operationKey, hash, JSON.stringify(installments), new Date().toISOString());
        return installments;
      })
      .immediate();
  }
}
