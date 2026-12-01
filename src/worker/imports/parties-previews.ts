import { randomUUID } from 'node:crypto';
import { createHash } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import { previewPartiesCsv } from './parties-preview';
import { PartyImportService } from './parties-import';

type Mapping = { externalId: string; name: string; role: string };
type Preview = ReturnType<typeof previewPartiesCsv>;

export class PartyPreviewService {
  private readonly pending = new Map<
    string,
    { actorId: string; expires: number; preview: Preview }
  >();
  constructor(private readonly db: Database.Database) {}

  preview(actor: User, input: Buffer, mapping: Mapping, source = input) {
    this.assertOwner(actor);
    for (const [token, entry] of this.pending)
      if (entry.expires <= Date.now()) this.pending.delete(token);
    if (this.pending.size >= 10) throw new Error('Hay demasiadas vistas previas pendientes.');
    const preview = previewPartiesCsv(input, mapping);
    preview.fileHash = createHash('sha256').update(source).digest('hex');
    preview.hash = createHash('sha256').update(source).update('\0').update(JSON.stringify([mapping.externalId, mapping.name, mapping.role])).digest('hex');
    const token = randomUUID();
    this.pending.set(token, { actorId: actor.id, expires: Date.now() + 30 * 60 * 1000, preview });
    return { token, ...structuredClone(preview) };
  }

  commit(actor: User, token: string, sourceName: string, links: Record<string, string | null>) {
    this.assertOwner(actor);
    const pending = this.pending.get(token);
    if (!pending || pending.actorId !== actor.id || pending.expires <= Date.now())
      throw new Error('La vista previa venció o no está disponible.');
    if (pending.preview.rows.some((row) => row.errors.length || !row.role))
      throw new Error('Corregí las filas antes de confirmar.');
    if (pending.preview.rows.some((row) => !Object.hasOwn(links, row.externalId)))
      throw new Error('Para cada tercero indicá si querés crear o vincular una ficha.');
    const rows = pending.preview.rows.map((row) => {
      const partyId = Object.hasOwn(links, row.externalId) ? links[row.externalId] : undefined;
      return {
        row: row.row,
        externalId: row.externalId,
        name: row.name,
        role: row.role!,
        ...(partyId ? { partyId } : {}),
      };
    });
    return new PartyImportService(this.db).commit(
      {
        sourceName,
        sourceHash: pending.preview.fileHash,
        previewHash: pending.preview.hash,
        rows,
      },
      actor,
    );
  }

  private assertOwner(actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Solo el jefe puede importar terceros.');
  }
}
