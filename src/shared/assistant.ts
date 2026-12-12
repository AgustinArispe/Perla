import { z } from 'zod';
import { irisHistory } from './iris';
export const AssistantSettings = z.strictObject({
  metrics: z.boolean(),
  exploration: z.boolean().default(true),
  quotes: z.boolean(),
  orc: z.boolean().default(true),
  ped: z.boolean().default(true),
  rem: z.boolean().default(true),
  offerImport:z.boolean().default(true),
  external: z.boolean(),
  perMinute: z.number().int().min(1).max(10),
  revision: z.number().int().nonnegative(),
});
export type AssistantStatus = z.infer<typeof AssistantSettings> & {
  configured: boolean;
  reserved: number;
  limit: number;
  canManage: boolean;
  feedback?: { accepted: number; correction: number };
};
import { normalizeSearch } from '../domain/values';

export const recipes = [
  {
    id: 'profit',
    label: '¿Cuánto gané?',
    match: /\b(gane|ganancia|resultado operativo|rentabilidad)\b/,
  },
  { id: 'sales', label: '¿Cuánto vendí?', match: /\b(vendi|ventas|facture)\b/ },
  {
    id: 'compare',
    label: 'Comparar ventas',
    match: /\b(compara|comparar|comparacion|contra|versus|vs)\b/,
  },
] as const;
export type Metric = (typeof recipes)[number]['id'];
export function metricFor(text: string): Metric | null {
  const value = normalizeSearch(text);
  if (/\b(ayer|semana|anual|cliente|producto|vendedor|sucursal|trimestre|ano)\b/.test(value))
    return null;
  if (recipes[2].match.test(value)) return recipes[0].match.test(value) ? null : 'compare';
  return recipes.find((r) => r.match.test(value))?.id ?? null;
}

export const QuoteRequest = z.strictObject({
  version: z.literal(1),
  history: irisHistory.optional(),
  text: z.string().trim().min(1).max(1200),
  lines: z.array(z.string().trim().min(1).max(160)).max(30),
});
const change = z.strictObject({
  action: z.enum(['add', 'set', 'remove']),
  product: z.string().trim().min(1).max(120),
  quantity: z.string().regex(/^(?:\d{1,9}(?:,\d{1,3})?)?$/),
  unit: z.enum(['KG', 'UNIT', 'unknown']),
});
export const QuoteIntent = z.strictObject({
  customer: z.string().max(140),
  validUntil: z.string().max(10),
  conditions: z.string().max(500),
  question: z.string().max(300),
  changes: z.array(change).max(12),
});
export type QuoteEdit = z.infer<typeof QuoteIntent>;
export function localQuote(text: string): QuoteEdit | null {
  const result: QuoteEdit = {
    customer: '',
    validUntil: '',
    conditions: '',
    question: '',
    changes: [],
  };
  let body = text.trim().replace(/[.!]$/, '');
  if (
    /^(?:repeti|copia|duplica) (?:el |la )?(?:pedido|cotizacion|presupuesto) anterior$/.test(
      normalizeSearch(body),
    )
  ) {
    return {
      ...result,
      question: 'Elegí la cotización de origen en el listado y abrí Preparar copia en su detalle.',
    };
  }
  // Keeping negotiated prices is already the editor's default for unchanged lines.
  body = body.replace(
    /\s+y\s+(?:dejá|deja|conservá|conserva|mantené|mantene)\s+(?:el precio negociado|los precios negociados)\s+del resto$/iu,
    '',
  );
  const customer =
    /^(?:cotizale|cotízale|cotizá|cotiza|cotización)\s+(?:para|a)\s+([^:]+):\s*/iu.exec(body);
  if (customer) {
    result.customer = customer[1]!.trim();
    body = body.slice(customer[0].length);
  }
  body = body.replace(/^(?:cotizá|cotiza|agregá|agrega|sumá|suma)\s+/iu, '');
  for (const item of body.split(/\s+y\s+|[;\n]|,\s+/iu)) {
    const remove = /^(?:quitá|quita|sacá|saca|eliminá|elimina)\s+(.+)$/iu.exec(item.trim());
    if (remove) {
      result.changes.push({ action: 'remove', product: remove[1]!, quantity: '', unit: 'unknown' });
      continue;
    }
    const edit =
      /^(?:cambiá|cambia|modificá|modifica)\s+(.+?)\s+a\s+(\d+(?:,\d+)?)(?:\s*(kg|kilos?|unidades?))?$/iu.exec(
        item.trim(),
      );
    const add = /^(\d+(?:,\d+)?)\s*(kg|kilos?|unidades?)?\s+(?:de\s+)?(.+)$/iu.exec(item.trim());
    if (!edit && !add) return null;
    const unit = edit ? edit[3] : add![2];
    result.changes.push({
      action: edit ? 'set' : 'add',
      product: edit ? edit[1]! : add![3]!,
      quantity: edit ? edit[2]! : add![1]!,
      unit: unit ? (/^k/i.test(unit) ? 'KG' : 'UNIT') : 'unknown',
    });
  }
  return QuoteIntent.safeParse(result).data ?? null;
}
