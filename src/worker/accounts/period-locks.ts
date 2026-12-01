import type Database from 'better-sqlite3';
import { z } from 'zod';
import type { User } from '../../shared/auth';
import { DomainError } from '../../shared/errors';
import { recordAudit } from '../auth/audit';
import { PeriodCloseSchema, PeriodReopenSchema } from '../../shared/funds';

const stateSchema = z.object({
  revision: z.number().int().nonnegative(),
  through: z.iso.date().nullable(),
});

// Draft: callers must integrate assertOpen inside every mutation transaction before enabling the feature.
export class PeriodLockService {
  private readonly statusQuery: Database.Statement;

  constructor(private readonly db: Database.Database) {
    this.statusQuery = db.prepare(
      "SELECT value_json value FROM app_settings WHERE key='administrative_period_lock'",
    );
  }

  status() {
    const row = this.statusQuery.get() as { value: string } | undefined;
    return row ? stateSchema.parse(JSON.parse(row.value)) : { revision: 0, through: null };
  }

  assertOpen(businessDate: string): void {
    const date = z.iso.date().parse(businessDate);
    const { through } = this.status();
    if (through && date <= through)
      throw new DomainError('VALIDATION', `El período está cerrado hasta ${through}.`);
  }

  close(raw: unknown, actor: User) {
    const input = PeriodCloseSchema.parse(raw);
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'No tenés permiso para cerrar el período.');
    return this.db
      .transaction(() => {
        const current = this.status();
        if (current.revision !== input.expectedRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El cierre cambió. Actualizá antes de guardar.',
          );
        if (current.through && input.through <= current.through)
          throw new DomainError('VALIDATION', 'La fecha debe ser posterior al cierre vigente.');
        const next = { revision: current.revision + 1, through: input.through };
        this.save(next);
        recordAudit(this.db, actor, 'funds.period.close', input.through);
        return next;
      })
      .immediate();
  }

  reopen(raw: unknown, actor: User) {
    const input = PeriodReopenSchema.parse(raw);
    if (!actor.active || actor.role !== 'OWNER')
      throw new DomainError('FORBIDDEN', 'Sólo el dueño puede reabrir el período.');
    return this.db
      .transaction(() => {
        const current = this.status();
        if (current.revision !== input.expectedRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El cierre cambió. Actualizá antes de guardar.',
          );
        if (!current.through) throw new DomainError('VALIDATION', 'No hay un período cerrado.');
        const next = { revision: current.revision + 1, through: null };
        this.save(next);
        // Reason is recorded in the detailed audit entry, not just in the operation label.
        this.db
          .prepare(
            `INSERT INTO audit_events(id,event_type,entity_type,entity_id,operation,before_json,after_json,reason,actor_user_id,actor_name,created_at_utc) VALUES (lower(hex(randomblob(16))),'DETAIL','PERIOD_LOCK',?,'funds.period.reopen',?,?,?, ?,?,?)`,
          )
          .run(
            'administrative_period_lock',
            JSON.stringify(current),
            JSON.stringify(next),
            input.reason,
            actor.id,
            actor.name,
            new Date().toISOString(),
          );
        return next;
      })
      .immediate();
  }

  private save(state: { revision: number; through: string | null }) {
    this.db
      .prepare(
        "INSERT INTO app_settings(key,value_json,updated_at_utc) VALUES ('administrative_period_lock',?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at_utc=excluded.updated_at_utc",
      )
      .run(JSON.stringify(state), new Date().toISOString());
  }
}
