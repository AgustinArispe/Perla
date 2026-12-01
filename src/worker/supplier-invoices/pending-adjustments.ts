import type Database from 'better-sqlite3';

/** Las revisiones manuales no aplican la diferencia y no cierran el ajuste. */
export function countPendingSupplierCostAdjustments(
  db: Database.Database,
  through?: string,
): number {
  const exists = db
    .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_invoices'")
    .get();
  if (!exists) return 0;
  const dateClause = through ? 'AND i.business_date<=?' : '';
  const query = db.prepare(`SELECT COUNT(*) n FROM (
    SELECT l.id FROM supplier_invoice_lines l
    JOIN supplier_invoices i ON i.id=l.invoice_id
    JOIN invoice_receipt_allocations a ON a.invoice_line_id=l.id
    JOIN purchase_items p ON p.id=a.purchase_item_id
    LEFT JOIN supplier_invoice_period_adjustments pa ON pa.invoice_line_id=l.id ${through ? 'AND pa.business_date<=?' : ''}
    WHERE i.status='POSTED' ${dateClause}
      AND pa.invoice_line_id IS NULL
    GROUP BY l.id HAVING SUM(a.amount_cents) <> SUM(CASE WHEN p.unit='UNIT'
      THEN a.quantity_base*p.unit_cost_cents
      ELSE (a.quantity_base*p.unit_cost_cents+500)/1000 END)
  )`);
  const row = (through ? query.get(through, through) : query.get()) as { n: number };
  return row.n;
}
