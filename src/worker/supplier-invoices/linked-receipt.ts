import type Database from 'better-sqlite3';
import { LinkedSupplierReceiptSchema } from '../../shared/supplier-invoices';
import { DomainError } from '../../shared/errors';
import type { User } from '../../shared/auth';
import type { PurchaseService } from '../purchases/service';
import type { SupplierInvoiceService } from './service';
import { operationHash } from '../operations/cash';

export function receiveForSupplierInvoices(
  db: Database.Database,
  purchases: PurchaseService,
  invoices: SupplierInvoiceService,
  raw: unknown,
  actor: User,
) {
  if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
    throw new DomainError('FORBIDDEN', 'No tenés permiso para recibir facturas vinculadas.');
  const input = LinkedSupplierReceiptSchema.parse(raw);
  const { allocations, ...receipt } = input;
  const hash = operationHash(input);
  const key = `supplierInvoice.receive:${input.receiptKey}`;
  return db
    .transaction(() => {
      const previous = db
        .prepare(
          "SELECT payload_hash,result_json FROM operation_results WHERE scope='CONTROL' AND operation_key=?",
        )
        .get(key) as { payload_hash: string; result_json: string } | undefined;
      if (previous) {
        if (previous.payload_hash !== hash)
          throw new DomainError(
            'IDEMPOTENCY_CONFLICT',
            'La recepción corresponde a otra operación.',
          );
        return purchases.detail((JSON.parse(previous.result_json) as { id: string }).id);
      }
      if (purchases.findByReceiptKey(input.receiptKey))
        throw new DomainError('IDEMPOTENCY_CONFLICT', 'La clave ya corresponde a otra recepción.');
      for (const line of receipt.lines) {
        const total = allocations
          .filter((item) => item.lineId === line.lineId)
          .reduce((sum, item) => sum + item.quantityBase, 0);
        if (total !== line.quantityBase)
          throw new DomainError(
            'VALIDATION',
            'Cada renglón recibido debe estar completamente vinculado.',
          );
      }
      if (allocations.some((item) => !receipt.lines.some((line) => line.lineId === item.lineId)))
        throw new DomainError('VALIDATION', 'La conciliación contiene un renglón desconocido.');
      const received = purchases.receive(receipt, actor, 'RECEIPT_ONLY');
      const rows = db
        .prepare('SELECT id,line_id FROM purchase_items WHERE purchase_id=?')
        .all(received.id) as { id: string; line_id: string }[];
      const byLine = new Map(rows.map((row) => [row.line_id, row.id]));
      invoices.match(
        {
          operationKey: input.receiptKey,
          allocations: allocations.map((item) => ({
            invoiceLineId: item.invoiceLineId,
            receiptLineId: byLine.get(item.lineId)!,
            quantityBase: item.quantityBase,
            amountCents: item.amountCents,
          })),
        },
        actor,
      );
      db.prepare(
        "INSERT INTO operation_results(scope,operation_key,payload_hash,result_json,created_at_utc) VALUES ('CONTROL',?,?,?,?)",
      ).run(key, hash, JSON.stringify({ id: received.id }), new Date().toISOString());
      return received;
    })
    .immediate();
}
