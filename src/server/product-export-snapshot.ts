import type Database from 'better-sqlite3';

export type ExportProduct = {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  internal_barcode: string | null;
  category: string | null;
  brand: string | null;
  price_cents: number;
  sale_unit: string;
  active: number;
};

// The request schema caps the selection at 5,000 IDs. Keep this bounded copy in
// memory so workbook generation does not pin the operational database's WAL.
export function snapshotProducts(
  db: Database.Database,
  ids: string[],
): { business: string; products: ExportProduct[] } {
  if (ids.length === 0 || ids.length > 5000 || new Set(ids).size !== ids.length)
    throw new Error('Selección inválida.');
  return db.transaction(() => {
    const business = (
      db.prepare('SELECT business_name FROM business_settings WHERE id=1').get() as {
        business_name: string;
      }
    ).business_name;
    const products: ExportProduct[] = [];
    const queries = new Map<number, Database.Statement<string[]>>();
    for (let start = 0; start < ids.length; start += 500) {
      const page = ids.slice(start, start + 500);
      let query = queries.get(page.length);
      if (!query) {
        query = db.prepare(
          `SELECT p.id,p.name,p.sku,p.barcode,p.internal_barcode,p.category,b.name AS brand,p.price_cents,p.sale_unit,p.active FROM products p LEFT JOIN product_brands b ON b.id=p.brand_id WHERE p.id IN (${page.map(() => '?').join(',')})`,
        );
        queries.set(page.length, query);
      }
      const rows = query.all(...page) as ExportProduct[];
      const byId = new Map(rows.map((row) => [row.id, row]));
      for (const id of page) {
        const row = byId.get(id);
        if (!row) throw new Error('Un producto seleccionado ya no está disponible.');
        products.push(row);
      }
    }
    return { business, products };
  })();
}
