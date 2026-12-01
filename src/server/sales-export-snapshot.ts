import type Database from 'better-sqlite3';
import { SalesSearchSchema } from '../shared/sales';
import { DomainError } from '../shared/errors';

export type SaleExportRow = {
  id: string;
  number: number;
  businessUnitName: string;
  businessDate: string;
  status: 'COMPLETED' | 'VOIDED';
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
};

export function snapshotSales(
  db: Database.Database,
  filters: {
    fromDate?: string;
    toDate?: string;
    status?: string;
    statuses?: string[];
    businessUnitId?: string;
  },
): { business: string; sales: SaleExportRow[] } {
  const { statuses, ...singleFilters } = filters;
  const input = SalesSearchSchema.parse({ ...singleFilters, limit: 100 });
  return db.transaction(() => {
    const business = (
      db.prepare('SELECT business_name FROM business_settings WHERE id=1').get() as {
        business_name: string;
      }
    ).business_name;
    const where = ["document_type='SALE'"];
    const args: string[] = [];
    if (input.fromDate) {
      where.push('business_date>=?');
      args.push(input.fromDate);
    }
    if (input.toDate) {
      where.push('business_date<=?');
      args.push(input.toDate);
    }
    if (statuses?.length) {
      where.push(`status IN (${statuses.map(() => '?').join(',')})`);
      args.push(...statuses);
    } else if (input.status !== 'ALL') {
      where.push('status=?');
      args.push(input.status);
    }
    if (input.businessUnitId) {
      where.push('business_unit_id=?');
      args.push(input.businessUnitId);
    }
    const sales = db
      .prepare(
        `SELECT id,number,business_unit_name AS businessUnitName,business_date AS businessDate,status,subtotal_cents AS subtotalCents,discount_cents AS discountCents,total_cents AS totalCents FROM sales WHERE ${where.join(' AND ')} ORDER BY number DESC LIMIT 50001`,
      )
      .all(...args) as SaleExportRow[];
    if (sales.length > 50000)
      throw new DomainError(
        'VALIDATION',
        'Hay más de 50.000 filas. Acotá los filtros para exportar.',
      );
    return { business, sales };
  })();
}
