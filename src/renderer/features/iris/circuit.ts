import { normalizeSearch } from '../../../domain/values';
import { clean, documentCommand } from './intent';
import type { Detail } from '../commercial-orders/CommercialOrdersPanel';
import { plannedSource } from '../commercial-orders/StockOrigin';

export function orcCircuit(text: string) {
  const input = clean(text);
  const segments = input.split(/[.;]\s+|\s+(?:y\s+)?(?:luego|despu[eé]s)\s+/iu);
  const head = documentCommand(segments[0] ?? '');
  const raw = normalizeSearch(input).replace(/[.!?]+$/, '');
  if (
    /\b(?:no|nunca|sin) (?:la |lo )?(?:guard|remit|emit|confirm)|\b(?:si hay|si tiene|cuando)\b/.test(
      raw,
    )
  )
    return null;
  const save = /\bguard(?:a|ala|ar)(?: (?:la )?(?:orc|orden))?(?=\s|[.,;]|$)/.test(raw);
  const ped =
    /\b(?:prepara|arma|hace|genera|crea)(?:me)? (?:el |un )?(?:ped|pedido)(?=\s|[.,;]|$)/.test(raw);
  if (!(save || (head?.code === 'ORC' && ped))) return null;
  if (!ped && head?.code !== 'ORC' && !/\bcon oc\s*[:#]?\s*\w/.test(raw)) return null;
  if (head?.code !== 'ORC' && !/^(?:ahora\s+)?guarda(?:la|r)?\b/.test(raw)) return null;
  const remit =
    ped && /\b(?:remitalo|(?:emiti|emitir|hace|genera|crea) (?:el |un )?remito)\b/.test(raw);
  const explicit =
    /\b(?:con\s+|n[uú]mero\s+de\s+)?oc\s*[:#]?\s*((?:\d[\w-]*|[\w-]*-\d[\w-]*))\b/iu.exec(
      input,
    )?.[1];
  const automatic =
    /\b(?:asignale|asigna|generale|genera|ponele) (?:un |el )?(?:numero (?:de )?)?oc\b/.test(raw);
  let draft = head?.code === 'ORC' ? head : null;
  if (draft) {
    const list = /(?:^|\s)carg[aá]le\s+(?:los\s+productos\s+)?(.+)/iu
      .exec(input)?.[1]
      ?.split(/[.;]\s+|\s+(?:luego|despu[eé]s)\s+/iu)[0];
    const draftText = (segments[0] ?? '')
      .split(/\s+(?:y\s+)?(?:guard[aá](?:la)?|asign[aá]le)\b/iu)[0]!
      .replace(/[, ]+(?:pon[eé]le|asign[aá]le)\s+(?:un |el )?(?:n[uú]mero (?:de )?)?oc\b.*$/iu, '')
      .replace(/\s+carg[aá]le\s+(?:los\s+productos\s+)?/iu, ' con ');
    draft =
      documentCommand(
        list && !/\bcon\b/iu.test(draftText) ? draftText + ' con ' + list : draftText,
      ) ?? draft;
  }
  return {
    draft,
    reference:
      explicit ?? (automatic ? 'IRIS-' + crypto.randomUUID().slice(0, 12).toUpperCase() : ''),
    ped,
    remit,
  };
}

export function dispatchSources(detail: Detail) {
  const plan = detail.plan;
  if (!plan) throw Error('El PED no tiene un plan de stock.');
  const locations = plan.locations.map((location) => location.id);
  function allocate(allowed: string[]) {
    const used = new Map<string, number>();
    return detail.lines.map((line) => {
      const base = plannedSource(plan!, line.id);
      const locationId = allowed.find((id) => {
        if (!plan!.tracked.includes(line.id)) return true;
        const balance = plan!.stock.find(
          (stock) => stock.lineId === line.id && stock.locationId === id,
        );
        return (
          !!balance &&
          balance.available - (used.get(id + '/' + line.productId) ?? 0) >= line.quantityBase
        );
      });
      if (!locationId)
        throw Error(
          'No alcanza el stock disponible de ' + line.productName + ' para remitir el PED.',
        );
      const key = locationId + '/' + line.productId;
      used.set(key, (used.get(key) ?? 0) + line.quantityBase);
      return { ...base, locationId };
    });
  }
  if (plan.sources.length) return plan.sources;
  for (const location of locations) {
    try {
      return allocate([location]);
    } catch {
      /* Try stock at the next location. */
    }
  }
  return allocate(locations);
}
