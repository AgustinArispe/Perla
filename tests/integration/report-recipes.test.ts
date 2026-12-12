import { randomUUID as id } from 'node:crypto';
import { describe, it, expect, afterAll } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { formatMoney } from '../../src/domain/values';
import { formatStock } from '../../src/domain/inventory';
import { MonthlyReports } from '../../src/worker/reports/queries';
import { readRecipe, recipeAccess } from '../../src/worker/reports/assistant-recipes';
import {
  reportFor,
  reportQuery,
  reportRecipes,
  type ReportId,
} from '../../src/shared/report-recipes';
import { ControlService } from '../../src/worker/control/service';
import type { SuggestionPage } from '../../src/shared/replenishment';
import type { User } from '../../src/shared/auth';

describe('Recetas operativas del piloto', () => {
  const db = openDatabase(':memory:'),
    boss = new AuthService(db).bootstrap({
      name: 'Jefa',
      username: 'jefa',
      password: 'Prueba-Perla-2026!',
    }).user;
  const pid = id(),
    sale = id(),
    lot = id(),
    doc = id(),
    line = id(),
    now = new Date('2026-12-11T15:00:00Z'),
    month = '2026-12',
    date = '2026-12-11';
  const locationId = (
    db.prepare('SELECT id FROM locations WHERE is_default=1').get() as { id: string }
  ).id;
  const control = new ControlService(db);
  db.exec(
    "UPDATE business_features SET enabled=1,mode='ACTIVE' WHERE feature_key IN ('MONTHLY_DASHBOARD','STOCK_CONTROL','REPLENISHMENT','SUPPLIERS_PURCHASES','COSTS_MARGIN','CUSTOMER_ORDERS','LOTS','EXPENSES','CUSTOMER_CREDIT')",
  );
  db.prepare(
    "INSERT INTO products(id,sku,name,search_name,sale_unit,price_cents,active,track_stock,min_stock_base,revision,created_at_utc,updated_at_utc) VALUES(?,?,'Papa','papa','UNIT',200,1,1,10,1,'now','now')",
  ).run(pid, pid);
  db.prepare(
    "INSERT INTO sales(id,number,checkout_key,payload_hash,status,created_at_utc,business_date,local_month,subtotal_cents,discount_cents,total_cents,discount_json) VALUES(?,1,?,'h','COMPLETED',?,?,?,600,0,600,'{}')",
  ).run(sale, id(), date, date, month);
  db.prepare(
    "INSERT INTO commercial_documents(id,kind,status,operation_key,payload_hash,created_at_utc,actor_id) VALUES(?,'ORDER','PARTIAL',?,'h',?,?)",
  ).run(doc, id(), date, boss.id);
  db.prepare(
    "INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents) VALUES(?,?,1,?,'Papa','UNIT',7,200)",
  ).run(line, doc, pid);
  db.prepare(
    "INSERT INTO sale_items(id,sale_id,line_id,position,product_id,sku,name,unit,unit_price_cents,quantity_base,gross_cents,discount_cents,net_cents,cost_cents,commercial_line_id) VALUES(?,?,?,1,?,?,'Papa','UNIT',200,3,600,0,600,240,?)",
  ).run(id(), sale, id(), pid, pid, line);
  db.prepare(
    "INSERT INTO inventory_lots(id,product_id,code,expires_on,status,quantity_base,revision,created_at_utc,updated_at_utc) VALUES(?,?,'L1',?,'ACTIVE',8,1,'now','now')",
  ).run(lot, pid, date);
  db.prepare(
    'INSERT INTO location_lot_balances(location_id,lot_id,quantity_base,revision) VALUES(?,?,8,1)',
  ).run(locationId, lot);
  for (const [day, category, n] of [
    [date, 'Fletes', 400],
    [date, 'Fletes', 200],
    [date, 'Luz', 300],
    ['2026-11-30', 'Luz', 1500],
  ] as const) {
    db.prepare(
      "INSERT INTO expenses(id,operation_key,payload_hash,business_date,category,description,amount_cents,balance_cents,due_on,status,actor_user_id,actor_name,created_at_utc) VALUES(?,?,'h',?,?,?, ?,?,?,'POSTED',?,'Jefa',?)",
    ).run(id(), id(), day, category, category, n, n, day, boss.id, day);
  }
  afterAll(() => db.close());
  const run = (recipe: ReportId, user: User = boss) =>
    readRecipe(db, user, () => true, { recipe, month }, now);
  it('resuelve el catálogo y exige receta, ámbito y permisos habilitados', () => {
    for (const r of reportRecipes) {
      expect(reportFor(r.label)).toBe(r.id);
      for (const alias of r.aliases) expect(reportFor(alias)).toBe(r.id);
      for (const role of ['SELLER', 'SUPERVISOR'] as const)
        expect(() => run(r.id, { ...boss, role })).toThrow(/perfil/);
      expect(() => readRecipe(db, boss, () => false, { recipe: r.id, month }, now)).toThrow(
        /perfil/,
      );
    }
    expect(recipeAccess(boss, () => true)).toHaveLength(8);
    expect(recipeAccess({ ...boss, role: 'CONSULTANT', locationIds: [id()] }, () => true)).toEqual(
      [],
    );
    expect(
      recipeAccess(
        { ...boss, role: 'CONSULTANT', businessUnitId: null },
        (k) => k !== 'BUSINESS_UNITS',
      ),
    ).toEqual(['today', 'margin', 'expenses']);
    expect(reportFor('ventas de hoy por un cliente específico')).toBeNull();
    expect(reportQuery.safeParse({ recipe: 'expenses', month, sql: 'otro' }).success).toBe(false);
  });
  it('ventas y margen coinciden con Resultados y devuelven cobertura', () => {
    const reports = new MonthlyReports(db),
      native = reports.compare({ preset: 'TODAY' }, now).current;
    expect(run('today').rows).toEqual([
      ['Ventas netas', formatMoney(native.netCents)],
      ['Operaciones', '1'],
      ['Devoluciones confirmadas', formatMoney(0)],
      ['Ticket promedio', formatMoney(native.averageCents)],
    ]);
    const row = reports.month(month, now).profitability.products[0]!;
    expect(run('margin').rows[0]).toEqual([
      row.name,
      formatMoney(row.grossMarginCents),
      '60,00 %',
      '100 %',
    ]);
    expect(
      readRecipe(db, boss, () => true, { recipe: 'margin', month, percent: true }, now).rows,
    ).toEqual(run('margin').rows);
  });
  it('reposición y vencimientos usan las cantidades del módulo de stock', () => {
    const native = control.execute(
      {
        area: 'replenishment',
        action: 'suggest',
        input: { locationId, onlyNeeded: true, asOf: date },
      },
      boss,
    ) as SuggestionPage;
    expect(run('stock')).toMatchObject({
      locationId,
      rows: [[native.items[0]!.name, 'Sin conteo', formatStock(10, 'UNIT'), 'A revisar']],
    });
    expect(run('expiry').rows).toMatchObject([
      ['Papa · L1', expect.any(String), date, formatStock(8, 'UNIT'), 'Activo'],
    ]);
    expect(() =>
      readRecipe(db, boss, () => true, { recipe: 'stock', month, locationId: id() }, now),
    ).toThrow(/ubicación/);
  });
  it('gastos respetan imputación y agenda incluye saldos fuera del mes', () => {
    expect(run('expenses').rows).toEqual([
      ['Fletes', formatMoney(600), '2'],
      ['Luz', formatMoney(300), '1'],
    ]);
    const native = control.execute(
      { area: 'operations', action: 'agenda', input: { limit: 20 } },
      boss,
    ) as { summary: { payableCents: number } };
    expect(run('balances').note).toContain('A pagar ' + formatMoney(native.summary.payableCents));
    expect(native.summary.payableCents).toBe(2400);
    expect(run('balances').rows).toHaveLength(4);
  });
  it('pedidos descuenta entregas y compras abre el comparador sin escribir', () => {
    expect(run('pending').rows).toEqual([
      ['Sin cliente', doc.slice(0, 8), 'Papa', formatStock(4, 'UNIT'), date],
    ]);
    expect(
      readRecipe(db, boss, () => true, { recipe: 'buy', month, list: '2 unidades de Papa' }, now)
        .items,
    ).toEqual([{ productId: pid, name: 'Papa', unit: 'UNIT', value: '2' }]);
    expect(() =>
      readRecipe(db, boss, () => true, { recipe: 'buy', month, list: '2 kg de Papa' }, now),
    ).toThrow(/unidad/);
    expect(reportFor('¿Dónde conviene comprar 2 unidades de Papa?')).toBe('buy');
    expect(run('buy').source).toContain('Comparación de proveedores');
    expect(db.prepare('SELECT COUNT(*) n FROM replenishment_orders').get()).toEqual({ n: 0 });
  });
});
