import type { Offer, OfferLine } from '../../shared/supplier-offers';
import { MAX_QUANTITY } from '../../domain/values';

export type Demand = {
  productId: string;
  unit: 'UNIT' | 'KG';
  name: string;
  quantity: number;
  pin: string;
};
export type CompareInput = {
  offers: Offer[];
  demand: Demand[];
  deadline: string;
  limit: number;
  split: boolean;
};
export type PurchasePart = {
  id: string;
  productId: string;
  quantity: number;
  bought: number;
  unitPrice: number;
  cost: number;
};
type Choice = PurchasePart[];
export type Scenario = {
  parts: PurchasePart[];
  merchandise: number;
  shipping: number;
  total: number;
  suppliers: string[];
};
type Candidate = { offer: Offer; line: OfferLine };
function exact(value: number) {
  if (!Number.isSafeInteger(value))
    throw Error('El importe supera el límite de cálculo. Reducí la cantidad.');
  return value;
}
export function costFor(offer: Offer, line: OfferLine, quantity: number): PurchasePart | null {
  if (
    !Number.isInteger(quantity) ||
    quantity <= 0 ||
    line.price === null ||
    line.blocked ||
    offer.blocked
  )
    return null;
  const bought = Math.ceil(Math.max(line.minimum, quantity) / line.pack) * line.pack;
  if (bought > MAX_QUANTITY || (line.available !== null && bought > line.available)) return null;
  let unitPrice = line.price;
  for (const tier of line.tiers) if (bought >= tier.from) unitPrice = tier.price;
  // Round once per line after quantity, discount and tax. Fixed charges are final ARS amounts.
  const scaled =
    BigInt(bought) *
    BigInt(unitPrice) *
    BigInt(10000 - line.discountBps) *
    BigInt(10000 + (offer.terms.taxBps ?? 0));
  const divisor = (line.unit === 'KG' ? 1000n : 1n) * 100000000n;
  const cost = exact(Number((scaled + divisor / 2n) / divisor) + line.charge);
  return { id: offer.id, productId: line.productId, quantity, bought, unitPrice, cost };
}
function subtotal(parts: Choice) {
  return exact(parts.reduce((n, p) => n + p.cost, 0));
}

