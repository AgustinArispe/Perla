import { z } from 'zod';
import { localQuote, QuoteIntent } from './assistant';
import { normalizeSearch, parseQuantity, quantityInput } from '../domain/values';
import { irisHistory } from './iris';

export const DocumentFlow = z.enum([
  'ORC',
  'COT_ORC',
  'PED',
  'ORC_PED',
  'PED_RESERVA',
  'CAJA',
  'SALE',
  'PURCHASE',
  'TRANSFER',
  'PED_REM',
]);
export type DocumentFlow = z.infer<typeof DocumentFlow>;
export const DocumentRequest = z.strictObject({
  flow: DocumentFlow,
  text: z.string().trim().min(1).max(1200),
  lines: z.array(z.string().min(1).max(160)).max(100),
  customerSelected: z.boolean().optional(),
  history: irisHistory.optional(),
});
export const DocumentIntent = QuoteIntent.omit({ validUntil: true, conditions: true }).extend({
  reference: z.string().max(100),
  recipient: z.string().max(160),
  address: z.string().max(300),
  note: z.string().max(1000),
  location: z.string().max(160),
  all: z.boolean(),
});
export type DocumentEdit = z.infer<typeof DocumentIntent>;
export const directFlow = (flow: DocumentFlow) => ['ORC', 'PED', 'CAJA'].includes(flow);
export const movementFlow = (flow: DocumentFlow) => ['SALE', 'PURCHASE', 'TRANSFER'].includes(flow);
export const family = (flow: DocumentFlow) =>
  flow === 'ORC' || flow === 'COT_ORC'
    ? 'orc'
    : flow === 'PED' || flow === 'ORC_PED' || flow === 'PED_RESERVA' || flow === 'CAJA'
      ? 'ped'
      : 'rem';
export const emptyEdit = (): DocumentEdit => ({
  customer: '',
  reference: '',
  recipient: '',
  address: '',
  location: '',
  note: '',
  question: '',
  all: false,
  changes: [],
});

export function validateDocument(flow: DocumentFlow, edit: DocumentEdit) {
  if (edit.question) throw Error(edit.question);
  if (
    (edit.location && flow !== 'PED_RESERVA') ||
    (edit.customer && !directFlow(flow)) ||
    (edit.reference && family(flow) !== 'orc' && !movementFlow(flow)) ||
    (edit.reference.length > 80 && movementFlow(flow)) ||
    ((edit.recipient || edit.address) && family(flow) !== 'rem') ||
    (edit.note && flow !== 'CAJA' && !movementFlow(flow)) ||
    (edit.all && (directFlow(flow) || movementFlow(flow) || edit.changes.length)) ||
    (edit.changes.length && movementFlow(flow))
  )
    throw Error('Ese cambio no corresponde al documento seleccionado.');
  if (
    !edit.changes.length &&
    !edit.all &&
    !edit.customer &&
    !edit.reference &&
    !edit.recipient &&
    !edit.address &&
    !edit.note &&
    !edit.location
  )
    throw Error('Indicá qué querés preparar.');
}

export function productInstruction(text: string) {
  const body = text
    .replace(
      /^(?:agreg[aá]|sum[aá]|pon[eé]|carg[aá])\s+(?:a (?:la|el) (?:orc|pedido)\s+)?(?:(?:los )?(?:productos|podrucos|art[ií]culos)\s*:?\s*)?/iu,
      '',
    )
    .trim();
  if (/^(?:cambi[aá]|modific[aá]|ajust[aá]|quit[aá]|sac[aá]|elimin[aá])\s/iu.test(body))
    return null;
  const parts = body.split(/(?<!\d),\s*(?:y\s+)?|,(?!\d)\s*(?:y\s+)?|\s+y\s+/iu);
  const lines = parts.map((part) => {
    const trailing =
      /^(.+?)\s+(\d+(?:,\d{1,3})?)\s+(bolsas?|bols[oó]n(?:es)?|unidades?|kg|kilos?)$/iu.exec(part);
    const leading =
      /^(\d+(?:,\d{1,3})?)\s+(?:(bolsas?|bols[oó]n(?:es)?|unidades?|kg|kilos?)\s+(?:de\s+)?)?(.+)$/iu.exec(
        part,
      );
    if (!trailing && !leading) return null;
    const quantity = trailing?.[2] ?? leading![1]!;
    const packaging = trailing?.[3] ?? leading?.[2];
    let name = (trailing?.[1] ?? leading![3]!).replace(/^de\s+/iu, '');
    const any = /^cualquier\s+/iu.test(name) || /\(cualquier\s+[^()]+\)$/iu.test(name);
    name = name
      .replace(/^cualquier\s+/iu, '')
      .replace(/\s*\(cualquier\s+[^()]+\)$/iu, '')
      .trim();
    if (!name || /^(kg|kilos?|g|gramos?|litros?|metros?)\b/iu.test(name)) return null;
    if (!packaging) return quantity + ' ' + (any ? 'cualquier ' : '') + name;
    if (packaging?.toLowerCase().startsWith('bolsa') && !/\bbolsa\b/iu.test(name)) name += ' bolsa';
    if (/^bols[oó]n/iu.test(packaging) && !/\bbols[oó]n\b/iu.test(name)) name += ' bolsón';
    return (
      quantity +
      (/^k/iu.test(packaging) ? ' kg de ' : ' unidades de ') +
      (any ? 'cualquier ' : '') +
      name
    );
  });
  return lines.every(Boolean) ? lines.join(' y ') : null;
}

