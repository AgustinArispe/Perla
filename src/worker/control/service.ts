import type Database from 'better-sqlite3';
import type { User } from '../../shared/auth';
import { ControlRequestSchema } from '../../shared/control';
import { WorkspaceControlService } from './workspace';
import { ReplenishmentService } from './replenishment';
import { CommercialControlService } from './commercial';
import { OperationalControlService } from './operations';
import type { SupplierInvoiceService } from '../supplier-invoices/service';
import { OpeningAccountService } from '../imports/opening-accounts';
import { OpeningPreviewService } from '../imports/opening-previews';
import type { previewOnboardingCsv } from '../imports/preview';
import { PartyPreviewService } from '../imports/parties-previews';
import { DomainError } from '../../shared/errors';
import { z } from 'zod';

const previews = new WeakMap<Database.Database, OpeningPreviewService>();
const partyPreviews = new WeakMap<Database.Database, PartyPreviewService>();
export class ControlService {
  constructor(
    private readonly db: Database.Database,
    private readonly supplierInvoiceDue?: Pick<SupplierInvoiceService, 'setDueDate'>,
  ) {}
  /** Internal server-to-worker call; callers cannot supply prepared rows over HTTP. */
  previewPreparedOpenings(actor: User, preview: ReturnType<typeof previewOnboardingCsv>) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Solo el jefe puede importar datos.');
    if (
      !this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get() ||
      !this.db
        .prepare(
          "SELECT 1 FROM business_features WHERE feature_key='OPENING_IMPORTS' AND enabled=1",
        )
        .get()
    )
      throw new DomainError('VALIDATION', 'Importación de saldos no disponible.');
    let service = previews.get(this.db);
    if (!service) {
      service = new OpeningPreviewService(this.db);
      previews.set(this.db, service);
    }
    return service.previewPrepared(actor.id, preview);
  }
  /** Called only by the server's isolated XLSX route after parsing; rechecks authorization. */
  previewPreparedXlsx(
    actor: User,
    kind: 'parties' | 'openings',
    csv: Buffer,
    source: Buffer,
    rawMapping: unknown,
  ) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Solo el jefe puede importar datos.');
    const enabled = this.db
      .prepare("SELECT 1 FROM business_features WHERE feature_key='OPENING_IMPORTS' AND enabled=1")
      .get();
    if (!enabled) throw new DomainError('VALIDATION', 'Importación no disponible.');
    if (kind === 'parties') {
      const mapping = z
        .strictObject({
          externalId: z.string().min(1).max(200),
          name: z.string().min(1).max(200),
          role: z.string().min(1).max(200),
        })
        .parse(rawMapping);
      let service = partyPreviews.get(this.db);
      if (!service) {
        service = new PartyPreviewService(this.db);
        partyPreviews.set(this.db, service);
      }
      return service.preview(actor, csv, mapping, source);
    }
    if (
      !this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get()
    )
      throw new DomainError('VALIDATION', 'Importación de saldos no disponible.');
    const mapping = z
      .strictObject({
        externalId: z.string().min(1).max(200),
        name: z.string().min(1).max(200),
        direction: z.string().min(1).max(200),
        amount: z.string().min(1).max(200),
      })
      .parse(rawMapping);
    let service = previews.get(this.db);
    if (!service) {
      service = new OpeningPreviewService(this.db);
      previews.set(this.db, service);
    }
    return service.preview(actor.id, csv, mapping, source);
  }
  execute(raw: unknown, actor: User): unknown {
    const v = ControlRequestSchema.parse(raw);
    if (
      v.area === 'operations' &&
      (v.action === 'openingCreditApply' ||
        v.action === 'openingCreditReverse' ||
        v.action === 'openingCreditHistory')
    ) {
      if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
        throw new DomainError('FORBIDDEN', 'Solo el jefe puede gestionar saldos iniciales.');
      if (
        !this.db
          .prepare(
            "SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_credit_allocations'",
          )
          .get()
      )
        throw new DomainError('VALIDATION', 'Saldos iniciales no disponibles.');
      const service = new OpeningAccountService(this.db);
      if (v.action === 'openingCreditHistory') {
        const input = z
          .strictObject({
            creditId: z.uuid(),
            cursor: z.object({ createdAt: z.iso.datetime(), id: z.uuid() }).optional(),
            limit: z.number().int().min(1).max(100).default(50),
          })
          .parse(v.input);
        const rows = this.db
          .prepare(
            `SELECT id,amount_cents amountCents,target_id targetId,invoice_id invoiceId,sale_id saleId,created_at_utc createdAt,reversed_at_utc reversedAt,reversal_reason reversalReason FROM opening_credit_allocations WHERE credit_id=? AND (? IS NULL OR (created_at_utc,id)<(?,?)) ORDER BY created_at_utc DESC,id DESC LIMIT ?`,
          )
          .all(
            input.creditId,
            input.cursor?.createdAt ?? null,
            input.cursor?.createdAt ?? null,
            input.cursor?.id ?? null,
            input.limit + 1,
          ) as { id: string; createdAt: string }[];
        const items = rows.slice(0, input.limit);
        const last = items.at(-1);
        return {
          items,
          nextCursor:
            rows.length > input.limit && last ? { createdAt: last.createdAt, id: last.id } : null,
        };
      }
      if (v.action === 'openingCreditApply') {
        const input = z
          .strictObject({
            creditId: z.uuid(),
            targetKind: z.enum(['OPENING', 'INVOICE', 'SALE']),
            targetId: z.uuid(),
            operationKey: z.uuid(),
            amountCents: z.number().int().positive().max(9999999999),
          })
          .parse(v.input);
        return service.applyCredit(input, actor);
      }
      const input = z
        .strictObject({
          allocationId: z.uuid(),
          operationKey: z.uuid(),
          reason: z.string().trim().min(3).max(240),
        })
        .parse(v.input);
      return service.reverseCreditApplication(input, actor);
    }
    if (
      v.area === 'operations' &&
      (v.action === 'partyImportPreview' || v.action === 'partyImportCommit')
    ) {
      if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
        throw new DomainError('FORBIDDEN', 'Solo el jefe puede importar terceros.');
      const available = this.db
        .prepare(
          "SELECT 1 FROM business_features WHERE feature_key='OPENING_IMPORTS' AND enabled=1",
        )
        .get();
      if (!available) throw new DomainError('VALIDATION', 'Importación de terceros no disponible.');
      let service = partyPreviews.get(this.db);
      if (!service) {
        service = new PartyPreviewService(this.db);
        partyPreviews.set(this.db, service);
      }
      if (v.action === 'partyImportPreview') {
        const p = z
          .strictObject({
            contentBase64: z
              .string()
              .max(28 * 1024 * 1024)
              .regex(/^[A-Za-z0-9+/]*={0,2}$/)
              .refine((value) => value.length % 4 === 0, 'Archivo inválido.'),
            mapping: z.strictObject({
              externalId: z.string().min(1).max(200),
              name: z.string().min(1).max(200),
              role: z.string().min(1).max(200),
            }),
          })
          .parse(v.input);
        return service.preview(actor, Buffer.from(p.contentBase64, 'base64'), p.mapping);
      }
      const p = z
        .strictObject({
          token: z.uuid(),
          sourceName: z.string().min(1).max(180),
          links: z.record(z.string().min(1).max(200), z.uuid().nullable()),
        })
        .parse(v.input);
      return service.commit(actor, p.token, p.sourceName, p.links);
    }
    if (
      v.area === 'operations' &&
      (v.action === 'openingImportStatus' ||
        v.action === 'openingImportPreview' ||
        v.action === 'openingImportCommit')
    ) {
      if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
        throw new DomainError('FORBIDDEN', 'Solo el jefe puede importar saldos.');
      const available =
        Boolean(
          this.db
            .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
            .get(),
        ) &&
        Boolean(
          this.db
            .prepare(
              "SELECT 1 FROM business_features WHERE feature_key='OPENING_IMPORTS' AND enabled=1",
            )
            .get(),
        );
      if (v.action === 'openingImportStatus') return { available };
      if (!available) throw new DomainError('VALIDATION', 'Importación de saldos no disponible.');
      let service = previews.get(this.db);
      if (!service) {
        service = new OpeningPreviewService(this.db);
        previews.set(this.db, service);
      }
      if (v.action === 'openingImportPreview') {
        const p = z
          .strictObject({
            contentBase64: z
              .string()
              .max(28 * 1024 * 1024)
              .regex(/^[A-Za-z0-9+/]*={0,2}$/)
              .refine((value) => value.length % 4 === 0, 'Archivo inválido.'),
            mapping: z.strictObject({
              externalId: z.string().min(1).max(200),
              name: z.string().min(1).max(200),
              direction: z.string().min(1).max(200),
              amount: z.string().min(1).max(200),
            }),
          })
          .parse(v.input);
        return service.preview(actor.id, Buffer.from(p.contentBase64, 'base64'), p.mapping);
      }
      const p = z
        .strictObject({
          token: z.uuid(),
          sourceName: z.string().min(1).max(180),
          businessDate: z.iso.date(),
          parties: z.record(z.string().min(1).max(200), z.uuid()).optional(),
        })
        .parse(v.input);
      return service.commit(actor.id, p.token, p.sourceName, p.businessDate, p.parties, actor);
    }
    switch (v.area) {
      case 'workspace':
        return new WorkspaceControlService(this.db).execute(v.action, v.input, actor);
      case 'replenishment':
        return new ReplenishmentService(this.db).execute(v.action, v.input, actor);
      case 'commercial':
        return new CommercialControlService(this.db).execute(v.action, v.input, actor);
      case 'operations':
        return new OperationalControlService(
          this.db,
          this.supplierInvoiceDue,
          this.db
            .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
            .get()
            ? new OpeningAccountService(this.db)
            : undefined,
        ).execute(v.action, v.input, actor);
    }
  }
}
