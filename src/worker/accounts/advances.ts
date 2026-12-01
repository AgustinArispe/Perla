import { randomUUID } from 'node:crypto';
import { linkAccountPayment } from '../funds/link-account-payment';
import { InstallmentService } from './installments';
import { PeriodLockService } from './period-locks';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import {
  AdvanceApplySchema,
  AdvanceReceiveSchema,
  AdvanceRefundSchema,
  AdvanceReversalSchema,
} from '../../shared/advances';
import { allocateAdvance, availableAdvance } from '../../domain/advances';
import { DomainError } from '../../shared/errors';
import { CashService, operationHash } from '../operations/cash';
import { recordAudit } from '../auth/audit';

const currentBusinessDate = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
    new Date(),
  );

/** Internal draft; never expose until allocation, refunds and lifecycle are complete. */
export class AdvanceService {
  constructor(private readonly db: Database.Database) {}

  refundHistory(
    paymentId: string,
    direction: 'IN' | 'OUT',
    cursor?: { createdAt: string; id: string },
  ) {
    z.uuid().parse(paymentId);
    if (
      !this.db
        .prepare('SELECT 1 FROM account_payments WHERE id=? AND direction=? AND is_advance=1')
        .get(paymentId, direction)
    )
      throw new DomainError('NOT_FOUND', 'No se encontró el anticipo.');
    const rows = this.db
      .prepare(
        `SELECT id,business_date businessDate,method,amount_cents amountCents,
      note reason,actor_name actorName,created_at_utc createdAt FROM account_payments
      WHERE advance_parent_id=? AND (? IS NULL OR created_at_utc<? OR (created_at_utc=? AND id<?))
      ORDER BY created_at_utc DESC,id DESC LIMIT 51`,
      )
      .all(
        paymentId,
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.id ?? null,
      ) as Array<{ id: string; createdAt: string }>;
    const items = rows.slice(0, 50),
      last = items.at(-1);
    return {
      items,
      nextCursor: rows.length > 50 && last ? { createdAt: last.createdAt, id: last.id } : null,
    };
  }

  history(paymentId: string, direction: 'IN' | 'OUT', afterId = 0) {
    z.uuid().parse(paymentId);
    z.number().int().min(0).parse(afterId);
    if (
      !this.db
        .prepare('SELECT 1 FROM account_payments WHERE id=? AND direction=? AND is_advance=1')
        .get(paymentId, direction)
    )
      throw new DomainError('NOT_FOUND', 'No se encontró el anticipo.');
    const rows = this.db
      .prepare(
        `SELECT id,sale_id saleId,invoice_id invoiceId,amount_cents amountCents,
      reversed_at_utc reversedAt,reversal_reason reversalReason FROM account_payment_allocations
      WHERE payment_id=? AND id>? ORDER BY id LIMIT 51`,
      )
      .all(paymentId, afterId) as Array<{ id: number }>;
    const items = rows.slice(0, 50);
    return { items, nextAfterId: rows.length > 50 ? items[items.length - 1]!.id : null };
  }

  list(partyId: string, direction: 'IN' | 'OUT', cursor?: { createdAt: string; id: string }) {
    z.uuid().parse(partyId);
    const rows = this.db
      .prepare(
        `SELECT p.id,p.business_date businessDate,p.method,p.amount_cents amountCents,p.created_at_utc createdAt,
      p.amount_cents-COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0)-COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0) availableCents
      FROM account_payments p WHERE p.party_id=? AND p.direction=? AND p.is_advance=1
      AND (? IS NULL OR p.created_at_utc<? OR (p.created_at_utc=? AND p.id<?))
      ORDER BY p.created_at_utc DESC,p.id DESC LIMIT 51`,
      )
      .all(
        partyId,
        direction,
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.createdAt ?? null,
        cursor?.id ?? null,
      ) as Array<{
      id: string;
      businessDate: string;
      method: string;
      amountCents: number;
      availableCents: number;
      createdAt: string;
    }>;
    const items = rows.slice(0, 50);
    const last = items.at(-1);
    return {
      items,
      nextCursor: rows.length > 50 && last ? { createdAt: last.createdAt, id: last.id } : null,
    };
  }

  summary(partyId: string) {
    const id = z.uuid().parse(partyId);
    return this.db
      .prepare(
        `SELECT
      COALESCE(SUM(CASE WHEN p.direction='IN' THEN p.amount_cents-COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0)-COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0) ELSE 0 END),0) customerCents,
      COALESCE(SUM(CASE WHEN p.direction='OUT' THEN p.amount_cents-COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0)-COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0) ELSE 0 END),0) supplierCents
      FROM account_payments p WHERE p.party_id=? AND p.is_advance=1`,
      )
      .get(id) as { customerCents: number; supplierCents: number };
  }