export function compareOffers(
  input: CompareInput,
  budget = { milliseconds: 180, combinations: 40000 },
) {
  const { offers, demand, deadline, limit, split } = input;
  if (!demand.length || demand.length > 200) throw Error('Seleccioná entre 1 y 200 productos.');
  const byId = new Map(offers.map((o) => [o.id, o]));
  const excluded = offers.map((o) => ({
    id: o.id,
    reason:
      o.blocked ||
      (deadline && (!o.delivery || o.delivery > deadline)
        ? o.delivery
          ? 'Entrega tardía'
          : 'Sin fecha de entrega'
        : ''),
  }));
  const usable = offers.filter((o) => !excluded.find((e) => e.id === o.id)?.reason);
  const warnings = usable.flatMap((o) => {
    const missing = [
      o.terms.freight === null ? 'flete' : '',
      o.terms.taxBps === null ? 'impuestos' : '',
      !o.terms.validUntil ? 'vigencia' : '',
      !o.delivery ? 'entrega' : '',
      o.lines.some((l) => l.available === null && demand.some((d) => d.productId === l.productId))
        ? 'disponibilidad'
        : '',
    ].filter(Boolean);
    return missing.length ? [o.supplier + ' · falta confirmar ' + missing.join(', ')] : [];
  });
  function scenario(parts: Choice): Scenario | null {
    const totals = new Map<string, number>();
    for (const part of parts) totals.set(part.id, exact((totals.get(part.id) ?? 0) + part.cost));
    if (!totals.size || totals.size > limit) return null;
    let shipping = 0;
    for (const [id, value] of totals) {
      const terms = byId.get(id)!.terms;
      if (value < terms.minimumOrder) return null;
      shipping += terms.freight ?? 0;
    }
    const merchandise = subtotal(parts);
    return {
      parts,
      merchandise,
      shipping,
      total: exact(merchandise + shipping),
      suppliers: [...totals.keys()],
    };
  }
  const end = performance.now() + budget.milliseconds;
  let approximate = false;
  const rows = demand.map((d) => {
    const candidates: Candidate[] = [];
    const cells = offers.map((offer) => {
      const line = offer.lines.find((l) => l.productId === d.productId);
      const reason =
        excluded.find((e) => e.id === offer.id)?.reason ||
        (!line
          ? 'Sin cotizar'
          : line.blocked ||
            (line.unit !== d.unit ? 'Unidad distinta' : line.price === null ? 'Sin precio' : ''));
      if (reason || !line) return { id: offer.id, part: null, reason };
      if (!d.pin || d.pin === offer.id) candidates.push({ offer, line });
      const part = costFor(offer, line, d.quantity);
      return { id: offer.id, part, reason: part ? '' : 'Disponibilidad insuficiente' };
    });
    const options: Choice[] = cells.flatMap((c) =>
      c.part && (!d.pin || d.pin === c.id) ? [[c.part]] : [],
    );
    if (split && limit > 1 && candidates.length > 1) {
      const seen = new Set<string>();
      function add(parts: Choice) {
        const key = parts
          .map((p) => p.id + '/' + p.bought)
          .sort()
          .join(',');
        if (parts.length > 1 && !seen.has(key)) {
          seen.add(key);
          options.push(parts);
        }
      }
      // Seed a feasible split even where the exact search would exhaust its budget.
      for (const first of candidates) {
        let remaining = d.quantity;
        const parts: Choice = [];
        for (const { offer, line } of [first, ...candidates.filter((c) => c !== first)]) {
          const cap =
            line.available === null
              ? remaining
              : Math.floor(line.available / line.pack) * line.pack;
          const part = costFor(offer, line, Math.min(remaining, cap));
          if (!part) continue;
          parts.push(part);
          remaining -= part.quantity;
          if (!remaining || parts.length === limit) break;
        }
        if (!remaining) add(parts);
      }
      let attempts = 0;
      function divide(index: number, remaining: number, parts: Choice) {
        if (!remaining) {
          add(parts);
          return;
        }
        if (index === candidates.length || parts.length >= limit) return;
        if (++attempts > 1200 || performance.now() >= end) {
          approximate = true;
          return;
        }
        const { offer, line } = candidates[index]!;
        divide(index + 1, remaining, parts);
        const start = index === candidates.length - 1 ? remaining : 1;
        for (let qty = start; qty <= remaining; qty++) {
          if (++attempts > 1200) {
            approximate = true;
            break;
          }
          const part = costFor(offer, line, qty);
          if (part) divide(index + 1, remaining - qty, [...parts, part]);
        }
      }
      divide(0, d.quantity, []);
    }
    options.sort((a, b) => subtotal(a) - subtotal(b) || a.length - b.length);
    const bestCost = options.length ? subtotal(options[0]!) : null;
    const winners = options.filter((o) => subtotal(o) === bestCost);
    return { d, cells, options, bestCost, winners };
  });
  const missing = rows.filter((r) => !r.options.length).map((r) => r.d.name);
  const byProduct = missing.length ? null : scenario(rows.flatMap((row) => row.options[0]!));
  const single: Scenario[] = [];
  for (const offer of usable) {
    const parts = rows.flatMap((row) =>
      row.cells
        .filter((c) => c.id === offer.id && (!row.d.pin || row.d.pin === offer.id) && c.part)
        .map((c) => c.part!),
    );
    if (parts.length === rows.length) {
      const only = scenario(parts);
      if (only) single.push(only);
    }
  }
  single.sort((a, b) => a.total - b.total);
  let best: Scenario[] = [];
  const signatures = new Set<string>();
  function consider(candidate: Scenario | null) {
    if (!candidate || candidate.total > (best[0]?.total ?? Infinity)) return;
    if (!best.length || candidate.total < best[0]!.total) {
      best = [];
      signatures.clear();
    }
    if (best.length >= 12) return;
    const signature = candidate.parts
      .map((p) => p.productId + '/' + p.id + '/' + p.bought)
      .sort()
      .join(',');
    if (!signatures.has(signature)) {
      best.push(candidate);
      signatures.add(signature);
    }
  }
  single.forEach(consider);
  consider(byProduct);
  // Consolidation seeds cover large baskets before the bounded search.
  if (!missing.length)
    for (const preferred of usable) {
      const grouped = rows.flatMap(
        (row) =>
          row.options.find((o) => o.length === 1 && o[0]!.id === preferred.id) ?? row.options[0]!,
      );
      consider(scenario(grouped));
    }
  let attempts = 0;
  const minimum = Array<number>(rows.length + 1).fill(0);
  for (let i = rows.length - 1; i >= 0; i--)
    minimum[i] = minimum[i + 1]! + (rows[i]!.bestCost ?? 0);
  let stopped = false;
  const parts: Choice = [];
  const suppliers = new Set<string>();
  function visit(index: number, cost: number) {
    if (++attempts > budget.combinations || performance.now() >= end) {
      stopped = true;
      return;
    }
    if (cost + minimum[index]! > (best[0]?.total ?? Infinity)) return;
    if (index === rows.length) {
      consider(scenario([...parts]));
      return;
    }
    for (const option of rows[index]!.options) {
      if (++attempts > budget.combinations || performance.now() >= end) {
        stopped = true;
        return;
      }
      const added: string[] = [];
      let next = cost;
      for (const p of option) {
        if (!suppliers.has(p.id)) {
          suppliers.add(p.id);
          added.push(p.id);
          next += byId.get(p.id)!.terms.freight ?? 0;
        }
        parts.push(p);
        next += p.cost;
      }
      if (suppliers.size <= limit) visit(index + 1, next);
      parts.length -= option.length;
      for (const id of added) suppliers.delete(id);
      if (stopped) return;
    }
  }
  if (!missing.length) visit(0, 0);
  return {
    rows: rows.map(({ d, cells, bestCost, winners }) => ({
      d,
      cells,
      bestCost,
      winners: winners.slice(0, 12),
    })),
    missing,
    excluded,
    warnings,
    byProduct,
    single,
    best,
    approximate: approximate || stopped,
  };
}
export type Comparison = ReturnType<typeof compareOffers>;
