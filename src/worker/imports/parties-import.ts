import { createHash, randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import { recordAudit } from '../auth/audit';
import { DomainError } from '../../shared/errors';

const Input = z.strictObject({
  sourceHash: z.string().regex(/^[a-f0-9]{64}$/),
  previewHash: z.string().regex(/^[a-f0-9]{64}$/),
  sourceName: z.string().min(1).max(180),
  rows: z
    .array(
      z.strictObject({
        row: z.number().int().min(2),
        externalId: z.string().min(1).max(200),
        name: z.string().trim().min(2).max(140),
        role: z.enum(['CUSTOMER', 'SUPPLIER']),
        partyId: z.uuid().optional(),
      }),
    )
    .min(1)
    .max(25000),
});

/** Internal primitive: expose only through an authenticated, confirmed preview. */
export class PartyImportService {
  constructor(private readonly db: Database.Database) {}
  commit(raw: z.input<typeof Input>, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Solo el jefe puede importar terceros.');
    const input = Input.parse(raw);
    const sourceHash = createHash('sha256')
      .update('parties:')
      .update(input.sourceHash)
      .digest('hex');
    const payloadHash = createHash('sha256')
      .update(JSON.stringify([input.previewHash, input.rows]))
      .digest('hex');
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare('SELECT operation_key,rows_applied FROM import_batches WHERE source_hash=?')
          .get(sourceHash) as { operation_key: string; rows_applied: number } | undefined;
        if (previous) {
          if (previous.operation_key !== payloadHash)
            throw new Error('El archivo ya fue aplicado con otra configuración.');
          return { alreadyApplied: true, applied: previous.rows_applied };
        }
        const batch = randomUUID(),
          now = new Date().toISOString();
        this.db
          .prepare(
            "INSERT INTO import_batches(id,source_name,source_hash,preview_token,operation_key,status,rows_applied,created_at_utc) VALUES (?,?,?,?,?,'APPLIED',?,?)",
          )
          .run(
            batch,
            input.sourceName,
            sourceHash,
            randomUUID(),
            payloadHash,
            input.rows.length,
            now,
          );
        const linked = new Map<
          string,
          { id: string; name: string; explicit: string | undefined }
        >();
        const seen = new Set<string>();
        const partyOwners = new Map<string, string>();
        for (const row of input.rows) {
          const key = `${row.externalId}\u0000${row.role}`;
          if (seen.has(key)) throw new Error(`Fila ${row.row}: identificador y tipo repetidos.`);
          seen.add(key);
          const normalized = row.name
            .normalize('NFKC')
            .replace(/\s+/g, ' ')
            .toLocaleLowerCase('es-AR');
          const existing = linked.get(row.externalId);
          if (existing && (existing.name !== normalized || existing.explicit !== row.partyId))
            throw new Error(`Fila ${row.row}: identificador vinculado de forma contradictoria.`);
          const id = existing?.id ?? row.partyId ?? randomUUID();
          const owner = partyOwners.get(id);
          if (owner !== undefined && owner !== row.externalId)
            throw new Error(`Fila ${row.row}: dos identificadores apuntan al mismo tercero.`);
          partyOwners.set(id, row.externalId);
          if (!existing) {
            if (row.partyId) {
              const party = this.db.prepare('SELECT active FROM parties WHERE id=?').get(id) as
                { active: number } | undefined;
              if (!party?.active) throw new Error(`Tercero inválido en fila ${row.row}.`);
            } else {
              const searchName = row.name
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase();
              this.db
                .prepare(
                  'INSERT INTO parties(id,name,search_name,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,?,?,?,?,?,?)',
                )
                .run(
                  id,
                  row.name,
                  searchName,
                  row.role === 'CUSTOMER' ? 1 : 0,
                  row.role === 'SUPPLIER' ? 1 : 0,
                  now,
                  now,
                );
            }
            linked.set(row.externalId, { id, name: normalized, explicit: row.partyId });
          }
          if (existing || row.partyId) {
            const column = row.role === 'CUSTOMER' ? 'is_customer' : 'is_supplier';
            this.db
              .prepare(
                `UPDATE parties SET ${column}=1,revision=revision+1,updated_at_utc=? WHERE id=? AND ${column}=0`,
              )
              .run(now, id);
          }
        }
        recordAudit(this.db, actor, 'parties.import', batch);
        return { alreadyApplied: false, applied: input.rows.length };
      })
      .immediate();
  }
}
