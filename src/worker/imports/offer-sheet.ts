import { createRequire } from 'node:module';
import ExcelJS from 'exceljs';
import { normalizeSearch } from '../../domain/values';
import { Transcription, parseOfferText, verifyTranscription } from '../../shared/offer-import';
import { foreignMoney, rejectFile as fail, type OfferFile } from '../../shared/offer-file';

// Use the same ZIP reader as the existing isolated XLSX importer.
type Entry = { path: string; type: string; stream: () => AsyncIterable<Buffer> };
async function inspect(input: Buffer) {
  const unzip = createRequire(require.resolve('exceljs'))('unzipper');
  const entries: Entry[] = (await unzip.Open.buffer(input)).files;
  if (entries.length > 100) fail('Demasiados componentes en el Excel.');
  const seen = new Set<string>();
  let bytes = 0,
    cells = 0;
  for (const entry of entries) {
    const path = entry.path;
    if (seen.has(path) || path.includes('..') || path.includes('\\') || path.startsWith('/'))
      fail('Estructura de Excel inválida.');
    seen.add(path);
    if (entry.type === 'Directory') continue;
    if (
      !/^(?:\[Content_Types\]\.xml|_rels\/\.rels|docProps\/(?:app|core|custom)\.xml|xl\/(?:workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|styles\.xml|theme\/theme\d+\.xml|worksheets\/sheet\d+\.xml))$/i.test(
        path,
      )
    )
      fail('Usá un XLSX simple sin macros, enlaces, imágenes ni objetos.');
    const chunks: Buffer[] = [];
    for await (const chunk of entry.stream()) {
      bytes += chunk.length;
      if (bytes > 8 * 1024 * 1024) fail('El Excel supera 8 MiB descomprimidos.');
      chunks.push(chunk);
    }
    const xml = Buffer.concat(chunks).toString('utf8');
    if (
      xml.includes(String.fromCharCode(0)) ||
      /<!DOCTYPE|<!ENTITY|<(?:\w+:)?(?:f|definedName|hyperlink|oleObject|externalReference)\b|TargetMode\s*=\s*["']External|macroEnabled|vbaProject/i.test(
        xml,
      )
    )
      fail('Quitá fórmulas, vínculos y contenido activo. Pegá solo valores.');
    cells += (xml.match(/<(?:\w+:)?c\b/g) ?? []).length;
    if (cells > 2000) fail('El Excel supera 2.000 celdas.');
  }
}
const aliases: Record<string, string> = {
  producto: 'name',
  descripcion: 'name',
  articulo: 'name',
  cantidad: 'quantity',
  cant: 'quantity',
  unidad: 'unit',
  umedida: 'unit',
  precio: 'price',
  'precio unitario': 'price',
  'precio unit': 'price',
  'precio ars': 'price',
  'precio unitario ars': 'price',
  disponible: 'available',
  stock: 'available',
  bulto: 'pack',
  minimo: 'minimum',
  descuento: 'discount',
  cargo: 'charge',
  escalas: 'tiers',
  proveedor: 'supplier',
  referencia: 'reference',
  flete: 'freight',
  iva: 'tax',
  vence: 'validUntil',
  vigencia: 'validUntil',
  entrega: 'delivery',
  pago: 'payment',
  'minimo de pedido': 'minimumOrder',
  moneda: 'currency',
};
const headerKeys = [
  'supplier',
  'reference',
  'freight',
  'tax',
  'validUntil',
  'delivery',
  'payment',
  'minimumOrder',
  'currency',
];
const key = (s: string) =>
  aliases[
    normalizeSearch(s)
      .replace(/[.:$%()]/g, '')
      .trim()
  ] ?? '';
