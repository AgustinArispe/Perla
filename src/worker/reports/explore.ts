import type Database from 'better-sqlite3';
import { normalizeSearch } from '../../domain/values';
import { PRIMARY_UNIT_ID } from '../../shared/business-units';
import {
  planSchema,
  shiftDay,
  type Plan,
  type Scope,
  type Summary,
  type Exploration,
} from '../../shared/exploration';
import { movementQuery } from './queries';

export function permitted(plan: Plan, scope: Scope) {
  return (
    (scope.margin || plan.measure !== 'margin') &&
    (scope.byLocation || (!plan.location && plan.group !== 'location'))
  );
}
type Movement = {
  sale_id: string;
  product_id: string;
  name: string;
  category_name: string | null;
  location_id: string | null;
  location: string | null;
  date: string;
  net: number;
  cost: number | null;
  returned: number;
};
function accumulator() {
  return {
    sales: new Set<string>(),
    refunds: new Set<string>(),
    value: 0,
    covered: 0,
    absolute: 0,
    missing: 0,
  };
}
type Bucket = ReturnType<typeof accumulator>;
function accumulate(b: Bucket, m: Movement, measure: Plan['measure']) {
  if (!m.returned) b.sales.add(m.sale_id);
  else b.refunds.add(m.sale_id);
  if (measure === 'net') b.value += m.net;
  if (measure === 'refunds' && m.returned) b.value -= m.net;
  if (measure === 'margin') {
    b.absolute += Math.abs(m.net);
    if (m.cost === null) b.missing++;
    else {
      b.covered += Math.abs(m.net);
      b.value += m.net - m.cost;
    }
  }
  if (![b.value, b.absolute, b.covered].every(Number.isSafeInteger)) throw Error('range');
}
function summary(b: Bucket, measure: Plan['measure']): Summary {
  return {
    value: measure === 'count' ? b.sales.size : b.value,
    count: b.sales.size,
    returns: b.refunds.size,
    missing: b.missing,
    coverage:
      measure === 'margin' && b.absolute
        ? Number((BigInt(b.covered) * 10000n) / BigInt(b.absolute)) / 100
        : null,
  };
}
function dimension(group: Plan['group'], m: Movement): [string, string] {
  switch (group) {
    case 'total':
      return ['total', 'Total'];
    case 'product':
      return [m.product_id, m.name];
    case 'category':
      return [m.category_name ?? 'Sin categoría', m.category_name ?? 'Sin categoría'];
    case 'location':
      return [m.location_id ?? '', m.location ?? 'Sin local'];
    case 'day':
      return [m.date, m.date];
    case 'week': {
      const monday = shiftDay(m.date, -((new Date(m.date).getUTCDay() + 6) % 7));
      return [monday, monday];
    }
  }
}
export function explore(db: Database.Database, raw: Plan, scope: Scope): Exploration {
  const plan = planSchema.parse(raw);
  if (!permitted(plan, scope)) throw Error('scope');
  const totals = [accumulator(), accumulator()] as const;
  const groups = new Map<string, { label: string; values: [Bucket, Bucket] }>();
  const locations = JSON.stringify(scope.locations);
  const product = normalizeSearch(plan.product),
    category = normalizeSearch(plan.category),
    location = normalizeSearch(plan.location);
  // One snapshot per page. Bound the authorized input before applying text filters
  // so an expensive request cannot hide behind a selective output filter.
  const movementRows =
    movementQuery(true, plan.measure === 'margin') +
    `
    SELECT m.product_id,m.name,m.category_name,m.location_id,l.name location,
      m.date,m.net,m.cost,m.returned,m.sale_id
    FROM movements m LEFT JOIN locations l ON l.id=m.location_id
    WHERE (? IS NULL OR coalesce(m.business_unit_id,?)=?)
      AND (?='[]' OR m.location_id IN (SELECT value FROM json_each(?)))`;
  const periods = plan.previous ? [plan.period, plan.previous] : [plan.period];
  const sql =
    periods
      .map((_, index) => 'SELECT ' + index + ' period,* FROM (' + movementRows + ')')
      .join(' UNION ALL ') + ' LIMIT 40001';
  const args = periods.flatMap(({ from, to }) => [
    from,
    to,
    from,
    to,
    scope.unit,
    PRIMARY_UNIT_ID,
    scope.unit,
    locations,
    locations,
  ]);
  const rowsRead = db.prepare(sql).iterate(...args) as Iterable<Movement & { period: 0 | 1 }>;
  let read = 0;
  for (const row of rowsRead) {
    if (++read > 40000) throw Error('limit');
    if (product && !normalizeSearch(row.name).includes(product)) continue;
    if (category && normalizeSearch(row.category_name ?? 'Sin categoría') !== category) continue;
    if (location && normalizeSearch(row.location ?? 'Sin local') !== location) continue;
    const index = row.period;
    const [key, label] = dimension(plan.group, row);
    let group = groups.get(key);
    if (!group) {
      group = { label, values: [accumulator(), accumulator()] };
      groups.set(key, group);
    }
    if (groups.size > 5000) throw Error('limit');
    if (label > group.label) group.label = label;
    accumulate(group.values[index], row, plan.measure);
    accumulate(totals[index], row, plan.measure);
  }
  const render = (label: string, values: readonly [Bucket, Bucket]) => ({
    label,
    current: summary(values[0], plan.measure),
    previous: plan.previous ? summary(values[1], plan.measure) : null,
  });
  const rows = Array.from(groups, ([key, g]) => ({
    ...render(g.label, g.values),
    ...(plan.group === 'product' && !scope.unit && !scope.locations.length
      ? { productId: key }
      : {}),
  })).filter(
    (r) =>
      r.current.count >= plan.minimum &&
      (!r.previous || r.previous.count >= plan.minimum) &&
      (plan.order !== 'down' || r.current.value < r.previous!.value) &&
      (plan.order !== 'up' || r.current.value > r.previous!.value),
  );
  const score = (row: (typeof rows)[number]) =>
    ['up', 'down'].includes(plan.order)
      ? row.current.value - row.previous!.value
      : row.current.value;
  rows.sort(
    (a, b) =>
      (plan.order === 'date'
        ? 0
        : (['low', 'down'].includes(plan.order) ? 1 : -1) * (score(a) - score(b))) ||
      a.label.localeCompare(b.label, 'es'),
  );
  return {
    rows: rows.slice(0, plan.limit),
    groups: rows.length,
    total: render('Total del período filtrado', totals),
    generated: new Date().toISOString(),
  };
}
