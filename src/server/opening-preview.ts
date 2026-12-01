import { Worker } from 'node:worker_threads';
import { join } from 'node:path';
import type { OpeningMapping, previewOnboardingCsv } from '../worker/imports/preview';

export function previewOpeningIsolated(
  content: Buffer,
  mapping: OpeningMapping,
): Promise<ReturnType<typeof previewOnboardingCsv>> {
  if (content.length > 20 * 1024 * 1024)
    return Promise.reject(new Error('El archivo supera 20 MiB.'));
  return new Promise((resolve, reject) => {
    const worker = new Worker(join(__dirname, 'opening-preview-worker.cjs'), {
      workerData: { content, mapping },
      resourceLimits: { maxOldGenerationSizeMb: 128, maxYoungGenerationSizeMb: 16 },
    });
    let finished = false;
    const timer = setTimeout(
      () => done(new Error('La lectura del archivo excedió el tiempo permitido.')),
      15000,
    );
    function done(error?: Error, value?: ReturnType<typeof previewOnboardingCsv>) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      void worker.terminate();
      if (error) reject(error);
      else resolve(value!);
    }
    worker.on(
      'message',
      (result: { value?: ReturnType<typeof previewOnboardingCsv>; error?: string }) =>
        result.error ? done(new Error(result.error)) : done(undefined, result.value),
    );
    worker.on('error', () => done(new Error('No se pudo leer el archivo.')));
    worker.on('exit', (code) => {
      if (!finished) done(new Error(`Falló la lectura (${code}).`));
    });
  });
}
