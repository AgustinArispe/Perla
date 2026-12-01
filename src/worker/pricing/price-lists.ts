import type Database from 'better-sqlite3';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import {
  PriceListDocumentSaveSchema as SavePriceList,
  PriceListPatchSchema,
} from '../../shared/price-lists';
import { recordAudit } from '../auth/audit';

type Item = { product_id: string; presentation_id: string | null; price_cents: number };

// Internal draft: registration and write paths require authorization and audit.
export class PriceListService {
  constructor(private readonly db: Database.Database) {}

  patch(raw: z.input<typeof PriceListPatchSchema>, actor: User): { id: string; revision: number } {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Sólo el responsable puede editar listas.');
    const input = PriceListPatchSchema.parse(raw);
    return this.db
      .transaction(() => {
        const changed = this.db
          .prepare(
            'UPDATE price_lists SET name=?,active=?,valid_from=?,valid_until=?,allow_promotion=?,revision=revision+1 WHERE id=? AND revision=?',
          )
          .run(
            input.name,
            Number(input.active),
            input.validFrom,
            input.validUntil,
            Number(input.allowPromotion),
            input.id,
            input.expectedRevision,
          );
        if (!changed.changes)
          throw new DomainError('REVISION_CONFLICT', 'La lista cambió. Actualizá la vista.');
        const remove = this.db.prepare('DELETE FROM price_list_items WHERE list_id=? AND id=?');
        for (const id of input.remove)
          if (!remove.run(input.id, id).changes)
            throw new DomainError('VALIDATION', 'El artículo ya no pertenece a la lista.');
        const find = this.db.prepare(
          'SELECT id FROM price_list_items WHERE list_id=? AND product_id=? AND presentation_id IS ?',
        );
        const update = this.db.prepare('UPDATE price_list_items SET price_cents=? WHERE id=?');
        const insert = this.db.prepare(
          'INSERT INTO price_list_items(id,list_id,product_id,presentation_id,price_cents) VALUES(?,?,?,?,?)',
        );
        for (const item of input.upsert) {
          const existing = find.get(input.id, item.productId, item.presentationId) as
            { id: string } | undefined;
          if (existing) update.run(item.priceCents, existing.id);
          else
            insert.run(
              randomUUID(),
              input.id,
              item.productId,
              item.presentationId,
              item.priceCents,
            );
        }
        recordAudit(this.db, actor, 'priceLists.patch', input.id);
        return { id: input.id, revision: input.expectedRevision + 1 };
      })
      .immediate();
  }

  list(raw: { limit?: number; after?: { name: string; id: string } }, actor: User) {
    if (!actor.active || (actor.role !== 'OWNER' && actor.role !== 'ADMIN'))
      throw new DomainError('FORBIDDEN', 'Sólo el responsable puede consultar listas.');
    const input = z
      .strictObject({
        limit: z.number().int().min(1).max(100).default(50),
        after: z.strictObject({ name: z.string().max(100), id: z.uuid() }).optional(),
      })
      .parse(raw);
    const rows = this.db
      .prepare(
        `SELECT id,name,active,valid_from AS validFrom,valid_until AS validUntil,allow_promotion AS allowPromotion,revision FROM price_lists WHERE (? IS NULL OR name>? OR (name=? AND id>?)) ORDER BY name,id LIMIT ?`,
      )
      .all(
        input.after?.name ?? null,
        input.after?.name ?? null,
        input.after?.name ?? null,
        input.after?.id ?? null,
        input.limit + 1,
      ) as {
      id: string;
      name: string;
      active: number;
      validFrom: string | null;
      validUntil: string | null;
      allowPromotion: number;
      revision: number;
    }[];
    const page = rows.slice(0, input.limit);
    const last = page.at(-1);
    return {
      items: page.map((row) => ({
        ...row,
        active: Boolean(row.active),
        allowPromotion: Boolean(row.allowPromotion),
      })),
      nextCursor: rows.length > input.limit && last ? { name: last.name, id: last.id } : null,
    };
  }

  detail(id: string, actor: User, afterId?: string) {
    if (!actor.active || (actor.role !== 'OWNER' && actor.role !== 'ADMIN'))
      throw new DomainError('FORBIDDEN', 'Sólo el responsable puede consultar listas.');
    z.uuid().parse(id);
    if (afterId !== undefined) z.uuid().parse(afterId);
    const row = this.db
      .prepare(
        'SELECT id,name,active,valid_from AS validFrom,valid_until AS validUntil,allow_promotion AS allowPromotion,revision FROM price_lists WHERE id=?',
      )
      .get(id) as
      | {
          id: string;
          name: string;
          active: number;
          validFrom: string | null;
          validUntil: string | null;
          allowPromotion: number;
          revision: number;
        }
      | undefined;
    if (!row) throw new DomainError('NOT_FOUND', 'No se encontró la lista.');
    const items = this.db
      .prepare(
        'SELECT i.id,i.product_id AS productId,p.name AS productName,i.presentation_id AS presentationId,pr.name AS presentationName,i.price_cents AS priceCents FROM price_list_items i JOIN products p ON p.id=i.product_id LEFT JOIN product_presentations pr ON pr.id=i.presentation_id WHERE i.list_id=? AND (? IS NULL OR i.id>?) ORDER BY i.id LIMIT 101',
      )
      .all(id, afterId ?? null, afterId ?? null) as {
      id: string;
      productId: string;
      productName: string;
      presentationId: string | null;
      presentationName: string | null;
      priceCents: number;
    }[];
    const page = items.slice(0, 100);
    return {
      ...row,
      active: Boolean(row.active),
      allowPromotion: Boolean(row.allowPromotion),
      items: page,
      nextCursor: items.length > 100 ? page.at(-1)!.id : null,
    };
  }