export function localDocument(flow: DocumentFlow, text: string): DocumentEdit | null {
  const edit = emptyEdit();
  const fields: Record<
    string,
    'reference' | 'customer' | 'recipient' | 'address' | 'note' | 'location'
  > = {
    deposito: 'location',
    oc: 'reference',
    referencia: 'reference',
    cliente: 'customer',
    recibe: 'recipient',
    destinatario: 'recipient',
    proveedor: 'recipient',
    direccion: 'address',
    nota: 'note',
    observaciones: 'note',
  };
  for (const part of text.trim().split(/\s*[;\n]\s*/u)) {
    const field =
      /^(dep[oó]sito|oc|referencia|cliente|recibe|destinatario|proveedor|direcci[oó]n|nota|observaciones)\s*:\s*(.+)$/iu.exec(
        part,
      );
    if (field) {
      const key = fields[normalizeSearch(field[1]!)]!;
      if (edit[key]) return null;
      edit[key] = field[2]!.trim();
      continue;
    }
    if (/^(?:todo el saldo|todo lo pendiente|el saldo completo)$/u.test(normalizeSearch(part))) {
      edit.all = true;
      continue;
    }
    const verbs =
      flow === 'COT_ORC' || flow === 'ORC_PED'
        ? /^(?:adjudic[aá]|prepar[aá])\s+/iu
        : flow === 'PED_REM'
          ? /^(?:remit[ií]|entreg[aá]|prepar[aá])\s+/iu
          : flow === 'PED_RESERVA'
            ? /^(?:reserv[aá]|prepar[aá])\s+/iu
            : /^(?:prepar[aá]|arm[aá]|ped[ií])\s+/iu;
    const body = part.replace(verbs, '');
    const change = localQuote(directFlow(flow) ? (productInstruction(body) ?? body) : body);
    if (!change || change.question || change.customer || change.conditions || change.validUntil)
      return null;
    edit.changes.push(...change.changes);
  }
  return DocumentIntent.safeParse(edit).data ?? null;
}

export type SourceLine = { id: string; name: string; unit: 'UNIT' | 'KG'; remaining: number };
export function selectedQuantities(lines: SourceLine[], edit: DocumentEdit) {
  if (!edit.all && !edit.changes.length) return null;
  const selected: Record<string, string> = {};
  if (edit.all) {
    for (const line of lines)
      if (line.remaining > 0) selected[line.id] = quantityInput(line.remaining, line.unit);
  } else
    for (const change of edit.changes) {
      if (change.action === 'remove')
        throw Error('Indicá las líneas y cantidades que querés incluir.');
      const name = normalizeSearch(change.product);
      const exact = lines.filter((l) => normalizeSearch(l.name) === name);
      const ordinal = /^linea (\d+)$/.exec(name) ?? (!exact.length ? /^(\d+)$/.exec(name) : null);
      const matches = ordinal
        ? lines.slice(Number(ordinal[1]) - 1, Number(ordinal[1]))
        : exact.length
          ? exact
          : lines.filter((l) => normalizeSearch(l.name).includes(name));
      if (matches.length !== 1)
        throw Error('Precisá la línea de «' + change.product + '» con su número.');
      const line = matches[0]!;
      if (Object.hasOwn(selected, line.id)) throw Error('La misma línea aparece dos veces.');
      if (change.unit !== 'unknown' && change.unit !== line.unit)
        throw Error('Revisá la unidad de ' + line.name + '.');
      const qty = parseQuantity(change.quantity, line.unit);
      if (qty <= 0 || qty > line.remaining)
        throw Error('La cantidad de ' + line.name + ' supera el saldo disponible o es cero.');
      selected[line.id] = quantityInput(qty, line.unit);
    }
  if (!Object.keys(selected).length) throw Error('No queda saldo disponible.');
  return selected;
}
