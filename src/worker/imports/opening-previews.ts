import { randomUUID } from 'node:crypto';
import { createHash } from 'node:crypto';
import type Database from 'better-sqlite3';
import { previewOnboardingCsv, type OpeningMapping } from './preview';
import { OpeningImportService } from './openings';
import type { User } from '../../shared/auth';

type Preview = ReturnType<typeof previewOnboardingCsv>;
type Pending = {
  actorId: string;
  preview: Preview;
  expires: number;
  binding?: string;
  context?: string;
  confirm?: (actor?: User) => { alreadyApplied: boolean; applied: number; complete: boolean };
};

/** Worker-local previews. A restart expires them; callers must preview again. */
export class OpeningPreviewService {
  private readonly pending = new Map<string, Pending>();
  constructor(private readonly db: Database.Database) {}

  preview(actorId: string, input: Buffer, mapping: OpeningMapping, source = input) {
    const preview = previewOnboardingCsv(input, mapping);
    preview.fileHash = createHash('sha256').update(source).digest('hex');
    preview.hash = createHash('sha256')
      .update(source)
      .update('\0')
      .update(JSON.stringify([mapping.externalId, mapping.name, mapping.direction, mapping.amount]))
      .digest('hex');
    return this.previewPrepared(actorId, preview);
  }

  /** Accept only data produced by the trusted server-side parser, never a public request. */
  previewPrepared(actorId: string, prepared: Preview) {
    for (const [token, value] of this.pending)
      if (value.expires <= Date.now()) this.pending.delete(token);
    if (this.pending.size >= 10) throw new Error('Hay demasiadas vistas previas pendientes.');
    const token = randomUUID();
    const preview = structuredClone(prepared);
    this.pending.set(token, { actorId, preview, expires: Date.now() + 30 * 60 * 1000 });
    return { token, ...structuredClone(preview) };
  }

  commit(
    actorId: string,
    token: string,
    sourceName: string,
    businessDate: string,
    parties: Record<string, string> | undefined,
    actor?: User,
  ) {
    const pending = this.pending.get(token);
    if (!pending || pending.actorId !== actorId || pending.expires <= Date.now())
      throw new Error('La vista previa venció o no está disponible.');
    const context = JSON.stringify([sourceName, businessDate]);
    if (!parties) {
      if (!pending.confirm || pending.context !== context)
        throw new Error('Confirmá primero los vínculos originales de la importación.');
      return pending.confirm(actor);
    }
    const binding = createHash('sha256')
      .update(JSON.stringify([sourceName, businessDate, parties]))
      .digest('hex');
    if (pending.binding === binding && pending.confirm) return pending.confirm(actor);
    if (
      pending.preview.rows.some(
        (row) =>
          row.errors.length ||
          !row.direction ||
          !row.amountCents ||
          !Object.hasOwn(parties, row.externalId) ||
          !parties[row.externalId],
      )
    )
      throw new Error('Corregí las filas y vinculá cada tercero antes de confirmar.');
    const linked = new Set<string>();
    for (const row of pending.preview.rows) {
      const key = `${parties[row.externalId]}:${row.direction}`;
      if (linked.has(key))
        throw new Error('Hay más de una apertura para el mismo tercero y dirección.');
      linked.add(key);
    }
    const confirm = new OpeningImportService(this.db).prepare({
      sourceHash: pending.preview.fileHash,
      previewHash: pending.preview.hash,
      sourceName,
      businessDate,
      rows: pending.preview.rows.map((row) => ({
        row: row.row,
        partyId: parties[row.externalId]!,
        direction: row.direction!,
        amountCents: row.amountCents!,
      })),
    });
    pending.binding = binding;
    pending.context = context;
    pending.confirm = confirm;
    return confirm(actor);
  }
}
