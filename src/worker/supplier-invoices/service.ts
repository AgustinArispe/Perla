import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import { normalizeSupplierInvoiceNumber } from '../../domain/supplier-invoice-matching';
import { costForQuantity, costRateFromUnitCost } from '../../domain/costs';
import { DomainError } from '../../shared/errors';
import type { User } from '../../shared/auth';
import { operationHash } from '../operations/cash';
import { matchSupplierInvoiceLines } from './matching';
import { CostService } from '../costs/service';
import { PeriodLockService } from '../accounts/period-locks';
import { InstallmentService } from '../accounts/installments';
const currentBusinessDate = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
    new Date(),
  );
import {
  SupplierInvoiceCreateSchema,
  SupplierInvoiceMatchSchema,
  SupplierInvoiceCostReviewSchema,
  SupplierInvoiceInventoryValuationSchema,
  SupplierInvoicePeriodAdjustmentSchema,
  type SupplierInvoiceCreate,
  type SupplierInvoiceMatch,
} from '../../shared/supplier-invoices';

/** Preparación interna. No exponer hasta migrar y vincular cuentas, pagos y agenda. */
export class SupplierInvoiceService {
  constructor(private readonly db: Database.Database) {}

  recognizePeriodAdjustment(raw: unknown, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para imputar ajustes.');
    const input = SupplierInvoicePeriodAdjustmentSchema.parse(raw);
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare(
            'SELECT invoice_line_id,payload_hash,amount_cents,business_date FROM supplier_invoice_period_adjustments WHERE operation_key=?',
          )
          .get(input.operationKey) as
          | {
              invoice_line_id: string;
              payload_hash: string;
              amount_cents: number;
              business_date: string;
            }
          | undefined;
        if (replay) {
          if (replay.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otro ajuste.',
            );
          return {
            invoiceLineId: replay.invoice_line_id,
            amountCents: replay.amount_cents,
            businessDate: replay.business_date,
          };
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const valuation = this.db
          .prepare(
            `SELECT v.period_part_cents amount,i.business_date date,i.status FROM supplier_invoice_inventory_valuations v
        JOIN supplier_invoice_lines l ON l.id=v.invoice_line_id JOIN supplier_invoices i ON i.id=l.invoice_id WHERE v.invoice_line_id=?`,
          )
          .get(input.invoiceLineId) as { amount: number; date: string; status: string } | undefined;
        if (!valuation || valuation.status !== 'POSTED')
          throw new DomainError('VALIDATION', 'La línea debe tener una valoración confirmada.');
        if (input.businessDate < valuation.date)
          throw new DomainError('VALIDATION', 'La fecha no puede ser anterior a la factura.');
        if (
          this.db
            .prepare('SELECT 1 FROM supplier_invoice_period_adjustments WHERE invoice_line_id=?')
            .get(input.invoiceLineId)
        )
          throw new DomainError('VALIDATION', 'El ajuste del período ya fue imputado.');
        const now = new Date().toISOString();
        this.db
          .prepare(
            'INSERT INTO supplier_invoice_period_adjustments(invoice_line_id,business_date,amount_cents,operation_key,payload_hash,reason,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?)',
          )
          .run(
            input.invoiceLineId,
            input.businessDate,
            valuation.amount,
            input.operationKey,
            hash,
            input.reason,
            actor.id,
            now,
          );
        this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.periodAdjustment','SUPPLIER_INVOICE_LINE',?,'{}',?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceLineId,
            JSON.stringify({ amountCents: valuation.amount, businessDate: input.businessDate }),
            input.reason,
            actor.id,
            actor.name,
            now,
          );
        return {
          invoiceLineId: input.invoiceLineId,
          amountCents: valuation.amount,
          businessDate: input.businessDate,
        };
      })
      .immediate();
  }

  pendingInventoryGroup(productId: string) {
    const rows = this.db
      .prepare(
        `SELECT l.id invoiceLineId, i.id invoiceId, i.number invoiceNumber,
      SUM(a.amount_cents)-SUM(CASE WHEN p.unit='UNIT' THEN a.quantity_base*p.unit_cost_cents ELSE (a.quantity_base*p.unit_cost_cents+500)/1000 END) differenceCents,
      EXISTS(SELECT 1 FROM audit_events e WHERE e.event_type='DETAIL' AND e.operation='supplierInvoices.costReview' AND e.entity_type='SUPPLIER_INVOICE_LINE' AND e.entity_id=l.id) reviewed
      FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id
      JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id JOIN purchase_items p ON p.id=a.purchase_item_id
      LEFT JOIN supplier_invoice_inventory_valuations v ON v.invoice_line_id=l.id
      WHERE l.product_id=? AND i.status='POSTED' AND v.invoice_line_id IS NULL
      GROUP BY l.id HAVING differenceCents<>0 ORDER BY i.business_date,i.number,l.position LIMIT 101`,
      )
      .all(productId) as {
      invoiceLineId: string;
      invoiceId: string;
      invoiceNumber: number;
      differenceCents: number;
      reviewed: number;
    }[];
    return {
      items: rows.slice(0, 100).map((row) => ({ ...row, reviewed: Boolean(row.reviewed) })),
      hasMore: rows.length > 100,
    };
  }

  /** Valora juntas todas las diferencias pendientes de un producto, sin imputar el período. */
  settleInventoryGroup(
    raw: {
      operationKey: string;
      productId: string;
      lines: { invoiceLineId: string; expectedDifferenceCents: number }[];
      expectedStockRevision: number;
      expectedCostRevision: number;
      confirmedInventoryValueCents: number;
      reason: string;
    },
    actor: User,
  ) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para valorar existencias.');
    const input = z
      .object({
        operationKey: z.string().min(1).max(120),
        productId: z.string().min(1),
        lines: z
          .array(
            z.object({
              invoiceLineId: z.string().min(1),
              expectedDifferenceCents: z.number().int().safe(),
            }),
          )
          .min(1)
          .max(100),
        expectedStockRevision: z.number().int().nonnegative(),
        expectedCostRevision: z.number().int().nonnegative(),
        confirmedInventoryValueCents: z.number().int().nonnegative().safe(),
        reason: z.string().trim().min(3).max(240),
      })
      .parse(raw);
    const key = `supplierInvoice.inventoryGroup:${input.operationKey}`;
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (replay) {
          if (replay.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otra valoración.',
            );
          return JSON.parse(replay.result_json) as { productId: string; valued: number };
        }
        new PeriodLockService(this.db).assertOpen(currentBusinessDate());
        const current = new CostService(this.db).get(input.productId);
        if ((current?.revision ?? 0) !== input.expectedCostRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El costo cambió. Actualizá antes de valorar.',
          );
        const pending = this.db
          .prepare(
            `SELECT l.id FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id
        JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id JOIN purchase_items p ON p.id=a.purchase_item_id
        LEFT JOIN supplier_invoice_inventory_valuations v ON v.invoice_line_id=l.id
        WHERE l.product_id=? AND i.status='POSTED' AND v.invoice_line_id IS NULL
        GROUP BY l.id HAVING SUM(a.amount_cents)<>SUM(CASE WHEN p.unit='UNIT' THEN a.quantity_base*p.unit_cost_cents ELSE (a.quantity_base*p.unit_cost_cents+500)/1000 END)`,
          )
          .all(input.productId) as { id: string }[];
        const supplied = new Set(input.lines.map((line) => line.invoiceLineId));
        if (
          supplied.size !== input.lines.length ||
          pending.length !== supplied.size ||
          pending.some((line) => !supplied.has(line.id))
        )
          throw new DomainError(
            'REVISION_CONFLICT',
            'Las diferencias pendientes cambiaron. Actualizá la selección.',
          );
        for (const line of input.lines) {
          const revision = new CostService(this.db).get(input.productId)?.revision ?? 0;
          this.settleInventoryValueInternal(
            {
              ...line,
              operationKey: randomUUID(),
              expectedStockRevision: input.expectedStockRevision,
              expectedCostRevision: revision,
              confirmedInventoryValueCents: input.confirmedInventoryValueCents,
              reason: input.reason,
            },
            actor,
            true,
          );
        }
        const result = { productId: input.productId, valued: input.lines.length };
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), new Date().toISOString());
        return result;
      })
      .immediate();
  }

  /** Valora existencias declaradas; no imputa automáticamente diferencias al resultado. */
  settleInventoryValue(
    raw: {
      operationKey: string;
      invoiceLineId: string;
      expectedDifferenceCents: number;
      expectedStockRevision: number;
      expectedCostRevision: number;
      confirmedInventoryValueCents: number;
      reason: string;
    },
    actor: User,
  ) {
    return this.settleInventoryValueInternal(raw, actor, false);
  }

  private settleInventoryValueInternal(
    raw: {
      operationKey: string;
      invoiceLineId: string;
      expectedDifferenceCents: number;
      expectedStockRevision: number;
      expectedCostRevision: number;
      confirmedInventoryValueCents: number;
      reason: string;
    },
    actor: User,
    grouped: boolean,
  ) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para valorar existencias.');
    const input = SupplierInvoiceInventoryValuationSchema.parse(raw);
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const existing = this.db
          .prepare(
            'SELECT invoice_line_id,payload_hash FROM supplier_invoice_inventory_valuations WHERE operation_key=?',
          )
          .get(input.operationKey) as { invoice_line_id: string; payload_hash: string } | undefined;
        if (existing) {
          if (existing.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otra valoración.',
            );
          return {
            invoiceLineId: existing.invoice_line_id,
            status: 'INVENTORY_VALUED_PERIOD_PENDING' as const,
          };
        }
        new PeriodLockService(this.db).assertOpen(currentBusinessDate());
        if (
          this.db
            .prepare('SELECT 1 FROM supplier_invoice_inventory_valuations WHERE invoice_line_id=?')
            .get(input.invoiceLineId)
        )
          throw new DomainError('VALIDATION', 'La valoración de esta línea ya fue confirmada.');
        const meta = this.db
          .prepare(
            "SELECT l.invoice_id,l.position,l.product_id FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id WHERE l.id=? AND i.status='POSTED'",
          )
          .get(input.invoiceLineId) as
          { invoice_id: string; position: number; product_id: string | null } | undefined;
        if (!meta?.product_id)
          throw new DomainError('VALIDATION', 'La línea no identifica un producto vigente.');
        const line = this.detail(meta.invoice_id, meta.position - 1).lines.find(
          (item) => item.id === input.invoiceLineId,
        );
        if (
          !line ||
          line.costAdjustment !== 'REVIEWED_UNAPPLIED' ||
          !line.costReview ||
          line.differenceCents !== input.expectedDifferenceCents
        )
          throw new DomainError(
            'REVISION_CONFLICT',
            'La diferencia o su revisión cambió. Actualizá antes de valorar.',
          );
        const balance = this.db
          .prepare('SELECT quantity_base,revision FROM inventory_balances WHERE product_id=?')
          .get(meta.product_id) as { quantity_base: number; revision: number } | undefined;
        if (!balance || balance.revision !== input.expectedStockRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El stock cambió. Actualizá antes de valorar.',
          );
        if (
          balance.quantity_base < 0 ||
          (balance.quantity_base === 0) !== (input.confirmedInventoryValueCents === 0)
        )
          throw new DomainError(
            'VALIDATION',
            'El valor confirmado debe corresponder al stock disponible.',
          );
        const cost = new CostService(this.db).get(meta.product_id);
        if ((cost?.revision ?? 0) !== input.expectedCostRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El costo cambió. Actualizá antes de valorar.',
          );
        const other = this.db
          .prepare(
            `SELECT 1 FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id
        JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id JOIN purchase_items p ON p.id=a.purchase_item_id
        LEFT JOIN supplier_invoice_inventory_valuations v ON v.invoice_line_id=l.id
        WHERE l.product_id=? AND l.id<>? AND i.status='POSTED' AND v.invoice_line_id IS NULL
        GROUP BY l.id HAVING SUM(a.amount_cents)<>SUM(CASE WHEN p.unit='UNIT' THEN a.quantity_base*p.unit_cost_cents ELSE (a.quantity_base*p.unit_cost_cents+500)/1000 END) LIMIT 1`,
          )
          .get(meta.product_id, input.invoiceLineId);
        if (other && !grouped)
          throw new DomainError(
            'VALIDATION',
            'Hay otras diferencias de este producto pendientes de valorar.',
          );
        let rate: number | null = null;
        if (balance.quantity_base > 0) {
          rate = Number(
            (BigInt(input.confirmedInventoryValueCents) * 1_000_000n +
              BigInt(balance.quantity_base) / 2n) /
              BigInt(balance.quantity_base),
          );
          if (!Number.isSafeInteger(rate) || rate <= 0)
            throw new DomainError(
              'VALIDATION',
              'El valor confirmado no puede expresarse con la precisión disponible.',
            );
        }
        const now = new Date().toISOString();
        this.db
          .prepare(
            `INSERT INTO supplier_invoice_inventory_valuations(invoice_line_id,product_id,difference_cents,inventory_part_cents,period_part_cents,stock_quantity_base,stock_revision,confirmed_inventory_value_cents,resulting_rate_micros,operation_key,payload_hash,reason,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          )
          .run(
            input.invoiceLineId,
            meta.product_id,
            line.differenceCents,
            line.costReview.inventoryCents,
            line.costReview.periodCents,
            balance.quantity_base,
            balance.revision,
            input.confirmedInventoryValueCents,
            rate,
            input.operationKey,
            hash,
            input.reason,
            actor.id,
            now,
          );
        if (rate !== null) {
          const last = this.db
            .prepare(
              'SELECT COALESCE(MAX(after_revision),0) n FROM product_cost_events WHERE product_id=?',
            )
            .get(meta.product_id) as { n: number };
          const revision = Math.max(last.n, cost?.revision ?? 0) + 1;
          this.db
            .prepare(
              `UPDATE products SET cost_method='WEIGHTED_AVERAGE',cost_rate_micros_per_base=?,cost_covered_quantity_base=?,cost_revision=?,cost_effective_at_utc=?,cost_actor_user_id=?,cost_actor_name=? WHERE id=?`,
            )
            .run(rate, balance.quantity_base, revision, now, actor.id, actor.name, meta.product_id);
        }
        this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.inventoryValuation','SUPPLIER_INVOICE_LINE',?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceLineId,
            JSON.stringify({ cost }),
            JSON.stringify({
              stockQuantityBase: balance.quantity_base,
              valueCents: input.confirmedInventoryValueCents,
              rate,
              periodCents: line.costReview.periodCents,
            }),
            input.reason,
            actor.id,
            actor.name,
            now,
          );
        return {
          invoiceLineId: input.invoiceLineId,
          status: 'INVENTORY_VALUED_PERIOD_PENDING' as const,
        };
      })
      .immediate();
  }

  /** Registra el reparto declarado sin modificar valores históricos ni fingir cobertura. */
  recordCostReview(
    raw: {
      operationKey: string;
      invoiceLineId: string;
      expectedDifferenceCents: number;
      inventoryCents: number;
      periodCents: number;
      reason: string;
    },
    actor: User,
  ) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para revisar costos.');
    const input = SupplierInvoiceCostReviewSchema.parse(raw);
    const key = `supplierInvoice.costReview:${input.operationKey}`;
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (replay) {
          if (replay.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otra revisión.',
            );
          return JSON.parse(replay.result_json) as {
            invoiceLineId: string;
            status: 'REVIEWED_UNAPPLIED';
          };
        }
        const meta = this.db
          .prepare(
            'SELECT l.invoice_id,l.position,i.status FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id WHERE l.id=?',
          )
          .get(input.invoiceLineId) as
          { invoice_id: string; position: number; status: string } | undefined;
        if (!meta) throw new DomainError('NOT_FOUND', 'No se encontró la línea de factura.');
        if (
          this.db
            .prepare('SELECT 1 FROM supplier_invoice_inventory_valuations WHERE invoice_line_id=?')
            .get(input.invoiceLineId)
        )
          throw new DomainError(
            'VALIDATION',
            'La valoración ya fue confirmada y no se puede modificar la revisión.',
          );
        const invoice = this.detail(meta.invoice_id, meta.position - 1);
        const line = invoice.lines.find((item) => item.id === input.invoiceLineId);
        if (
          meta.status !== 'POSTED' ||
          !line ||
          line.matchedBase !== line.quantityBase ||
          !['PENDING', 'REVIEWED_UNAPPLIED'].includes(line.costAdjustment)
        )
          throw new DomainError(
            'VALIDATION',
            'La línea debe estar totalmente conciliada y tener una diferencia pendiente.',
          );
        if (line.differenceCents !== input.expectedDifferenceCents)
          throw new DomainError(
            'REVISION_CONFLICT',
            'La diferencia cambió. Actualizá antes de revisar.',
          );
        if (
          input.inventoryCents + input.periodCents !== line.differenceCents ||
          Math.sign(input.inventoryCents) * Math.sign(line.differenceCents) < 0 ||
          Math.sign(input.periodCents) * Math.sign(line.differenceCents) < 0
        )
          throw new DomainError(
            'VALIDATION',
            'El reparto debe sumar la diferencia y conservar su signo.',
          );
        const result = {
          invoiceLineId: input.invoiceLineId,
          status: 'REVIEWED_UNAPPLIED' as const,
        };
        const now = new Date().toISOString();
        this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.costReview','SUPPLIER_INVOICE_LINE',?,'{}',?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceLineId,
            JSON.stringify({
              differenceCents: line.differenceCents,
              inventoryCents: input.inventoryCents,
              periodCents: input.periodCents,
              reason: input.reason,
              status: result.status,
            }),
            input.reason,
            actor.id,
            actor.name,
            now,
          );
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now);
        return result;
      })
      .immediate();
  }

  match(raw: SupplierInvoiceMatch, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para conciliar facturas.');
    const input = SupplierInvoiceMatchSchema.parse(raw);
    const key = `supplierInvoice.match:${input.operationKey}`;
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (replay) {
          if (replay.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otra conciliación.',
            );
          return JSON.parse(replay.result_json) as { matched: number };
        }
        const lineIds = JSON.stringify(
          input.allocations.map((allocation) => allocation.invoiceLineId),
        );
        const receiptIds = JSON.stringify(
          input.allocations.map((allocation) => allocation.receiptLineId),
        );
        const dates = this.db
          .prepare(
            `SELECT i.business_date date FROM supplier_invoices i
          JOIN supplier_invoice_lines l ON l.invoice_id=i.id WHERE l.id IN (SELECT value FROM json_each(?))
          UNION SELECT p.business_date date FROM purchases p JOIN purchase_items l ON l.purchase_id=p.id
          WHERE l.id IN (SELECT value FROM json_each(?))`,
          )
          .all(lineIds, receiptIds) as { date: string }[];
        const lock = new PeriodLockService(this.db);
        for (const row of dates) lock.assertOpen(row.date);
        matchSupplierInvoiceLines(this.db, input.allocations);
        this.invalidateUncertainCosts(input.allocations, actor);
        const result = { matched: input.allocations.length };
        const now = new Date().toISOString();
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now);
        this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.match','SUPPLIER_INVOICE_LINE',?,'{}',?,'Conciliación',?,?,?)",
          )
          .run(
            randomUUID(),
            input.allocations[0]!.invoiceLineId,
            JSON.stringify(input.allocations),
            actor.id,
            actor.name,
            now,
          );
        return result;
      })
      .immediate();
  }

  private invalidateUncertainCosts(
    allocations: SupplierInvoiceMatch['allocations'],
    actor: User,
  ): void {
    const receiptIds = [...new Set(allocations.map((allocation) => allocation.receiptLineId))];
    const rows = this.db
      .prepare(
        `SELECT id,product_id productId,unit,unit_cost_cents unitCostCents
      FROM purchase_items WHERE id IN (${receiptIds.map(() => '?').join(',')})`,
      )
      .all(...receiptIds) as {
      id: string;
      productId: string;
      unit: 'UNIT' | 'KG';
      unitCostCents: number;
    }[];
    const receipts = new Map(rows.map((row) => [row.id, row]));
    const costs = new CostService(this.db);
    const affected = new Set<string>();
    for (const allocation of allocations) {
      const receipt = receipts.get(allocation.receiptLineId);
      if (!receipt) throw new DomainError('NOT_FOUND', 'No se encontró la recepción.');
      const provisional = costForQuantity(
        allocation.quantityBase,
        costRateFromUnitCost(receipt.unit, receipt.unitCostCents),
      );
      if (allocation.amountCents !== provisional) affected.add(receipt.productId);
    }
    for (const productId of affected)
      costs.invalidateForSupplierInvoiceDifference(productId, actor);
  }

  detail(invoiceId: string, afterPosition = -1) {
    const id = z.string().min(1).parse(invoiceId);
    const cursor = z.number().int().min(-1).parse(afterPosition);
    const invoice = this.db
      .prepare(
        'SELECT id,number,supplier_id supplierId,business_date businessDate,external_type externalType,external_number externalNumber,total_cents totalCents,balance_cents balanceCents,due_on dueOn,due_revision dueRevision,status FROM supplier_invoices WHERE id=?',
      )
      .get(id) as Record<string, unknown> | undefined;
    if (!invoice) throw new DomainError('NOT_FOUND', 'No se encontró la factura.');
    const lines = this.db
      .prepare(
        `SELECT l.id,l.position,l.product_id productId,p.name productName,p.sale_unit productUnit,l.quantity_base quantityBase,l.amount_cents amountCents,COALESCE(SUM(a.quantity_base),0) matchedBase,COALESCE(SUM(a.amount_cents),0) matchedCents,(SELECT e.after_json FROM audit_events e WHERE e.event_type='DETAIL' AND e.operation='supplierInvoices.costReview' AND e.entity_type='SUPPLIER_INVOICE_LINE' AND e.entity_id=l.id ORDER BY e.rowid DESC LIMIT 1) costReviewJson, EXISTS(SELECT 1 FROM supplier_invoice_inventory_valuations v WHERE v.invoice_line_id=l.id) inventoryValued, EXISTS(SELECT 1 FROM supplier_invoice_period_adjustments pa WHERE pa.invoice_line_id=l.id) periodRecognized FROM supplier_invoice_lines l LEFT JOIN products p ON p.id=l.product_id LEFT JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id WHERE l.invoice_id=? AND l.position>? GROUP BY l.id ORDER BY l.position LIMIT 101`,
      )
      .all(id, cursor) as {
      id: string;
      position: number;
      productId: string | null;
      productName: string | null;
      productUnit: 'UNIT' | 'KG' | null;
      quantityBase: number;
      amountCents: number;
      matchedBase: number;
      matchedCents: number;
      costReviewJson: string | null;
      inventoryValued: number;
      periodRecognized: number;
    }[];
    const page = lines.slice(0, 100);
    const matches = page.length
      ? (this.db
          .prepare(
            `SELECT a.invoice_line_id lineId,a.quantity_base quantityBase,
          p.unit,p.unit_cost_cents unitCostCents FROM invoice_receipt_allocations a
          JOIN purchase_items p ON p.id=a.purchase_item_id
          WHERE a.invoice_line_id IN (${page.map(() => '?').join(',')})`,
          )
          .all(...page.map((line) => line.id)) as {
          lineId: string;
          quantityBase: number;
          unit: 'UNIT' | 'KG';
          unitCostCents: number;
        }[])
      : [];
    const provisional = new Map<string, number>();
    for (const match of matches) {
      const amount = costForQuantity(
        match.quantityBase,
        costRateFromUnitCost(match.unit, match.unitCostCents),
      );
      provisional.set(match.lineId, (provisional.get(match.lineId) ?? 0) + amount);
    }
    return {
      ...invoice,
      lines: page.map((line) => {
        const provisionalCents = provisional.get(line.id) ?? 0;
        const costReview = line.costReviewJson
          ? (JSON.parse(line.costReviewJson) as {
              differenceCents: number;
              inventoryCents: number;
              periodCents: number;
              reason: string;
            })
          : null;
        const validReview =
          costReview?.differenceCents === line.matchedCents - provisionalCents ? costReview : null;
        return {
          ...line,
          costReview: validReview,
          provisionalCents,
          differenceCents: line.matchedCents - provisionalCents,
          provisionalBasis: 'PER_ALLOCATION_ROUNDED' as const,
          costAdjustment: line.periodRecognized
            ? 'APPLIED'
            : line.inventoryValued
              ? 'INVENTORY_VALUED_PERIOD_PENDING'
              : validReview
                ? 'REVIEWED_UNAPPLIED'
                : line.matchedBase === 0
                  ? 'NOT_MATCHED'
                  : line.matchedCents === provisionalCents
                    ? 'NOT_REQUIRED'
                    : 'PENDING',
        };
      }),
      nextPosition: lines.length > 100 ? page.at(-1)!.position : null,
    };
  }

  list(raw: {
    status?: 'OPEN'|'PAID'|'REVERSED'|undefined;
    supplierId?: string | undefined;
    cursor?: number | undefined;
    limit?: number | undefined;
  }) {
    const input = z
      .object({
        status:z.enum(['OPEN','PAID','REVERSED']).optional(),
        supplierId: z.string().min(1).optional(),
        cursor: z.number().int().positive().optional(),
        limit: z.number().int().min(1).max(100).default(50),
      })
      .parse(raw);
    const where: string[] = [];
    const args: (string | number)[] = [];
    if(input.status==='REVERSED') where.push("status='REVERSED'");
    if(input.status==='PAID') where.push("status='POSTED' AND balance_cents=0");
    if(input.status==='OPEN') where.push("status='POSTED' AND balance_cents>0");
    if (input.supplierId) {
      where.push('supplier_id=?');
      args.push(input.supplierId);
    }
    if (input.cursor) {
      where.push('number<?');
      args.push(input.cursor);
    }
    args.push(input.limit + 1);
    const rows = this.db
      .prepare(
        `SELECT id,number,supplier_id supplierId,business_date businessDate,external_type externalType,external_number externalNumber,total_cents totalCents,balance_cents balanceCents,due_on dueOn,due_revision dueRevision,status FROM supplier_invoices ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY number DESC LIMIT ?`,
      )
      .all(...args) as {
      id: string;
      number: number;
      supplierId: string;
      businessDate: string;
      externalType: string | null;
      externalNumber: string | null;
      totalCents: number;
      balanceCents: number;
      dueOn: string | null;
      dueRevision: number;
      status: 'POSTED' | 'REVERSED';
    }[];
    const items = rows.slice(0, input.limit);
    return { items, nextCursor: rows.length > input.limit ? items.at(-1)!.number : null };
  }

  reverse(raw: { invoiceId: string; operationKey: string; reason: string }, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para anular facturas.');
    const input = z
      .object({
        invoiceId: z.string().min(1),
        operationKey: z.uuid(),
        reason: z.string().trim().min(3).max(240),
      })
      .parse(raw);
    const key = `supplierInvoice.reverse:${input.operationKey}`;
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare(
            "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
          )
          .get(key) as { payload_hash: string; result_json: string } | undefined;
        if (replay) {
          if (replay.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación corresponde a otro comprobante.',
            );
          return JSON.parse(replay.result_json) as { id: string; status: 'REVERSED' };
        }
        const invoice = this.db
          .prepare(
            'SELECT total_cents,balance_cents,status,legacy_purchase_id,business_date FROM supplier_invoices WHERE id=?',
          )
          .get(input.invoiceId) as
          | {
              total_cents: number;
              balance_cents: number;
              status: string;
              legacy_purchase_id: string | null;
              business_date: string;
            }
          | undefined;
        if (!invoice) throw new DomainError('NOT_FOUND', 'No se encontró la factura.');
        new PeriodLockService(this.db).assertOpen(invoice.business_date);
        if (invoice.status !== 'POSTED')
          throw new DomainError('VALIDATION', 'La factura ya está anulada.');
        if (invoice.legacy_purchase_id)
          throw new DomainError('VALIDATION', 'Anulá la compra desde su comprobante original.');
        if (invoice.balance_cents !== invoice.total_cents)
          throw new DomainError('VALIDATION', 'La factura tiene pagos aplicados.');
        if (
          this.db
            .prepare(
              'SELECT 1 FROM invoice_receipt_allocations a JOIN supplier_invoice_lines l ON l.id=a.invoice_line_id WHERE l.invoice_id=? LIMIT 1',
            )
            .get(input.invoiceId)
        )
          throw new DomainError('VALIDATION', 'La factura tiene recepciones conciliadas.');
        this.db
          .prepare("UPDATE supplier_invoices SET status='REVERSED',balance_cents=0 WHERE id=?")
          .run(input.invoiceId);
        if (
          this.db
            .prepare(
              "SELECT 1 FROM sqlite_master WHERE type='table' AND name='installment_adjustments'",
            )
            .get()
        )
          new InstallmentService(this.db).reduceDebtWithinTransaction(
            'INVOICE_VOID',
            input.invoiceId,
            invoice.balance_cents,
          );
        const result = { id: input.invoiceId, status: 'REVERSED' as const };
        const now = new Date().toISOString();
        this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,revision,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.reverse','SUPPLIER_INVOICE',?,?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceId,
            JSON.stringify({ status: 'POSTED', balanceCents: invoice.balance_cents }),
            JSON.stringify(result),
            input.reason,
            1,
            actor.id,
            actor.name,
            now,
          );
        this.db
          .prepare(
            "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
          )
          .run(key, hash, JSON.stringify(result), now);
        return result;
      })
      .immediate();
  }

  assertReceiptCancelable(purchaseId: string): void {
    const match = this.db
      .prepare(
        `SELECT 1 FROM invoice_receipt_allocations a
      JOIN purchase_items pi ON pi.id=a.purchase_item_id
      JOIN supplier_invoice_lines il ON il.id=a.invoice_line_id
      JOIN supplier_invoices i ON i.id=il.invoice_id
      WHERE pi.purchase_id=? AND i.status='POSTED'
        AND (i.legacy_purchase_id IS NULL OR i.legacy_purchase_id<>?) LIMIT 1`,
      )
      .get(purchaseId, purchaseId);
    if (match)
      throw new DomainError(
        'VALIDATION',
        'La recepción está vinculada a una factura. Resolvela antes de anular.',
      );
  }

  setDueDate(
    raw: {
      invoiceId: string;
      expectedRevision: number;
      expectedBalanceCents: number;
      dueOn: string | null;
      reason: string;
    },
    actor: User,
  ) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para acordar esta fecha.');
    const input = z
      .object({
        invoiceId: z.string().min(1),
        expectedRevision: z.number().int().positive(),
        expectedBalanceCents: z.number().int().positive(),
        dueOn: z.iso.date().nullable(),
        reason: z.string().trim().min(3).max(240),
      })
      .parse(raw);
    return this.db
      .transaction(() => {
        const invoice = this.db
          .prepare(
            "SELECT balance_cents,due_on,due_revision FROM supplier_invoices WHERE id=? AND status='POSTED'",
          )
          .get(input.invoiceId) as
          { balance_cents: number; due_on: string | null; due_revision: number } | undefined;
        if (!invoice) throw new DomainError('NOT_FOUND', 'No se encontró la factura.');
        if (
          invoice.balance_cents !== input.expectedBalanceCents ||
          invoice.due_revision !== input.expectedRevision
        )
          throw new DomainError('REVISION_CONFLICT', 'La obligación cambió. Recargá la cuenta.');
        const revision = invoice.due_revision + 1;
        this.db
          .prepare('UPDATE supplier_invoices SET due_on=?,due_revision=? WHERE id=?')
          .run(input.dueOn, revision, input.invoiceId);
        this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,revision,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.dueDate','SUPPLIER_INVOICE',?,?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            input.invoiceId,
            JSON.stringify({ dueOn: invoice.due_on }),
            JSON.stringify({ dueOn: input.dueOn }),
            input.reason,
            revision,
            actor.id,
            actor.name,
            new Date().toISOString(),
          );
        return { revision };
      })
      .immediate();
  }

  create(raw: SupplierInvoiceCreate, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para registrar facturas.');
    const value = SupplierInvoiceCreateSchema.parse(raw);
    const input = {
      ...value,
      externalType: value.externalType.toUpperCase(),
      externalNumber: normalizeSupplierInvoiceNumber(value.externalNumber),
    };
    if (
      input.lines &&
      input.lines.reduce((sum, line) => sum + line.amountCents, 0) !== input.amountCents
    )
      throw new DomainError('VALIDATION', 'El total no coincide con las líneas de la factura.');
    const hash = operationHash(input);
    return this.db
      .transaction(() => {
        const existing = this.db
          .prepare(
            'SELECT id,payload_hash,total_cents FROM supplier_invoices WHERE operation_key=?',
          )
          .get(input.operationKey) as
          { id: string; payload_hash: string; total_cents: number } | undefined;
        if (existing) {
          if (existing.payload_hash !== hash)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación ya corresponde a otra factura.',
            );
          return { id: existing.id, balanceCents: existing.total_cents };
        }
        const mode = this.db
          .prepare("SELECT mode FROM business_features WHERE feature_key='PURCHASE_INVOICING'")
          .get() as { mode: string } | undefined;
        if (
          mode?.mode === 'CLOSING' &&
          (!input.lines ||
            input.lines.some(
              (line) =>
                !line.productId ||
                !line.receipts?.length ||
                line.receipts.reduce((sum, receipt) => sum + receipt.quantityBase, 0) !==
                  line.quantityBase ||
                line.receipts.reduce((sum, receipt) => sum + receipt.amountCents, 0) !==
                  line.amountCents,
            ))
        )
          throw new DomainError(
            'VALIDATION',
            'En cierre cada línea debe vincularse completamente a recepciones pendientes.',
          );
        if (mode?.mode === 'CLOSING') {
          const separateReceipt = this.db.prepare(
            "SELECT 1 FROM purchase_items i JOIN purchases p ON p.id=i.purchase_id WHERE i.id=? AND p.receipt_only=1 AND p.status='RECEIVED'",
          );
          if (
            input.lines!.some((line) =>
              line.receipts!.some((receipt) => !separateReceipt.get(receipt.receiptLineId)),
            )
          )
            throw new DomainError(
              'VALIDATION',
              'En cierre solo se admiten recepciones separadas pendientes.',
            );
        }
        new PeriodLockService(this.db).assertOpen(input.businessDate);
        const supplier = this.db
          .prepare('SELECT id FROM parties WHERE id=? AND is_supplier=1 AND active=1')
          .get(input.supplierId);
        if (!supplier) throw new DomainError('NOT_FOUND', 'No se encontró el proveedor activo.');
        const duplicate = this.db
          .prepare(
            'SELECT id FROM supplier_invoices WHERE supplier_id=? AND external_type=? AND external_number=?',
          )
          .get(input.supplierId, input.externalType, input.externalNumber);
        if (duplicate)
          throw new DomainError('VALIDATION', 'La factura ya está registrada para este proveedor.');
        const id = randomUUID();
        const number = (
          this.db.prepare('SELECT COALESCE(MAX(number),0)+1 n FROM supplier_invoices').get() as {
            n: number;
          }
        ).n;
        this.db
          .prepare(
            "INSERT INTO supplier_invoices(id,number,supplier_id,external_type,external_number,business_date,due_on,total_cents,balance_cents,status,operation_key,payload_hash,actor_user_id,created_at_utc) VALUES (?,?,?,?,?,?,?,?,?,'POSTED',?,?,?,?)",
          )
          .run(
            id,
            number,
            input.supplierId,
            input.externalType,
            input.externalNumber,
            input.businessDate,
            input.dueOn ?? null,
            input.amountCents,
            input.amountCents,
            input.operationKey,
            hash,
            actor.id,
            new Date().toISOString(),
          );
        if (input.lines) {
          const insert = this.db.prepare(
            'INSERT INTO supplier_invoice_lines(id,invoice_id,position,product_id,quantity_base,amount_cents) VALUES (?,?,?,?,?,?)',
          );
          const matches: {
            invoiceLineId: string;
            receiptLineId: string;
            quantityBase: number;
            amountCents: number;
          }[] = [];
          for (const [position, line] of input.lines.entries()) {
            const lineId = randomUUID();
            insert.run(lineId, id, position, line.productId, line.quantityBase, line.amountCents);
            for (const receipt of line.receipts ?? [])
              matches.push({ invoiceLineId: lineId, ...receipt });
          }
          if (matches.length) {
            matchSupplierInvoiceLines(this.db, matches);
            this.invalidateUncertainCosts(matches, actor);
          }
        }
        this.db
          .prepare(
            "INSERT INTO audit_events(id,event_type,operation,entity_type,entity_id,before_json,after_json,reason,revision,actor_user_id,actor_name,created_at_utc) VALUES (?,'DETAIL','supplierInvoices.create','SUPPLIER_INVOICE',?,'{}',?,'Registro de factura',1,?,?,?)",
          )
          .run(
            randomUUID(),
            id,
            JSON.stringify({ supplierId: input.supplierId, totalCents: input.amountCents }),
            actor.id,
            actor.name,
            new Date().toISOString(),
          );
        return { id, balanceCents: input.amountCents };
      })
      .immediate();
  }
}
