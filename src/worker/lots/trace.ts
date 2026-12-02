import type Database from 'better-sqlite3';

import type { LotTraceInput, LotTraceEntry } from '../../shared/lots';

/** Trace only records that actually exist; transfer receipt and cancellation are separate events. */
export function traceLot(
  db: Database.Database,
  input: LotTraceInput,
  scopeLocationIds?: string[],
): { items: LotTraceEntry[]; nextCursor: string | null } {
  const rows = db
    .prepare(
      `
    SELECT * FROM (
      SELECT 'm:' || m.sequence AS id, m.kind AS kind, m.delta_base AS quantityBase,
             m.actor_name AS actorName, m.created_at_utc AS createdAt,
             COALESCE(p.id, s.id, original.id) AS documentId,
             COALESCE(p.number, s.number, returned.number) AS documentNumber,
             CASE WHEN p.id IS NOT NULL THEN 'PURCHASE' WHEN s.id IS NOT NULL THEN 'SALE'
               WHEN returned.id IS NOT NULL THEN 'RETURN' END AS documentKind,
             m.location_id AS locationId, loc.name AS locationName
      FROM lot_movements m
      LEFT JOIN purchase_items pi ON pi.id=m.purchase_item_id
      LEFT JOIN purchases p ON p.id=pi.purchase_id
      LEFT JOIN sale_items si ON si.id=m.sale_item_id
      LEFT JOIN sale_orders s ON s.id=si.sale_id
      LEFT JOIN sale_return_items ri ON ri.id=m.return_item_id
      LEFT JOIN sale_returns returned ON returned.id=ri.return_id
      LEFT JOIN sale_orders original ON original.id=returned.sale_id
      LEFT JOIN locations loc ON loc.id=m.location_id
      WHERE m.lot_id=@lotId
      UNION ALL
      SELECT 't:' || e.sequence AS id, 'TRANSFER_' || e.kind AS kind,
             CASE e.kind WHEN 'DISPATCHED' THEN -l.dispatched_base WHEN 'RECEIVED' THEN COALESCE(l.received_base,0) ELSE l.dispatched_base END AS quantityBase,
             e.actor_name AS actorName, e.created_at_utc AS createdAt, t.id AS documentId,t.number AS documentNumber,'TRANSFER' AS documentKind,
             CASE e.kind WHEN 'RECEIVED' THEN t.to_location_id ELSE t.from_location_id END AS locationId,
             loc.name AS locationName
      FROM stock_transfer_item_lots l
      JOIN stock_transfer_items i ON i.id=l.transfer_item_id
      JOIN stock_transfers t ON t.id=i.transfer_id
      JOIN stock_transfer_events e ON e.transfer_id=t.id
      LEFT JOIN locations loc ON loc.id=CASE e.kind WHEN 'RECEIVED' THEN t.to_location_id ELSE t.from_location_id END
      WHERE l.lot_id=@lotId
    ) WHERE (@before IS NULL OR createdAt || '|' || id < @before)
      AND (@fromDate IS NULL OR createdAt >= @fromDate)
      AND (@toDate IS NULL OR createdAt < @toDate)
      AND (@locationId IS NULL OR locationId = @locationId)
      AND (@scope IS NULL OR locationId IN (SELECT value FROM json_each(@scope)))
    ORDER BY createdAt DESC, id DESC LIMIT @limit
  `,
    )
    .all({
      lotId: input.lotId,
      scope: scopeLocationIds?.length ? JSON.stringify(scopeLocationIds) : null,
      locationId: input.locationId ?? null,
      before: input.before ?? null,
      limit: input.limit + 1,
      fromDate: input.fromDate ? new Date(`${input.fromDate}T00:00:00-03:00`).toISOString() : null,
      toDate: input.toDate
        ? new Date(new Date(`${input.toDate}T00:00:00-03:00`).getTime() + 86400000).toISOString()
        : null,
    }) as LotTraceEntry[];
  const hasMore = rows.length > input.limit;
  const items = rows.slice(0, input.limit);
  const last = items.at(-1);
  return { items, nextCursor: hasMore && last ? `${last.createdAt}|${last.id}` : null };
}