function value(c: ExcelJS.Cell) {
  const v = c.value;
  if (v == null) return '';
  if (foreignMoney.test(c.numFmt ?? '')) fail('Solo se admiten pesos argentinos.');
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'number' && Number.isFinite(v))
    return (
      c.numFmt?.includes('%') ? String(Number((100 * v).toFixed(8))) + '%' : String(v)
    ).replace('.', ',');
  if (typeof v !== 'string' || v.length > 250 || /[\r\n]/.test(v) || /^\s*=/.test(v))
    fail('Usá texto corto o números simples en ' + c.address + '.');
  return v.trim();
}
export async function readSheet(input: Buffer): Promise<OfferFile> {
  await inspect(input);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Uint8Array.from(input).buffer);
  const sheets = wb.worksheets.filter((s) => s.actualRowCount);
  if (sheets.length !== 1 || sheets[0]!.state !== 'visible')
    fail('Dejá una sola hoja visible con datos por oferta.');
  const sheet = sheets[0]!;
  if (sheet.rowCount > 200 || sheet.columnCount > 30) fail('Hasta 200 filas y 30 columnas.');
  const draft = parseOfferText('')!,
    meta = new Map<string, string>(),
    source: string[] = [];
  let columns: string[] | undefined;
  function header(k: string, v: string) {
    if (!v) return;
    if (meta.has(k) && meta.get(k) !== v) fail('Hay condiciones diferentes. Separá las ofertas.');
    meta.set(k, v);
  }
  sheet.eachRow((row) => {
    const values = Array.from({ length: sheet.columnCount }, (_, i) => value(row.getCell(i + 1)));
    if (!values.some(Boolean)) return;
    const where = sheet.name + ' · fila ' + row.number;
    if (row.hidden || values.some((v, i) => v && sheet.getColumn(i + 1).hidden))
      fail('Revisá los datos ocultos en ' + where + '.');
    const raw = values
      .map((v, i) => (v ? row.getCell(i + 1).address + ' ' + v : ''))
      .filter(Boolean)
      .join(' | ');
    if (foreignMoney.test(raw)) fail('Solo se admiten pesos argentinos.');
    source.push(where + ' · ' + raw);
    if (!columns) {
      const k = key(values[0]!);
      if (headerKeys.includes(k) && !values.slice(2).some(Boolean)) {
        header(k, values[1] ?? '');
        return;
      }
      columns = values.map(key);
      const used = columns.filter(Boolean);
      if (
        values.some((v, i) => v && !columns![i]) ||
        new Set(used).size !== used.length ||
        !['name', 'quantity', 'unit', 'price'].every((x) => used.includes(x))
      )
        fail(
          'Revisá los encabezados en ' +
            where +
            '. Usá Producto, Cantidad, Unidad y Precio unitario. Quitá columnas desconocidas.',
        );
      return;
    }
    const fields = new Map<string, string>();
    values.forEach((v, i) => {
      if (!v) return;
      const k = columns![i];
      if (!k) fail('Falta un encabezado en ' + where + '.');
      if (headerKeys.includes(k)) header(k, v);
      else fields.set(k, v);
    });
    const get = (k: string) => fields.get(k) ?? '';
    const u = normalizeSearch(get('unit')).replace(/\./g, '');
    const unit = /^(kg|kilo|kilos)$/.test(u)
      ? 'KG'
      : /^(u|un|unidad|unidades|uds|und)$/.test(u)
        ? 'UNIT'
        : fail('Unidad ambigua en ' + where + '. Usá kg o un.');
    const evidence = where + ' · ' + raw;
    if (!get('name') || evidence.length > 400)
      fail('Revisá el producto y el largo de ' + where + '.');
    draft.lines.push({
      name: get('name'),
      quantity: get('quantity'),
      unit,
      price: get('price').replace(/^\$\s*/, ''),
      available: get('available'),
      pack: get('pack'),
      minimum: get('minimum'),
      discount: get('discount').replace(/%$/, ''),
      charge: get('charge'),
      tiers: get('tiers'),
      evidence,
    });
  });
  if (meta.has('currency') && !/^(ARS|pesos argentinos)$/i.test(meta.get('currency')!))
    fail('Indicá ARS como moneda.');
  const tax = meta.get('tax');
  if (tax) {
    const parsed = parseOfferText('IVA: ' + tax);
    if (!parsed?.tax) fail('Indicá IVA incluido, 21%, 10,5% o 27%.');
    draft.tax = parsed.tax;
  }
  for (const k of [
    'supplier',
    'reference',
    'freight',
    'validUntil',
    'delivery',
    'payment',
    'minimumOrder',
  ] as const)
    draft[k] = meta.get(k) ?? '';
  const checked = Transcription.safeParse(draft);
  if (!checked.success) fail('Revisá los campos. Se admiten hasta 20 productos por oferta.');
  const text = source.join('\n');
  try {
    verifyTranscription(text, checked.data);
  } catch (e) {
    fail((e as Error).message);
  }
  return { pages: [{ label: 'Hoja ' + sheet.name, text }], draft: checked.data };
}
