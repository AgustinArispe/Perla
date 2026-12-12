import { z } from 'zod';
import { normalizeSearch } from '../domain/values';
import { MonthSchema } from './reports';
export const reportIds = z.enum([
  'today',
  'margin',
  'stock',
  'expiry',
  'balances',
  'expenses',
  'pending',
  'buy',
]);
export type ReportId = z.infer<typeof reportIds>;
export const reportRecipes: { id: ReportId; label: string; aliases: string[] }[] = [
  { id: 'today', label: '¿Cuánto vendí hoy?', aliases: ['ventas de hoy', 'ventas hoy'] },
  {
    id: 'margin',
    label: '¿Qué productos dejan más margen?',
    aliases: ['ranking de margen', 'margen por producto', 'ranking de margen por porcentaje'],
  },
  {
    id: 'stock',
    label: '¿Qué me falta reponer?',
    aliases: ['qué falta reponer', 'faltantes de stock'],
  },
  {
    id: 'expiry',
    label: '¿Qué mercadería vence pronto?',
    aliases: ['qué lotes vencen esta semana', 'próximos vencimientos de lotes'],
  },
  {
    id: 'balances',
    label: '¿Cuánto me deben y cuánto debo?',
    aliases: ['saldos a cobrar y pagar', 'cuánto me deben', 'cuánto debo'],
  },
  {
    id: 'expenses',
    label: '¿En qué gasté más?',
    aliases: ['gastos por categoría', 'en qué gasté más este mes'],
  },
  {
    id: 'pending',
    label: '¿Qué pedidos están pendientes?',
    aliases: ['pedidos pendientes', 'qué pedidos faltan entregar'],
  },
  {
    id: 'buy',
    label: '¿Dónde conviene comprar esta lista?',
    aliases: [
      'comparar cotizaciones de proveedores',
      'dónde conviene comprar',
      'qué proveedor conviene',
    ],
  },
];
export function purchaseText(question: string) {
  return /^¿?donde (?:me )?conviene comprar\s*:?\s+(\d.+?)\??$/i.exec(
    normalizeSearch(question),
  )?.[1];
}
export type ShoppingItem = { productId: string; name: string; unit: 'KG' | 'UNIT'; value: string };
export function reportFor(question: string) {
  if (purchaseText(question)) return 'buy';
  const clean = (v: string) =>
    normalizeSearch(v)
      .replace(/[¿?!.]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  return (
    reportRecipes.find((r) => [r.label, ...r.aliases].some((s) => clean(s) === clean(question)))
      ?.id ?? null
  );
}
export const reportQuery = z
  .strictObject({
    recipe: reportIds,
    month: MonthSchema,
    locationId: z.uuid().optional(),
    percent: z.boolean().optional(),
    list: z.string().min(1).max(180).optional(),
  })
  .refine(
    (q) =>
      (!q.percent || q.recipe === 'margin') &&
      (!q.locationId || q.recipe === 'stock') &&
      (!q.list || q.recipe === 'buy'),
    'El filtro no corresponde a la receta.',
  );
export type ReportQuery = z.infer<typeof reportQuery>;
export type RecipeReport = {
  values?: number[];
  items?: ShoppingItem[];
  source: string;
  note: string;
  headers: string[];
  rows: string[][];
  locations?: { id: string; name: string }[];
  locationId?: string;
};
