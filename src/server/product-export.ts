import { Worker } from 'node:worker_threads';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Excel workers share CPU and process memory with checkout. Keep the queue bounded.
let exportActive = false;
const exportQueue: Array<() => void> = [];

async function acquireExport(signal: AbortSignal): Promise<() => void> {
  if (signal.aborted) throw new Error('Exportación cancelada.');
  if (exportActive) {
    if (exportQueue.length >= 4) throw new Error('Hay demasiadas exportaciones en espera.');
    await new Promise<void>((resolve, reject) => {
      const ready = () => {
        signal.removeEventListener('abort', abort);
        resolve();
      };
      const abort = () => {
        const index = exportQueue.indexOf(ready);
        if (index >= 0) exportQueue.splice(index, 1);
        reject(new Error('Exportación cancelada.'));
      };
      exportQueue.push(ready);
      signal.addEventListener('abort', abort, { once: true });
      if (signal.aborted) abort();
    });
  } else exportActive = true;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const next = exportQueue.shift();
    if (next) next();
    else exportActive = false;
  };
}

/** Creates a private artifact in an isolated reader. Caller must always invoke cleanup. */
export async function exportSelectedProducts(
  workerPath: string,
  databasePath: string,
  ids: string[],
  signal: AbortSignal,
  salesFilters?: {
    fromDate?: string;
    toDate?: string;
    status?: string;
    statuses?: string[];
    businessUnitId?: string;
  },
  selection?: string[],
): Promise<{ filename: string; cleanup: () => Promise<void> }> {
  const release = await acquireExport(signal);
  let dir: string;
  try {
    dir = await mkdtemp(join(tmpdir(), 'perla-products-export-'));
  } catch (error) {
    release();
    throw error;
  }
  const filename = join(dir, 'productos.xlsx');
  const cleanup = async () => {
    await rm(dir, { recursive: true, force: true });
  };
  let worker: Worker | undefined;
  try {
    if (signal.aborted) throw new Error('Exportación cancelada.');
    worker = new Worker(workerPath, {
      workerData: { databasePath, filename, ids, salesFilters, selection },
    });
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(
        () => finish(new Error('La exportación excedió el tiempo permitido.')),
        120_000,
      );
      const aborted = () => finish(new Error('Exportación cancelada.'));
      let settled = false;
      function finish(error?: Error) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        signal.removeEventListener('abort', aborted);
        if (error) reject(error);
        else resolve();
      }
      signal.addEventListener('abort', aborted, { once: true });
      if (signal.aborted) aborted();
      worker!.once('message', (result: { ok: boolean }) =>
        finish(result.ok ? undefined : new Error('No se pudo exportar la selección.')),
      );
      worker!.once('error', () => finish(new Error('No se pudo exportar la selección.')));
      worker!.once('exit', () => finish(new Error('No se pudo exportar la selección.')));
    });
    await worker.terminate();
    return { filename, cleanup };
  } catch (error) {
    if (worker) await worker.terminate();
    await cleanup();
    throw error;
  } finally {
    release();
  }
}
