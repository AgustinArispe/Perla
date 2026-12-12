import { z } from 'zod';
import { irisHistory } from './iris-history';
import { normalizeSearch } from '../domain/values';
export const measures = {
  net: 'Ventas netas',
  count: 'Operaciones',
  refunds: 'Devoluciones en pesos',
  margin: 'Margen conocido',
};
export const dimensions = {
  total: 'Total',
  product: 'Producto',
  category: 'Rubro',
  location: 'Local',
  day: 'Día',
  week: 'Semana desde el lunes',
};
export const orders = {
  high: 'Mayor valor',
  low: 'Menor valor',
  up: 'Mayor aumento en importe o cantidad',
  down: 'Mayor caída en importe o cantidad',
  date: 'Fecha ascendente',
};
const date = z.iso.date();
export const periodSchema = z.strictObject({ from: date, to: date });
export const planFields = z.strictObject({
  version: z.literal(1),
  period: periodSchema,
  previous: periodSchema.nullable(),
  measure: z.enum(['net', 'count', 'refunds', 'margin']),
  group: z.enum(['total', 'product', 'category', 'location', 'day', 'week']),
  order: z.enum(['high', 'low', 'up', 'down', 'date']),
  product: z.string().trim().max(120),
  category: z.string().trim().max(120),
  location: z.string().trim().max(120),
  minimum: z.number().int().min(0).max(100000),
  limit: z.number().int().min(1).max(100),
});
export type Plan = z.infer<typeof planFields>;
export function days(p: Plan['period']) {
  return (Date.parse(p.to) - Date.parse(p.from)) / 86400000 + 1;
}
export const planSchema = planFields
  .refine(
    (p) =>
      [p.period, p.previous].every(
        (d) => !d || (days(d) >= 1 && days(d) <= 366 && d.from >= '1000-01-01'),
      ),
    'Elegí entre 1 y 366 días por período.',
  )
  .refine(
    (p) => p.previous || !['up', 'down'].includes(p.order),
    'Para ordenar por diferencia elegí un período de comparación.',
  )
  .refine(
    (p) => p.order !== 'date' || ['day', 'week'].includes(p.group),
    'El orden cronológico requiere días o semanas.',
  )
  .refine(
    (p) => !p.previous || !['day', 'week'].includes(p.group),
    'Para comparar períodos elegí total, producto, rubro o local.',
  );
export const exploreRequest = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('run'), plan: planSchema, cursor: z.uuid().nullable() }),
  z.strictObject({
    action: z.literal('prepare'),
    text: z.string().trim().min(1).max(600),
    history: irisHistory.optional(),
    plan: planSchema,
  }),
  z.strictObject({ action: z.literal('access') }),
]);
export const suggestion = z.strictObject({
  question: z.string().max(300),
  plan: planFields.nullable(),
});
export type Scope = {
  id: string;
  revision: number;
  features: number;
  unit: string | null;
  locations: string[];
  margin: boolean;
  byLocation: boolean;
};
export type Summary = {
  value: number;
  count: number;
  returns: number;
  coverage: number | null;
  missing: number;
};
export type ReportRow = {
  productId?: string;
  label: string;
  current: Summary;
  previous: Summary | null;
};
export type Exploration = {
  rows: ReportRow[];
  groups: number;
  total: ReportRow;
  generated: string;
};
export type Page = Exploration & { cursor: string | null; scope: string };
export function initialPlan(period: Plan['period']): Plan {
  return {
    version: 1,
    period,
    previous: null,
    measure: 'net',
    group: 'total',
    order: 'high',
    product: '',
    category: '',
    location: '',
    minimum: 0,
    limit: 25,
  };
}
export function shiftDay(date: string, n: number) {
  return new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
}
export function localPlan(text: string, base: Plan, today: string): Plan | null {
  const q = normalizeSearch(text)
    .replace(/[¿?!.]/g, '')
    .replace(/\s+/g, ' ');
  if (/^(cuanto vendi|ventas(?: netas)?)( hoy| ayer)?$/.test(q)) {
    const day = q.endsWith('ayer') ? shiftDay(today, -1) : today;
    return {
      ...base,
      measure: 'net',
      group: 'total',
      order: 'high',
      period: / (hoy|ayer)$/.test(q) ? { from: day, to: day } : base.period,
    };
  }
  const group =
    /^(ventas(?: netas)?|margen|operaciones|devoluciones) por (producto|rubro|categoria|local|dia|semana)(?: (hoy|ayer))?$/.exec(
      q,
    );
  if (group) {
    const day = group[3] === 'ayer' ? shiftDay(today, -1) : today;
    const plan = { ...base, period: group[3] ? { from: day, to: day } : base.period };
    plan.group = (
      {
        producto: 'product',
        rubro: 'category',
        categoria: 'category',
        local: 'location',
        dia: 'day',
        semana: 'week',
      } as const
    )[group[2] as 'producto' | 'rubro' | 'categoria' | 'local' | 'dia' | 'semana'];
    plan.measure =
      group[1] === 'margen'
        ? 'margin'
        : group[1] === 'operaciones'
          ? 'count'
          : group[1] === 'devoluciones'
            ? 'refunds'
            : 'net';
    if (['day', 'week'].includes(plan.group)) plan.order = 'date';
    else if (plan.order === 'date') plan.order = 'high';
    return plan;
  }
  const top = /^(?:los |top )?(\d{1,3}) (primeros|productos|rubros|locales)$/.exec(q);
  if (top)
    return {
      ...base,
      limit: Number(top[1]),
      group:
        top[2] === 'productos'
          ? 'product'
          : top[2] === 'rubros'
            ? 'category'
            : top[2] === 'locales'
              ? 'location'
              : base.group,
    };
  if (q === 'comparar con el periodo anterior' && periodSchema.safeParse(base.period).success)
    return {
      ...base,
      previous: {
        from: shiftDay(base.period.from, -days(base.period)),
        to: shiftDay(base.period.from, -1),
      },
    };
  if (q.startsWith('solo local ')) return { ...base, location: text.trim().slice(11).trim() };
  return null;
}
