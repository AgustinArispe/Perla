import Database from 'better-sqlite3';
import { join, dirname } from 'node:path';
export type Feedback = 'accepted' | 'correction';
export function quoteFeedback(path: string, rating?: Feedback) {
  const db = new Database(join(dirname(path), 'assistant-budget.sqlite'));
  try {
    db.exec(
      'CREATE TABLE IF NOT EXISTS quote_feedback(id INTEGER PRIMARY KEY CHECK(id=1),accepted INTEGER NOT NULL,correction INTEGER NOT NULL)',
    );
    if (rating)
      db.prepare(
        'INSERT INTO quote_feedback VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET accepted=accepted+excluded.accepted,correction=correction+excluded.correction',
      ).run(Number(rating === 'accepted'), Number(rating === 'correction'));
    return (
      (db.prepare('SELECT accepted,correction FROM quote_feedback WHERE id=1').get() as
        { accepted: number; correction: number } | undefined) ?? { accepted: 0, correction: 0 }
    );
  } finally {
    db.close();
  }
}
// One optional vote per successful proposal. Only anonymous totals survive a restart.
export function feedbackTickets() {
  const pending = new Map<string, { user: string; expires: number }>();
  return {
    offer(id: string, user: string) {
      const now = Date.now();
      for (const [k, v] of pending) if (v.expires <= now) pending.delete(k);
      pending.set(id, { user, expires: now + 900000 });
    },
    record(path: string, id: string, user: string, rating: Feedback) {
      const item = pending.get(id);
      if (!item || item.user !== user || item.expires <= Date.now()) return false;
      quoteFeedback(path, rating);
      pending.delete(id);
      return true;
    },
  };
}
