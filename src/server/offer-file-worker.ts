import {
  fileLimit,
  foreignMoney,
  FileIssue,
  rejectFile as fail,
  type OfferFile,
} from '../shared/offer-file';
import { readSheet } from '../worker/imports/offer-sheet';
import { readPages } from '../worker/imports/offer-pages';
process.once('message', async (data: { format: string; bytes: Buffer }) => {
  try {
    const input = data.bytes;
    if (!Buffer.isBuffer(input) || !input.length || input.length > fileLimit)
      fail('Archivo vacío o demasiado grande.');
    const magic = input.subarray(0, 8).toString('hex');
    const format = magic.startsWith('504b0304')
      ? 'xlsx'
      : magic.startsWith('255044462d')
        ? 'pdf'
        : magic.startsWith('ffd8ff')
          ? 'jpeg'
          : magic === '89504e470d0a1a0a'
            ? 'png'
            : null;
    if (!format || format !== data.format)
      fail('El contenido del archivo no coincide con el formato indicado.');
    const file: OfferFile =
      format === 'xlsx' ? await readSheet(input) : { pages: await readPages(input) };
    if (file.pages.some((p) => foreignMoney.test(p.text)))
      fail('Solo se admiten ofertas en pesos argentinos.');
    if (file.pages.reduce((n, p) => n + p.text.length, 0) > 12000)
      fail('Dividí la oferta. El texto supera 12.000 caracteres.');
    process.send?.({ file });
  } catch (err) {
    process.send?.({
      error:
        err instanceof FileIssue
          ? err.message
          : 'No se pudo leer el archivo. Revisá el formato, la protección y el tamaño.',
    });
  }
});