  refund(raw: z.input<typeof AdvanceRefundSchema>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para reintegrar anticipos.');
    const input = AdvanceRefundSchema.parse(raw),
      hash = operationHash(input);
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            'SELECT id,payload_hash,advance_parent_id FROM account_payments WHERE operation_key=? AND advance_parent_id IS NOT NULL',
          )
          .get(input.operationKey) as
          { id: string; payload_hash: string; advance_parent_id: string } | undefined;
        if (previous) {
          if (previous.payload_hash !== hash || previous.advance_parent_id !== input.paymentId)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otra operación.');
          return { refundId: previous.id };
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const payment = this.db
          .prepare('SELECT party_id,direction FROM account_payments WHERE id=? AND is_advance=1')
          .get(input.paymentId) as { party_id: string; direction: 'IN' | 'OUT' } | undefined;
        if (!payment) throw new DomainError('NOT_FOUND', 'No se encontró el anticipo.');
        if (this.available(input.paymentId) < input.amountCents)
          throw new DomainError('VALIDATION', 'El reintegro supera el saldo disponible.');
        const direction = payment.direction === 'IN' ? 'OUT' : 'IN';
        let movementId: string | null = null;
        if (input.shiftId) {
          const result = new CashService(this.db).movement(
            {
              shiftId: input.shiftId,
              kind: direction,
              amountCents: input.amountCents,
              reason: `Reintegro de anticipo · ${input.reason}`,
              operationKey: input.operationKey,
            },
            actor,
          );
          movementId = (result as { id: string }).id;
        }
        const id = randomUUID();
        this.db
          .prepare(
            `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,amount_cents,note,
        actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,direction,advance_parent_id)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            payment.party_id,
            input.businessDate,
            input.method,
            input.amountCents,
            input.reason,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            movementId,
            new Date().toISOString(),
            direction,
            input.paymentId,
          );
        linkAccountPayment(this.db, input, id, actor, true);
        recordAudit(this.db, actor, 'advances.refund', id);
        return { refundId: id };
      })
      .immediate();
  }

  apply(raw: z.input<typeof AdvanceApplySchema>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para aplicar anticipos.');
    const input = AdvanceApplySchema.parse(raw),
      hash = operationHash(input);
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(input.operationKey) as { payload_hash: string; result_json: string } | undefined;
        if (previous) {
          if (previous.payload_hash !== hash)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otra operación.');
          return JSON.parse(previous.result_json) as { allocationId: number };
        }
        new PeriodLockService(this.db).assertOpen(currentBusinessDate());
        const payment = this.db
          .prepare('SELECT direction,party_id FROM account_payments WHERE id=? AND is_advance=1')
          .get(input.paymentId) as { direction: string; party_id: string } | undefined;
        if (!payment || payment.direction !== (input.targetKind === 'SALE' ? 'IN' : 'OUT'))
          throw new DomainError('VALIDATION', 'El anticipo no corresponde a esta cuenta.');
        const target =
          input.targetKind === 'SALE'
            ? this.db
                .prepare(
                  "SELECT debt_party_id party,debt_balance_cents balance FROM sales WHERE id=? AND status='COMPLETED' AND debt_status='OPEN'",
                )
                .get(input.targetId)
            : this.db
                .prepare(
                  "SELECT supplier_id party,balance_cents balance FROM supplier_invoices WHERE id=? AND status='POSTED'",
                )
                .get(input.targetId);
        const obligation = target as { party: string; balance: number } | undefined;
        if (!obligation || obligation.party !== payment.party_id)
          throw new DomainError('VALIDATION', 'La obligación no corresponde a este anticipo.');
        allocateAdvance(this.available(input.paymentId), obligation.balance, input.amountCents);
        const inserted = this.db
          .prepare(
            `INSERT INTO account_payment_allocations(payment_id,sale_id,invoice_id,amount_cents) VALUES (?,?,?,?)`,
          )
          .run(
            input.paymentId,
            input.targetKind === 'SALE' ? input.targetId : null,
            input.targetKind === 'INVOICE' ? input.targetId : null,
            input.amountCents,
          );
        const now = new Date().toISOString();
        const changed =
          input.targetKind === 'SALE'
            ? this.db
                .prepare(
                  "UPDATE sales SET debt_balance_cents=debt_balance_cents-?,debt_status=CASE WHEN debt_balance_cents-?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND debt_status='OPEN' AND debt_balance_cents>=?",
                )
                .run(input.amountCents, input.amountCents, now, input.targetId, input.amountCents)
            : this.db
                .prepare(
                  "UPDATE supplier_invoices SET balance_cents=balance_cents-? WHERE id=? AND status='POSTED' AND balance_cents>=?",
                )
                .run(input.amountCents, input.targetId, input.amountCents);
        if (changed.changes !== 1) throw new DomainError('REVISION_CONFLICT', 'La deuda cambió.');
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get()
        )
          new InstallmentService(this.db).applyAllocationWithinTransaction(
            Number(inserted.lastInsertRowid),
          );
        const result = { allocationId: Number(inserted.lastInsertRowid) };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(input.operationKey, hash, JSON.stringify(result), now);
        recordAudit(this.db, actor, 'advances.apply', String(result.allocationId));
        return result;
      })
      .immediate();
  }

  reverse(raw: z.input<typeof AdvanceReversalSchema>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para revertir anticipos.');
    const input = AdvanceReversalSchema.parse(raw),
      hash = operationHash(input);
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare('SELECT id,reversal_hash FROM account_payment_allocations WHERE reversal_key=?')
          .get(input.operationKey) as { id: number; reversal_hash: string } | undefined;
        if (previous) {
          if (previous.reversal_hash !== hash)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otra operación.');
          return { allocationId: previous.id };
        }
        new PeriodLockService(this.db).assertOpen(currentBusinessDate());
        const row = this.db
          .prepare(
            `SELECT a.id,a.sale_id,a.invoice_id,a.amount_cents FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id
        WHERE a.id=? AND a.reversed_at_utc IS NULL AND p.is_advance=1`,
          )
          .get(input.allocationId) as
          | { id: number; sale_id: string | null; invoice_id: string | null; amount_cents: number }
          | undefined;
        if (!row)
          throw new DomainError('VALIDATION', 'La aplicación no existe o ya fue revertida.');
        const now = new Date().toISOString();
        const changed = row.sale_id
          ? this.db
              .prepare(
                "UPDATE sales SET debt_balance_cents=debt_balance_cents+?,debt_status='OPEN',debt_updated_at_utc=? WHERE id=? AND status='COMPLETED' AND debt_balance_cents+?<=debt_original_cents",
              )
              .run(row.amount_cents, now, row.sale_id, row.amount_cents)
          : this.db
              .prepare(
                "UPDATE supplier_invoices SET balance_cents=balance_cents+? WHERE id=? AND status='POSTED' AND balance_cents+?<=total_cents",
              )
              .run(row.amount_cents, row.invoice_id, row.amount_cents);
        if (changed.changes !== 1)
          throw new DomainError('REVISION_CONFLICT', 'La obligación ya no admite esta reversión.');
        this.db
          .prepare(
            'UPDATE account_payment_allocations SET reversal_key=?,reversal_hash=?,reversal_reason=?,reversed_at_utc=? WHERE id=?',
          )
          .run(input.operationKey, hash, input.reason, now, row.id);
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get() &&
          this.db.prepare('SELECT 1 FROM installment_allocations WHERE allocation_id=?').get(row.id)
        )
          new InstallmentService(this.db).reverseAllocationWithinTransaction(row.id);
        recordAudit(this.db, actor, 'advances.reverse', String(row.id));
        return { allocationId: row.id };
      })
      .immediate();
  }

  receive(raw: z.input<typeof AdvanceReceiveSchema>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para registrar anticipos.');
    const input = AdvanceReceiveSchema.parse(raw);
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            'SELECT id,payload_hash,is_advance FROM account_payments WHERE direction=? AND operation_key=?',
          )
          .get(input.direction, input.operationKey) as
          { id: string; payload_hash: string; is_advance: number } | undefined;
        if (previous) {
          if (!previous.is_advance || previous.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La clave ya corresponde a otra operación.',
            );
          return { paymentId: previous.id };
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const party = this.db
          .prepare('SELECT name,active,is_customer,is_supplier FROM parties WHERE id=?')
          .get(input.partyId) as
          { name: string; active: number; is_customer: number; is_supplier: number } | undefined;
        if (!party?.active || (input.direction === 'IN' ? !party.is_customer : !party.is_supplier))
          throw new DomainError(
            'VALIDATION',
            'Seleccioná una contraparte activa para este anticipo.',
          );
        const id = randomUUID();
        let movementId: string | null = null;
        if (input.shiftId) {
          const result = new CashService(this.db).movement(
            {
              shiftId: input.shiftId,
              kind: input.direction,
              amountCents: input.amountCents,
              reason: `Anticipo · ${party.name}`,
              operationKey: input.operationKey,
            },
            actor,
          );
          movementId = (result as { id: string }).id;
        }
        this.db
          .prepare(
            `INSERT INTO account_payments(id,operation_key,payload_hash,party_id,business_date,method,
        amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,direction,is_advance)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`,
          )
          .run(
            id,
            input.operationKey,
            hash,
            input.partyId,
            input.businessDate,
            input.method,
            input.amountCents,
            input.note ?? null,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            movementId,
            new Date().toISOString(),
            input.direction,
          );
        recordAudit(this.db, actor, 'advances.receive', id);
        linkAccountPayment(this.db, input, id, actor, true);
        return { paymentId: id };
      })
      .immediate();
  }

  available(paymentId: string): number {
    const row = this.db
      .prepare(
        `SELECT p.amount_cents amount,
      COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0) applied,
      COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0) refunded
      FROM account_payments p WHERE p.id=? AND p.is_advance=1`,
      )
      .get(paymentId) as { amount: number; applied: number; refunded: number } | undefined;
    if (!row) throw new DomainError('NOT_FOUND', 'No se encontró el anticipo.');
    return availableAdvance(row.amount, row.applied, row.refunded);
  }
}
