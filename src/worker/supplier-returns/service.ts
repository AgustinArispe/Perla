import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import {
  SupplierReturnDraftSchema,
  SupplierReturnCancelSchema,
  SupplierReturnSendSchema,
  SupplierReturnNonfinancialSchema,
  SupplierReturnPhysicalSchema,
  SupplierReturnCreditSchema,
  SupplierReturnReplacementSchema,
  SupplierReturnCreditBalanceSchema,
  SupplierReturnCreditApplySchema,
  SupplierReturnCreditReverseSchema,
  SupplierReturnCreditHistorySchema,
} from '../../shared/supplier-returns';
import { operationHash } from '../operations/cash';
import { recordAudit } from '../auth/audit';
import { CatalogRepository } from '../products/repository';
import { StockRepository } from '../stock/repository';
import { stockState } from '../../domain/inventory';
import { remainingRecovery } from '../../domain/supplier-return-recovery';
import type { StockBalance } from '../../shared/stock';
import { LotService } from '../lots/service';
import { PeriodLockService } from '../accounts/period-locks';
import { InstallmentService } from '../accounts/installments';

function assertCurrentPeriodOpen(db: Database.Database): void {
  const businessDate = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date());
  new PeriodLockService(db).assertOpen(businessDate);
}

/** M3 en preparación: no exponer mientras no incluya envío y recupero. */
export class SupplierReturnsService {
  constructor(private readonly db: Database.Database) {}

