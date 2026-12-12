import { parentPort, workerData } from 'node:worker_threads';
import { ServerRuntime, type RuntimeOptions } from './runtime';
import type { ScheduledBackupPolicy } from './backups/service';
import {
  SessionFairScheduler,
  classifyWorkerRequest,
} from '../worker/imports/session-fair-scheduler';
const options = workerData as RuntimeOptions & { autoBackup?: ScheduledBackupPolicy };
const runtime = new ServerRuntime({
  ...options,
  backupKey: Buffer.from(workerData.backupKey as string, 'hex'),
});
let chain = Promise.resolve();
type Message = { id: string; operation: string; payload: unknown; token: string | null };
const experimental = process.env.PERLA_EXPERIMENTAL_IMPORT_SCHEDULER === '1';
const scheduled = new SessionFairScheduler<Message>(8);
let draining = false;
function scheduleDrain(): void {
  if (draining) return;
  draining = true;
  setImmediate(() => {
    chain = chain.then(async () => {
      try {
        const item = scheduled.next();
        if (item) {
          if (item.operation === 'internal.scheduledBackup' && item.id === '') {
            await ensureScheduled();
            return;
          }
          if (item.operation === 'internal.shutdown') {
            closed = true;
            runtime.close();
            parentPort!.postMessage({ id: item.id, result: { ok: true, value: null } });
            clearInterval(timer);
            parentPort!.close();
            return;
          }
          const result = await runtime.request(item.operation, item.payload, item.token);
          parentPort!.postMessage({ id: item.id, result });
        }
      } finally {
        draining = false;
        if (!closed && scheduled.size > 0) scheduleDrain();
      }
    });
  });
}
let closed = false;
parentPort!.on(
  'message',
  (m: { id: string; operation: string; payload: unknown; token: string | null }) => {
    const kind = classifyWorkerRequest(m.operation, m.payload);
    scheduled.push(m, m.token, kind === 'import' && !experimental ? 'barrier' : kind);
    scheduleDrain();
  },
);
const timer = setInterval(() => {
  scheduled.push(
    { id: '', operation: 'internal.scheduledBackup', payload: null, token: null },
    null,
    'barrier',
  );
  scheduleDrain();
}, 60000);
async function ensureScheduled() {
  try {
    await runtime.backups.ensureScheduled(options.autoBackup);
  } catch {
    console.error('No se pudo completar el backup semanal.');
  }
}
// The database is ready after initialization. Run the scheduled backup on
// the first timer tick so checking or creating backups cannot delay startup.
parentPort!.postMessage({ ready: true });
