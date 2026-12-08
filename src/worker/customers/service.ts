import { randomUUID } from 'node:crypto';
import { linkAccountPayment } from '../funds/link-account-payment';
import { PeriodLockService } from '../accounts/period-locks';
import { InstallmentService } from '../accounts/installments';
import type Database from 'better-sqlite3';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import {
  CustomerCollectionInputSchema,
  CustomerCreditSchema,
  CustomerSaveSchema,
  CustomerSearchSchema,
  CustomerSetActiveSchema,
  type Customer,
  type CustomerAccount,
  type CustomerCollection,
  type CustomerCollectionInput,
  type CustomerPage,
  type CustomerSaveInput,
} from '../../shared/customers';
import { recordAudit } from '../auth/audit';
import { CashService, operationHash } from '../operations/cash';

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
type CustomerRow = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
  active: number;
  credit_enabled: number;
  credit_limit_cents: number;
  revision: number;
  created_at_utc: string;
  updated_at_utc: string;
};

function toCustomer(row: CustomerRow, balance: number): Customer {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    notes: row.notes,
    active: Boolean(row.active),
    creditEnabled: Boolean(row.credit_enabled),
    creditLimitCents: row.credit_limit_cents,
    balanceCents: balance,
    availableCents: Math.max(0, row.credit_limit_cents - balance),
    revision: row.revision,
    createdAt: row.created_at_utc,
    updatedAt: row.updated_at_utc,
  };
}

