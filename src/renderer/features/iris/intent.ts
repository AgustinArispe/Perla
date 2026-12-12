import { normalizeSearch } from '../../../domain/values';
import { initialPlan, localPlan, shiftDay, type Plan } from '../../../shared/exploration';
import { referenceLookup } from '../../../shared/reference-lookup';

export type Code = 'ORC' | 'COT' | 'PED' | 'REM';

export function clean(text: string) {
  return text
    .trim()
    .replace(/^(?:hola[ ,]+)?iris[ ,:]+/iu, '')
    .replace(/^por favor[ ,]+/iu, '')
    .replace(/[, ]+por favor[.!]?$/iu, '')
    .trim();
}

export function saveCommand(text: string) {
  return /^(?:guarda(?:la|lo|me|mela|melo|r)?|registrala)(?: (?:el|la|este|esta|mi))?(?: (orc|orden|cotizacion|cot|presupuesto|pedido|ped|documento))?(?: ahora| por mi)?[.!]*$/.exec(
    normalizeSearch(clean(text)),
  );
}

export function documentCommand(text: string) {
  const command =
    /^(?:(?:necesito|quiero|pod[eé]s|me pod[eé]s)\s+)?(?:(?:arm[aá]|hac[eé]|cre[aá]|gener[aá]|abr[ií]|prepar[aá]|carg[aá])(?:me|r)?\s+)?(?:(?:un|una|el|la)\s+)?(?:(?:nueva|nuevo)\s+)?(orc|orden de compra(?: del cliente)?|cotizaci[oó]n|cotiz[aá]|cot|presupuesto|ped|pedido(?: de cliente)?|remito|rem|ree)(?=$|[\s:;,])[\s:;,]*(?:con\s+|de\s+(?=\d))?([\s\S]*)$/iu.exec(
      clean(text),
    );
  if (!command) return null;
  const label = normalizeSearch(command[1]!);
  const code: Code = label.startsWith('or')
    ? 'ORC'
    : label.startsWith('pe')
      ? 'PED'
      : label.startsWith('re')
        ? 'REM'
        : 'COT';
  let instruction = command[2]!.trim();
  if (label === 'ree') instruction = 'entrada ' + instruction;
  const source =
    /^(?:desde|a partir de|de)(?: la| el)? (cot|cotizaci[oó]n|orc|ped|pedido)[ #:-]+([^;,\s]+)[;,\s]*(.*)$/iu.exec(
      instruction,
    );
  if (source) instruction = source[3]!.trim();
  if (code === 'ORC' || code === 'PED') {
    instruction = instruction
      .replace(
        /^para (?:el cliente )?([^;,:]+?)(?:\s+con\s+|[,;:]\s*)(?=(?:\d|oc\b))/iu,
        'Cliente: $1; ',
      )
      .replace(/^para (?:el cliente )?([^;,:]+)$/iu, 'Cliente: $1')
      .replace(
        /(?:^|[;,]\s*|\s+)(?:n[uú]mero de )?oc\s*[:#]?\s*([\w-]+)(?:[;,]\s*|\s+(?:y|con)\s+(?=\d)|$)/iu,
        '; OC: $1; ',
      )
      .replace(/^;\s*|;\s*$/g, '')
      .trim();
  }
  if (code === 'COT' && /^para /i.test(instruction)) instruction = 'Cotizá ' + instruction;
  return {
    code,
    instruction,
    source: source ? { kind: source[1]!.toUpperCase().slice(0, 3), query: source[2]! } : null,
  };
}

export function references(text: string) {
  const terms = clean(text)
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const [kind, ...rest] = line
        .trim()
        .replace(/^(?:busc[aá](?:me|r)?|encontr[aá]|mostrame)\s+(?:(?:el|la|los|las|al)\s+)?/iu, '')
        .split(/\s+/);
      return {
        kind: normalizeSearch(kind!)
          .toUpperCase()
          .replace(/PROVEEDORES$/, 'PROVEEDOR')
          .replace(/^(PRODUCTO|CLIENTE)S$/, '$1')
          .replace(/^PRESENTACIONES$/, 'PRESENTACION'),
        query: rest.join(' '),
      };
    });
  return referenceLookup.safeParse({ terms }).data;
}

export function reportText(text: string) {
  const raw = normalizeSearch(clean(text)).replace(/[¿?!.]/g, '');
  const chart = /\b(grafico|graficame|grafica|graficar|graficamelo|barras)\b/.test(raw);
  const table = /\b(filas|tabla|listado|sql)\b/.test(raw);
  const question = raw
    .replace(
      /^(?:(?:mostra(?:me)?|dame|hace(?:me)?|arma(?:me)?|quiero ver|quiero|dibujame|traeme|dibuja|genera(?:me)?|ver|grafica(?:me|melo|r)?|un|una|el|la|las|los|en|como|de|del|sobre|con|grafico|barras|tabla|filas|consulta|sql|listado|ahora|eso|esto)\s+)+/,
      '',
    )
    .replace(/\s+(?:en|como) (?:un |una )?(?:grafico(?: de barras)?|tabla|filas|barras)$/, '')
    .replace(
      /^ventas (?:de |del )?(?:este mes|mes pasado) por (.+)$/,
      'ventas por $1 ' + (raw.includes('pasado') ? 'mes pasado' : 'este mes'),
    );
  return { raw, question, chart, table };
}

export function monthPeriod(today: string, previous: boolean) {
  const from = today.slice(0, 7) + '-01';
  if (!previous) return { from, to: today };
  const to = shiftDay(from, -1);
  return { from: to.slice(0, 7) + '-01', to };
}

export function salesPlan(question: string, today: string, current?: Plan) {
  const period = monthPeriod(today, /mes (?:pasado|anterior)/.test(question));
  const base = initialPlan(period);
  const q = question
    .replace(/ (?:de |del )?(?:este mes|mes pasado|mes anterior)$/, '')
    .replace(/^(?:cuanto vendi|ventas netas) por /, 'ventas por ')
    .replace(/por (producto|rubro|categoria|local|dia|semana)s\b/, 'por $1');
  const top =
    /^(?:top |los )?(\d+) (productos|rubros|locales)(?: mas vendidos| con mas ventas)?$/.exec(q);
  if (top) return localPlan(top[1] + ' ' + top[2], base, today);
  if (current && /^(?:y )?(?:por |solo local |comparar con |(?:los )?\d+ primeros)/.test(q)) {
    const next = q
      .replace(/^y /, '')
      .replace(
        /^por /,
        { net: 'ventas', count: 'operaciones', margin: 'margen', refunds: 'devoluciones' }[
          current.measure
        ] + ' por ',
      );
    const previous = /mes (?:pasado|anterior)|este mes/.test(question)
      ? { ...current, period, previous: null }
      : current;
    return localPlan(next, previous, today);
  }
  if (current && /^(?:y )?(?:el )?(?:mes pasado|mes anterior|este mes)$/.test(question))
    return {
      ...current,
      period,
      previous: null,
      order: current.order === 'date' ? ('date' as const) : ('high' as const),
    };
  return localPlan(q, base, today);
}
