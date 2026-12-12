import { z } from 'zod';
import { parseArs, parseQuantity } from '../domain/values';
export const OfferText = z.strictObject({
  text: z.string().trim().min(1).max(4000),
  external: z.boolean(),
});
const field = z.string().trim().max(100);
export const Transcription = z.strictObject({
  reference: z.string().trim().max(80),
  supplier: field,
  validUntil: field,
  delivery: field,
  freight: field,
  tax: z.enum(['', '0', '1050', '2100', '2700']),
  payment: field,
  minimumOrder: field,
  question: z.string().max(300),
  lines: z
    .array(
      z.strictObject({
        name: z.string().trim().min(1).max(160),
        quantity: field,
        price: field,
        unit: z.enum(['KG', 'UNIT']),
        available: field,
        pack: field,
        minimum: field,
        discount: field,
        charge: field,
        tiers: field,
        evidence: z.string().trim().min(1).max(400),
      }),
    )
    .max(20),
});
export type Transcription = z.infer<typeof Transcription>;
export function parseOfferText(text: string): Transcription | null {
  const draft: Transcription = {
    reference: '',
    supplier: '',
    validUntil: '',
    delivery: '',
    freight: '',
    tax: '',
    payment: '',
    minimumOrder: '',
    question: '',
    lines: [],
  };
  const keys = {
    proveedor: 'supplier',
    referencia: 'reference',
    flete: 'freight',
    vence: 'validUntil',
    entrega: 'delivery',
    pago: 'payment',
    iva: 'tax',
    minimo: 'minimumOrder',
  } as const;
  let table = false;
  for (const raw of text.split(/\r?\n/)) {
    const row = raw.trim();
    if (!row) continue;
    const header = /^(proveedor|referencia|flete|vence|entrega|pago|iva|minimo):\s*(.+)$/iu.exec(
      row,
    );
    if (header) {
      const key = keys[header[1]!.toLowerCase() as keyof typeof keys];
      if (draft[key]) return null;
      const value = header[2]!.trim();
      if (key === 'tax') {
        const rates: Record<string, Transcription['tax']> = {
          incluido: '0',
          '21%': '2100',
          '10,5%': '1050',
          '27%': '2700',
        };
        const tax = rates[value.toLowerCase()];
        if (!tax) return null;
        draft.tax = tax;
      } else draft[key] = value;
      continue;
    }
    if (
      /^(?:producto|descripci[oó]n)\s+cantidad\s+unidad\s+precio\s+unitario(?:\s*\(?ARS\)?)?$/iu.test(
        row,
      )
    ) {
      table = true;
      continue;
    }
    const cells = table
      ? /^(.+?)\s+(\d+(?:,\d{1,3})?)\s+(kg|unidades?|un\.?|u)\s+\$?\s*([\d.,]+)$/iu.exec(row)
      : null;
    const entry = cells
      ? cells[2] +
        ' ' +
        (cells[3] === 'u' ? 'un' : cells[3]) +
        ' de ' +
        cells[1] +
        ' a $' +
        cells[4]
      : row;
    const match =
      /^(\d+(?:,\d{1,3})?)\s*(kg|unidades?|un\.?)\s+(?:de\s+)?(.+?)\s+(?:a|@)\s*\$?\s*([\d.,]+)(?:\s*\/\s*(kg|un\.?))?$/iu.exec(
        entry,
      );
    if (!match) return null;
    const unit = match[2]!.toLowerCase() === 'kg' ? 'KG' : 'UNIT';
    if (match[5] && (match[5].toLowerCase() === 'kg') !== (unit === 'KG')) return null;
    draft.lines.push({
      name: match[3]!,
      quantity: match[1]!,
      price: match[4]!,
      unit,
      evidence: row,
      available: '',
      pack: '',
      minimum: '',
      discount: '',
      charge: '',
      tiers: '',
    });
  }
  return Transcription.safeParse(draft).data ?? null;
}
export function verifyTranscription(text: string, draft: Transcription) {
  if (draft.question) throw Error(draft.question);
  if (!draft.lines.length)
    throw Error('Agregá al menos un producto con cantidad, unidad y precio.');
  for (const line of draft.lines) {
    if (!text.includes(line.evidence))
      throw Error('No se pudo verificar el texto de origen. Revisá la oferta.');
    if (!parseArs(line.price) || !parseQuantity(line.quantity, line.unit))
      throw Error('Revisá el precio y la cantidad de ' + line.name + '.');
  }
  if (draft.freight) parseArs(draft.freight);
  for (const date of [draft.validUntil, draft.delivery])
    if (date && !z.iso.date().safeParse(date).success)
      throw Error('Usá fechas con formato AAAA-MM-DD.');
}