export class CustomerService {
  constructor(
    private readonly db: Database.Database,
    private readonly cash: CashService,
  ) {}
  private collectionsSource?: string;
  private collectionsWithNumbers(): string {
    if (this.collectionsSource) return this.collectionsSource;
    const schema = this.db.prepare(
      "SELECT name FROM sqlite_schema WHERE name IN ('numbered_customer_collections','collection_numbers')",
    ).pluck().get();
    if (schema === 'numbered_customer_collections') this.collectionsSource = 'numbered_customer_collections';
    else if (schema === 'collection_numbers') this.collectionsSource =
      '(SELECT c.*,n.number FROM customer_collections c LEFT JOIN collection_numbers n ON n.payment_id=c.id)';
    else this.collectionsSource = '(SELECT c.*,NULL AS number FROM customer_collections c)';
    return this.collectionsSource;
  }
  private hasOpenings(): boolean {
    return Boolean(
      this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get(),
    );
  }
  private assertNoOpeningCredit(saleId: string): void {
    const schemaPresent = this.db
      .prepare(
        "SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_credit_allocations'",
      )
      .get();
    if (
      schemaPresent &&
      this.db
        .prepare(
          'SELECT 1 FROM opening_credit_allocations WHERE sale_id=? AND reversed_at_utc IS NULL LIMIT 1',
        )
        .get(saleId)
    )
      throw new DomainError(
        'VALIDATION',
        'Revertí primero el crédito inicial aplicado a la venta.',
      );
  }
  save(raw: CustomerSaveInput): Customer {
    const input = CustomerSaveSchema.parse(raw),
      now = new Date().toISOString(),
      id = input.id ?? randomUUID();
    return this.db
      .transaction(() => {
        if (input.id) {
          const current = this.db.prepare('SELECT revision FROM customers WHERE id=?').get(id) as
            { revision: number } | undefined;
          if (!current) throw new DomainError('NOT_FOUND', 'El cliente no existe.');
          if (current.revision !== input.expectedRevision)
            throw new DomainError('REVISION_CONFLICT', 'El cliente cambió. Actualizá la ficha.');
          this.db
            .prepare(
              'UPDATE parties SET name=?,search_name=?,phone=?,email=?,notes=?,revision=revision+1,updated_at_utc=? WHERE is_customer=1 AND id=?',
            )
            .run(
              input.name,
              normalize(input.name),
              input.phone || null,
              input.email || null,
              input.notes || null,
              now,
              id,
            );
        } else
          this.db
            .prepare(
              'INSERT INTO parties(is_customer,id,name,search_name,phone,email,notes,created_at_utc,updated_at_utc) VALUES (1,?,?,?,?,?,?,?,?)',
            )
            .run(
              id,
              input.name,
              normalize(input.name),
              input.phone || null,
              input.email || null,
              input.notes || null,
              now,
              now,
            );
        return this.get(id);
      })
      .immediate();
  }
  get(id: string): Customer {
    const row = this.db.prepare('SELECT * FROM customers WHERE id=?').get(id) as
      CustomerRow | undefined;
    if (!row) throw new DomainError('NOT_FOUND', 'El cliente no existe.');
    const balance = (
      this.db
        .prepare(
          "SELECT COALESCE(SUM(balance_cents),0) n FROM customer_receivables WHERE customer_id=? AND status='OPEN'",
        )
        .get(id) as { n: number }
    ).n;
    const opening = this.hasOpenings()
      ? (
          this.db
            .prepare(
              "SELECT COALESCE(SUM(balance_cents),0) n FROM opening_balances WHERE party_id=? AND direction='RECEIVABLE'",
            )
            .get(id) as { n: number }
        ).n
      : 0;
    return toCustomer(row, balance + opening);
  }
  search(raw: unknown): CustomerPage {
    const input = CustomerSearchSchema.parse(raw),
      q = `%${normalize(input.query)}%`,
      where = input.activeOnly ? 'active=1 AND ' : '';
    let cursor: { name: string; id: string } | null = null;
    if (input.cursor) {
      try {
        const value = JSON.parse(Buffer.from(input.cursor, 'base64url').toString('utf8')) as Record<
          string,
          unknown
        >;
        if (typeof value.name !== 'string' || typeof value.id !== 'string' || !value.id)
          throw new Error();
        cursor = { name: value.name, id: value.id };
      } catch {
        throw new DomainError('VALIDATION', 'El cursor de clientes no es válido.');
      }
    }
    const rows = this.db
      .prepare(
        `SELECT * FROM customers WHERE ${where}(search_name LIKE ? OR phone LIKE ? OR email LIKE ?) ${cursor ? 'AND (name > ? OR (name = ? AND id > ?))' : ''} ORDER BY name,id LIMIT ?`,
      )
      .all(
        q,
        q,
        q,
        ...(cursor ? [cursor.name, cursor.name, cursor.id] : []),
        input.limit + 1,
      ) as CustomerRow[];
    const total = (
      this.db
        .prepare(
          `SELECT COUNT(*) n FROM customers WHERE ${where}(search_name LIKE ? OR phone LIKE ? OR email LIKE ?)`,
        )
        .get(q, q, q) as { n: number }
    ).n;
    const page = rows.slice(0, input.limit);
    const last = page.at(-1);
    const balances = page.length
      ? (this.db
          .prepare(
            `SELECT customer_id, SUM(balance_cents) balance FROM customer_receivables WHERE status='OPEN' AND customer_id IN (${page.map(() => '?').join(',')}) GROUP BY customer_id`,
          )
          .all(...page.map((row) => row.id)) as { customer_id: string; balance: number }[])
      : [];
    const balanceById = new Map(balances.map((row) => [row.customer_id, row.balance]));
    if (page.length && this.hasOpenings()) {
      const openingRows = this.db
        .prepare(
          `SELECT party_id, SUM(balance_cents) balance FROM opening_balances WHERE direction='RECEIVABLE' AND party_id IN (${page.map(() => '?').join(',')}) GROUP BY party_id`,
        )
        .all(...page.map((row) => row.id)) as { party_id: string; balance: number }[];
      for (const row of openingRows)
        balanceById.set(row.party_id, (balanceById.get(row.party_id) ?? 0) + row.balance);
    }
    return {
      items: page.map((r) => toCustomer(r, balanceById.get(r.id) ?? 0)),
      total,
      nextCursor:
        rows.length > input.limit && last
          ? Buffer.from(JSON.stringify({ id: last.id, name: last.name })).toString('base64url')
          : null,
    };
  }
  setCredit(raw: unknown): Customer {
    const input = CustomerCreditSchema.parse(raw),
      current = this.get(input.customerId);
    if (current.revision !== input.expectedRevision)
      throw new DomainError('REVISION_CONFLICT', 'El cliente cambió. Actualizá la ficha.');
    if (!input.creditEnabled && current.balanceCents > 0)
      throw new DomainError('VALIDATION', 'El cliente todavía tiene saldo pendiente.');
    if (input.creditEnabled && input.creditLimitCents < current.balanceCents)
      throw new DomainError('VALIDATION', 'El límite no puede ser menor al saldo pendiente.');
    this.db
      .prepare(
        'UPDATE parties SET credit_enabled=?,credit_limit_cents=?,revision=revision+1,updated_at_utc=? WHERE is_customer=1 AND id=?',
      )
      .run(
        Number(input.creditEnabled),
        input.creditLimitCents,
        new Date().toISOString(),
        input.customerId,
      );
    return this.get(input.customerId);
  }
  setActive(raw: unknown): Customer {
    const input = CustomerSetActiveSchema.parse(raw),
      current = this.get(input.customerId);
    if (current.revision !== input.expectedRevision)
      throw new DomainError('REVISION_CONFLICT', 'El cliente cambió. Actualizá la ficha.');
    if (!input.active && current.balanceCents > 0)
      throw new DomainError(
        'VALIDATION',
        'El cliente tiene saldo pendiente y no se puede desactivar.',
      );
    this.db
      .prepare(
        'UPDATE parties SET active=?,revision=revision+1,updated_at_utc=? WHERE is_customer=1 AND id=?',
      )
      .run(Number(input.active), new Date().toISOString(), input.customerId);
    return this.get(input.customerId);
  }
  recordSale(
    sale: { id: string; customerId: string; amountCents: number },
    creditEnabled: boolean,
    verifiedAdvanceCents = 0,
  ): void {
    if (!this.db.inTransaction)
      throw new Error('La cuenta del cliente requiere la transacción de venta.');
    if (sale.amountCents <= 0) return;
    if (
      !Number.isSafeInteger(verifiedAdvanceCents) ||
      verifiedAdvanceCents < 0 ||
      verifiedAdvanceCents > sale.amountCents
    )
      throw new DomainError('VALIDATION', 'El anticipo no es válido.');
    const netCredit = sale.amountCents - verifiedAdvanceCents;
    if (netCredit > 0 && !creditEnabled)
      throw new DomainError('FORBIDDEN', 'La cuenta corriente está desactivada.');
    const customer = this.get(sale.customerId);
    if (!customer.active) throw new DomainError('INACTIVE', 'El cliente está inactivo.');
    if (netCredit > 0 && !customer.creditEnabled)
      throw new DomainError('VALIDATION', 'El cliente no está autorizado para comprar a cuenta.');
    if (netCredit > customer.availableCents)
      throw new DomainError('VALIDATION', 'La compra supera el límite disponible del cliente.');
    const now = new Date().toISOString();
    this.db
      .prepare(
        "UPDATE sales SET debt_party_id=?,debt_original_cents=?,debt_balance_cents=?,debt_status='OPEN',debt_created_at_utc=?,debt_updated_at_utc=? WHERE id=? AND debt_status IS NULL",
      )
      .run(sale.customerId, sale.amountCents, sale.amountCents, now, now, sale.id);
  }
  reverseSale(saleId: string, reason: string): void {
    if (!this.db.inTransaction)
      throw new Error('La reversión de cuenta requiere la transacción de anulación.');
    this.assertNoOpeningCredit(saleId);
    const row = this.db
      .prepare(
        'SELECT customer_id,original_cents,balance_cents,status FROM customer_receivables WHERE sale_id=?',
      )
      .get(saleId) as
      | {
          customer_id: string;
          original_cents: number;
          balance_cents: number;
          status: 'OPEN' | 'PAID' | 'VOIDED';
        }
      | undefined;
    if (!row || row.status === 'VOIDED') return;
    const hasAdjustments = this.db
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'")
      .get();
    const returned = hasAdjustments
      ? (
          this.db
            .prepare(
              "SELECT COALESCE(SUM(a.amount_cents),0) AS amount FROM installment_adjustments a JOIN obligation_installments i ON i.id=a.installment_id WHERE i.sale_id=? AND a.kind='SALE_RETURN'",
            )
            .get(saleId) as { amount: number }
        ).amount
      : 0;
    const now = new Date().toISOString(),
      collected = row.original_cents - row.balance_cents - returned;
    this.db
      .prepare(
        "UPDATE sales SET debt_balance_cents=0,debt_status='VOIDED',debt_updated_at_utc=? WHERE id=? AND debt_status IS NOT NULL",
      )
      .run(now, saleId);
    if (
      this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'",
        )
        .get()
    )
      new InstallmentService(this.db).reduceDebtWithinTransaction(
        'SALE_VOID',
        saleId,
        row.balance_cents,
      );
    if (collected > 0)
      this.db
        .prepare(
          'INSERT INTO account_credits(id,party_id,sale_id,amount_cents,reason,created_at_utc) VALUES (?,?,?,?,?,?)',
        )
        .run(randomUUID(), row.customer_id, saleId, collected, reason, now);
  }
  applyReturn(saleId: string, amountCents: number): number {
    if (!this.db.inTransaction) throw new Error('La devolución requiere una transacción activa.');
    this.assertNoOpeningCredit(saleId);
    const row = this.db
      .prepare('SELECT balance_cents,status FROM customer_receivables WHERE sale_id=?')
      .get(saleId) as { balance_cents: number; status: 'OPEN' | 'PAID' | 'VOIDED' } | undefined;
    if (!row || row.status === 'VOIDED' || row.balance_cents === 0) return 0;
    const offset = Math.min(row.balance_cents, amountCents),
      next = row.balance_cents - offset;
    this.db
      .prepare(
        "UPDATE sales SET debt_balance_cents=?,debt_status=CASE WHEN ?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND debt_balance_cents=?",
      )
      .run(next, next, new Date().toISOString(), saleId, row.balance_cents);
    if (
      this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'",
        )
        .get()
    )
      new InstallmentService(this.db).reduceDebtWithinTransaction('SALE_RETURN', saleId, offset);
    return offset;
  }
  collect(raw: CustomerCollectionInput, actor: User): CustomerCollection {
    const input = CustomerCollectionInputSchema.parse(raw),
      payloadHash = operationHash(input);
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare('SELECT id,payload_hash FROM customer_collections WHERE operation_key=?')
          .get(input.operationKey) as { id: string; payload_hash: string } | undefined;
        if (replay) {
          if (replay.payload_hash !== payloadHash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'Ese identificador ya corresponde a otro cobro.',
            );
          return this.collection(replay.id);
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const customer = this.get(input.customerId);
        if (input.amountCents > customer.balanceCents)
          throw new DomainError('VALIDATION', 'El cobro supera el saldo pendiente.');
        let remaining = input.amountCents;
        const rows = this.db
          .prepare(
            "SELECT sale_id,balance_cents,created_at_utc FROM customer_receivables WHERE customer_id=? AND status='OPEN' ORDER BY created_at_utc,sale_id",
          )
          .all(input.customerId) as {
          sale_id: string;
          balance_cents: number;
          created_at_utc: string;
        }[];
        const allocations: { saleId: string; amountCents: number }[] = [];
        const openingAllocations: { openingId: string; amountCents: number }[] = [];
        if (input.allocations) {
          if (
            new Set(input.allocations.map((a) => a.saleId)).size !== input.allocations.length ||
            input.allocations.reduce((sum, a) => sum + a.amountCents, 0) !== input.amountCents
          )
            throw new DomainError(
              'VALIDATION',
              'La imputación debe coincidir con el importe y no repetir obligaciones.',
            );
          for (const allocation of input.allocations) {
            const row = rows.find((r) => r.sale_id === allocation.saleId);
            if (
              !row ||
              allocation.amountCents > row.balance_cents ||
              (allocation.expectedBalanceCents !== undefined &&
                allocation.expectedBalanceCents !== row.balance_cents)
            )
              throw new DomainError(
                'REVISION_CONFLICT',
                'El saldo de la obligación cambió. Recargá la cuenta antes de cobrar.',
              );
            allocations.push({ saleId: allocation.saleId, amountCents: allocation.amountCents });
          }
          remaining = 0;
        } else {
          const openings = this.hasOpenings()
            ? (this.db
                .prepare(
                  "SELECT id,balance_cents,business_date FROM opening_balances WHERE party_id=? AND direction='RECEIVABLE' AND balance_cents>0 ORDER BY business_date,id",
                )
                .all(input.customerId) as {
                id: string;
                balance_cents: number;
                business_date: string;
              }[])
            : [];
          const ordered = [
            ...rows.map((row) => ({
              kind: 'SALE' as const,
              id: row.sale_id,
              balance: row.balance_cents,
              date: row.created_at_utc,
            })),
            ...openings.map((row) => ({
              kind: 'OPENING' as const,
              id: row.id,
              balance: row.balance_cents,
              date: row.business_date,
            })),
          ].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
          for (const row of ordered) {
            const amount = Math.min(remaining, row.balance);
            if (amount > 0) {
              if (row.kind === 'SALE') allocations.push({ saleId: row.id, amountCents: amount });
              else openingAllocations.push({ openingId: row.id, amountCents: amount });
            }
            remaining -= amount;
            if (!remaining) break;
          }
        }
        if (remaining)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El saldo cambió mientras se registraba el cobro.',
          );
        const id = randomUUID(),
          now = new Date().toISOString();
        this.db
          .prepare(
            "INSERT INTO account_payments(direction,id,operation_key,payload_hash,party_id,business_date,method,amount_cents,note,actor_user_id,actor_name,shift_id,created_at_utc) VALUES ('IN',?,?,?,?,?,?,?,?,?,?,?,?)",
          )
          .run(
            id,
            input.operationKey,
            payloadHash,
            input.customerId,
            input.businessDate,
            input.method,
            input.amountCents,
            input.note ?? null,
            actor.id,
            actor.name,
            input.shiftId ?? null,
            now,
          );
        const hasInstallments = Boolean(
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_allocations'",
            )
            .get(),
        );
        for (const a of allocations) {
          const inserted = this.db
            .prepare(
              'INSERT INTO account_payment_allocations(payment_id,sale_id,amount_cents) VALUES (?,?,?)',
            )
            .run(id, a.saleId, a.amountCents);
          const changed = this.db
            .prepare(
              "UPDATE sales SET debt_balance_cents=debt_balance_cents-?,debt_status=CASE WHEN debt_balance_cents-?=0 THEN 'PAID' ELSE 'OPEN' END,debt_updated_at_utc=? WHERE id=? AND debt_status='OPEN' AND debt_balance_cents>=?",
            )
            .run(a.amountCents, a.amountCents, now, a.saleId, a.amountCents).changes;
          if (!changed)
            throw new DomainError(
              'REVISION_CONFLICT',
              'El saldo cambió mientras se registraba el cobro.',
            );
          if (hasInstallments)
            new InstallmentService(this.db).applyAllocationWithinTransaction(
              Number(inserted.lastInsertRowid),
            );
        }
        for (const a of openingAllocations) {
          this.db
            .prepare(
              'INSERT INTO opening_balance_allocations(payment_id,opening_id,amount_cents) VALUES (?,?,?)',
            )
            .run(id, a.openingId, a.amountCents);
          const changed = this.db
            .prepare(
              "UPDATE opening_balances SET balance_cents=balance_cents-? WHERE id=? AND party_id=? AND direction='RECEIVABLE' AND balance_cents>=?",
            )
            .run(a.amountCents, a.openingId, input.customerId, a.amountCents).changes;
          if (changed !== 1)
            throw new DomainError(
              'REVISION_CONFLICT',
              'El saldo cambió mientras se registraba el cobro.',
            );
        }
        if (input.method === 'CASH') {
          const movement = this.cash.customerCollection(
            {
              customerCollectionId: id,
              shiftId: input.shiftId!,
              amountCents: input.amountCents,
              customerName: customer.name,
              operationKey: input.operationKey,
            },
            actor,
          );
          this.db
            .prepare(
              "UPDATE account_payments SET register_movement_id=? WHERE direction='IN' AND id=?",
            )
            .run(movement.id, id);
        }
        linkAccountPayment(this.db, input, id, actor);
        recordAudit(this.db, actor, 'customerAccounts.collect', id);
        return this.collection(id);
      })
      .immediate();
  }
  register(input: { filter?:string | undefined; view: 'pending' | 'receipts'; query: string; offset: number }) {
    const source =
      input.view === 'receipts'
        ? `
      SELECT r.id,c.id customerId,c.name customer,r.business_date date,'REC '||printf('%08d',r.number) document,r.amount_cents original,0 balance,null due
      FROM ${this.collectionsWithNumbers()} r JOIN customers c ON c.id=r.customer_id
      WHERE r.number IS NOT NULL AND (? IS NULL OR r.method=?)
    `
        : `
      SELECT s.id,c.id customerId,c.name customer,s.business_date date,
        COALESCE(CASE WHEN f.number IS NOT NULL THEN 'FAV '||printf('%05d-%08d',f.point,f.number) END,'REM '||n.number,'Venta '||s.number) document,
        s.debt_original_cents original,s.debt_balance_cents balance,s.due_on due
      FROM sales s JOIN customers c ON c.id=s.debt_party_id
      LEFT JOIN fiscal_invoices f ON f.source_id=s.id AND f.environment='produccion' AND f.state='AUTORIZADA' AND f.type NOT IN(3,8,13)
      LEFT JOIN delivery_notes n ON n.sale_id=s.id AND n.status<>'CANCELLED'
      WHERE s.debt_status='OPEN' AND s.debt_balance_cents>0
        AND (? IS NULL OR CASE ?
          WHEN 'OVERDUE' THEN s.due_on<date('now','-3 hours')
          WHEN 'DUE' THEN s.due_on=date('now','-3 hours')
          WHEN 'PARTIAL' THEN s.debt_balance_cents<s.debt_original_cents
        END)
    `;
    return this.db
      .prepare(
        `SELECT * FROM (${source}) WHERE instr(lower(customer||' '||document),lower(?))>0 ORDER BY date DESC,id DESC LIMIT 51 OFFSET ?`,
      )
      .all(input.filter ?? null, input.filter ?? null, input.query, input.offset) as import('../../shared/customers').CollectionRow[];
  }
  detail(customerId: string): CustomerAccount {
    const customer = this.get(customerId);
    const hasDocs=(this.db.prepare("SELECT count(*) n FROM sqlite_master WHERE name IN ('fiscal_invoices','delivery_notes')").get() as {n:number}).n===2;
    const documentLabel = hasDocs ? `COALESCE((SELECT 'FAV '||printf('%05d-%08d',point,number) FROM fiscal_invoices WHERE source_id=s.id AND environment='produccion' AND state='AUTORIZADA' AND type NOT IN(3,8,13)),(SELECT 'REM '||number FROM delivery_notes WHERE sale_id=s.id AND status<>'CANCELLED'),'Venta '||s.number)` : "'Venta '||s.number";
    const receivables = (
      this.db
        .prepare(
          `SELECT ${documentLabel} document,r.sale_id,s.number,s.business_date,r.original_cents,r.balance_cents,r.status FROM customer_receivables r JOIN sale_orders s ON s.id=r.sale_id WHERE r.customer_id=? ORDER BY s.business_date,s.number`,
        )
        .all(customerId) as {
        sale_id: string;
        number: number;
        business_date: string;
        document:string;
        original_cents: number;
        balance_cents: number;
        status: 'OPEN' | 'PAID' | 'VOIDED';
      }[]
    ).map((r) => ({
      saleId: r.sale_id,
      saleNumber: r.number,
      document:r.document,
      businessDate: r.business_date,
      originalCents: r.original_cents,
      balanceCents: r.balance_cents,
      status: r.status,
    }));
    const ids = this.db
      .prepare(
        'SELECT id FROM customer_collections WHERE customer_id=? ORDER BY business_date DESC,created_at_utc DESC,id DESC',
      )
      .all(customerId) as { id: string }[];
    const credits = (
      this.db
        .prepare(
          'SELECT c.id,c.sale_id,s.number,c.amount_cents,c.reason,c.created_at_utc FROM customer_credits c JOIN sale_orders s ON s.id=c.sale_id WHERE c.customer_id=? ORDER BY c.created_at_utc DESC',
        )
        .all(customerId) as {
        id: string;
        sale_id: string;
        number: number;
        amount_cents: number;
        reason: string;
        created_at_utc: string;
      }[]
    ).map((c) => ({
      id: c.id,
      saleId: c.sale_id,
      saleNumber: c.number,
      amountCents: c.amount_cents,
      reason: c.reason,
      createdAt: c.created_at_utc,
    }));
    return {
      customer,
      balanceCents: customer.balanceCents,
      availableCents: customer.availableCents,
      creditCents: credits.reduce((sum, c) => sum + c.amountCents, 0),
      receivables,
      openingReceivables: this.hasOpenings()
        ? (this.db
            .prepare(
              "SELECT id,business_date businessDate,amount_cents originalCents,balance_cents balanceCents,due_on dueOn FROM opening_balances WHERE party_id=? AND direction='RECEIVABLE' ORDER BY business_date,id",
            )
            .all(customerId) as CustomerAccount['openingReceivables'])
        : [],
      openingCredits: this.hasOpenings()
        ? (this.db
            .prepare(
              "SELECT id,business_date businessDate,amount_cents originalCents,balance_cents balanceCents FROM opening_balances WHERE party_id=? AND direction='CUSTOMER_CREDIT' ORDER BY business_date,id",
            )
            .all(customerId) as NonNullable<CustomerAccount['openingCredits']>)
        : [],
      collections: ids.map((r) => this.collection(r.id)),
      credits,
    };
  }
  private collection(id: string): CustomerCollection {
    const r = this.db
      .prepare(
        `SELECT * FROM ${this.collectionsWithNumbers()} WHERE id=?`,
      )
      .get(id) as
      | {
          id: string;
          customer_id: string;
          number?: number | null;
          business_date: string;
          method: CustomerCollection['method'];
          amount_cents: number;
          note: string | null;
          actor_name: string;
          shift_id: string | null;
          created_at_utc: string;
        }
      | undefined;
    if (!r) throw new DomainError('NOT_FOUND', 'El cobro no existe.');
    const allocations = (
      this.db
        .prepare(
          'SELECT a.sale_id,s.number,a.amount_cents FROM customer_collection_allocations a JOIN sale_orders s ON s.id=a.sale_id WHERE a.collection_id=? ORDER BY s.business_date,s.number',
        )
        .all(id) as { sale_id: string; number: number; amount_cents: number }[]
    ).map((a) => ({ saleId: a.sale_id, saleNumber: a.number, amountCents: a.amount_cents }));
    return {
      ...(r.number != null ? { number: r.number } : {}),
      id: r.id,
      customerId: r.customer_id,
      businessDate: r.business_date,
      method: r.method,
      amountCents: r.amount_cents,
      note: r.note,
      actorName: r.actor_name,
      shiftId: r.shift_id,
      createdAt: r.created_at_utc,
      allocations,
      openingAllocations: this.hasOpenings()
        ? (this.db
            .prepare(
              'SELECT opening_id openingId,amount_cents amountCents FROM opening_balance_allocations WHERE payment_id=? ORDER BY opening_id',
            )
            .all(id) as CustomerCollection['openingAllocations'])
        : [],
    };
  }
}
