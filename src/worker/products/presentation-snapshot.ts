import type Database from 'better-sqlite3';
import { snapshotPresentationLine } from '../../domain/wholesale-rules';
import { DomainError } from '../../shared/errors';

// Only the trusted checkout/purchase service may call this, inside its existing transaction.
// resolvedPriceCents must be calculated by that service, never accepted directly from the client.
export function recordPresentationSnapshot(
  db: Database.Database,
  kind: 'SALE' | 'PURCHASE',
  itemId: string,
  productId: string,
  presentationId: string,
  expectedRevision: number,
  count: number,
  resolvedPriceCents: number,
): void {
  if (!db.inTransaction) throw new Error('La instantánea requiere una transacción.');
  const row = db
    .prepare(
      'SELECT id,product_id,factor_base,revision,active FROM product_presentations WHERE id=?',
    )
    .get(presentationId) as
    | { id: string; product_id: string; factor_base: number; revision: number; active: number }
    | undefined;
  if (!row) throw new DomainError('NOT_FOUND', 'No se encontró la presentación.');
  const snapshot = snapshotPresentationLine(
    {
      id: row.id,
      productId: row.product_id,
      factorBase: row.factor_base,
      priceCents: resolvedPriceCents,
      revision: row.revision,
      active: Boolean(row.active),
    },
    productId,
    count,
    expectedRevision,
  );
  const table = kind === 'SALE' ? 'sale_items' : 'purchase_items';
  const result = db
    .prepare(
      `UPDATE ${table} SET presentation_id=?,presentation_revision=?,presentation_factor_base=?,presentation_count=?,presentation_price_cents=? WHERE id=? AND product_id=? AND quantity_base=? AND presentation_id IS NULL`,
    )
    .run(
      snapshot.presentationId,
      snapshot.presentationRevision,
      snapshot.factorBase,
      snapshot.presentationCount,
      snapshot.unitPriceCents,
      itemId,
      productId,
      snapshot.quantityBase,
    );
  if (!result.changes)
    throw new DomainError(
      'REVISION_CONFLICT',
      'La línea no coincide con la presentación o ya tiene una instantánea.',
    );
}