  assignToCustomer(
    customerId: string,
    listId: string | null,
    expectedRevision: number,
    actor: User,
  ): number {
    z.uuid().parse(customerId);
    if (listId !== null) z.uuid().parse(listId);
    z.number().int().positive().parse(expectedRevision);
    if (!actor.active || (actor.role !== 'OWNER' && actor.role !== 'ADMIN'))
      throw new DomainError('FORBIDDEN', 'Sólo el responsable puede asignar listas.');
    return this.db
      .transaction(() => {
        if (
          listId &&
          !this.db.prepare('SELECT 1 FROM price_lists WHERE id=? AND active=1').get(listId)
        )
          throw new DomainError('VALIDATION', 'La lista no existe o está inactiva.');
        const result = this.db
          .prepare(
            'UPDATE parties SET default_price_list_id=?,revision=revision+1,updated_at_utc=? WHERE id=? AND is_customer=1 AND revision=?',
          )
          .run(listId, new Date().toISOString(), customerId, expectedRevision);
        if (!result.changes)
          throw new DomainError('REVISION_CONFLICT', 'El cliente cambió. Actualizá la vista.');
        recordAudit(this.db, actor, 'priceLists.assign', customerId);
        return expectedRevision + 1;
      })
      .immediate();
  }

  pricesForCustomer(customerId: string, businessDate: string, productIds: readonly string[]) {
    const customer = this.db
      .prepare(
        'SELECT default_price_list_id AS listId FROM parties WHERE id=? AND is_customer=1 AND active=1',
      )
      .get(customerId) as { listId: string | null } | undefined;
    if (!customer) throw new DomainError('NOT_FOUND', 'El cliente no existe o está inactivo.');
    return customer.listId ? this.prices(customer.listId, businessDate, productIds) : null;
  }

  save(raw: z.input<typeof SavePriceList>, actor: User): { id: string; revision: number } {
    if (!actor.active || (actor.role !== 'OWNER' && actor.role !== 'ADMIN'))
      throw new DomainError('FORBIDDEN', 'Sólo el responsable puede editar listas.');
    const input = SavePriceList.parse(raw);
    return this.db
      .transaction(() => {
        const id = input.id ?? randomUUID();
        if (input.id) {
          const result = this.db
            .prepare(
              'UPDATE price_lists SET name=?,active=?,valid_from=?,valid_until=?,allow_promotion=?,revision=revision+1 WHERE id=? AND revision=?',
            )
            .run(
              input.name,
              Number(input.active),
              input.validFrom,
              input.validUntil,
              Number(input.allowPromotion),
              id,
              input.expectedRevision,
            );
          if (!result.changes)
            throw new DomainError('REVISION_CONFLICT', 'La lista cambió. Actualizá la vista.');
          this.db.prepare('DELETE FROM price_list_items WHERE list_id=?').run(id);
        } else {
          this.db
            .prepare(
              'INSERT INTO price_lists(id,name,active,valid_from,valid_until,allow_promotion,revision) VALUES(?,?,?,?,?,?,1)',
            )
            .run(
              id,
              input.name,
              Number(input.active),
              input.validFrom,
              input.validUntil,
              Number(input.allowPromotion),
            );
        }
        const insert = this.db.prepare(
          'INSERT INTO price_list_items(id,list_id,product_id,presentation_id,price_cents) VALUES(?,?,?,?,?)',
        );
        for (const item of input.items)
          insert.run(randomUUID(), id, item.productId, item.presentationId, item.priceCents);
        recordAudit(this.db, actor, 'priceLists.save', id);
        return { id, revision: input.id ? input.expectedRevision! + 1 : 1 };
      })
      .immediate();
  }

  prices(
    listId: string,
    businessDate: string,
    productIds: readonly string[],
  ): {
    allowPromotion: boolean;
    prices: { productId: string; presentationId: string | null; priceCents: number }[];
  } | null {
    if (productIds.length > 100 || !/^\d{4}-\d{2}-\d{2}$/.test(businessDate))
      throw new RangeError('Fecha o cantidad de productos inválida.');
    const list = this.db
      .prepare(
        `SELECT allow_promotion FROM price_lists WHERE id=? AND active=1 AND (valid_from IS NULL OR valid_from<=?) AND (valid_until IS NULL OR valid_until>=?)`,
      )
      .get(listId, businessDate, businessDate) as { allow_promotion: number } | undefined;
    if (!list) return null;
    if (productIds.length === 0)
      return { allowPromotion: Boolean(list.allow_promotion), prices: [] };
    const placeholders = productIds.map(() => '?').join(',');
    const rows = this.db
      .prepare(
        `SELECT i.product_id,i.presentation_id,i.price_cents FROM price_list_items i LEFT JOIN product_presentations p ON p.id=i.presentation_id WHERE i.list_id=? AND i.product_id IN (${placeholders}) AND (i.presentation_id IS NULL OR p.active=1) ORDER BY i.product_id,i.presentation_id`,
      )
      .all(listId, ...productIds) as Item[];
    return {
      allowPromotion: Boolean(list.allow_promotion),
      prices: rows.map((row) => ({
        productId: row.product_id,
        presentationId: row.presentation_id,
        priceCents: row.price_cents,
      })),
    };
  }
}
