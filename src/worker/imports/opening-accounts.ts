import type Database from 'better-sqlite3';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import { recordAudit } from '../auth/audit';
import { CashService, operationHash } from '../operations/cash';
import { PeriodLockService } from '../accounts/period-locks';
import { InstallmentService } from '../accounts/installments';
import { linkAccountPayment } from '../funds/link-account-payment';

function assertCurrentPeriodOpen(db: Database.Database): void {
  const date = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date());
  new PeriodLockService(db).assertOpen(date);
}

const Settlement = z
  .object({
    openingId: z.uuid(),
    operationKey: z.uuid(),
    businessDate: z.iso.date(),
    method: z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']),
    amountCents: z.number().int().positive().max(9999999999),
    shiftId: z.uuid().optional(),
    fundAccountId: z.uuid().optional(),
  })
  .refine((input) => (input.method === 'CASH') === Boolean(input.shiftId), {
    message: 'El efectivo requiere una caja abierta.',
  });

const DueDate = z.strictObject({
  openingId: z.uuid(),
  expectedRevision: z.number().int().positive(),
  expectedBalanceCents: z.number().int().nonnegative(),
  dueOn: z.iso.date().nullable(),
  reason: z.string().trim().min(3).max(240),
});

const CreditApplication = z.strictObject({
  creditId: z.uuid(),
  targetKind: z.enum(['OPENING', 'INVOICE', 'SALE']),
  targetId: z.uuid(),
  operationKey: z.uuid(),
  amountCents: z.number().int().positive().max(9999999999),
});
const CreditReversal = z.strictObject({
  allocationId: z.uuid(),
  operationKey: z.uuid(),
  reason: z.string().trim().min(3).max(240),
});

/** Internal read model; not exposed before opening balances can be settled. */
export class OpeningAccountService {
  constructor(private readonly db: Database.Database) {}

