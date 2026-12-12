import type Database from 'better-sqlite3';
import { hasPermission } from '../../domain/permissions';
import { formatMoney, parseQuantity, quantityInput, normalizeSearch } from '../../domain/values';
import { formatStock } from '../../domain/inventory';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import type { FeatureKey } from '../../shared/features';
import {
  reportRecipes,
  type ReportQuery,
  type RecipeReport,
  type ReportId,
} from '../../shared/report-recipes';
import type { AgendaRow, ExpiryRow } from '../../shared/operational-control';
import type { SuggestionPage } from '../../shared/replenishment';
import { MonthlyReports, movementQuery } from './queries';
import { monthPeriods } from './month';
import { ControlService } from '../control/service';
import { CommercialOrderQueries } from '../commercial-orders/queries';

type Feature = (key: FeatureKey) => boolean;
export function recipeAccess(user: User, enabled: Feature) {
  if (
    !user.active ||
    !hasPermission(user.role, 'dashboard.monthly') ||
    !enabled('MONTHLY_DASHBOARD')
  )
    return [];
  const chief = user.role === 'OWNER' || user.role === 'ADMIN';
  const global =
    chief || (!enabled('BUSINESS_UNITS') && !user.businessUnitId && !user.locationIds?.length);
  const controls = hasPermission(user.role, 'control.execute');
  const offers =
    chief &&
    controls &&
    enabled('STOCK_CONTROL') &&
    enabled('REPLENISHMENT') &&
    enabled('SUPPLIERS_PURCHASES');
  const criteria: Record<ReportId, boolean> = {
    today: global && hasPermission(user.role, 'dashboard.compare'),
    margin: global && enabled('COSTS_MARGIN'),
    expenses: global && enabled('EXPENSES') && hasPermission(user.role, 'expenses.list'),
    stock: chief && controls && enabled('STOCK_CONTROL') && enabled('REPLENISHMENT'),
    expiry: controls && enabled('LOTS') && enabled('STOCK_CONTROL'),
    balances:
      chief &&
      controls &&
      (enabled('CUSTOMER_CREDIT') || enabled('SUPPLIER_ACCOUNTS') || enabled('EXPENSES')),
    pending:
      global && hasPermission(user.role, 'commercialOrders.list') && enabled('CUSTOMER_ORDERS'),
    buy: offers,
  };
  return reportRecipes.filter((r) => criteria[r.id]).map((r) => r.id);
}
export function readRecipe(
  db: Database.Database,
  user: User,
  enabled: Feature,
  q: ReportQuery,
  now = new Date(),
): RecipeReport {
  if (!recipeAccess(user, enabled).includes(q.recipe))
    throw new DomainError('FORBIDDEN', 'Esta consulta no está disponible para tu perfil.');
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(now);
  const ops = new ControlService(db);
  const period = monthPeriods(q.month, now);
  const range = period.from + ' al ' + period.to;
  const report = (
    source: string,
    note: string,
    headers: string[],
    rows: string[][],
  ): RecipeReport => ({ source, note, headers, rows });
  const control = <T>(area: string, action: string, input: unknown) =>
    ops.execute({ area, action, input }, user) as T;
  if (q.recipe === 'today') {
    const result = new MonthlyReports(db).compare({ preset: 'TODAY' }, now).current;
    const refunds = db
      .prepare(
        "SELECT COALESCE(SUM(i.net_cents),0) cents FROM sale_return_items i JOIN sale_returns r ON r.id=i.return_id WHERE r.status='CONFIRMED' AND r.business_date=?",
      )
      .get(today) as { cents: number };
    return report(
      'Resultados · Ventas de hoy',
      today,
      ['Indicador', 'Valor'],
      [
        ['Ventas netas', formatMoney(result.netCents)],
        ['Operaciones', String(result.saleCount)],
        ['Devoluciones confirmadas', formatMoney(refunds.cents)],
        ['Ticket promedio', formatMoney(result.averageCents)],
      ],
    );
  }
  if (q.recipe === 'margin') {
    const ranked = db
      .prepare(
        movementQuery() +
          `
 SELECT product_id,MAX(name) name,SUM(CASE WHEN cost IS NOT NULL THEN net ELSE 0 END) coveredNetCents,
 SUM(CASE WHEN cost IS NOT NULL THEN net-cost ELSE 0 END) grossMarginCents,
 CAST(10000.0*SUM(CASE WHEN cost IS NOT NULL THEN ABS(net) ELSE 0 END)/SUM(ABS(net)) AS INTEGER) coverageBasisPoints
 FROM movements GROUP BY product_id HAVING coverageBasisPoints>0 ${q.percent ? 'AND coveredNetCents>0' : ''}
 ORDER BY ${q.percent ? '1.0*grossMarginCents/coveredNetCents' : 'grossMarginCents'} DESC,product_id LIMIT 20`,
      )
      .all(period.from, period.to, period.from, period.to) as {
      name: string;
      coveredNetCents: number;
      grossMarginCents: number;
      coverageBasisPoints: number;
    }[];
    return report(
      'Resultados · Margen por producto',
      range + ' · Hasta 20 productos con costo conocido. Porcentaje sobre la venta cubierta.',
      ['Producto', 'Margen conocido', 'Margen %', 'Cobertura'],
      ranked.map((r) => [
        r.name,
        formatMoney(r.grossMarginCents),
        r.coveredNetCents > 0
          ? ((100 * r.grossMarginCents) / r.coveredNetCents).toLocaleString('es-AR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }) + ' %'
          : 'Sin base',
        (r.coverageBasisPoints / 100).toLocaleString('es-AR') + ' %',
      ]),
    );
  }
  if (q.recipe === 'expenses') {
    const rows = db
      .prepare(
        "SELECT category,SUM(amount_cents) amount,COUNT(*) n FROM expenses WHERE status='POSTED' AND business_date BETWEEN ? AND ? GROUP BY category ORDER BY amount DESC,category LIMIT 20",
      )
      .all(period.from, period.to) as { category: string; amount: number; n: number }[];
    return {
      ...report(
        'Gastos · Fecha de imputación',
        range + ' · Hasta 20 categorías con gastos vigentes.',
        ['Categoría', 'Importe', 'Gastos'],
        rows.map((r) => [r.category, formatMoney(r.amount), String(r.n)]),
      ),
      values: rows.map((r) => r.amount),
    };
  }
  if (q.recipe === 'balances') {
    const r = control<{
      items: AgendaRow[];
      total: number;
      summary: { receivableCents: number; payableCents: number };
    }>('operations', 'agenda', { limit: 20 });
    return report(
      'Agenda · Compromisos abiertos',
      today +
        ' · A cobrar ' +
        formatMoney(r.summary.receivableCents) +
        ' · A pagar ' +
        formatMoney(r.summary.payableCents) +
        ' · ' +
        r.items.length +
        ' de ' +
        r.total +
        ' compromisos.',
      ['Contraparte', 'Tipo', 'Vencimiento', 'Saldo'],
      r.items.map((p) => [
        p.name,
        p.kind === 'CUSTOMER' ? 'Cliente' : p.kind === 'SUPPLIER' ? 'Proveedor' : 'Gasto',
        p.dueOn ?? 'Sin fecha',
        formatMoney(p.balanceCents),
      ]),
    );
  }
  if (q.recipe === 'expiry') {
    const r = control<{ items: ExpiryRow[]; total: number }>('operations', 'expiries', {
      bucket: 'WEEK',
      today,
      limit: 20,
    });
    return report(
      'Stock · Vencimientos',
      today + ' · Hasta el domingo inclusive · ' + r.items.length + ' de ' + r.total + ' lotes.',
      ['Producto y lote', 'Ubicación', 'Vence', 'Existencia', 'Estado'],
      r.items.map((l) => [
        l.productName + ' · ' + l.code,
        l.locationName,
        l.expiresOn ?? 'Sin fecha',
        formatStock(l.quantityBase, l.unit),
        l.status === 'ACTIVE' ? 'Activo' : l.status,
      ]),
    );
  }
  if (q.recipe === 'stock') {
    const locations = db
      .prepare('SELECT id,name FROM locations WHERE active ORDER BY is_default DESC,name')
      .all() as { id: string; name: string }[];
    const locationId = q.locationId ?? locations[0]?.id;
    if (!locationId || !locations.some((l) => l.id === locationId))
      throw new DomainError('VALIDATION', 'Elegí una ubicación activa.');
    const r = control<SuggestionPage>('replenishment', 'suggest', {
      locationId,
      onlyNeeded: true,
      asOf: today,
      limit: 20,
    });
    const mins = db
      .prepare(
        'SELECT id,min_stock_base minimum FROM products WHERE id IN (SELECT value FROM json_each(?))',
      )
      .all(JSON.stringify(r.items.map((i) => i.productId))) as { id: string; minimum: number }[];
    return {
      ...report(
        'Reposición · Sugerencias',
        today +
          ' · ' +
          r.items.length +
          ' de ' +
          r.total +
          ' sugerencias. Incluye los productos pendientes de conteo.',
        ['Producto', 'Disponible', 'Mínimo', 'Sugerido'],
        r.items.map((i) => [
          i.name,
          i.availableBase === null ? 'Sin conteo' : formatStock(i.availableBase, i.unit),
          formatStock(mins.find((m) => m.id === i.productId)!.minimum, i.unit),
          i.suggestedBase === null ? 'A revisar' : formatStock(i.suggestedBase, i.unit),
        ]),
      ),
      locations,
      locationId,
    };
  }
  if (q.recipe === 'pending') {
    const listed = new CommercialOrderQueries(db).list(
      { kind: 'ORDER', status: 'TO_DISPATCH', limit: 20 },
      user,
    );
    const ids = listed.items.map((x) => x.id);
    const lines = db
      .prepare(
        `SELECT d.id,(SELECT MAX(s.business_date) FROM sales s JOIN sale_items si ON si.sale_id=s.id JOIN commercial_lines c ON c.id=si.commercial_line_id WHERE c.document_id=d.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')) lastDelivery,l.product_name name,l.unit,l.quantity_base - coalesce((SELECT sum(i.quantity_base) FROM sale_items i JOIN sales s ON s.id=i.sale_id WHERE i.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) pending FROM commercial_documents d JOIN commercial_lines l ON l.document_id=d.id WHERE d.id IN (SELECT value FROM json_each(?)) ORDER BY d.created_at_utc DESC,d.id DESC,l.position`,
      )
      .all(JSON.stringify(ids)) as {
      id: string;
      name: string;
      unit: 'KG' | 'UNIT';
      pending: number;
      lastDelivery: string | null;
    }[];
    const remaining = lines.filter((l) => l.pending > 0);
    return report(
      'Pedidos de clientes · Para despachar',
      today +
        ' · Hasta 20 pedidos y 50 renglones. La ficha del PED no registra una fecha de entrega prevista.',
      ['Cliente', 'Pedido', 'Producto', 'Saldo a entregar', 'Última entrega'],
      remaining
        .slice(0, 50)
        .map((l) => [
          listed.items.find((x) => x.id === l.id)?.customerName ?? 'Sin cliente',
          l.id.slice(0, 8),
          l.name,
          formatStock(l.pending, l.unit),
          l.lastDelivery ?? 'Pendiente de primera entrega',
        ]),
    );
  }
  if (q.list) {
    const find = db.prepare(
      'SELECT id productId,name,sale_unit unit FROM products WHERE active AND track_stock AND (search_name=? OR sku=? COLLATE NOCASE) LIMIT 2',
    );
    const items = q.list.split(/;\s*|,\s+|\s+y\s+(?=\d)/i).map((part) => {
      const match = /^(\d+(?:,\d{1,3})?)\s*(kg|kilos?|unidades?|un\.?|u)\s+(?:de\s+)?(.+)$/i.exec(
        part.trim(),
      );
      if (!match)
        throw new DomainError(
          'VALIDATION',
          'Escribí cada cantidad y unidad, por ejemplo «2 kg de tomate y 3 unidades de pan».',
        );
      const unit = /^(kg|kilo)/i.test(match[2]!) ? 'KG' : 'UNIT';
      const rows = find.all(normalizeSearch(match[3]!), match[3]!) as {
        productId: string;
        name: string;
        unit: 'KG' | 'UNIT';
      }[];
      if (rows.length !== 1 || rows[0]!.unit !== unit)
        throw new DomainError(
          'VALIDATION',
          'Revisá el nombre o SKU y la unidad de ' +
            match[3] +
            '. También podés armar la lista en Compras.',
        );
      const base = parseQuantity(match[1]!, unit);
      if (base <= 0) throw new DomainError('VALIDATION', 'Indicá una cantidad positiva.');
      return { ...rows[0]!, value: quantityInput(base, unit) };
    });
    if (new Set(items.map((i) => i.productId)).size !== items.length)
      throw new DomainError('VALIDATION', 'Agrupá las cantidades repetidas del mismo producto.');
    return {
      ...report(
        'Compras · Comparación de proveedores',
        'Revisá la lista y elegí las cotizaciones para comparar por producto y compra completa.',
        ['Producto', 'Cantidad'],
        items.map((i) => [i.name, i.value + (i.unit === 'KG' ? ' kg' : ' u.')]),
      ),
      items,
    };
  }
  return report(
    'Compras · Comparación de proveedores',
    'Abrí la propuesta, ingresá tu lista y seleccioná las cotizaciones. Perla verifica stock, vigencia, cobertura y flete antes de comparar.',
    [],
    [],
  );
}
