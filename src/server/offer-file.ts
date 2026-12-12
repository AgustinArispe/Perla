import { fork } from 'node:child_process';
import { join } from 'node:path';
import type { OfferFile } from '../shared/offer-file';
export async function extractOffer(
  bytes: Buffer,
  format: string,
  signal: AbortSignal,
  reader = join(__dirname, 'offer-file-worker.cjs'),
): Promise<OfferFile> {
  signal.throwIfAborted();
  // OCR uses native code and its own threads. Stop the whole reader on cancellation.
  const worker = fork(reader, [], {
    serialization: 'advanced',
    stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
    windowsHide: true,
    execArgv: ['--max-old-space-size=192'],
    env: Object.fromEntries(
      ['SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'PATH', 'LANG', 'FONTCONFIG_PATH'].flatMap((k) =>
        process.env[k] ? [[k, process.env[k]]] : [],
      ),
    ),
  });
  return new Promise((resolve, reject) => {
    let done = false;
    const stop = (error?: Error, file?: OfferFile) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      worker.kill('SIGKILL');
      if (error) reject(error);
      else resolve(file!);
    };
    const abort = () => stop(Error('Lectura cancelada.'));
    const timer = setTimeout(
      () => stop(Error('La lectura superó 25 segundos. Dividí el archivo.')),
      25000,
    );
    signal.addEventListener('abort', abort, { once: true });
    worker.on('error', () => stop(Error('No se pudo iniciar el lector.')));
    worker.on('exit', () => stop(Error('El lector terminó antes de completar la extracción.')));
    worker.once('message', (result: { file?: OfferFile; error?: string }) =>
      result.file ? stop(undefined, result.file) : stop(Error(result.error || 'Archivo inválido.')),
    );
    worker.send({ bytes, format }, (err) => {
      if (err) stop(Error('No se pudo enviar el archivo al lector.'));
    });
  });
}
