import type Database from 'better-sqlite3';
import { z } from 'zod';
import { DomainError } from '../../shared/errors';
import { OfferSelection } from '../../shared/supplier-offers';
import { MAX_QUANTITY } from '../../domain/values';
import { operationHash } from '../operations/cash';
import { readOffers } from './supplier-offers';
import { compareOffers } from './compare-offers';

const id = z.uuid();
const qty = z.number().int().positive().max(MAX_QUANTITY);
const source = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('document'), id }),
  z.strictObject({ kind: z.literal('minimum'), ids: z.array(id).min(1).max(200) }),
  z.strictObject({
    kind: z.literal('list'),
    lines: z
      .array(z.strictObject({ productId: id, quantity: qty }))
      .min(1)
      .max(200),
  }),
]);
export type Source = z.infer<typeof source>;
export const proposalInput = z.strictObject({
  source,
  locationId: id,
  orders: z.array(OfferSelection.shape.orders.element).max(12),
  pins: z.record(id, id),
  split: z.boolean(),
  deadline: z.union([z.literal(''), z.iso.date()]),
  limit: z.number().int().min(1).max(12),
});
export type ProposalInput = z.infer<typeof proposalInput>;
export const approval = z.strictObject({
  input: proposalInput,
  token: z.string().length(64),
  offerId: id,
});
function invalid(message: string): never {
  throw new DomainError('VALIDATION', message);
}
type Need = { productId: string; quantity: number; unit?: string; price?: number };
type Balance = {
  productId: string;
  name: string;
  unit: 'KG' | 'UNIT';
  revision: number;
  minimum: number;
  stock: number | null;
  blocked: number;
  reserved: number;
  own: number;
  elsewhere: number;
  incoming: number;
};
export function resolveDemand(
  db: Database.Database,
  src: Source,
  location: string,
  today: string,
  enabled: (key: string) => boolean,
) {
  if (!db.prepare('SELECT 1 FROM locations WHERE active=1 AND id=?').get(location))
    invalid('Elegí un destino activo.');
  let needs: Need[],
    label = 'Lista manual';
  if (src.kind === 'document') {
    const doc = db
      .prepare(
        'SELECT kind,is_orc orc,status,valid_until untilDate,revision FROM commercial_documents WHERE id=?',
      )
      .get(src.id) as
      | { kind: string; orc: number; status: string; untilDate: string | null; revision: number }
      | undefined;
    if (!doc || !enabled(doc.kind === 'QUOTE' ? 'QUOTATIONS' : 'CUSTOMER_ORDERS'))
      invalid('Documento no disponible.');
    if (
      ['REJECTED', 'CANCELLED', 'EXPIRED', 'FULFILLED'].includes(doc.status) ||
      (doc.kind === 'QUOTE' && doc.untilDate && doc.untilDate < today && doc.status !== 'ACCEPTED')
    )
      invalid('El documento ya no admite propuestas.');
    label =
      (doc.kind === 'QUOTE' ? 'COT' : doc.orc ? 'ORC' : 'PED') +
      ' ' +
      src.id.slice(0, 8) +
      ' · versión ' +
      doc.revision;
    needs = db
      .prepare(
        `SELECT l.product_id productId,l.unit,l.unit_price_cents price,l.quantity_base-
 CASE WHEN ? THEN coalesce(a.allocated,0) ELSE coalesce((SELECT sum(i.quantity_base) FROM sale_items i JOIN sales s ON s.id=i.sale_id WHERE i.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) END quantity
 FROM commercial_lines l LEFT JOIN commercial_allocations a ON a.line_id=l.id WHERE l.document_id=? ORDER BY l.position LIMIT 201`,
      )
      .all(Number(doc.kind === 'QUOTE' || !!doc.orc), src.id) as Need[];
  } else if (src.kind === 'minimum') {
    label = 'Mínimos actuales del catálogo';
    needs = [...new Set(src.ids)].map((productId) => ({ productId, quantity: 0 }));
  } else needs = src.lines;
  if (needs.length > 200) invalid('Hasta 200 renglones por propuesta.');
  const ids = JSON.stringify([...new Set(needs.map((n) => n.productId))]);
  const balances = db
    .prepare(
      `WITH wanted AS (SELECT value id FROM json_each(@ids)),
 blocked AS (SELECT l.product_id id,sum(b.quantity_base) n FROM inventory_lots l JOIN location_lot_balances b ON b.lot_id=l.id WHERE b.location_id=@location AND (l.status='BLOCKED' OR l.expires_on<@today) AND l.product_id IN wanted GROUP BY l.product_id),
 held AS (SELECT c.product_id id,
 sum(CASE WHEN r.location_id=@location AND c.document_id<>@doc THEN r.quantity_base ELSE 0 END) reserved,
 sum(CASE WHEN r.location_id=@location AND c.document_id=@doc THEN r.quantity_base ELSE 0 END) own,
 sum(CASE WHEN r.location_id<>@location AND c.document_id=@doc THEN r.quantity_base ELSE 0 END) elsewhere
 FROM stock_reservations r JOIN commercial_lines c ON c.id=r.line_id LEFT JOIN inventory_lots l ON l.id=r.lot_id
 WHERE c.product_id IN wanted AND (l.status IS NULL OR l.status<>'BLOCKED') AND (l.expires_on IS NULL OR l.expires_on>=@today) GROUP BY c.product_id),
 incoming AS (SELECT l.product_id id,sum(l.ordered_base-l.received_base-l.cancelled_base) n FROM replenishment_order_lines l JOIN replenishment_orders o ON o.id=l.order_id WHERE o.location_id=@location AND o.status IN ('ORDERED','PARTIAL') AND l.product_id IN wanted GROUP BY l.product_id)
 SELECT p.id productId,p.name,p.sale_unit unit,p.revision,p.min_stock_base minimum,CASE WHEN p.stock_initialized THEN b.quantity_base END stock,
 coalesce(blocked.n,0) blocked,coalesce(held.reserved,0) reserved,coalesce(held.own,0) own,coalesce(held.elsewhere,0) elsewhere,coalesce(incoming.n,0) incoming
 FROM products p LEFT JOIN location_inventory_balances b ON b.product_id=p.id AND b.location_id=@location LEFT JOIN blocked ON blocked.id=p.id LEFT JOIN held ON held.id=p.id LEFT JOIN incoming ON incoming.id=p.id WHERE p.active AND p.track_stock AND p.id IN wanted ORDER BY p.name,p.id`,
    )
    .all({ ids, location, today, doc: src.kind === 'document' ? src.id : '' }) as Balance[];
  if (balances.length !== JSON.parse(ids).length)
    invalid('Hay productos inactivos o sin control de stock. Revisá el origen.');
  const margin = src.kind === 'document' && enabled('COSTS_MARGIN');
  const rows = balances
    .map((b) => {
      const lines = needs.filter((n) => n.productId === b.productId && n.quantity > 0);
      if (lines.some((n) => n.unit && n.unit !== b.unit)) invalid('Cambió la unidad de ' + b.name);
      const requested =
        src.kind === 'minimum' ? b.minimum : lines.reduce((s, n) => s + n.quantity, 0);
      const usable = Math.max(0, (b.stock ?? 0) - b.blocked - b.reserved);
      const quantity = Math.max(
        0,
        requested -
          usable -
          b.elsewhere +
          (src.kind === 'minimum' ? Math.max(0, -(b.stock ?? 0)) : 0),
      );
      if (quantity > MAX_QUANTITY) invalid('Cantidad excesiva para ' + b.name);
      const prices = new Set(lines.map((l) => l.price));
      const sale = margin && prices.size === 1 ? lines[0]!.price! : null;
      return { ...b, requested, usable, quantity, sale };
    })
    .filter((r) => src.kind === 'minimum' || r.requested || r.quantity);
  if (!rows.length) invalid('No queda demanda pendiente en el origen.');
  return { label, rows };
}

