import type { Database } from 'better-sqlite3';
import type { User } from '../../shared/auth';
import type { Source, StockPlan } from '../../shared/order-sources';
import { DomainError } from '../../shared/errors';
import { BusinessUnitService } from '../business-units/service';
import { mayOperateLocation } from '../locations/service';
import { recordAudit } from '../auth/audit';

export function bindSeller(db: Database, id: string, actor: User) {
  db.prepare(
    "UPDATE commercial_documents SET selling_unit_id=? WHERE id=? AND selling_unit_id IS NULL AND kind='ORDER' AND is_orc=0",
  ).run(new BusinessUnitService(db).resolve(actor).id, id);
}
export function stockPlan(db: Database, id: string, actor: User): StockPlan {
  const business = new BusinessUnitService(db).status(actor);
  const order = db
    .prepare('SELECT selling_unit_id id FROM commercial_documents WHERE id=?')
    .get(id) as { id: string | null };
  const seller = business.units.find((u) => u.id === order.id) ?? business.current;
  const units = business.enabled ? business.units : [business.current];
  const locations = (
    db
      .prepare('SELECT id,name FROM locations WHERE active=1 ORDER BY is_default DESC,name')
      .all() as StockPlan['locations']
  ).filter((l) => mayOperateLocation(actor, l.id));
  const sources = db
    .prepare(
      `SELECT l.id lineId,o.location_id locationId,o.unit_id unitId,o.route FROM order_sources o JOIN commercial_lines l ON l.id=o.line_id WHERE l.document_id=?`,
    )
    .all(id) as Source[];
  const tracked = (
    db
      .prepare(
        'SELECT l.id FROM commercial_lines l JOIN products p ON p.id=l.product_id WHERE l.document_id=? AND p.track_stock=1',
      )
      .all(id) as { id: string }[]
  ).map((r) => r.id);
  const stock = db
    .prepare(
      `SELECT l.id lineId,b.location_id locationId,b.quantity_base-
  coalesce((SELECT sum(r.quantity_base) FROM stock_reservations r JOIN commercial_lines other ON other.id=r.line_id
   WHERE other.product_id=l.product_id AND r.location_id=b.location_id AND r.line_id<>l.id),0) available,
  coalesce((SELECT sum(quantity_base) FROM stock_reservations WHERE line_id=l.id AND location_id=b.location_id),0) reserved
  FROM commercial_lines l JOIN location_inventory_balances b ON b.product_id=l.product_id
  WHERE l.document_id=? AND b.location_id IN (SELECT value FROM json_each(?))`,
    )
    .all(id, JSON.stringify(locations.map((l) => l.id))) as StockPlan['stock'];
  return { seller, units, locations, sources, tracked, stock };
}

export function setSources(
  db: Database,
  actor: User,
  id: string,
  revision: number,
  sources: Source[],
) {
  return db
    .transaction(() => {
      const changed = db
        .prepare(
          "UPDATE commercial_documents SET revision=revision+1 WHERE id=? AND kind='ORDER' AND is_orc=0 AND revision=? AND status IN ('DRAFT','CONFIRMED','PARTIAL')",
        )
        .run(id, revision);
      if (!changed.changes)
        throw new DomainError(
          'REVISION_CONFLICT',
          'Actualizá el pedido antes de cambiar el origen.',
        );
      bindSeller(db, id, actor);
      const plan = stockPlan(db, id, actor);
      if (plan.seller.id !== new BusinessUnitService(db).resolve(actor).id)
        throw new DomainError('FORBIDDEN', 'Operá desde ' + plan.seller.name + '.');
      const pending = db
        .prepare(
          `SELECT l.id FROM commercial_lines l WHERE l.document_id=? AND l.quantity_base>
     coalesce((SELECT sum(i.quantity_base) FROM sale_items i JOIN sales s ON s.id=i.sale_id WHERE i.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0)`,
        )
        .all(id) as { id: string }[];
      if (
        pending.length !== sources.length ||
        pending.some((l) => !sources.some((s) => s.lineId === l.id))
      )
        throw new DomainError('VALIDATION', 'Revisá los artículos pendientes.');
      for (const source of sources) {
        if (
          !plan.locations.some((l) => l.id === source.locationId) ||
          !plan.units.some((u) => u.id === source.unitId)
        )
          throw new DomainError('VALIDATION', 'El origen no está disponible.');
        if (source.unitId === plan.seller.id && source.route === 'RDT')
          throw new DomainError('VALIDATION', 'El RDT requiere un pase entre empresas.');
        if (
          db
            .prepare('SELECT 1 FROM stock_reservations WHERE line_id=? AND location_id<>?')
            .get(source.lineId, source.locationId)
        )
          throw new DomainError(
            'VALIDATION',
            'Liberá la reserva del otro depósito antes de cambiar el origen.',
          );
        db.prepare(
          `INSERT INTO order_sources VALUES(?,?,?,?) ON CONFLICT(line_id) DO UPDATE SET unit_id=excluded.unit_id,location_id=excluded.location_id,route=excluded.route`,
        ).run(source.lineId, source.unitId, source.locationId, source.route);
      }
      recordAudit(db, actor, 'commercial.order.source', id);
      return { revision: revision + 1 };
    })
    .immediate();
}

export function deliverySource(
  db: Database,
  actor: User,
  id: string,
  locationId: string,
  lineIds: string[],
) {
  bindSeller(db, id, actor);
  const plan = stockPlan(db, id, actor);
  if (plan.seller.id !== new BusinessUnitService(db).resolve(actor).id)
    throw new DomainError('FORBIDDEN', 'Remití desde ' + plan.seller.name + '.');
  const location = plan.locations.find((l) => l.id === locationId);
  if (!location) throw new DomainError('VALIDATION', 'Depósito no disponible.');
  const origins = lineIds.map(
    (lineId) =>
      plan.sources.find((s) => s.lineId === lineId) ?? {
        unitId: plan.seller.id,
        locationId,
        route: 'REM',
      },
  );
  const first = origins[0]!;
  const source = plan.units.find((u) => u.id === first.unitId);
  if (
    !source ||
    origins.some(
      (o) => o.locationId !== locationId || o.unitId !== first.unitId || o.route !== first.route,
    )
  )
    throw new DomainError('VALIDATION', 'Revisá el origen del PED. Remití un origen por vez.');
  return { source, seller: plan.seller, location, route: first.route };
}
