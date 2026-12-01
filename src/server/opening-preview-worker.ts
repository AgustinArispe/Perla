import { parentPort, workerData } from 'node:worker_threads';
import { previewOnboardingCsv, type OpeningMapping } from '../worker/imports/preview';

try {
  const data = workerData as { content: Uint8Array; mapping: OpeningMapping };
  parentPort!.postMessage({ value: previewOnboardingCsv(Buffer.from(data.content), data.mapping) });
} catch (error) {
  parentPort!.postMessage({ error: error instanceof Error ? error.message : 'Archivo inválido.' });
}