  returnPhysical(raw: unknown, actor: User): { id: string; remainingBase: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para registrar el reingreso.');
    const input = SupplierReturnPhysicalSchema.parse(raw);
    const hash = operationHash(input);
    const key = `supplier-return-physical:${input.operationKey}`;
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (prior) {
          if (prior.payload_hash !== hash)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otro reingreso.');
          return JSON.parse(prior.result_json) as { id: string; remainingBase: number };
        }
        assertCurrentPeriodOpen(this.db);
        const line = this.db
          .prepare(
            `SELECT l.quantity_base,l.return_id,l.lot_id,l.purchase_item_id,
        pi.product_id,r.status,r.location_id FROM supplier_return_lines l
        JOIN supplier_returns r ON r.id=l.return_id JOIN purchase_items pi ON pi.id=l.purchase_item_id
        WHERE l.id=?`,
          )
          .get(input.returnLineId) as
          | {
              quantity_base: number;
              return_id: string;
              lot_id: string | null;
              purchase_item_id: string;
              product_id: string;
              status: string;
              location_id: string | null;
            }
          | undefined;
        if (!line || line.status !== 'SENT' || !line.location_id)
          throw new DomainError(
            'VALIDATION',
            'La devolución no tiene mercadería pendiente de recuperar.',
          );
        const resolved = this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED','RETURNED')",
          )
          .all(input.returnLineId) as { quantity_base: number }[];
        const remainingBase = remainingRecovery(line.quantity_base, [
          ...resolved.map((x) => x.quantity_base),
          input.quantityBase,
        ]);
        const product = new CatalogRepository(this.db).get(line.product_id);
        const ledger = new StockRepository(this.db);
        const balance = ledger.balance(product.id, line.location_id);
        if (!balance || !product.trackStock || !product.stockInitialized)
          throw new DomainError('VALIDATION', 'El stock del producto necesita revisión.');
        const next = balance.quantity_base + input.quantityBase;
        const result: StockBalance = {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          barcode: product.barcode,
          unit: product.saleUnit,
          quantityBase: next,
          minStockBase: product.minStockBase,
          initialized: true,
          trackStock: true,
          active: product.active,
          revision: balance.revision + 1,
          productRevision: product.revision,
          state: stockState(true, true, next, product.minStockBase),
        };
        ledger.appendWithinTransaction({
          productId: product.id,
          deltaBase: input.quantityBase,
          nextBase: next,
          revision: result.revision,
          kind: 'ADJUSTMENT',
          reason: `Reingreso de proveedor: ${input.reason}`,
          operationKey: `supplier-return-physical-stock:${input.operationKey}`,
          hash,
          result,
          locationId: line.location_id,
        });
        if (line.lot_id)
          new LotService(this.db).receiveSupplierReturn({
            lotId: line.lot_id,
            purchaseItemId: line.purchase_item_id,
            quantityBase: input.quantityBase,
            locationId: line.location_id,
            operationKey: `supplier-return-physical-lot:${input.operationKey}`,
            reason: input.reason,
            actor,
          });
        const id = randomUUID(),
          now = new Date().toISOString();
        this.db
          .prepare(
            "INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,'RETURNED',?,?,?,?,?)",
          )
          .run(
            id,
            input.returnLineId,
            input.quantityBase,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          );
        const unresolved = this.db
          .prepare(
            "SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base>COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED','RETURNED')),0) LIMIT 1",
          )
          .get(line.return_id);
        if (!unresolved)
          this.db
            .prepare(
              "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
            )
            .run(line.return_id);
        const response = { id, remainingBase };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(response), now);
        recordAudit(this.db, actor, 'supplierReturns.returnPhysical', line.return_id);
        return response;
      })
      .immediate();
  }

  creditHistory(raw: unknown, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para consultar créditos.');
    const input = SupplierReturnCreditHistorySchema.parse(raw);
    let cursor: { createdAt: string; id: string } | undefined;
    if (input.cursor) {
      try {
        const value = JSON.parse(Buffer.from(input.cursor, 'base64url').toString('utf8')) as Record<
          string,
          unknown
        >;
        if (
          typeof value.createdAt !== 'string' ||
          Number.isNaN(Date.parse(value.createdAt)) ||
          typeof value.id !== 'string' ||
          !value.id
        )
          throw new Error('cursor');
        cursor = { createdAt: value.createdAt, id: value.id };
      } catch {
        throw new DomainError('VALIDATION', 'Cursor de créditos inválido.');
      }
    }
    const rows = this.db
      .prepare(
        `SELECT a.id,a.invoice_id invoiceId,i.number invoiceNumber,a.amount_cents amountCents,
      a.created_at_utc createdAt, CASE WHEN a.reversed_at_utc IS NULL THEN 0 ELSE 1 END reversed,a.reversal_reason reversalReason
      FROM supplier_return_credit_applications a JOIN supplier_invoices i ON i.id=a.invoice_id
      WHERE a.credit_id=@creditId ${cursor ? 'AND (a.created_at_utc<@createdAt OR (a.created_at_utc=@createdAt AND a.id<@id))' : ''}
      ORDER BY a.created_at_utc DESC,a.id DESC LIMIT @limit`,
      )
      .all({ creditId: input.creditId, ...(cursor ?? {}), limit: input.limit + 1 }) as {
      id: string;
      invoiceId: string;
      invoiceNumber: number;
      amountCents: number;
      createdAt: string;
      reversed: number;
      reversalReason: string | null;
    }[];
    const items = rows
      .slice(0, input.limit)
      .map((row) => ({ ...row, reversed: Boolean(row.reversed) }));
    const last = items.at(-1);
    return {
      items,
      nextCursor:
        rows.length > input.limit && last
          ? Buffer.from(JSON.stringify({ createdAt: last.createdAt, id: last.id })).toString(
              'base64url',
            )
          : null,
    };
  }

  reverseCreditApplication(
    raw: unknown,
    actor: User,
  ): { creditBalanceCents: number; invoiceBalanceCents: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para revertir créditos.');
    const input = SupplierReturnCreditReverseSchema.parse(raw);
    const hash = operationHash(input);
    const key = `supplier-return-credit-reverse:${input.operationKey}`;
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (prior) {
          if (prior.payload_hash !== hash)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otra reversión.');
          return JSON.parse(prior.result_json) as {
            creditBalanceCents: number;
            invoiceBalanceCents: number;
          };
        }
        assertCurrentPeriodOpen(this.db);
        const application = this.db
          .prepare(
            'SELECT credit_id,invoice_id,amount_cents FROM supplier_return_credit_applications WHERE id=?',
          )
          .get(input.applicationId) as
          { credit_id: string; invoice_id: string; amount_cents: number } | undefined;
        if (
          !application ||
          this.db
            .prepare(
              'SELECT 1 FROM supplier_return_credit_applications WHERE id=? AND reversed_at_utc IS NOT NULL',
            )
            .get(input.applicationId)
        )
          throw new DomainError('VALIDATION', 'La imputación no existe o ya fue revertida.');
        const invoice = this.db
          .prepare(
            "UPDATE supplier_invoices SET balance_cents=balance_cents+? WHERE id=? AND status='POSTED' AND balance_cents+?<=total_cents",
          )
          .run(application.amount_cents, application.invoice_id, application.amount_cents);
        if (!invoice.changes)
          throw new DomainError('VALIDATION', 'No se puede restaurar el saldo de la factura.');
        const credit = this.db
          .prepare(
            'UPDATE supplier_return_credit_balances SET balance_cents=balance_cents+? WHERE id=? AND balance_cents+?<=amount_cents',
          )
          .run(application.amount_cents, application.credit_id, application.amount_cents);
        if (!credit.changes)
          throw new DomainError('VALIDATION', 'No se puede restaurar el saldo a favor.');
        const now = new Date().toISOString();
        this.db
          .prepare(
            'UPDATE supplier_return_credit_applications SET reversal_reason=?,reversal_actor_user_id=?,reversed_at_utc=? WHERE id=? AND reversed_at_utc IS NULL',
          )
          .run(input.reason, actor.id, now, input.applicationId);
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
        )
          new InstallmentService(this.db).reverseSupplierCreditWithinTransaction(
            input.applicationId,
            application.invoice_id,
            now,
          );
        const creditBalanceCents = (
          this.db
            .prepare('SELECT balance_cents FROM supplier_return_credit_balances WHERE id=?')
            .get(application.credit_id) as { balance_cents: number }
        ).balance_cents;
        const invoiceBalanceCents = (
          this.db
            .prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?')
            .get(application.invoice_id) as { balance_cents: number }
        ).balance_cents;
        const result = { creditBalanceCents, invoiceBalanceCents };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now);
        recordAudit(
          this.db,
          actor,
          'supplierReturns.reverseCreditApplication',
          input.applicationId,
        );
        return result;
      })
      .immediate();
  }

  resolveCreditBalance(
    raw: unknown,
    actor: User,
  ): { id: string; amountCents: number; remainingBase: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para resolver devoluciones.');
    const input = SupplierReturnCreditBalanceSchema.parse(raw),
      hash = operationHash(input),
      key = `supplier-return-credit-balance:${input.operationKey}`;
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (prior) {
          if (prior.payload_hash !== hash)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otro crédito.');
          return JSON.parse(prior.result_json) as {
            id: string;
            amountCents: number;
            remainingBase: number;
          };
        }
        assertCurrentPeriodOpen(this.db);
        const line = this.db
          .prepare(
            'SELECT l.quantity_base,l.return_id,r.status,r.supplier_id FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id WHERE l.id=?',
          )
          .get(input.returnLineId) as
          | { quantity_base: number; return_id: string; status: string; supplier_id: string }
          | undefined;
        if (!line || line.status !== 'SENT')
          throw new DomainError('VALIDATION', 'El recupero no está pendiente.');
        const resolved = this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')",
          )
          .all(input.returnLineId) as { quantity_base: number }[];
        const remainingBase = remainingRecovery(line.quantity_base, [
          ...resolved.map((x) => x.quantity_base),
          input.quantityBase,
        ]);
        const id = randomUUID(),
          now = new Date().toISOString();
        this.db
          .prepare(
            "INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,amount_cents,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,'CREDIT',?,?,?,?,?,?)",
          )
          .run(
            id,
            input.returnLineId,
            input.quantityBase,
            input.amountCents,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          );
        this.db
          .prepare(
            'INSERT INTO supplier_return_credit_balances(id,supplier_id,amount_cents,balance_cents) VALUES (?,?,?,?)',
          )
          .run(id, line.supplier_id, input.amountCents, input.amountCents);
        const unresolved = this.db
          .prepare(
            "SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base > COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')),0) LIMIT 1",
          )
          .get(line.return_id);
        if (!unresolved)
          this.db
            .prepare(
              "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
            )
            .run(line.return_id);
        const result = { id, amountCents: input.amountCents, remainingBase };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now);
        recordAudit(this.db, actor, 'supplierReturns.creditBalance', line.return_id);
        return result;
      })
      .immediate();
  }

  applyCreditBalance(
    raw: unknown,
    actor: User,
  ): { id: string; creditBalanceCents: number; invoiceBalanceCents: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para aplicar créditos.');
    const input = SupplierReturnCreditApplySchema.parse(raw),
      hash = operationHash(input),
      key = `supplier-return-credit-apply:${input.operationKey}`;
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (prior) {
          if (prior.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La clave corresponde a otra imputación.',
            );
          return JSON.parse(prior.result_json) as {
            id: string;
            creditBalanceCents: number;
            invoiceBalanceCents: number;
          };
        }
        assertCurrentPeriodOpen(this.db);
        const credit = this.db
          .prepare(
            'SELECT supplier_id,balance_cents FROM supplier_return_credit_balances WHERE id=?',
          )
          .get(input.creditId) as { supplier_id: string; balance_cents: number } | undefined;
        if (!credit || credit.balance_cents < input.amountCents)
          throw new DomainError('VALIDATION', 'El saldo a favor es insuficiente.');
        const changed = this.db
          .prepare(
            "UPDATE supplier_invoices SET balance_cents=balance_cents-? WHERE id=? AND supplier_id=? AND status='POSTED' AND balance_cents>=?",
          )
          .run(input.amountCents, input.invoiceId, credit.supplier_id, input.amountCents);
        if (!changed.changes)
          throw new DomainError(
            'VALIDATION',
            'La factura no corresponde al proveedor o no tiene saldo suficiente.',
          );
        this.db
          .prepare(
            'UPDATE supplier_return_credit_balances SET balance_cents=balance_cents-? WHERE id=?',
          )
          .run(input.amountCents, input.creditId);
        const id = randomUUID(),
          now = new Date().toISOString();
        this.db
          .prepare(
            'INSERT INTO supplier_return_credit_applications(id,credit_id,invoice_id,amount_cents,operation_key,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.creditId,
            input.invoiceId,
            input.amountCents,
            input.operationKey,
            actor.id,
            now,
          );
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
        )
          new InstallmentService(this.db).applySupplierCreditWithinTransaction(
            'return_credit_application_id',
            id,
            input.invoiceId,
            input.amountCents,
          );
        const invoice = this.db
          .prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?')
          .get(input.invoiceId) as { balance_cents: number };
        const result = {
          id,
          creditBalanceCents: credit.balance_cents - input.amountCents,
          invoiceBalanceCents: invoice.balance_cents,
        };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now);
        recordAudit(this.db, actor, 'supplierReturns.applyCreditBalance', input.creditId);
        return result;
      })
      .immediate();
  }

  list(
    input: {
      supplierId: string;
      status?: 'DRAFT' | 'SENT' | 'CLOSED' | 'CANCELLED' | undefined;
      limit?: number | undefined;
      cursor?: string | undefined;
    },
    actor: User,
  ): {
    items: {
      id: string;
      supplierId: string;
      status: string;
      reason: string;
      createdAt: string;
      revision: number;
    }[];
    nextCursor: string | null;
  } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para consultar devoluciones.');
    const limit = input.limit ?? 50;
    if (
      !input.supplierId ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100 ||
      (input.status && !['DRAFT', 'SENT', 'CLOSED', 'CANCELLED'].includes(input.status))
    )
      throw new DomainError('VALIDATION', 'Filtro de devoluciones inválido.');
    let cursor: { createdAt: string; id: string } | null = null;
    if (input.cursor) {
      try {
        const parsed = JSON.parse(
          Buffer.from(input.cursor, 'base64url').toString('utf8'),
        ) as Record<string, unknown>;
        if (
          typeof parsed.createdAt !== 'string' ||
          typeof parsed.id !== 'string' ||
          !parsed.id ||
          Number.isNaN(Date.parse(parsed.createdAt))
        )
          throw new Error('cursor');
        cursor = { createdAt: parsed.createdAt, id: parsed.id };
      } catch {
        throw new DomainError('VALIDATION', 'Cursor de devoluciones inválido.');
      }
    }
    const rows = this.db
      .prepare(
        `SELECT id,supplier_id supplierId,status,reason,created_at_utc createdAt,revision FROM supplier_returns
      WHERE supplier_id=@supplierId ${input.status ? 'AND status=@status' : ''}
      ${cursor ? 'AND (created_at_utc < @createdAt OR (created_at_utc=@createdAt AND id<@id))' : ''}
      ORDER BY created_at_utc DESC,id DESC LIMIT @limit`,
      )
      .all({
        supplierId: input.supplierId,
        ...(input.status ? { status: input.status } : {}),
        ...(cursor ? { createdAt: cursor.createdAt, id: cursor.id } : {}),
        limit: limit + 1,
      }) as {
      id: string;
      supplierId: string;
      status: string;
      reason: string;
      createdAt: string;
      revision: number;
    }[];
    const items = rows.slice(0, limit);
    const last = items.at(-1);
    return {
      items,
      nextCursor:
        rows.length > limit && last
          ? Buffer.from(JSON.stringify({ createdAt: last.createdAt, id: last.id })).toString(
              'base64url',
            )
          : null,
    };
  }

  detail(
    id: string,
    actor: User,
  ): {
    id: string;
    supplierId: string;
    status: string;
    reason: string;
    revision: number;
    lines: {
      id: string;
      purchaseItemId: string;
      productId: string;
      name: string;
      unit: 'UNIT' | 'KG';
      lotId: string | null;
      quantityBase: number;
      remainingBase: number;
    }[];
    settlements: {
      id: string;
      returnLineId: string;
      kind: string;
      quantityBase: number;
      amountCents: number;
      invoiceId: string | null;
      replacementItemId: string | null;
      reason: string | null;
      createdAt: string;
    }[];
    settlementsTruncated: boolean;
  } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para consultar devoluciones.');
    const row = this.db
      .prepare(
        'SELECT id,supplier_id supplierId,status,reason,revision FROM supplier_returns WHERE id=?',
      )
      .get(id) as
      | { id: string; supplierId: string; status: string; reason: string; revision: number }
      | undefined;
    if (!row) throw new DomainError('NOT_FOUND', 'La devolución no existe.');
    const lines = this.db
      .prepare(
        `SELECT l.id,l.purchase_item_id purchaseItemId,pi.product_id productId,pi.name,pi.unit,l.lot_id lotId,l.quantity_base quantityBase,
      l.quantity_base-COALESCE(SUM(CASE WHEN s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED') THEN s.quantity_base ELSE 0 END),0) remainingBase
      FROM supplier_return_lines l JOIN purchase_items pi ON pi.id=l.purchase_item_id LEFT JOIN supplier_return_settlements s ON s.return_line_id=l.id
      WHERE l.return_id=? GROUP BY l.id ORDER BY l.id`,
      )
      .all(id) as {
      id: string;
      purchaseItemId: string;
      productId: string;
      name: string;
      unit: 'UNIT' | 'KG';
      lotId: string | null;
      quantityBase: number;
      remainingBase: number;
    }[];
    const settlements = this.db
      .prepare(
        `SELECT s.id,s.return_line_id returnLineId,s.kind,s.quantity_base quantityBase,s.amount_cents amountCents,s.invoice_id invoiceId,s.replacement_item_id replacementItemId,s.reason,s.created_at_utc createdAt
      FROM supplier_return_settlements s JOIN supplier_return_lines l ON l.id=s.return_line_id
      WHERE l.return_id=? ORDER BY s.created_at_utc DESC,s.id DESC LIMIT 101`,
      )
      .all(id) as {
      id: string;
      returnLineId: string;
      kind: string;
      quantityBase: number;
      amountCents: number;
      invoiceId: string | null;
      replacementItemId: string | null;
      reason: string | null;
      createdAt: string;
    }[];
    return {
      ...row,
      lines,
      settlements: settlements.slice(0, 100),
      settlementsTruncated: settlements.length > 100,
    };
  }

  resolveReplacement(raw: unknown, actor: User): { id: string; remainingBase: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para resolver devoluciones.');
    const input = SupplierReturnReplacementSchema.parse(raw),
      hash = operationHash(input),
      key = `supplier-return-replacement:${input.operationKey}`;
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (prior) {
          if (prior.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La clave corresponde a otra reposición.',
            );
          return JSON.parse(prior.result_json) as { id: string; remainingBase: number };
        }
        assertCurrentPeriodOpen(this.db);
        const line = this.db
          .prepare(
            'SELECT l.quantity_base,l.return_id,r.status,r.supplier_id,pi.product_id FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id JOIN purchase_items pi ON pi.id=l.purchase_item_id WHERE l.id=?',
          )
          .get(input.returnLineId) as
          | {
              quantity_base: number;
              return_id: string;
              status: string;
              supplier_id: string;
              product_id: string;
            }
          | undefined;
        if (!line || line.status !== 'SENT')
          throw new DomainError('VALIDATION', 'El recupero no está pendiente.');
        const replacement = this.db
          .prepare(
            'SELECT pi.quantity_base,pi.product_id,p.supplier_id,p.status,p.stock_applied,p.receipt_only FROM purchase_items pi JOIN purchases p ON p.id=pi.purchase_id WHERE pi.id=?',
          )
          .get(input.replacementItemId) as
          | {
              quantity_base: number;
              product_id: string;
              supplier_id: string;
              status: string;
              stock_applied: number;
              receipt_only: number;
            }
          | undefined;
        if (
          !replacement ||
          replacement.status !== 'RECEIVED' ||
          replacement.receipt_only !== 1 ||
          replacement.stock_applied !== 1 ||
          replacement.supplier_id !== line.supplier_id ||
          replacement.product_id !== line.product_id ||
          replacement.quantity_base !== input.quantityBase
        )
          throw new DomainError(
            'VALIDATION',
            'La reposición debe ser una recepción sin factura, del mismo proveedor y producto, por la cantidad completa.',
          );
        if (
          this.db
            .prepare('SELECT 1 FROM invoice_receipt_allocations WHERE purchase_item_id=?')
            .get(input.replacementItemId) ||
          this.db
            .prepare('SELECT 1 FROM supplier_return_settlements WHERE replacement_item_id=?')
            .get(input.replacementItemId)
        )
          throw new DomainError('VALIDATION', 'La recepción ya está facturada o vinculada.');
        const resolved = this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')",
          )
          .all(input.returnLineId) as Array<{ quantity_base: number }>;
        const remaining = remainingRecovery(line.quantity_base, [
          ...resolved.map((x) => x.quantity_base),
          input.quantityBase,
        ]);
        const id = randomUUID(),
          now = new Date().toISOString();
        this.db
          .prepare(
            "INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,replacement_item_id,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,'REPLACEMENT',?,?,?,?,?,?)",
          )
          .run(
            id,
            input.returnLineId,
            input.quantityBase,
            input.replacementItemId,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          );
        const unresolved = this.db
          .prepare(
            "SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base > COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')),0) LIMIT 1",
          )
          .get(line.return_id);
        if (!unresolved)
          this.db
            .prepare(
              "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
            )
            .run(line.return_id);
        const result = { id, remainingBase: remaining };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now);
        recordAudit(this.db, actor, 'supplierReturns.replacement', line.return_id);
        return result;
      })
      .immediate();
  }

  /** Imputa un crédito a una factura con saldo; aún no admite saldo a favor. */
  resolveCredit(
    raw: unknown,
    actor: User,
  ): { id: string; remainingBase: number; invoiceBalanceCents: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para resolver devoluciones.');
    const input = SupplierReturnCreditSchema.parse(raw);
    const hash = operationHash(input),
      key = `supplier-return-credit:${input.operationKey}`;
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (prior) {
          if (prior.payload_hash !== hash)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otro crédito.');
          return JSON.parse(prior.result_json) as {
            id: string;
            remainingBase: number;
            invoiceBalanceCents: number;
          };
        }
        assertCurrentPeriodOpen(this.db);
        const line = this.db
          .prepare(
            'SELECT l.quantity_base,l.return_id,r.status,r.supplier_id FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id WHERE l.id=?',
          )
          .get(input.returnLineId) as
          | { quantity_base: number; return_id: string; status: string; supplier_id: string }
          | undefined;
        if (!line || line.status !== 'SENT')
          throw new DomainError('VALIDATION', 'El recupero no está pendiente.');
        const resolved = this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')",
          )
          .all(input.returnLineId) as Array<{ quantity_base: number }>;
        const remaining = remainingRecovery(line.quantity_base, [
          ...resolved.map((x) => x.quantity_base),
          input.quantityBase,
        ]);
        const changed = this.db
          .prepare(
            "UPDATE supplier_invoices SET balance_cents=balance_cents-? WHERE id=? AND supplier_id=? AND status='POSTED' AND balance_cents>=?",
          )
          .run(input.amountCents, input.invoiceId, line.supplier_id, input.amountCents);
        if (changed.changes !== 1)
          throw new DomainError(
            'VALIDATION',
            'La factura no corresponde al proveedor o no tiene saldo suficiente.',
          );
        const invoice = this.db
          .prepare('SELECT balance_cents FROM supplier_invoices WHERE id=?')
          .get(input.invoiceId) as { balance_cents: number };
        const id = randomUUID(),
          now = new Date().toISOString();
        this.db
          .prepare(
            "INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,amount_cents,invoice_id,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,'CREDIT',?,?,?,?,?,?,?)",
          )
          .run(
            id,
            input.returnLineId,
            input.quantityBase,
            input.amountCents,
            input.invoiceId,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          );
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_credit_allocations'",
            )
            .get()
        )
          new InstallmentService(this.db).applySupplierCreditWithinTransaction(
            'return_settlement_id',
            id,
            input.invoiceId,
            input.amountCents,
          );
        const unresolved = this.db
          .prepare(
            "SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base > COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')),0) LIMIT 1",
          )
          .get(line.return_id);
        if (!unresolved)
          this.db
            .prepare(
              "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
            )
            .run(line.return_id);
        const result = { id, remainingBase: remaining, invoiceBalanceCents: invoice.balance_cents };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now);
        recordAudit(this.db, actor, 'supplierReturns.credit', line.return_id);
        return result;
      })
      .immediate();
  }

  resolveNonfinancial(raw: unknown, actor: User): { id: string; remainingBase: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para resolver devoluciones.');
    const input = SupplierReturnNonfinancialSchema.parse(raw);
    if (input.kind === 'LOSS' && actor.role !== 'OWNER')
      throw new DomainError('FORBIDDEN', 'Solo el dueño puede aceptar una pérdida.');
    const key = `supplier-return-resolution:${input.operationKey}`;
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (prior) {
          if (prior.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La clave corresponde a otra resolución.',
            );
          return JSON.parse(prior.result_json) as { id: string; remainingBase: number };
        }
        assertCurrentPeriodOpen(this.db);
        const line = this.db
          .prepare(
            'SELECT l.quantity_base,l.return_id,r.status FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id WHERE l.id=?',
          )
          .get(input.returnLineId) as
          { quantity_base: number; return_id: string; status: string } | undefined;
        if (!line || line.status !== 'SENT')
          throw new DomainError('VALIDATION', 'El recupero no está pendiente.');
        const resolved = this.db
          .prepare(
            "SELECT quantity_base FROM supplier_return_settlements WHERE return_line_id=? AND kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')",
          )
          .all(input.returnLineId) as Array<{ quantity_base: number }>;
        const current = remainingRecovery(
          line.quantity_base,
          resolved.map((x) => x.quantity_base),
        );
        if (input.quantityBase > current)
          throw new DomainError('VALIDATION', 'La cantidad supera el recupero pendiente.');
        const remaining = input.kind === 'LOSS' ? current - input.quantityBase : current;
        const id = randomUUID();
        const now = new Date().toISOString();
        this.db
          .prepare(
            'INSERT INTO supplier_return_settlements(id,return_line_id,kind,quantity_base,reason,operation_key,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?)',
          )
          .run(
            id,
            input.returnLineId,
            input.kind,
            input.quantityBase,
            input.reason,
            input.operationKey,
            actor.id,
            now,
          );
        if (input.kind === 'LOSS' && remaining === 0) {
          const unresolved = this.db
            .prepare(
              `SELECT 1 FROM supplier_return_lines l WHERE l.return_id=? AND l.quantity_base > COALESCE((SELECT SUM(s.quantity_base) FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind IN ('CREDIT','REPLACEMENT','LOSS','RETURNED')),0) LIMIT 1`,
            )
            .get(line.return_id);
          if (!unresolved)
            this.db
              .prepare(
                "UPDATE supplier_returns SET status='CLOSED',revision=revision+1 WHERE id=? AND status='SENT'",
              )
              .run(line.return_id);
        }
        const result = { id, remainingBase: remaining };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now);
        recordAudit(this.db, actor, 'supplierReturns.resolve', line.return_id);
        return result;
      })
      .immediate();
  }

  send(raw: unknown, actor: User): { id: string; status: 'SENT'; revision: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para gestionar devoluciones.');
    const input = SupplierReturnSendSchema.parse(raw);
    const hash = operationHash(input);
    const key = `supplier-return-send:${input.operationKey}`;
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (replay) {
          if (replay.payload_hash !== hash)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otro envío.');
          return JSON.parse(replay.result_json) as { id: string; status: 'SENT'; revision: number };
        }
        assertCurrentPeriodOpen(this.db);
        const header = this.db
          .prepare('SELECT status,revision,reason FROM supplier_returns WHERE id=?')
          .get(input.returnId) as { status: string; revision: number; reason: string } | undefined;
        if (!header || header.status !== 'DRAFT' || header.revision !== input.expectedRevision)
          throw new DomainError('REVISION_CONFLICT', 'La devolución cambió o no está en borrador.');
        if (
          !this.db.prepare('SELECT 1 FROM locations WHERE id=? AND active=1').get(input.locationId)
        )
          throw new DomainError('VALIDATION', 'La ubicación no está disponible.');
        const lines = this.db
          .prepare(
            `SELECT l.id,l.quantity_base,l.lot_id,l.purchase_item_id,pi.product_id,pi.quantity_base received,p.status purchase_status
         FROM supplier_return_lines l JOIN purchase_items pi ON pi.id=l.purchase_item_id JOIN purchases p ON p.id=pi.purchase_id WHERE l.return_id=? ORDER BY l.id`,
          )
          .all(input.returnId) as Array<{
          id: string;
          quantity_base: number;
          lot_id: string | null;
          purchase_item_id: string;
          product_id: string;
          received: number;
          purchase_status: string;
        }>;
        const catalog = new CatalogRepository(this.db);
        const ledger = new StockRepository(this.db);
        // Different lot lines may reference the same receipt item. Count the
        // whole current dispatch as well as previously dispatched returns.
        const dispatchByItem = new Map<string, number>();
        for (const line of lines) {
          const product = catalog.get(line.product_id);
          if (
            line.purchase_status !== 'RECEIVED' ||
            !product.active ||
            !product.trackStock ||
            !product.stockInitialized
          )
            throw new DomainError('VALIDATION', 'El producto o la recepción necesitan revisión.');
          const lotControlled = Boolean(
            this.db
              .prepare('SELECT 1 FROM lot_product_settings WHERE product_id=? AND enabled=1')
              .get(product.id),
          );
          if (lotControlled !== Boolean(line.lot_id))
            throw new DomainError(
              'VALIDATION',
              'La devolución debe identificar el lote controlado.',
            );
          const sent = this.db
            .prepare(
              `SELECT COALESCE(SUM(l.quantity_base - COALESCE((SELECT SUM(s.quantity_base)
                FROM supplier_return_settlements s WHERE s.return_line_id=l.id AND s.kind='RETURNED'),0)),0) n
               FROM supplier_return_lines l JOIN supplier_returns r ON r.id=l.return_id
               WHERE l.purchase_item_id=? AND r.status IN ('SENT','CLOSED')`,
            )
            .get(line.purchase_item_id) as { n: number };
          const dispatchTotal =
            (dispatchByItem.get(line.purchase_item_id) ?? 0) + line.quantity_base;
          if (sent.n + dispatchTotal > line.received)
            throw new DomainError('VALIDATION', 'La cantidad supera el saldo recibido.');
          dispatchByItem.set(line.purchase_item_id, dispatchTotal);
          const balance = ledger.balance(product.id, input.locationId);
          const next = (balance?.quantity_base ?? 0) - line.quantity_base;
          if (!balance || next < 0)
            throw new DomainError('INSUFFICIENT_STOCK', 'No hay stock suficiente en la ubicación.');
          const result: StockBalance = {
            productId: product.id,
            name: product.name,
            sku: product.sku,
            barcode: product.barcode,
            unit: product.saleUnit,
            quantityBase: next,
            minStockBase: product.minStockBase,
            initialized: true,
            trackStock: true,
            active: product.active,
            revision: balance.revision + 1,
            productRevision: product.revision,
            state: stockState(true, true, next, product.minStockBase),
          };
          ledger.appendWithinTransaction({
            productId: product.id,
            deltaBase: -line.quantity_base,
            nextBase: next,
            revision: result.revision,
            kind: 'ADJUSTMENT',
            reason: `Devolución proveedor: ${header.reason}`,
            operationKey: `supplier-return-line:${line.id}`,
            hash,
            result,
            locationId: input.locationId,
          });
          if (line.lot_id)
            new LotService(this.db).returnToSupplier({
              lotId: line.lot_id,
              purchaseItemId: line.purchase_item_id,
              quantityBase: line.quantity_base,
              locationId: input.locationId,
              operationKey: `supplier-return-lot:${line.id}`,
              reason: `Devolución proveedor: ${header.reason}`,
              actor,
            });
        }
        this.db
          .prepare(
            "UPDATE supplier_returns SET status='SENT',location_id=?,revision=revision+1 WHERE id=?",
          )
          .run(input.locationId, input.returnId);
        const result = {
          id: input.returnId,
          status: 'SENT' as const,
          revision: input.expectedRevision + 1,
        };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), new Date().toISOString());
        recordAudit(this.db, actor, 'supplierReturns.send', input.returnId);
        return result;
      })
      .immediate();
  }

  cancelDraft(raw: unknown, actor: User): { id: string; status: 'CANCELLED'; revision: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para gestionar devoluciones.');
    const input = SupplierReturnCancelSchema.parse(raw);
    const hash = operationHash(input);
    const key = `supplier-return-cancel:${input.operationKey}`;
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (prior) {
          if (prior.payload_hash !== hash)
            throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave corresponde a otra operación.');
          return JSON.parse(prior.result_json) as {
            id: string;
            status: 'CANCELLED';
            revision: number;
          };
        }
        const changed = this.db
          .prepare(
            "UPDATE supplier_returns SET status='CANCELLED',cancellation_reason=?,revision=revision+1 WHERE id=? AND status='DRAFT' AND revision=?",
          )
          .run(input.reason, input.returnId, input.expectedRevision);
        if (changed.changes !== 1)
          throw new DomainError(
            'REVISION_CONFLICT',
            'La devolución cambió o ya no está en borrador.',
          );
        const result = {
          id: input.returnId,
          status: 'CANCELLED' as const,
          revision: input.expectedRevision + 1,
        };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), new Date().toISOString());
        recordAudit(this.db, actor, 'supplierReturns.cancelDraft', input.returnId);
        return result;
      })
      .immediate();
  }

  createDraft(raw: unknown, actor: User): { id: string; status: 'DRAFT'; revision: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para gestionar devoluciones.');
    const input = SupplierReturnDraftSchema.parse(raw);
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const prior = this.db
          .prepare('SELECT id,payload_hash FROM supplier_returns WHERE operation_key=?')
          .get(input.operationKey) as { id: string; payload_hash: string } | undefined;
        if (prior) {
          if (prior.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La clave corresponde a otra devolución.',
            );
          return { id: prior.id, status: 'DRAFT' as const, revision: 1 };
        }
        const seen = new Set<string>();
        const totals = new Map<string, number>();
        for (const line of input.lines) {
          const key = `${line.purchaseItemId}\u0000${line.lotId ?? ''}`;
          if (seen.has(key))
            throw new DomainError('VALIDATION', 'La línea y el lote están repetidos.');
          seen.add(key);
          const item = this.db
            .prepare(
              'SELECT pi.quantity_base,p.supplier_id,p.status FROM purchase_items pi JOIN purchases p ON p.id=pi.purchase_id WHERE pi.id=?',
            )
            .get(line.purchaseItemId) as
            { quantity_base: number; supplier_id: string; status: string } | undefined;
          if (!item || item.supplier_id !== input.supplierId || item.status !== 'RECEIVED')
            throw new DomainError(
              'VALIDATION',
              'La recepción no pertenece al proveedor o no está vigente.',
            );
          const total = (totals.get(line.purchaseItemId) ?? 0) + line.quantityBase;
          if (total > item.quantity_base)
            throw new DomainError('VALIDATION', 'La cantidad supera lo recibido.');
          totals.set(line.purchaseItemId, total);
          if (line.lotId) {
            const lot = this.db
              .prepare(
                'SELECT 1 FROM lot_movements WHERE purchase_item_id=? AND lot_id=? AND delta_base>0',
              )
              .get(line.purchaseItemId, line.lotId);
            if (!lot) throw new DomainError('VALIDATION', 'El lote no pertenece a la recepción.');
          }
        }
        const id = randomUUID();
        this.db
          .prepare(
            "INSERT INTO supplier_returns(id,supplier_id,status,reason,operation_key,payload_hash,actor_user_id,created_at_utc) VALUES (?,?,'DRAFT',?,?,?,?,?)",
          )
          .run(
            id,
            input.supplierId,
            input.reason,
            input.operationKey,
            hash,
            actor.id,
            new Date().toISOString(),
          );
        const insert = this.db.prepare(
          'INSERT INTO supplier_return_lines(id,return_id,purchase_item_id,lot_id,quantity_base) VALUES (?,?,?,?,?)',
        );
        for (const line of input.lines)
          insert.run(randomUUID(), id, line.purchaseItemId, line.lotId ?? null, line.quantityBase);
        recordAudit(this.db, actor, 'supplierReturns.createDraft', id);
        return { id, status: 'DRAFT' as const, revision: 1 };
      })
      .immediate();
  }
}
