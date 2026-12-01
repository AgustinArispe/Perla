import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { PresentationSaveSchema, type PresentationSaveInput } from '../../shared/presentations';
import { DomainError } from '../../shared/errors';
import type { User } from '../../shared/auth';
import { recordAudit } from '../auth/audit';

type Presentation = {
  id: string;
  productId: string;
  name: string;
  barcode: string | null;
  factorBase: number;
  priceCents: number | null;
  active: boolean;
  revision: number;
};
type Row = {
  id: string;
  product_id: string;
  name: string;
  barcode: string | null;
  factor_base: number;
  price_cents: number | null;
  active: number;
  revision: number;
};
const map = (row: Row): Presentation => ({
  id: row.id,
  productId: row.product_id,
  name: row.name,
  barcode: row.barcode,
  factorBase: row.factor_base,
  priceCents: row.price_cents,
  active: Boolean(row.active),
  revision: row.revision,
});

// Internal draft: not registered as an operation until snapshots and the checkout are integrated.
export class PresentationService {
  constructor(private readonly db: Database.Database) {}

  list(
    productId: string,
    after?: { name: string; id: string },
  ): { items: Presentation[]; nextCursor: { name: string; id: string } | null } {
    const rows = this.db
      .prepare(
        `SELECT * FROM product_presentations WHERE product_id=? AND (? IS NULL OR name > ? OR (name = ? AND id > ?)) ORDER BY name,id LIMIT 101`,
      )
      .all(
        productId,
        after?.name ?? null,
        after?.name ?? null,
        after?.name ?? null,
        after?.id ?? null,
      ) as Row[];
    const page = rows.slice(0, 100);
    const last = page.at(-1);
    return {
      items: page.map(map),
      nextCursor: rows.length > 100 && last ? { name: last.name, id: last.id } : null,
    };
  }

  save(raw: PresentationSaveInput, actor: User): Presentation {
    if (!actor.active || (actor.role !== 'OWNER' && actor.role !== 'ADMIN'))
      throw new DomainError('FORBIDDEN', 'Sólo el responsable puede editar presentaciones.');
    const input = PresentationSaveSchema.parse(raw);
    return this.db.transaction(() => {
      if (!this.db.prepare('SELECT 1 FROM products WHERE id=?').get(input.productId))
        throw new DomainError('NOT_FOUND', 'No se encontró el producto.');
      const id = input.id ?? randomUUID();
      if (input.id) {
        const result = this.db
          .prepare(
            `UPDATE product_presentations SET name=?,barcode=?,factor_base=?,price_cents=?,active=?,revision=revision+1 WHERE id=? AND product_id=? AND revision=?`,
          )
          .run(
            input.name,
            input.barcode,
            input.factorBase,
            input.priceCents,
            Number(input.active),
            id,
            input.productId,
            input.expectedRevision,
          );
        if (!result.changes)
          throw new DomainError('REVISION_CONFLICT', 'La presentación cambió; actualizá la vista.');
      } else {
        this.db
          .prepare(
            'INSERT INTO product_presentations(id,product_id,name,barcode,factor_base,price_cents,active,revision) VALUES(?,?,?,?,?,?,?,1)',
          )
          .run(
            id,
            input.productId,
            input.name,
            input.barcode,
            input.factorBase,
            input.priceCents,
            Number(input.active),
          );
      }
      recordAudit(this.db, actor, 'presentations.save', id);
      return map(this.db.prepare('SELECT * FROM product_presentations WHERE id=?').get(id) as Row);
    })();
  }
}
