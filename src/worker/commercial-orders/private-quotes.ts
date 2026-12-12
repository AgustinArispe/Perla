import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import {
  workspaceCommand,
  quoteBody,
  type QuoteBody,
  type SavedQuote,
  type PreparedQuote,
} from '../../shared/quote-workspace';
import { moneyInput, parseArs, parseQuantity, quantityInput } from '../../domain/values';
import { BusinessUnitService } from '../business-units/service';
import { CatalogRepository } from '../products/repository';
import { CustomerService } from '../customers/service';
import { CommercialOrderService } from './service';

export class PrivateQuotes {
  constructor(
    private db: Database.Database,
    private catalog: CatalogRepository,
    private customers: CustomerService,
  ) {}
  private hydrate(body: QuoteBody): PreparedQuote {
    const warnings: string[] = [];
    const lines = body.lines.map((line) => {
      const product = this.catalog.get(line.productId);
      if (!product.active) warnings.push(product.name + ' está inactivo.');
      if (product.saleUnit !== line.unit)
        warnings.push('Cambió la unidad de ' + product.name + '. Revisá la cantidad.');
      if (product.priceCents !== line.catalogPrice)
        warnings.push(
          product.name +
            ' cambió de precio. Catálogo actual $ ' +
            moneyInput(product.priceCents) +
            '. Revisá el precio cotizado.',
        );
      return {
        product,
        lineId: line.lineId ?? randomUUID(),
        price: line.price,
        quantity: line.quantity,
        presentation: line.presentation,
      };
    });
    return {
      customer: body.customerId ? this.customers.get(body.customerId) : null,
      validUntil: body.validUntil,
      conditions: body.conditions,
      source: body.source,
      lines,
      warnings,
    };
  }
  run(raw: unknown, actor: User) {
    const cmd = workspaceCommand.parse(raw);
    const unit = new BusinessUnitService(this.db).resolve(actor).id;
    const scope = [actor.id, unit];
    if (cmd.action === 'resolve') {
      const products = Object.fromEntries(
        [...new Set(cmd.products)].map((query) => [
          query,
          this.catalog.search({ query, activeOnly: true, limit: 10 }).items,
        ]),
      );
      return {
        products,
        customers: cmd.customer
          ? this.customers.search({ query: cmd.customer, activeOnly: true, limit: 10 }).items
          : [],
      };
    }
    if (cmd.action === 'list')
      return this.db
        .prepare(
          'SELECT id,title,revision,updated FROM quote_workspaces WHERE owner_id=? AND unit_id=? ORDER BY updated DESC,id',
        )
        .all(...scope);
    if (cmd.action === 'fromDocument') {
      const doc = this.db
        .prepare(
          "SELECT customer_id customerId,conditions,valid_until validUntil,revision FROM commercial_documents WHERE id=? AND kind='QUOTE'",
        )
        .get(cmd.id) as
        | {
            customerId: string | null;
            conditions: string | null;
            validUntil: string;
            revision: number;
          }
        | undefined;
      if (!doc) throw new DomainError('NOT_FOUND', 'No se encontró la cotización.');
      const rows = this.db
        .prepare(
          'SELECT product_id productId,presentation,unit,quantity_base quantity,unit_price_cents price FROM commercial_lines WHERE document_id=? ORDER BY position',
        )
        .all(cmd.id) as {
        productId: string;
        presentation: string | null;
        unit: 'KG' | 'UNIT';
        quantity: number;
        price: number;
      }[];
      return this.hydrate({
        customerId: doc.customerId,
        conditions: doc.conditions ?? '',
        validUntil: doc.validUntil,
        source: cmd.version ? { id: cmd.id, revision: doc.revision } : null,
        lines: rows.map((row) => ({
          ...row,
          presentation: row.presentation ?? '',
          catalogPrice: this.catalog.get(row.productId).priceCents,
          quantity: quantityInput(row.quantity, row.unit),
          price: moneyInput(row.price),
        })),
      });
    }
    return this.db
      .transaction(() => {
        const row = this.db
          .prepare(
            'SELECT id,title,body,revision,updated FROM quote_workspaces WHERE owner_id=? AND unit_id=? AND id=?',
          )
          .get(...scope, cmd.id) as (SavedQuote & { body: string }) | undefined;
        if (cmd.action === 'load') {
          if (!row) throw new DomainError('NOT_FOUND', 'El borrador privado no está disponible.');
          const { body, ...summary } = row;
          return { ...summary, draft: this.hydrate(quoteBody.parse(JSON.parse(body))) };
        }
        const erase = () =>
          this.db
            .prepare('DELETE FROM quote_workspaces WHERE owner_id=? AND unit_id=? AND id=?')
            .run(...scope, cmd.id);
        if (cmd.action === 'confirm' && cmd.operationKey !== cmd.id)
          throw new DomainError('VALIDATION', 'La clave debe corresponder al borrador.');
        const processed = this.db
          .prepare('SELECT actor_id AS actor FROM commercial_documents WHERE operation_key=?')
          .get(cmd.id) as { actor: string } | undefined;
        if (processed && (processed.actor !== actor.id || cmd.action !== 'confirm'))
          throw new DomainError('REVISION_CONFLICT', 'El borrador ya fue procesado.');
        if (!processed && (row?.revision ?? 0) !== cmd.revision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El borrador cambió en otra pestaña. Retomalo antes de guardar.',
          );
        if (cmd.action === 'discard') {
          erase();
          return null;
        }
        if (cmd.action === 'save') {
          const updated = new Date().toISOString();
          if (row)
            this.db
              .prepare(
                'UPDATE quote_workspaces SET title=?,body=?,revision=revision+1,updated=? WHERE owner_id=? AND unit_id=? AND id=?',
              )
              .run(cmd.title, JSON.stringify(cmd.body), updated, ...scope, cmd.id);
          else
            this.db
              .prepare(
                'INSERT INTO quote_workspaces(id,title,body,revision,updated,owner_id,unit_id) VALUES(?,?,?,1,?,?,?)',
              )
              .run(cmd.id, cmd.title, JSON.stringify(cmd.body), updated, ...scope);
          return { id: cmd.id, title: cmd.title, revision: cmd.revision + 1, updated };
        }
        const body = cmd.body;
        const lines = body.lines.map((line) => {
          if (!processed) {
            const product = this.catalog.get(line.productId);
            if (
              product.priceCents !== line.catalogPrice ||
              product.saleUnit !== line.unit ||
              !product.active
            )
              throw new DomainError(
                'REVISION_CONFLICT',
                'Cambió el catálogo para ' +
                  product.name +
                  '. Guardá el borrador y retomalo para revisar.',
              );
          }
          return {
            productId: line.productId,
            quantityBase: parseQuantity(line.quantity, line.unit),
            unitPriceCents: parseArs(line.price),
            presentation: line.presentation,
          };
        });
        const input = {
          operationKey: cmd.operationKey,
          lines,
          customerId: body.customerId,
          conditions: body.conditions,
          validUntil: body.validUntil,
        };
        const service = new CommercialOrderService(this.db);
        const result = body.source
          ? service.newQuoteVersion(body.source.id, body.source.revision, input, actor)
          : service.createQuote(input, actor);
        if (!processed) erase();
        return result;
      })
      .immediate();
  }
}
