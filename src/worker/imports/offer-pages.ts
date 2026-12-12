import { dirname, join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { createCanvas, loadImage, type Canvas } from '@napi-rs/canvas';
import { createWorker, OEM, PSM } from 'tesseract.js';
import { rejectFile as fail, type OfferPage } from '../../shared/offer-file';

function dimensions(b: Buffer) {
  if (
    b.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) &&
    b.toString('ascii', 12, 16) === 'IHDR'
  ) {
    if (b.includes(Buffer.from('acTL'))) fail('Usá una imagen fija.');
    return [b.readUInt32BE(16), b.readUInt32BE(20)] as const;
  }
  if (b.readUInt16BE(0) === 0xffd8) {
    for (let i = 2; i + 9 < b.length;) {
      if (b[i++] !== 255) break;
      while (b[i] === 255) i++;
      const marker = b[i++]!,
        len = b.readUInt16BE(i);
      if (len < 2 || marker === 218) break;
      if ([192, 193, 194].includes(marker))
        return [b.readUInt16BE(i + 5), b.readUInt16BE(i + 3)] as const;
      i += len;
    }
  }
  return fail('Usá una foto JPEG o PNG válida.');
}
function inspectPdf(input: Buffer) {
  const raw = input.toString('latin1');
  const active = (s: string) =>
    /\/(?:JavaScript|JS|Launch|EmbeddedFile|RichMedia|XFA|SubmitForm|ImportData|GoToR|URI|AA|Encrypt)\b/.test(
      s.replace(/#([\da-f]{2})/gi, (_, h: string) => String.fromCharCode(parseInt(h, 16))),
    );
  if (active(raw)) fail('Usá un PDF simple sin acciones, adjuntos, enlaces ni contraseña.');
  const names = raw.replace(/#([\da-f]{2})/gi, (_, h: string) =>
    String.fromCharCode(parseInt(h, 16)),
  );
  if (
    /\/(?:LZWDecode|ASCII85Decode|ASCIIHexDecode|RunLengthDecode|JBIG2Decode|JPXDecode|Crypt)\b/.test(
      names,
    )
  )
    fail('Compresión PDF no admitida. Exportá el documento como PDF simple.');
  let expanded = 0;
  for (const m of raw.matchAll(/\bstream\r?\n/g)) {
    const start = m.index! + m[0].length,
      end = raw.indexOf('endstream', start);
    if (end < 0) fail('PDF incompleto.');
    const dict = raw
      .slice(Math.max(0, m.index! - 4096), m.index)
      .split('endobj')
      .pop()!
      .replace(/#([\da-f]{2})/gi, (_, h: string) => String.fromCharCode(parseInt(h, 16)));
    if (/\/FlateDecode\b/.test(dict)) {
      const data = inflateSync(input.subarray(start, end), {
        maxOutputLength: 24 * 1024 * 1024 - expanded,
      });
      expanded += data.length;
      if (active(data.toString('latin1'))) fail('El PDF contiene acciones o adjuntos.');
    }
  }
}
function preview(canvas: Canvas) {
  const b = canvas.toBuffer('image/jpeg', 82);
  if (b.length > 1500000) fail('La página es demasiado compleja. Recortá la imagen.');
  return b.toString('base64');
}
export async function readPages(input: Buffer): Promise<OfferPage[]> {
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
  async function ocr(canvas: Canvas) {
    if (!worker) {
      worker = await createWorker('spa', OEM.LSTM_ONLY, {
        langPath: join(dirname(require.resolve('@tesseract.js-data/spa')), '4.0.0_best_int'),
        cacheMethod: 'none',
        gzip: true,
      });
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
    }
    return (await worker.recognize(canvas.toBuffer('image/png'))).data.text.trim();
  }
  try {
    if (input.toString('ascii', 0, 5) !== '%PDF-') {
      const [w, h] = dimensions(input);
      if (!w || !h || w * h > 16000000 || Math.max(w, h) > 8000)
        fail('La foto supera 16 megapíxeles o 8.000 píxeles por lado.');
      const image = await loadImage(input);
      const scale = Math.min(1, 2000 / Math.max(image.width, image.height));
      const canvas = createCanvas(
        Math.max(1, Math.round(image.width * scale)),
        Math.max(1, Math.round(image.height * scale)),
      );
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return [{ label: 'Foto 1', image: preview(canvas), text: await ocr(canvas), ocr: true }];
    }
    inspectPdf(input);
    const pdf = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const base = dirname(require.resolve('pdfjs-dist/package.json'));
    const task = pdf.getDocument({
      data: new Uint8Array(input),
      verbosity: 0,
      stopAtErrors: true,
      useWorkerFetch: false,
      disableFontFace: true,
      useSystemFonts: false,
      standardFontDataUrl: join(base, 'standard_fonts') + '/',
      maxImageSize: 16000000,
      canvasMaxAreaInBytes: 32000000,
      enableXfa: false,
    });
    try {
      const doc = await task.promise;
      if (!doc.numPages || doc.numPages > 4) fail('El PDF debe tener entre una y cuatro páginas.');
      if (
        (await doc.getJSActions()) ||
        (await doc.getAttachments()) ||
        (await doc.getFieldObjects()) ||
        doc.isPureXfa
      )
        fail('Quitá acciones, formularios y adjuntos del PDF.');
      const pages: OfferPage[] = [];
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        if ((await page.getJSActions()) || (await page.getAnnotations()).length)
          fail('Usá páginas sin acciones, enlaces ni anotaciones.');
        const size = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({
          scale: Math.min(3, 1800 / Math.max(size.width, size.height)),
        });
        if (!(
          viewport.width > 0 &&
          viewport.height > 0 &&
          viewport.width <= 1801 &&
          viewport.height <= 1801
        ))
          fail('Tamaño de página inválido.');
        const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
        await page.render({
          canvas: null,
          canvasContext: canvas.getContext('2d') as unknown as CanvasRenderingContext2D,
          viewport,
          annotationMode: pdf.AnnotationMode.DISABLE,
        }).promise;
        const content = await page.getTextContent();
        if (content.items.length > 4000) fail('Demasiados elementos en la página.');
        const rows = new Map<number, { x: number; s: string }[]>();
        for (const item of content.items) {
          if (!('str' in item) || !item.str.trim()) continue;
          const y = Number(item.transform[5]),
            line = [...rows.keys()].find((v) => Math.abs(v - y) < 2) ?? y;
          if (!rows.has(line)) rows.set(line, []);
          rows.get(line)!.push({ x: Number(item.transform[4]), s: item.str.trim() });
        }
        const text = [...rows]
          .sort(([a], [b]) => b - a)
          .map(([, cells]) =>
            cells
              .sort((a, b) => a.x - b.x)
              .map((c) => c.s)
              .join(' '),
          )
          .join('\n');
        const scan = text.trim().length < 8 || !/\d/.test(text);
        pages.push({
          label: 'Página ' + n,
          image: preview(canvas),
          text: scan ? await ocr(canvas) : text,
          ocr: scan,
        });
        page.cleanup();
      }
      return pages;
    } finally {
      await task.destroy();
    }
  } finally {
    await worker?.terminate();
  }
}
