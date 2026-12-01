import { parentPort, workerData } from 'node:worker_threads';
import Database from 'better-sqlite3';
import { writeStreamingExcel } from './excel-stream-writer';
import { snapshotProducts } from './product-export-snapshot';
import { snapshotSales } from './sales-export-snapshot';
import { selectExportRows } from './export-selection';

type Input = {
  databasePath: string;
  filename: string;
  ids: string[];
  salesFilters?: {
    fromDate?: string;
    toDate?: string;
    status?: string;
    statuses?: string[];
    businessUnitId?: string;
  };
  selection?: string[];
};
const { databasePath, filename, ids, salesFilters, selection } = workerData as Input;

async function run() {
  const db = new Database(databasePath, { readonly: true, fileMustExist: true, timeout: 5000 });
  try {
    db.pragma('query_only = ON');
    if (salesFilters) {
      const { business, sales: allSales } = snapshotSales(db, salesFilters);
      db.close();
      const columns = [
        'number|Venta',
        'businessUnitName|Unidad operativa',
        'businessDate|Fecha|date',
        'status|Estado',
        'subtotalCents|Subtotal (ARS)|money',
        'discountCents|Descuento (ARS)|money',
        'totalCents|Total (ARS)|money',
      ];
      const sales =
        selectExportRows([{ name: 'Ventas', columns, rows: allSales }], 'sales', selection)[0]
          ?.rows ?? [];
      function* salesRows() {
        for (const sale of sales)
          yield [
            sale.number,
            sale.businessUnitName,
            new Date(sale.businessDate + 'T12:00:00Z'),
            sale.status === 'COMPLETED' ? 'Completada' : 'Anulada',
            sale.subtotalCents / 100,
            sale.discountCents / 100,
            sale.totalCents / 100,
          ];
      }
      const money = '"$" #,##0.00;[Red]-"$" #,##0.00';
      await writeStreamingExcel(
        filename,
        'Ventas',
        [
          { header: 'Venta', width: 24 },
          { header: 'Unidad operativa', width: 24 },
          { header: 'Fecha', width: 22, numFmt: 'dd/mm/yyyy' },
          { header: 'Estado', width: 24 },
          { header: 'Subtotal (ARS)', width: 22, numFmt: money },
          { header: 'Descuento (ARS)', width: 22, numFmt: money },
          { header: 'Total (ARS)', width: 22, numFmt: money },
        ],
        salesRows(),
        {
          title: 'Ventas',
          scope: `Desde: ${salesFilters.fromDate ?? 'sin límite'} · Hasta: ${salesFilters.toDate ?? 'sin límite'} · Estado: ${salesFilters.statuses?.join(', ') ?? salesFilters.status ?? 'ALL'} · Unidad: ${salesFilters.businessUnitId ?? 'todas'}`,
          count: sales.length,
          business,
          generated: new Date().toLocaleString('es-AR', {
            timeZone: 'America/Argentina/Buenos_Aires',
          }),
        },
      );
      parentPort!.postMessage({ ok: true });
      return;
    }
    const { business, products } = snapshotProducts(db, ids);
    db.close();
    function* rows() {
      for (const p of products) {
        yield [
          p.name,
          p.sku,
          p.barcode,
          p.internal_barcode,
          p.category,
          p.brand,
          p.price_cents / 100,
          p.sale_unit === 'KG' ? 'Kilogramo' : 'Unidad',
          p.active ? 'Activo' : 'Inactivo',
        ];
      }
    }
    await writeStreamingExcel(
      filename,
      'Productos',
      [
        { header: 'Producto', width: 42 },
        { header: 'Código interno', width: 24 },
        { header: 'Código de barras', width: 24, numFmt: '@' },
        { header: 'Código generado', width: 24, numFmt: '@' },
        { header: 'Categoría', width: 24 },
        { header: 'Marca', width: 24 },
        { header: 'Precio (ARS)', width: 22, numFmt: '"$" #,##0.00;[Red]-"$" #,##0.00' },
        { header: 'Venta por', width: 24 },
        { header: 'Estado', width: 24 },
      ],
      rows(),
      {
        title: 'Productos',
        scope: 'Productos elegidos en el catálogo, entre búsquedas y páginas',
        count: ids.length,
        business,
        generated: new Date().toLocaleString('es-AR', {
          timeZone: 'America/Argentina/Buenos_Aires',
        }),
      },
    );
    parentPort!.postMessage({ ok: true });
  } catch {
    if (db.open && db.inTransaction) db.exec('ROLLBACK');
    parentPort!.postMessage({ ok: false });
  } finally {
    if (db.open) db.close();
  }
}
void run();
