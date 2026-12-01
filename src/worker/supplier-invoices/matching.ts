import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { validateInvoiceReceiptBatch } from '../../domain/supplier-invoice-matching';
import { DomainError } from '../../shared/errors';

type Allocation = {
  invoiceLineId: string;
  receiptLineId: string;
  quantityBase: number;
  amountCents: number;
};

/** Se invoca desde el comando autorizado y con una operación idempotente externa. */
export function matchSupplierInvoiceLines(
  db: Database.Database,
  allocations: readonly Allocation[],
): void {
  if (!db.inTransaction) throw new Error('La conciliación requiere una transacción.');
  if (allocations.length < 1 || allocations.length > 100)
    throw new DomainError('VALIDATION', 'Cantidad de imputaciones inválida.');
  const invoiceIds = [...new Set(allocations.map((a) => a.invoiceLineId))];
  const receiptIds = [...new Set(allocations.map((a) => a.receiptLineId))];
  const invoiceQuery = db.prepare(`SELECT l.id, i.supplier_id supplierId, l.product_id productId,
    l.quantity_base quantityBase, COALESCE(SUM(a.quantity_base),0) matchedBase,
    l.amount_cents amountCents, COALESCE(SUM(a.amount_cents),0) matchedCents
    FROM supplier_invoice_lines l JOIN supplier_invoices i ON i.id=l.invoice_id
    LEFT JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id
    WHERE l.id IN (${invoiceIds.map(() => '?').join(',')}) AND i.status='POSTED' AND l.product_id IS NOT NULL GROUP BY l.id`);
  const receiptQuery =
    db.prepare(`SELECT l.id, p.supplier_id supplierId, l.product_id productId, p.receipt_only receiptOnly,
    l.quantity_base quantityBase, COALESCE(SUM(a.quantity_base),0) matchedBase
    FROM purchase_items l JOIN purchases p ON p.id=l.purchase_id
    LEFT JOIN invoice_receipt_allocations a ON a.purchase_item_id=l.id
    WHERE l.id IN (${receiptIds.map(() => '?').join(',')}) AND p.status='RECEIVED' GROUP BY l.id`);
  type Row = {
    id: string;
    supplierId: string;
    productId: string;
    quantityBase: number;
    matchedBase: number;
    amountCents?: number;
    matchedCents?: number;
    receiptOnly?: number;
  };
  const invoices = invoiceQuery.all(...invoiceIds) as Row[];
  const receipts = receiptQuery.all(...receiptIds) as Row[];
  if (invoices.length !== invoiceIds.length || receipts.length !== receiptIds.length)
    throw new DomainError('VALIDATION', 'No se encontró una línea vigente para conciliar.');
  if (receipts.some((receipt) => receipt.receiptOnly !== 1))
    throw new DomainError('VALIDATION', 'La conciliación requiere una recepción separada.');
  let quantities: ReturnType<typeof validateInvoiceReceiptBatch>;
  try {
    quantities = validateInvoiceReceiptBatch(invoices, receipts, allocations);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    throw new DomainError('VALIDATION', error.message);
  }
  const moneyRemaining = new Map(
    invoices.map((row) => [row.id, row.amountCents! - row.matchedCents!]),
  );
  const insert = db.prepare(`INSERT INTO invoice_receipt_allocations
    (id,invoice_line_id,purchase_item_id,quantity_base,amount_cents) VALUES (?,?,?,?,?)`);
  for (const a of allocations) {
    if (!Number.isSafeInteger(a.amountCents) || a.amountCents < 0)
      throw new DomainError('VALIDATION', 'El importe de conciliación no es válido.');
    const remaining = moneyRemaining.get(a.invoiceLineId)!;
    if (a.amountCents > remaining) throw new DomainError('VALIDATION', 'El importe supera el saldo de la factura.');
    moneyRemaining.set(a.invoiceLineId, remaining - a.amountCents);
  }
  for (const [id, remaining] of moneyRemaining)
    if (quantities.invoiceRemaining[id] === 0 && remaining !== 0)
      throw new DomainError('VALIDATION', 'El importe conciliado no coincide con el total de la línea.');
  for (const a of allocations)
    insert.run(randomUUID(), a.invoiceLineId, a.receiptLineId, a.quantityBase, a.amountCents);
}