export function proposal(
  db: Database.Database,
  input: ProposalInput,
  today: string,
  enabled: (key: string) => boolean,
) {
  const { source, locationId, orders, pins, deadline, limit, split } = input;
  if (deadline && deadline < today) invalid('Revisá la fecha de entrega.');
  const { label, rows } = resolveDemand(db, source, locationId, today, enabled);
  const offers = orders.length ? readOffers(db, { orders }, today).offers : [];
  if (
    offers.length &&
    !db
      .prepare('SELECT 1 FROM replenishment_orders WHERE id=? AND location_id=?')
      .get(offers[0]!.id, locationId)
  )
    invalid('Las ofertas seleccionadas corresponden a otro destino.');
  const demand = rows
    .filter((r) => r.quantity > 0)
    .map((r) => ({ ...r, pin: pins[r.productId] ?? '' }));
  const calculate = (items: typeof demand) =>
    compareOffers({ offers, demand: items, deadline, limit, split });
  const full = demand.length ? calculate(demand) : null;
  const covered = demand.filter(
    (d) => full?.rows.find((r) => r.d.productId === d.productId)?.winners.length,
  );
  const result =
    covered.length === demand.length ? full : covered.length ? calculate(covered) : null;
  const best = result?.best[0];
  const missing = demand.filter((d) => !best?.parts.some((p) => p.productId === d.productId));
  // A quote can match quantities but still be impossible to confirm after a catalog edit.
  const stale = new Set(
    (
      db
        .prepare(
          `SELECT DISTINCT l.order_id id FROM replenishment_order_lines l JOIN products p ON p.id=l.product_id WHERE l.order_id IN (SELECT value FROM json_each(?)) AND l.product_revision<>p.revision`,
        )
        .all(JSON.stringify(best?.suppliers ?? [])) as { id: string }[]
    ).map((r) => r.id),
  );
  const groups = (best?.suppliers ?? []).map((id) => {
    const offer = offers.find((o) => o.id === id)!;
    const parts = best!.parts
      .filter((p) => p.id === id)
      .map((p) => {
        const row = rows.find((r) => r.productId === p.productId)!;
        return {
          ...p,
          name: row.name,
          unit: row.unit,
          revision: row.revision,
          saleTotal:
            row.sale === null
              ? null
              : Number(
                  (BigInt(row.sale) * BigInt(p.quantity) + (row.unit === 'KG' ? 500n : 0n)) /
                    (row.unit === 'KG' ? 1000n : 1n),
                ),
        };
      });
    const total = parts.reduce((s, p) => s + p.cost, offer.terms.freight ?? 0);
    const revenue = parts.every((p) => p.saleTotal !== null)
      ? parts.reduce((s, p) => s + p.saleTotal!, 0)
      : null;
    if (revenue !== null && !Number.isSafeInteger(revenue))
      invalid('El importe de venta supera el límite de cálculo.');
    const reuse =
      !stale.has(id) &&
      offer.lines.length === parts.length &&
      parts.every((p) =>
        offer.lines.some(
          (l) => l.productId === p.productId && l.quoted === p.bought && l.price === p.unitPrice,
        ),
      );
    return {
      id,
      supplierId: offer.supplierId,
      supplier: offer.supplier,
      reference: offer.reference,
      delivery: offer.delivery,
      freight: offer.terms.freight,
      total,
      revenue,
      parts,
      reuse,
    };
  });
  const alternatives =
    full?.rows.map((r) => ({
      productId: r.d.productId,
      cells: r.cells.map((c) => ({ id: c.id, reason: c.reason, cost: c.part?.cost ?? null })),
    })) ?? [];
  const summary = {
    label,
    rows,
    groups,
    missing,
    alternatives,
    approximate: !!(full?.approximate || result?.approximate),
    warnings: full?.warnings ?? [],
    excluded: full?.excluded ?? [],
    single: result?.single[0]?.total ?? null,
    options: offers.map((o) => ({ id: o.id, name: o.supplier + ' · ' + o.reference })),
  };
  return { ...summary, token: operationHash({ today, input, summary }) };
}
export type Proposal = ReturnType<typeof proposal>;
