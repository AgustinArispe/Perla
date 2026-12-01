import { expect, test } from 'vitest';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { openDatabase } from '../../src/worker/db/connection';
import { OpeningImportService } from '../../src/worker/imports/openings';

test.skipIf(process.env.PERLA_OPENING_ADAPTIVE_BENCH !== '1')(
  'importa 25.000 saldos sin duplicados',
  () => {
    const previous = process.env.PERLA_EXPERIMENTAL_ADAPTIVE_OPENINGS;
    process.env.PERLA_EXPERIMENTAL_ADAPTIVE_OPENINGS = '1';
    const db = openDatabase(':memory:');
    try {
      db.exec(readFileSync('src/worker/db/migrations/045_supplier_invoices.sql', 'utf8'));
      db.exec(readFileSync('src/worker/db/migrations/047_opening_balances.sql', 'utf8'));
      const partyId = randomUUID();
      db.prepare(
        "INSERT INTO parties(id,name,search_name,active,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',1,1,0,'2026-01-01','2026-01-01')",
      ).run(partyId);
      const input = {
        sourceHash: 'b'.repeat(64),
        sourceName: 'bench.csv',
        businessDate: '2026-10-01',
        rows: Array.from({ length: 25000 }, (_, i) => ({
          row: i + 2,
          partyId,
          direction: 'RECEIVABLE' as const,
          amountCents: 100,
        })),
      };
      const confirm = new OpeningImportService(db).prepare(input);
      const start = performance.now();
      let count = 0;
      let result;
      do {
        result = confirm();
        count++;
      } while (!result.complete);
      process.stdout.write(
        `Aperturas adaptativas: 25.000 filas, ${count} transacciones, ${(performance.now() - start).toFixed(1)} ms (SQLite en memoria).\n`,
      );
      expect(result.applied).toBe(25000);
      expect(confirm()).toMatchObject({ alreadyApplied: true, applied: 25000 });
      expect(
        db.prepare('SELECT count(*) n, sum(amount_cents) total FROM opening_balances').get(),
      ).toEqual({ n: 25000, total: 2500000 });
      expect(db.pragma('foreign_key_check')).toEqual([]);
    } finally {
      if (previous === undefined) delete process.env.PERLA_EXPERIMENTAL_ADAPTIVE_OPENINGS;
      else process.env.PERLA_EXPERIMENTAL_ADAPTIVE_OPENINGS = previous;
      db.close();
    }
  },
  120000,
);
