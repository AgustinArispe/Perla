import { Worker } from 'node:worker_threads';
import { join } from 'node:path';

/** Parse untrusted XLSX away from the API and SQLite worker, with a bounded lifetime. */
export function parseXlsxIsolated(
  input: Buffer,
  identifierColumn: string,
  options: { maxExpandedBytes?: number } = {},
): Promise<Buffer> {
  if (input.length > 20 * 1024 * 1024) return Promise.reject(new Error('El archivo supera 20 MiB.'));
  const maxExpandedBytes = Math.min(options.maxExpandedBytes ?? 64 * 1024 * 1024, 64 * 1024 * 1024);
  return new Promise((resolve, reject) => {
    const worker = new Worker(join(__dirname, 'xlsx-import-worker.cjs'), {
      workerData: { input, identifierColumn, maxExpandedBytes },
      resourceLimits: { maxOldGenerationSizeMb: 128, maxYoungGenerationSizeMb: 16 },
    });
    let finished = false;
    const timer = setTimeout(() => done(new Error('La lectura del archivo excedió el tiempo permitido.')), 15000);
    function done(error?: Error, value?: Uint8Array) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      void worker.terminate();
      if (error) reject(error);
      else resolve(Buffer.from(value!));
    }
    worker.on('message', (result: { data?: Uint8Array; error?: string }) =>
      result.error ? done(new Error(result.error)) : done(undefined, result.data));
    worker.on('error', () => done(new Error('No se pudo leer el archivo XLSX.')));
    worker.on('exit', (code) => { if (!finished) done(new Error(`Falló la lectura XLSX (${code}).`)); });
  });
}