  reverseCreditApplication(raw: z.input<typeof CreditReversal>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para revertir esta aplicación.');
    const input = CreditReversal.parse(raw);
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            'SELECT id,reversal_payload_hash FROM opening_credit_allocations WHERE reversal_operation_key=?',
          )
          .get(input.operationKey) as { id: string; reversal_payload_hash: string } | undefined;
        if (previous) {
          if (previous.reversal_payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación ya corresponde a otra reversión.',
            );
          return { allocationId: previous.id };
        }
        assertCurrentPeriodOpen(this.db);
        const row = this.db
          .prepare(
            'SELECT credit_id,target_id,invoice_id,sale_id,amount_cents,reversed_at_utc FROM opening_credit_allocations WHERE id=?',
          )
          .get(input.allocationId) as
          | {
              credit_id: string;
              target_id: string | null;
              invoice_id: string | null;
              sale_id: string | null;
              amount_cents: number;
              reversed_at_utc: string | null;
            }
          | undefined;
        if (!row || row.reversed_at_utc)
          throw new DomainError('VALIDATION', 'La aplicación no existe o ya fue revertida.');
        const update = this.db.prepare(
          'UPDATE opening_balances SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=amount_cents',
        );
        const targetChanges = row.target_id
          ? update.run(row.amount_cents, row.target_id, row.amount_cents).changes
          : row.invoice_id
            ? this.db
                .prepare(
                  "UPDATE supplier_invoices SET balance_cents=balance_cents+? WHERE id=? AND status='POSTED' AND balance_cents+?<=total_cents",
                )
                .run(row.amount_cents, row.invoice_id, row.amount_cents).changes
            : this.db
                .prepare(
                  "UPDATE sales SET debt_balance_cents=debt_balance_cents+?,debt_status='OPEN',debt_updated_at_utc=? WHERE id=? AND status='COMPLETED' AND debt_status IN ('OPEN','PAID') AND debt_balance_cents+?<=debt_original_cents",
                )
                .run(row.amount_cents, new Date().toISOString(), row.sale_id, row.amount_cents)
                .changes;
        if (
          update.run(row.amount_cents, row.credit_id, row.amount_cents).changes !== 1 ||
          targetChanges !== 1
        )
          throw new DomainError(
            'REVISION_CONFLICT',
            'Los saldos cambiaron y no permiten revertir la aplicación.',
          );
        this.db
          .prepare(
            'UPDATE opening_credit_allocations SET reversal_operation_key=?,reversal_payload_hash=?,reversed_at_utc=?,reversal_reason=? WHERE id=?',
          )
          .run(
            input.operationKey,
            hash,
            new Date().toISOString(),
            input.reason,
            input.allocationId,
          );
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
        )
          new InstallmentService(this.db).reverseOpeningCreditWithinTransaction(input.allocationId);
        recordAudit(this.db, actor, 'opening.reverseCreditApplication', input.allocationId);
        return { allocationId: input.allocationId };
      })
      .immediate();
  }

  applyCredit(raw: z.input<typeof CreditApplication>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para aplicar este saldo.');
    const input = CreditApplication.parse(raw);
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare('SELECT id,payload_hash FROM opening_credit_allocations WHERE operation_key=?')
          .get(input.operationKey) as { id: string; payload_hash: string } | undefined;
        if (previous) {
          if (previous.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación ya corresponde a otra aplicación.',
            );
          return { allocationId: previous.id };
        }
        assertCurrentPeriodOpen(this.db);
        const credit = this.db
          .prepare('SELECT party_id,direction,balance_cents FROM opening_balances WHERE id=?')
          .get(input.creditId) as
          { party_id: string; direction: string; balance_cents: number } | undefined;
        const target = (
          input.targetKind === 'OPENING'
            ? this.db
                .prepare('SELECT party_id,direction,balance_cents FROM opening_balances WHERE id=?')
                .get(input.targetId)
            : input.targetKind === 'INVOICE'
              ? this.db
                  .prepare(
                    "SELECT supplier_id party_id,'PAYABLE' direction,balance_cents FROM supplier_invoices WHERE id=? AND status='POSTED'",
                  )
                  .get(input.targetId)
              : this.db
                  .prepare(
                    "SELECT debt_party_id party_id,'RECEIVABLE' direction,debt_balance_cents balance_cents FROM sales WHERE id=? AND status='COMPLETED' AND debt_status='OPEN'",
                  )
                  .get(input.targetId)
        ) as typeof credit;
        if (
          !credit ||
          !target ||
          credit.party_id !== target.party_id ||
          !(
            (credit.direction === 'CUSTOMER_CREDIT' && target.direction === 'RECEIVABLE') ||
            (credit.direction === 'SUPPLIER_CREDIT' && target.direction === 'PAYABLE')
          )
        )
          throw new DomainError('VALIDATION', 'El crédito no corresponde a la obligación.');
        if (credit.balance_cents < input.amountCents || target.balance_cents < input.amountCents)
          throw new DomainError('VALIDATION', 'El importe supera el saldo disponible.');
        const allocationId = randomUUID();
        this.db
          .prepare(
            'INSERT INTO opening_credit_allocations(id,operation_key,payload_hash,credit_id,target_id,invoice_id,sale_id,amount_cents,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?)',
          )
          .run(
            allocationId,
            input.operationKey,
            hash,
            input.creditId,
            input.targetKind === 'OPENING' ? input.targetId : null,
            input.targetKind === 'INVOICE' ? input.targetId : null,
            input.targetKind === 'SALE' ? input.targetId : null,
            input.amountCents,
            new Date().toISOString(),
          );
        const update = this.db.prepare(
          'UPDATE opening_balances SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
        );
        const targetChanges =
          input.targetKind === 'OPENING'
            ? update.run(input.amountCents, input.targetId, input.amountCents).changes
            : input.targetKind === 'INVOICE'
              ? this.db
                  .prepare(
                    "UPDATE supplier_invoices SET balance_cents=balance_cents-? WHERE id=? AND status='POSTED' AND balance_cents>=?",
                  )
                  .run(input.amountCents, input.targetId, input.amountCents).changes
              : this.db
                  .prepare(
                    "UPDATE sales SET debt_balance_cents=debt_balance_cents-?,debt_status=CASE WHEN debt_balance_cents-?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND status='COMPLETED' AND debt_status='OPEN' AND debt_balance_cents>=?",
                  )
                  .run(
                    input.amountCents,
                    input.amountCents,
                    new Date().toISOString(),
                    input.targetId,
                    input.amountCents,
                  ).changes;
        if (
          update.run(input.amountCents, input.creditId, input.amountCents).changes !== 1 ||
          targetChanges !== 1
        )
          throw new DomainError('REVISION_CONFLICT', 'El saldo cambió.');
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
        )
          new InstallmentService(this.db).applyOpeningCreditWithinTransaction(allocationId);
        recordAudit(this.db, actor, 'opening.applyCredit', allocationId);
        return { allocationId };
      })
      .immediate();
  }

  setDueDate(raw: z.input<typeof DueDate>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para acordar esta fecha.');
    const input = DueDate.parse(raw);
    return this.db
      .transaction(() => {
        const row = this.db
          .prepare(
            'SELECT direction,balance_cents,due_on,due_revision FROM opening_balances WHERE id=?',
          )
          .get(input.openingId) as
          | {
              direction: string;
              balance_cents: number;
              due_on: string | null;
              due_revision: number;
            }
          | undefined;
        if (!row || !['RECEIVABLE', 'PAYABLE'].includes(row.direction) || row.balance_cents <= 0)
          throw new DomainError('VALIDATION', 'La obligación no está pendiente.');
        if (
          row.due_revision !== input.expectedRevision ||
          row.balance_cents !== input.expectedBalanceCents
        )
          throw new DomainError('REVISION_CONFLICT', 'La obligación cambió. Actualizá la agenda.');
        const revision = row.due_revision + 1;
        this.db
          .prepare('UPDATE opening_balances SET due_on=?,due_revision=? WHERE id=?')
          .run(input.dueOn, revision, input.openingId);
        this.db
          .prepare(
            `INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,revision,actor_user_id,actor_name,created_at_utc)
        VALUES (?,'DETAIL','opening.agendaDate','OPENING',?,?,?,?,?,?,?,?)`,
          )
          .run(
            randomUUID(),
            input.openingId,
            JSON.stringify({ dueOn: row.due_on }),
            JSON.stringify({ dueOn: input.dueOn }),
            input.reason,
            revision,
            actor.id,
            actor.name,
            new Date().toISOString(),
          );
        return { dueOn: input.dueOn, revision };
      })
      .immediate();
  }

  pending(kind: 'CUSTOMER' | 'SUPPLIER', limit: number, cursor?: { date: string; id: string }) {
    const count = z.number().int().min(1).max(100).parse(limit);
    const direction = kind === 'CUSTOMER' ? 'RECEIVABLE' : 'PAYABLE';
    return this.db
      .prepare(
        `SELECT o.id,o.party_id AS partyId,p.name,o.direction,
      o.business_date AS businessDate,o.amount_cents AS originalCents,o.balance_cents AS balanceCents,
      o.due_on AS dueOn,o.due_revision AS dueRevision
      FROM opening_balances o JOIN parties p ON p.id=o.party_id
      WHERE o.direction=? AND o.balance_cents>0
      AND (? IS NULL OR o.business_date>? OR (o.business_date=? AND o.id>?))
      ORDER BY o.business_date,o.id LIMIT ?`,
      )
      .all(
        direction,
        cursor?.date ?? null,
        cursor?.date ?? null,
        cursor?.date ?? null,
        cursor?.id ?? null,
        count,
      ) as {
      id: string;
      partyId: string;
      name: string;
      direction: 'RECEIVABLE' | 'PAYABLE';
      businessDate: string;
      originalCents: number;
      balanceCents: number;
      dueOn: string | null;
      dueRevision: number;
    }[];
  }

  summary(partyId: string) {
    return this.db
      .prepare(
        `
      SELECT COALESCE(SUM(CASE WHEN direction='RECEIVABLE' THEN balance_cents ELSE 0 END),0) AS receivableCents,
             COALESCE(SUM(CASE WHEN direction='PAYABLE' THEN balance_cents ELSE 0 END),0) AS payableCents,
             COALESCE(SUM(CASE WHEN direction='CUSTOMER_CREDIT' THEN balance_cents ELSE 0 END),0) AS customerCreditCents,
             COALESCE(SUM(CASE WHEN direction='SUPPLIER_CREDIT' THEN balance_cents ELSE 0 END),0) AS supplierCreditCents
      FROM opening_balances WHERE party_id=?
    `,
      )
      .get(partyId) as {
      receivableCents: number;
      payableCents: number;
      customerCreditCents: number;
      supplierCreditCents: number;
    };
  }

  settle(raw: z.input<typeof Settlement>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para registrar este pago.');
    const input = Settlement.parse(raw);
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const row = this.db
          .prepare(
            `SELECT o.id,o.party_id,o.direction,o.balance_cents,p.name
        FROM opening_balances o JOIN parties p ON p.id=o.party_id WHERE o.id=?`,
          )
          .get(input.openingId) as
          | { id: string; party_id: string; direction: string; balance_cents: number; name: string }
          | undefined;
        if (!row || !['RECEIVABLE', 'PAYABLE'].includes(row.direction))
          throw new DomainError('VALIDATION', 'La apertura no es una obligación pendiente.');
        const direction = row.direction === 'RECEIVABLE' ? 'IN' : 'OUT';
        const previous = this.db
          .prepare(
            'SELECT id,payload_hash FROM account_payments WHERE direction=? AND operation_key=?',
          )
          .get(direction, input.operationKey) as { id: string; payload_hash: string } | undefined;
        if (previous) {
          if (previous.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación ya corresponde a otro pago.',
            );
          return { paymentId: previous.id };
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        if (input.amountCents > row.balance_cents)
          throw new DomainError('VALIDATION', 'El importe supera el saldo pendiente.');
        const id = randomUUID();
        this.db
          .prepare(
            `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,direction)
        VALUES (?,?,?,?,?,?,?,NULL,?,?,?,NULL,?,?)`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            row.party_id,
            input.businessDate,
            input.method,
            input.amountCents,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            new Date().toISOString(),
            direction,
          );
        this.db
          .prepare(
            'INSERT INTO opening_balance_allocations(payment_id,opening_id,amount_cents) VALUES (?,?,?)',
          )
          .run(id, row.id, input.amountCents);
        const updated = this.db
          .prepare(
            'UPDATE opening_balances SET balance_cents=balance_cents-? WHERE id=? AND balance_cents>=?',
          )
          .run(input.amountCents, row.id, input.amountCents);
        if (updated.changes !== 1) throw new DomainError('REVISION_CONFLICT', 'El saldo cambió.');
        if (input.method === 'CASH') {
          const cash = new CashService(this.db);
          const movement =
            direction === 'IN'
              ? cash.customerCollection(
                  {
                    customerCollectionId: id,
                    shiftId: input.shiftId!,
                    amountCents: input.amountCents,
                    customerName: row.name,
                    operationKey: input.operationKey,
                  },
                  actor,
                )
              : cash.supplierPayment(
                  {
                    supplierPaymentId: id,
                    shiftId: input.shiftId!,
                    amountCents: input.amountCents,
                    supplierName: row.name,
                    operationKey: input.operationKey,
                  },
                  actor,
                );
          this.db
            .prepare('UPDATE account_payments SET register_movement_id=? WHERE id=?')
            .run(movement.id, id);
        }
        linkAccountPayment(this.db, input, id, actor);
        recordAudit(this.db, actor, 'opening.settle', row.id);
        return { paymentId: id };
      })
      .immediate();
  }
}
