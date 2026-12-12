import type Database from 'better-sqlite3';
import {
  OfferSelection,
  OfferTerms,
  LineTerms,
  type Offer,
  type OfferBatch,
} from '../../shared/supplier-offers';
import { DomainError } from '../../shared/errors';

interface Header {
  id: string;
  revision: number;
  status: string;
  reference: string;
  date: string;
  supplierId: string;
  supplier: string;
  locationId: string;
  destination: string;
  delivery: string | null;
  active: number;
  termsJson: string | null;
}
interface ProductRow {
  id: string;
  productId: string;
  name: string;
  price: number | null;
  quoted: number;
  unit: 'UNIT' | 'KG';
  compatible: number;
}
export function readOffers(db: Database.Database, raw: unknown, today: string): OfferBatch {
  const selection = OfferSelection.parse(raw).orders;
  const ids = JSON.stringify(selection.map((row) => row.id));
  const headers = db
    .prepare(
      `SELECT o.id, o.revision, o.status, o.created_at_utc date, q.reference, q.terms_json termsJson,
 o.supplier_id supplierId, s.name supplier, o.location_id locationId, l.name destination, o.expected_date delivery,
 (s.active AND l.active) active FROM supplier_quotations q JOIN replenishment_orders o ON o.id=q.order_id
 JOIN suppliers s ON s.id=o.supplier_id JOIN locations l ON l.id=o.location_id
 WHERE o.id IN (SELECT value FROM json_each(?)) ORDER BY s.name,o.number DESC`,
    )
    .all(ids) as Header[];
  if (
    headers.length !== selection.length ||
    selection.some((v) => !headers.some((h) => h.id === v.id && h.revision === v.revision))
  )
    throw new DomainError(
      'REVISION_CONFLICT',
      'Cambió una cotización. Actualizá el listado y volvé a seleccionarla.',
    );
  if (new Set(headers.map((h) => h.locationId)).size !== 1)
    throw new DomainError('VALIDATION', 'Elegí cotizaciones para el mismo destino.');
  if (new Set(headers.map((h) => h.supplierId)).size !== headers.length)
    throw new DomainError(
      'VALIDATION',
      'Elegí una sola versión por proveedor para evitar mezclar condiciones.',
    );
  const rows = db
    .prepare(
      `SELECT l.order_id id,l.product_id productId,l.name,l.unit,l.estimated_cost_cents price,l.ordered_base quoted,
 (p.active AND p.sale_unit=l.unit) compatible FROM replenishment_order_lines l JOIN products p ON p.id=l.product_id
 WHERE l.order_id IN (SELECT value FROM json_each(?)) ORDER BY l.rowid LIMIT 601`,
    )
    .all(ids) as ProductRow[];
  if (rows.length > 600)
    throw new DomainError('VALIDATION', 'Seleccioná hasta 600 renglones por comparación.');
  const offers = headers.map((h): Offer => {
    const { lines, ...terms } = OfferTerms.parse(h.termsJson ? JSON.parse(h.termsJson) : {});
    return {
      id: h.id,
      revision: h.revision,
      reference: h.reference,
      date: h.date,
      supplierId: h.supplierId,
      supplier: h.supplier,
      destination: h.destination,
      delivery: h.delivery,
      terms,
      blocked: !h.active
        ? 'Proveedor o destino inactivo'
        : h.status !== 'DRAFT'
          ? 'Histórica · pedido procesado o cancelado'
          : terms.validUntil && terms.validUntil < today
            ? 'Vencida'
            : '',
      lines: rows
        .filter((row) => row.id === h.id)
        .map((row) => ({
          productId: row.productId,
          name: row.name,
          unit: row.unit,
          price: row.price,
          quoted: row.quoted,
          blocked: row.compatible ? '' : 'Producto inactivo o unidad modificada',
          ...(lines[row.productId] ?? LineTerms.parse({})),
        })),
    };
  });
  return { today, offers };
}
