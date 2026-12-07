import { groupedVat } from '../../shared/vat';
import {saleCommercialOrigins} from '../../worker/commercial-orders/trace';
import type Database from 'better-sqlite3';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { BusinessUnitService } from '../../worker/business-units/service';
import { DomainError } from '../../shared/errors';
import type { User } from '../../shared/auth';
import {
  profileSchema,
  receiverSchema,
  rates,
  type Profile,
  type Invoice,
  type Source,
  type SourceLine,
  type FiscalRow,
} from '../../shared/fiscal';
import { arca, checkConnection } from './arca';
import { fiscalPdf } from './pdf';

const locks = new Set<string>();
const bad = (m: string): never => {
  throw new DomainError('VALIDATION', m);
};
const day = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
    new Date(),
  );
const sourceColumns =
  'SELECT id,number,customer_name AS name,total_cents AS total,document_type AS kind,original_sale_id AS original';
const sourceSql = sourceColumns + ' FROM sales';
const sourceValid = "business_unit_id=? AND status IN ('CONFIRMED','COMPLETED') AND total_cents>0";
type Raw = Omit<FiscalRow, 'payload'> & { payload: string };
const unpack = (r: Raw): FiscalRow => ({ ...r, payload: JSON.parse(r.payload) as Invoice });
export class FiscalService {
  constructor(
    private db: Database.Database,
    private gateway = arca,
  ) {}
  async execute(actor: User, action: string, input: unknown) {
    if (!['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Se requiere permiso de administración para facturar.');
    const unit = new BusinessUnitService(this.db).resolve(actor).id;
    const plan = this.db.prepare('SELECT plan FROM commercial_plan WHERE id=1').pluck().get();
    if (!['NACAR', 'DORADA', 'LEGACY'].includes(String(plan)) && !['view', 'pdf'].includes(action))
      throw new DomainError('FORBIDDEN', 'La facturación requiere Perla Blanca o Dorada.');
    const config = this.db
      .prepare('SELECT config FROM fiscal_profiles WHERE unit_id=?')
      .pluck()
      .get(unit);
    const profile: Profile | null = config ? JSON.parse(String(config)) : null;
    const lookup = (id: string) => {
      const raw = this.db
        .prepare('SELECT * FROM fiscal_invoices WHERE id=? AND unit_id=?')
        .get(id, unit) as Raw | undefined;
      return raw ? unpack(raw) : bad('Comprobante inexistente.');
    };
    if (action === 'view') {
      const q = z
        .object({
          state: z.enum(["BORRADOR","PENDIENTE","AUTORIZADA","RECHAZADA"]).optional(),
          documentKind: z.enum(['ALL', 'INVOICE', 'CREDIT']).default('ALL'),
          query: z.string().trim().max(100).default(''),
          page: z.number().int().min(0).max(100000).default(0),
        })
        .parse(input ?? {});
      const like = '%' + q.query + '%';
      return {
        profile,
        sources: this.db
          .prepare(
            sourceColumns +
              ", (SELECT number FROM delivery_notes WHERE sale_id=sales.id AND status<>'CANCELLED' ORDER BY number DESC LIMIT 1) AS remNumber FROM sales" +
              ' WHERE ' +
              sourceValid +
              ' AND (CAST(number AS TEXT) LIKE ? OR customer_name LIKE ?) ORDER BY created_at_utc DESC,id DESC LIMIT 50 OFFSET ?',
          )
          .all(unit, like, like, q.page * 50),
        invoices: (
          this.db
            .prepare(
              "SELECT f.*, (SELECT id FROM delivery_notes WHERE sale_id=f.source_id AND status<>'CANCELLED' ORDER BY number DESC LIMIT 1) AS noteId FROM fiscal_invoices f WHERE unit_id=? AND (? IS NULL OR state=?) AND (?='ALL' OR (CASE WHEN type IN (3,8,13) THEN 'CREDIT' ELSE 'INVOICE' END)=?) AND (CAST(number AS TEXT) LIKE ? OR (number IS NOT NULL AND printf('%05d-%08d',point,number) LIKE ?) OR json_extract(payload,'$.source.number') LIKE ? OR json_extract(payload,'$.receiver.name') LIKE ?) ORDER BY json_extract(payload,'$.date') DESC,rowid DESC LIMIT 50 OFFSET ?",
            )
            .all(
              unit,
              q.state ?? null,q.state ?? null,
              q.documentKind,
              q.documentKind,
              like,
              like.replaceAll('–', '-'),
              like,
              like,
              q.page * 50,
            ) as Raw[]
        ).map(unpack),
      };
    }
    if (action === 'configure') {
      const cfg = profileSchema.parse(input);
      if (
        this.db
          .prepare("SELECT 1 FROM fiscal_invoices WHERE unit_id=? AND state='PENDIENTE'")
          .get(unit)
      )
        bad('Resolvé la autorización pendiente antes de cambiar la configuración.');
      this.db
        .prepare(
          'INSERT INTO fiscal_profiles VALUES(?,?) ON CONFLICT(unit_id) DO UPDATE SET config=excluded.config',
        )
        .run(unit, JSON.stringify(cfg));
      return cfg;
    }
    if (action === 'pdf') {
      const row = lookup(z.string().uuid().parse(input));
      return fiscalPdf(row);
    }
    if (!profile) return bad('Configurá los datos del emisor antes de continuar.');
    if (action === 'test')
      return this.gateway === arca ? checkConnection(profile) : { last: await this.gateway.last(profile, profile.tax === 'RI' ? 6 : 11) };
    const lines = (id: string) =>
      this.db
        .prepare(
          'SELECT id,vat_rate_id AS vatRateId,name,unit,quantity_base AS quantity,unit_price_cents AS price,discount_cents AS discount,net_cents AS total,original_sale_item_id AS originalLine FROM sale_items WHERE sale_id=? ORDER BY position',
        )
        .all(id) as SourceLine[];
    const source = (id: string) => {
      const s = this.db.prepare(sourceSql + ' WHERE ' + sourceValid + ' AND id=?').get(unit, id) as
        Source | undefined;
      return s ?? bad('La operación no está disponible para facturar.');
    };
    if (action === 'lines') {
      const s = source(z.string().uuid().parse(input));
      return lines(s.id);
    }
    if (action === 'draft') {
      const v = z
        .strictObject({
          sourceId: z.string().uuid(),
          receiver: receiverSchema,
          rateIds: z.record(z.string(), z.number().int()),
        })
        .parse(input);
      const s = source(v.sourceId);
      const previous = this.db
        .prepare('SELECT id,state FROM fiscal_invoices WHERE source_id=? AND environment=?')
        .get(s.id, profile.environment) as { id: string; state: string } | undefined;
      if (previous && !['BORRADOR', 'RECHAZADA'].includes(previous.state))
        return bad('La operación ya tiene una autorización en curso o emitida.');
      let receiver = v.receiver;
      let type = profile.tax === 'RI' ? ([1, 6].includes(receiver.condition) ? 1 : 6) : 11;
      let original: FiscalRow | undefined;
      if (s.original) {
        const raw = this.db
          .prepare(
            "SELECT * FROM fiscal_invoices WHERE source_id=? AND unit_id=? AND environment=? AND cuit=? AND state='AUTORIZADA'",
          )
          .get(s.original, unit, profile.environment, profile.cuit) as Raw | undefined;
        if (!raw) return bad('Primero autorizá la factura de la venta original.');
        original = unpack(raw);
        receiver = original.payload.receiver;
        type = original.payload.type + 2;
      }
      if (receiver.docType === 99 && s.total >= 1000000000)
        bad('Identificá al consumidor final para este importe.');
      const items = lines(s.id).map((l) => ({
        ...l,
        rate: original
          ? (original.payload.items.find((x) => x.id === l.originalLine)?.rate ?? -1)
          : ([11,13].includes(type) ? -1 : (v.rateIds[l.id] ?? l.vatRateId ?? -1)),
      }));
      if (!items.length || items.reduce((a, l) => a + l.total, 0) !== s.total)
        bad('Los renglones y los descuentos deben coincidir con el total de la operación.');
      const taxable = type !== 11 && type !== 13;
      if (taxable && items.some(l => !Object.hasOwn(rates,l.rate)))
        bad('Seleccioná la alícuota de cada producto.');
      const vat = taxable ? groupedVat(items) : [];
      const sourceSaleId=s.kind==='RETURN'?s.original:s.id;
      const commercialOrigins=this.db.prepare(saleCommercialOrigins).all(sourceSaleId) as NonNullable<Invoice['commercialOrigins']>;
      const remittance=this.db.prepare("SELECT id,number FROM delivery_notes WHERE sale_id=? AND status<>'CANCELLED' ORDER BY number DESC LIMIT 1").get(sourceSaleId) as Invoice['remittance'];
      const invoice: Invoice = {
        commercialOrigins,...(remittance?{remittance}:{}),
        source: s,
        issuer: profile,
        receiver,
        type,
        date: day(),
        items,
        vat,
        ...(original
          ? {
              assoc: {
                type: original.payload.type,
                point: original.payload.issuer.point,
                number: original.number!,
                date: original.payload.date,
              },
            }
          : {}),
      };
      const id = previous?.id ?? randomUUID();
      this.db
        .prepare(
          "INSERT INTO fiscal_invoices(id,unit_id,source_id,environment,cuit,point,type,payload,state,actor_id) VALUES(?,?,?,?,?,?,?,?,'BORRADOR',?) ON CONFLICT(id) DO UPDATE SET cuit=excluded.cuit,point=excluded.point,type=excluded.type,payload=excluded.payload,actor_id=excluded.actor_id,state='BORRADOR',number=NULL,message=NULL",
        )
        .run(
          id,
          unit,
          s.id,
          profile.environment,
          profile.cuit,
          profile.point,
          type,
          JSON.stringify(invoice),
          actor.id,
        );
      return lookup(id);
    }
    if (action !== 'issue') return bad('Acción fiscal desconocida.');
    const row = lookup(z.string().uuid().parse(input));
    if (row.state === 'AUTORIZADA') return row;
    const i = row.payload;
    if (
      !profile.enabled ||
      JSON.stringify({ ...profile, enabled: true }) !==
        JSON.stringify({ ...i.issuer, enabled: true })
    )
      return bad(
        'Activá el emisor del borrador o preparalo nuevamente con la configuración actual.',
      );
    if (row.state === 'RECHAZADA') return bad('Revisá y guardá nuevamente el borrador rechazado.');
    if (row.state !== 'PENDIENTE') {
      source(i.source.id);
      if (i.date !== day()) bad('Actualizá el borrador con la fecha de hoy.');
    }
    const key = [profile.environment, profile.cuit, profile.point, i.type].join('/');
    if (locks.has(key)) return bad('Hay otra autorización en curso para este punto de venta.');
    locks.add(key);
    try {
      let n = row.number;
      if (n === null) {
        const other = this.db
          .prepare(
            "SELECT 1 FROM fiscal_invoices WHERE environment=? AND cuit=? AND point=? AND type=? AND state='PENDIENTE'",
          )
          .get(profile.environment, profile.cuit, profile.point, i.type);
        if (other) bad('Consultá el comprobante pendiente antes de emitir otro.');
        n = 1 + (await this.gateway.last(profile, i.type));
        // Recheck after the network call, before assigning a fiscal number.
        const current = lookup(row.id);
        if (JSON.stringify(current.payload) !== JSON.stringify(i) || current.state !== row.state)
          bad('El borrador cambió. Volvé a revisarlo.');
        const latest = this.db
          .prepare('SELECT config FROM fiscal_profiles WHERE unit_id=?')
          .pluck()
          .get(unit);
        if (latest !== JSON.stringify(profile)) bad('Cambió la configuración fiscal.');
        source(i.source.id);
        this.db
          .prepare("UPDATE fiscal_invoices SET state='PENDIENTE',number=? WHERE id=?")
          .run(n, row.id);
      }
      const existing = row.state === 'PENDIENTE' ? await this.gateway.lookup(i, n) : null;
      const result = existing ?? (await this.gateway.issue(i, n));
      if ('rejection' in result)
        this.db
          .prepare("UPDATE fiscal_invoices SET state='RECHAZADA',number=NULL,message=? WHERE id=?")
          .run(result.rejection, row.id);
      else
        this.db
          .prepare(
            "UPDATE fiscal_invoices SET state='AUTORIZADA',cae=?,expires=?,message=NULL WHERE id=?",
          )
          .run(result.cae, result.expires, row.id);
      return lookup(row.id);
    } finally {
      locks.delete(key);
    }
  }
}
