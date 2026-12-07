import { bindSeller } from './sources';
import { createHash, randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import { DomainError } from '../../shared/errors';
import type { User } from '../../shared/auth';
import { recordAudit } from '../auth/audit';
import { CommercialQuoteSchema, CommercialOrderSchema } from '../../shared/commercial-orders';

const quoteSchema = CommercialQuoteSchema;
type QuoteInput = z.infer<typeof quoteSchema>;
const orderSchema = CommercialOrderSchema;
type OrderInput = z.infer<typeof orderSchema>;
type Header = {
  id: string;
  kind: string;
  status: string;
  revision: number;
  valid_until: string | null;
  payload_hash: string;
};
type Line = {
  productId: string;
  productName: string;
  unit: string;
  quantityBase: number;
  unitPriceCents: number;
};
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

/** Draft service: deliberately not registered in the application or exposed over HTTP. */
export class CommercialOrderService {
  constructor(
    private readonly db: Database.Database,
    private readonly today: () => string = () =>
      new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
        new Date(),
      ),
  ) {}
  private authorize(actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN', 'SUPERVISOR'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para gestionar pedidos.');
  }
  private detail(id: string) {
    const h = this.db.prepare('SELECT * FROM commercial_documents WHERE id=?').get(id) as
      Header | undefined;
    if (!h) throw new DomainError('NOT_FOUND', 'El documento no existe.');
    const lines = this.db
      .prepare(
        'SELECT product_id productId,product_name productName,unit,quantity_base quantityBase,unit_price_cents unitPriceCents FROM commercial_lines WHERE document_id=? ORDER BY position',
      )
      .all(id) as Line[];
    return { id: h.id, status: h.status, revision: h.revision, lines };
  }
  private attachReference(id: string, reference?: string) {
    if (!reference) return;
    const row = this.db
      .prepare('SELECT customer_id FROM commercial_documents WHERE id=?')
      .get(id) as { customer_id: string | null };
    if (!row.customer_id)
      throw new DomainError('VALIDATION', 'Elegí un cliente para registrar su orden de compra.');
    if (
      this.db
        .prepare(
          'SELECT 1 FROM commercial_documents WHERE customer_id=? AND customer_reference=? COLLATE NOCASE',
        )
        .get(row.customer_id, reference)
    )
      throw new DomainError('VALIDATION', 'Ya existe una orden con ese número para este cliente.');
    this.db
      .prepare('UPDATE commercial_documents SET customer_reference=? WHERE id=?')
      .run(reference, id);
  }
  createQuote(raw: QuoteInput, actor: User) {
    return this.createDocument('QUOTE', quoteSchema.parse(raw), actor);
  }
  createOrder(raw: OrderInput, actor: User) {
    return this.createDocument('ORDER', orderSchema.parse(raw), actor);
  }
  private createDocument(
    kind: 'QUOTE' | 'ORDER',
    input: QuoteInput | OrderInput,
    actor: User,
    sourceVersionId: string | null = null,
  ) {
    this.authorize(actor);
    const payloadHash = sourceVersionId
      ? hash({ kind, input, sourceVersionId })
      : hash({ kind, input });
    return this.db.transaction(() => {
      const previous = this.db
        .prepare('SELECT id,payload_hash FROM commercial_documents WHERE operation_key=?')
        .get(input.operationKey) as Header | undefined;
      if (previous) {
        if (previous.payload_hash !== payloadHash)
          throw new DomainError('VALIDATION', 'La operación ya existe con otros datos.');
        return this.detail(previous.id);
      }
      if (
        input.customerId &&
        !this.db
          .prepare('SELECT id FROM parties WHERE id=? AND is_customer=1 AND active=1')
          .get(input.customerId)
      )
        throw new DomainError('VALIDATION', 'Cliente inválido.');
      const id = randomUUID();
      this.db
        .prepare(
          "INSERT INTO commercial_documents(id,kind,status,operation_key,payload_hash,customer_id,valid_until,conditions,created_at_utc,actor_id,source_version_id) VALUES (?,?,'DRAFT',?,?,?,?,?,?,?,?)",
        )
        .run(
          id,
          kind,
          input.operationKey,
          payloadHash,
          input.customerId,
          'validUntil' in input ? input.validUntil : null,
          input.conditions ?? null,
          new Date().toISOString(),
          actor.id,
          sourceVersionId,
        );
      if ('customerReference' in input && input.customerReference) {
        this.attachReference(id, input.customerReference);
        this.db
          .prepare("UPDATE commercial_documents SET is_orc=1,status='ACCEPTED' WHERE id=?")
          .run(id);
      }
      const insert = this.db.prepare(
        'INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents,presentation) VALUES (?,?,?,?,?,?,?,?,?)',
      );
      const findProduct = this.db.prepare(
        'SELECT name,sale_unit FROM products WHERE id=? AND active=1',
      );
      for (const [position, line] of input.lines.entries()) {
        const p = findProduct.get(line.productId) as
          { name: string; sale_unit: string } | undefined;
        if (!p) throw new DomainError('VALIDATION', 'Producto inválido.');
        insert.run(
          randomUUID(),
          id,
          position,
          line.productId,
          p.name,
          p.sale_unit,
          line.quantityBase,
          line.unitPriceCents,
          line.presentation ?? null,
        );
      }
      recordAudit(
        this.db,
        actor,
        kind === 'QUOTE' ? 'commercial.quote.create' : 'commercial.order.create',
        id,
      );
      if (kind === 'ORDER') bindSeller(this.db, id, actor);
      return this.detail(id);
    })();
  }
  newQuoteVersion(sourceId: string, revision: number, raw: QuoteInput, actor: User) {
    this.authorize(actor);
    const input = quoteSchema.parse(raw);
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare('SELECT id,payload_hash FROM commercial_documents WHERE operation_key=?')
          .get(input.operationKey) as { id: string; payload_hash: string } | undefined;
        if (previous) {
          if (previous.payload_hash !== hash({ kind: 'QUOTE', input, sourceVersionId: sourceId }))
            throw new DomainError('VALIDATION', 'La operación ya existe con otros datos.');
          return this.detail(previous.id);
        }
        const source = this.db
          .prepare("SELECT revision FROM commercial_documents WHERE id=? AND kind='QUOTE'")
          .get(sourceId) as { revision: number } | undefined;
        if (!source) throw new DomainError('NOT_FOUND', 'Presupuesto inexistente.');
        if (source.revision !== revision)
          throw new DomainError('REVISION_CONFLICT', 'El presupuesto cambió.');
        return this.createDocument('QUOTE', input, actor, sourceId);
      })
      .immediate();
  }
  acceptQuote(id: string, revision: number, actor: User) {
    this.authorize(actor);
    const businessDate = z.iso.date().parse(this.today());
    return this.db.transaction(() => {
      const h = this.db
        .prepare('SELECT * FROM commercial_documents WHERE id=? AND kind=?')
        .get(id, 'QUOTE') as Header | undefined;
      if (!h) throw new DomainError('NOT_FOUND', 'Presupuesto inexistente.');
      if (h.revision !== revision)
        throw new DomainError('REVISION_CONFLICT', 'El presupuesto cambió.');
      if (!['DRAFT', 'SENT'].includes(h.status))
        throw new DomainError('VALIDATION', 'El presupuesto ya fue resuelto.');
      if (h.valid_until && h.valid_until < businessDate)
        throw new DomainError('VALIDATION', 'El presupuesto está vencido.');
      this.db
        .prepare("UPDATE commercial_documents SET status='ACCEPTED',revision=revision+1 WHERE id=?")
        .run(id);
      recordAudit(this.db, actor, 'commercial.quote.accept', id);
      return this.detail(id);
    })();
  }
  transitionQuote(
    id: string,
    revision: number,
    target: 'SENT' | 'REJECTED' | 'CANCELLED',
    actor: User,
  ) {
    this.authorize(actor);
    return this.db.transaction(() => {
      const h = this.db
        .prepare("SELECT * FROM commercial_documents WHERE id=? AND kind='QUOTE'")
        .get(id) as Header | undefined;
      if (!h) throw new DomainError('NOT_FOUND', 'Presupuesto inexistente.');
      if (h.revision !== revision)
        throw new DomainError('REVISION_CONFLICT', 'El presupuesto cambió.');
      const allowed =
        target === 'SENT' ? h.status === 'DRAFT' : ['DRAFT', 'SENT'].includes(h.status);
      if (!allowed) throw new DomainError('VALIDATION', 'La transición no está permitida.');
      if (target === 'SENT' && h.valid_until && h.valid_until < this.today())
        throw new DomainError('VALIDATION', 'El presupuesto está vencido.');
      this.db
        .prepare('UPDATE commercial_documents SET status=?,revision=revision+1 WHERE id=?')
        .run(target, id);
      recordAudit(this.db, actor, `commercial.quote.${target.toLowerCase()}`, id);
      return this.detail(id);
    })();
  }
  convertQuote(id: string, operationKey: string, actor: User, reference?: string) {
    this.authorize(actor);
    z.uuid().parse(operationKey);
    return this.db.transaction(() => {
      const h = this.db
        .prepare("SELECT * FROM commercial_documents WHERE id=? AND kind='QUOTE'")
        .get(id) as Header | undefined;
      if (!h || h.status !== 'ACCEPTED')
        throw new DomainError('VALIDATION', 'El presupuesto debe estar aceptado.');
      if (this.db.prepare('SELECT 1 FROM commercial_documents WHERE origin_id=?').get(id))
        throw new DomainError(
          'VALIDATION',
          'La cotización ya tiene adjudicaciones. Revisá el saldo por renglón.',
        );
      const keyOwner = this.db
        .prepare('SELECT source_quote_id FROM commercial_documents WHERE operation_key=?')
        .get(operationKey) as { source_quote_id: string | null } | undefined;
      if (keyOwner && keyOwner.source_quote_id !== id)
        throw new DomainError(
          'IDEMPOTENCY_CONFLICT',
          'Ese identificador corresponde a otra operación.',
        );
      const existing = this.db
        .prepare('SELECT id,customer_reference FROM commercial_documents WHERE source_quote_id=?')
        .get(id) as { id: string; customer_reference: string | null } | undefined;
      if (existing && reference && existing.customer_reference !== reference)
        throw new DomainError('VALIDATION', 'Esta cotización ya tiene otro pedido asociado.');
      if (existing) return this.detail(existing.id);
      if (h.valid_until && h.valid_until < this.today())
        throw new DomainError('VALIDATION', 'El presupuesto está vencido. Creá una nueva versión.');
      const orderId = randomUUID();
      this.db
        .prepare(
          "INSERT INTO commercial_documents(id,kind,status,operation_key,payload_hash,customer_id,conditions,source_quote_id,created_at_utc,actor_id) SELECT ?,'ORDER','DRAFT',?,?,customer_id,conditions,id,?,? FROM commercial_documents WHERE id=?",
        )
        .run(orderId, operationKey, hash({ id }), new Date().toISOString(), actor.id, id);
      this.attachReference(orderId, reference);
      const copy = this.db.prepare(
        'INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents,presentation) SELECT ?,?,position,product_id,product_name,unit,quantity_base,unit_price_cents,presentation FROM commercial_lines WHERE id=?',
      );
      for (const line of this.db
        .prepare('SELECT id FROM commercial_lines WHERE document_id=?')
        .all(id) as { id: string }[])
        copy.run(randomUUID(), orderId, line.id);
      recordAudit(this.db, actor, 'commercial.quote.convert', orderId);
      bindSeller(this.db, orderId, actor);
      return this.detail(orderId);
    })();
  }
  allocate(
    id: string,
    key: string,
    input: { revision: number; items: { lineId: string; quantity: number }[] },
    actor: User,
    reference?: string,
  ) {
    this.authorize(actor);
    const digest = hash({ id, input, reference });
    return this.db
      .transaction(() => {
        const replay = this.db
          .prepare('SELECT id,payload_hash FROM commercial_documents WHERE operation_key=?')
          .get(key) as Header | undefined;
        if (replay) {
          if (replay.payload_hash !== digest)
            throw new DomainError(
              'IDEMPOTENCY_CONFLICT',
              'La operación ya existe con otros datos.',
            );
          return this.detail(replay.id);
        }
        const source = this.db
          .prepare(
            'SELECT kind,status,is_orc,customer_id,revision,valid_until FROM commercial_documents WHERE id=?',
          )
          .get(id) as (Header & { is_orc: number; customer_id: string | null }) | undefined;
        if (!source || source.status !== 'ACCEPTED' || (source.kind !== 'QUOTE' && !source.is_orc))
          throw new DomainError('VALIDATION', 'Origen no disponible.');
        if (source.revision !== input.revision)
          throw new DomainError('REVISION_CONFLICT', 'El documento cambió. Actualizá el detalle.');
        const fromQuote = source.kind === 'QUOTE';
        if (
          fromQuote &&
          (!reference ||
            !source.customer_id ||
            !source.valid_until ||
            source.valid_until < this.today())
        )
          throw new DomainError(
            'VALIDATION',
            'La adjudicación requiere cliente, número de OC y una cotización vigente.',
          );
        if (
          fromQuote &&
          this.db.prepare('SELECT 1 FROM commercial_documents WHERE source_quote_id=?').get(id)
        )
          throw new DomainError('VALIDATION', 'La cotización ya se convirtió en pedido.');
        if (!fromQuote && reference)
          throw new DomainError('VALIDATION', 'El pedido hereda su orden de origen.');
        if (new Set(input.items.map((item) => item.lineId)).size !== input.items.length)
          throw new DomainError('VALIDATION', 'El renglón figura más de una vez.');
        const child = randomUUID();
        this.db
          .prepare(
            "INSERT INTO commercial_documents(id,kind,is_orc,status,operation_key,payload_hash,customer_id,conditions,origin_id,created_at_utc,actor_id) SELECT ?,'ORDER',?,?,?, ?,customer_id,conditions,id,?,? FROM commercial_documents WHERE id=?",
          )
          .run(
            child,
            Number(fromQuote),
            fromQuote ? 'ACCEPTED' : 'DRAFT',
            key,
            digest,
            new Date().toISOString(),
            actor.id,
            id,
          );
        if (reference) this.attachReference(child, reference);
        const copy = this.db
          .prepare(`INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents,presentation,origin_line_id)
        SELECT ?,?,l.position,l.product_id,l.product_name,l.unit,?,l.unit_price_cents,l.presentation,l.id FROM commercial_lines l LEFT JOIN commercial_allocations a ON a.line_id=l.id
        WHERE l.id=? AND l.document_id=? AND l.quantity_base-coalesce(a.allocated,0)>=?`);
        for (const item of input.items) {
          if (!copy.run(randomUUID(), child, item.quantity, item.lineId, id, item.quantity).changes)
            throw new DomainError(
              'VALIDATION',
              'La cantidad supera el saldo disponible del renglón.',
            );
        }
        this.db.prepare('UPDATE commercial_documents SET revision=revision+1 WHERE id=?').run(id);
        recordAudit(
          this.db,
          actor,
          fromQuote ? 'commercial.quote.award' : 'commercial.orc.order',
          child,
        );
        if (!fromQuote) bindSeller(this.db, child, actor);
        return this.detail(child);
      })
      .immediate();
  }
  confirmOrder(id: string, revision: number, actor: User) {
    this.authorize(actor);
    return this.db.transaction(() => {
      const h = this.db
        .prepare("SELECT * FROM commercial_documents WHERE id=? AND kind='ORDER'")
        .get(id) as Header | undefined;
      if (!h) throw new DomainError('NOT_FOUND', 'Pedido inexistente.');
      if (h.revision !== revision) throw new DomainError('REVISION_CONFLICT', 'El pedido cambió.');
      if (h.status !== 'DRAFT')
        throw new DomainError('VALIDATION', 'El pedido no está en borrador.');
      this.db
        .prepare(
          "UPDATE commercial_documents SET status='CONFIRMED',revision=revision+1 WHERE id=?",
        )
        .run(id);
      recordAudit(this.db, actor, 'commercial.order.confirm', id);
      return this.detail(id);
    })();
  }
  reduceLine(
    id: string,
    lineId: string,
    quantity: number,
    revision: number,
    reason: string,
    actor: User,
  ) {
    this.authorize(actor);
    z.number().int().positive().max(1_000_000_000).parse(quantity);
    const why = z.string().trim().min(3).max(240).parse(reason);
    return this.db
      .transaction(() => {
        const line = this.db
          .prepare(
            `SELECT d.status,d.revision,l.quantity_base,
        COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id
          WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0) delivered,
        COALESCE((SELECT SUM(r.quantity_base) FROM stock_reservations r WHERE r.line_id=l.id),0) reserved
        FROM commercial_documents d JOIN commercial_lines l ON l.document_id=d.id
        WHERE d.id=? AND d.kind='ORDER' AND l.id=?`,
          )
          .get(id, lineId) as
          | {
              status: string;
              revision: number;
              quantity_base: number;
              delivered: number;
              reserved: number;
            }
          | undefined;
        if (!line) throw new DomainError('NOT_FOUND', 'Renglón inexistente.');
        if (line.revision !== revision)
          throw new DomainError('REVISION_CONFLICT', 'El pedido cambió.');
        if (!['CONFIRMED', 'PARTIAL'].includes(line.status))
          throw new DomainError('VALIDATION', 'El pedido no admite cambios.');
        if (quantity >= line.quantity_base || quantity < line.delivered)
          throw new DomainError(
            'VALIDATION',
            'La cantidad debe reducirse sin afectar lo entregado.',
          );
        if (line.reserved > quantity - line.delivered)
          throw new DomainError(
            'VALIDATION',
            'Liberá las reservas correspondientes antes de reducir la cantidad.',
          );
        this.db
          .prepare('UPDATE commercial_lines SET quantity_base=? WHERE id=?')
          .run(quantity, lineId);
        const pending = this.db
          .prepare(
            `SELECT COUNT(*) AS n FROM commercial_lines l WHERE l.document_id=?
        AND l.quantity_base > COALESCE((SELECT SUM(si.quantity_base) FROM sale_items si JOIN sales s ON s.id=si.sale_id
        WHERE si.commercial_line_id=l.id AND s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED')),0)`,
          )
          .get(id) as { n: number };
        this.db
          .prepare(
            "UPDATE commercial_documents SET revision=revision+1,status=CASE WHEN ?=0 THEN 'FULFILLED' ELSE status END WHERE id=?",
          )
          .run(pending.n, id);
        this.db
          .prepare(
            "INSERT INTO audit_events(event_type,id,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES ('DETAIL',?,?,?,?,?,?,?,?,?,?)",
          )
          .run(
            randomUUID(),
            'commercial_order',
            id,
            'commercial.order.reduce_line',
            JSON.stringify({ lineId, quantity: line.quantity_base }),
            JSON.stringify({ lineId, quantity }),
            why,
            actor.id,
            actor.name,
            new Date().toISOString(),
          );
        return this.detail(id);
      })
      .immediate();
  }
  cancelOrder(id: string, revision: number, reason: string, actor: User) {
    this.authorize(actor);
    const why = z.string().trim().min(3).max(240).parse(reason);
    return this.db.transaction(() => {
      const h = this.db
        .prepare("SELECT * FROM commercial_documents WHERE id=? AND kind='ORDER'")
        .get(id) as Header | undefined;
      if (!h) throw new DomainError('NOT_FOUND', 'Pedido inexistente.');
      if (h.revision !== revision) throw new DomainError('REVISION_CONFLICT', 'El pedido cambió.');
      if (!['DRAFT', 'CONFIRMED', 'PARTIAL'].includes(h.status))
        throw new DomainError('VALIDATION', 'El pedido no puede cancelarse.');
      const reservations = this.db
        .prepare(
          'SELECT r.id,r.line_id,r.location_id,r.quantity_base FROM stock_reservations r JOIN commercial_lines l ON l.id=r.line_id WHERE l.document_id=?',
        )
        .all(id);
      this.db
        .prepare(
          'DELETE FROM stock_reservations WHERE line_id IN (SELECT id FROM commercial_lines WHERE document_id=?)',
        )
        .run(id);
      this.db
        .prepare(
          "UPDATE commercial_documents SET status='CANCELLED',revision=revision+1 WHERE id=?",
        )
        .run(id);
      this.db
        .prepare(
          "INSERT INTO audit_events(event_type,id,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES ('DETAIL',?,?,?,?,?,?,?,?,?,?)",
        )
        .run(
          randomUUID(),
          'commercial_order',
          id,
          'commercial.order.cancel',
          JSON.stringify({ status: h.status, reservations }),
          JSON.stringify({ status: 'CANCELLED', reservations: [] }),
          why,
          actor.id,
          actor.name,
          new Date().toISOString(),
        );
      return this.detail(id);
    })();
  }
}
