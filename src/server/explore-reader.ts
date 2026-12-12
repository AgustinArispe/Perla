import Database from 'better-sqlite3';
import type { Plan, Scope } from '../shared/exploration';
import { explore } from '../worker/reports/explore';

process.once('message', (input: { path: string; plan: Plan; scope: Scope }) => {
  try {
    const db = new Database(input.path, { readonly: true, fileMustExist: true, timeout: 150 });
    let report;
    try {
      db.pragma('query_only=ON');
      db.pragma('temp_store=MEMORY');
      db.pragma('cache_size=-4096');
      report = explore(db, input.plan, input.scope);
    } finally {
      db.close();
    }
    if (Buffer.byteLength(JSON.stringify(report)) > 128 * 1024) throw Error('size');
    process.send?.(report);
  } catch {
    process.send?.(null);
  }
});
