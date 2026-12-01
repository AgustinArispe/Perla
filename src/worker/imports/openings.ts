import { createHash, randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import { recordAudit } from '../auth/audit';
import { PeriodLockService } from '../accounts/period-locks';
import { openingChunkSize } from './opening-chunk-size';
import { AdaptiveOpeningChunks } from './opening-adaptive-chunks';

const adaptiveControllers = new WeakMap<Database.Database, AdaptiveOpeningChunks>();

const OPENING_IMPORT_CHUNK_SIZE = openingChunkSize(
  process.env.PERLA_EXPERIMENTAL_OPENING_CHUNK_SIZE,
);

const Input = z.strictObject({
  sourceHash: z.string().regex(/^[a-f0-9]{64}$/),
  previewHash: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  sourceName: z.string().min(1).max(180),
  businessDate: z.iso.date(),
  rows: z
    .array(
      z.strictObject({
        row: z.number().int().min(2),
        partyId: z.uuid(),
        direction: z.enum(['RECEIVABLE', 'PAYABLE', 'CUSTOMER_CREDIT', 'SUPPLIER_CREDIT']),
        amountCents: z.number().int().positive().max(9999999999),
      }),
    )
    .min(1)
    .max(25000),
});

/** Internal import primitive. Not exposed until agenda and payments support openings. */
export class OpeningImportService {
  constructor(private readonly db: Database.Database) {}
  commit(raw: z.input<typeof Input>, actor?: User) {
    return this.prepare(raw)(actor);
  }

  /** Parse and bind once; the closure owns Zod's deep copy and never exposes it. */
  prepare(
    raw: z.input<typeof Input>,
  ): (actor?: User) => { alreadyApplied: boolean; applied: number; complete: boolean } {
    const input = Input.parse(raw);
    const sourceHash = createHash('sha256')
      .update('opening:')
      .update(input.sourceHash)
      .digest('hex');
    const payloadHash = createHash('sha256')
      .update(
        JSON.stringify([sourceHash, input.previewHash ?? null, input.businessDate, input.rows]),
      )
      .digest('hex');
    return (actor?: User) => {
      let controller = adaptiveControllers.get(this.db);
      if (!controller && process.env.PERLA_EXPERIMENTAL_ADAPTIVE_OPENINGS === '1') {
        controller = new AdaptiveOpeningChunks();
        adaptiveControllers.set(this.db, controller);
      }
      const chunkSize = controller?.size() ?? OPENING_IMPORT_CHUNK_SIZE;
      const started = performance.now();
      const result = this.db
        .transaction(() => {
          const previous = this.db
            .prepare(
              'SELECT id,operation_key,rows_applied,opening_total_rows FROM import_batches WHERE source_hash=?',
            )
            .get(sourceHash) as
            | {
                id: string;
                operation_key: string;
                rows_applied: number;
                opening_total_rows: number | null;
              }
            | undefined;
          if (previous) {
            if (previous.operation_key !== payloadHash)
              throw new Error('El archivo ya fue aplicado con otra configuración.');
            if (previous.opening_total_rows === null || previous.rows_applied === input.rows.length)
              return { alreadyApplied: true, applied: previous.rows_applied, complete: true };
          }
          new PeriodLockService(this.db).assertOpen(input.businessDate);
          const batch = previous?.id ?? randomUUID();
          if (!previous)
            this.db
              .prepare(
                "INSERT INTO import_batches(id,source_name,source_hash,preview_token,operation_key,status,rows_applied,created_at_utc,opening_total_rows) VALUES (?,?,?,?,?,'APPLIED',?,?,?)",
              )
              .run(
                batch,
                input.sourceName,
                sourceHash,
                randomUUID(),
                payloadHash,
                Math.min(input.rows.length, chunkSize),
                new Date().toISOString(),
                input.rows.length,
              );
          const offset = previous?.rows_applied ?? 0;
          const chunk = input.rows.slice(offset, offset + chunkSize);
          const partyIds = [...new Set(chunk.map((row) => row.partyId))];
          const parties = new Map<
            string,
            { active: number; is_customer: number; is_supplier: number }
          >();
          for (let index = 0; index < partyIds.length; index += 500) {
            const ids = partyIds.slice(index, index + 500);
            const placeholders = ids.map(() => '?').join(',');
            const rows = this.db
              .prepare(
                `SELECT id,active,is_customer,is_supplier FROM parties WHERE id IN (${placeholders})`,
              )
              .all(...ids) as {
              id: string;
              active: number;
              is_customer: number;
              is_supplier: number;
            }[];
            for (const row of rows) parties.set(row.id, row);
          }
          const insert = this.db.prepare(
            'INSERT INTO opening_balances(id,batch_id,row_number,party_id,direction,amount_cents,balance_cents,business_date) VALUES (?,?,?,?,?,?,?,?)',
          );
          for (const row of chunk) {
            const party = parties.get(row.partyId);
            const customer = row.direction === 'RECEIVABLE' || row.direction === 'CUSTOMER_CREDIT';
            if (!party?.active || !(customer ? party.is_customer : party.is_supplier))
              throw new Error(`Tercero inválido en fila ${row.row}.`);
            insert.run(
              randomUUID(),
              batch,
              row.row,
              row.partyId,
              row.direction,
              row.amountCents,
              row.amountCents,
              input.businessDate,
            );
          }
          const applied = offset + chunk.length;
          this.db
            .prepare('UPDATE import_batches SET rows_applied=? WHERE id=?')
            .run(applied, batch);
          if (actor) recordAudit(this.db, actor, 'openingImports.commit', batch);
          return { alreadyApplied: false, applied, complete: applied === input.rows.length };
        })
        .immediate();
      controller?.completed(performance.now() - started);
      return result;
    };
  }
}
