const { workerData, parentPort } = require('node:worker_threads');
const { createRequire } = require('node:module');
const ExcelJS = require('exceljs');
// unzipper is a pinned runtime dependency of ExcelJS; resolve from its package.
const unzipper = createRequire(require.resolve('exceljs'))('unzipper');

async function run() {
  const input = Buffer.from(workerData.input);
  const zip = await unzipper.Open.buffer(input);
  if (zip.files.length > 1000) throw Error('El archivo contiene demasiados elementos.');
  const seen = new Set();
  let expanded = 0;
  for (const entry of zip.files) {
    if (seen.has(entry.path) || entry.path.startsWith('/') || entry.path.split('/').includes('..'))
      throw Error('El archivo XLSX contiene rutas inválidas o repetidas.');
    seen.add(entry.path);
    if (entry.type === 'Directory') continue;
    for await (const chunk of entry.stream()) {
      expanded += chunk.length;
      if (expanded > workerData.maxExpandedBytes)
        throw Error('El archivo supera el límite de contenido descomprimido.');
    }
  }
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(input);
  if (wb.worksheets.length !== 1) throw Error('El archivo debe tener una sola hoja.');
  const sheet = wb.worksheets[0];
  if (sheet.rowCount > 25001 || sheet.columnCount > 100)
    throw Error('El archivo supera el límite de filas o columnas.');
  const headers = [];
  for (let col = 1; col <= sheet.columnCount; col++) {
    const value = sheet.getRow(1).getCell(col).value;
    if (typeof value !== 'string' || !value.trim()) throw Error('Los encabezados deben ser texto.');
    headers.push(value);
  }
  if (new Set(headers).size !== headers.length) throw Error('Hay encabezados duplicados.');
  const identifier = headers.indexOf(workerData.identifierColumn) + 1;
  if (!identifier) throw Error('No se encontró la columna identificador.');
  const lines = [headers.map(quote).join(',')];
  for (let row = 2; row <= sheet.rowCount; row++) {
    const values = [];
    for (let col = 1; col <= headers.length; col++) {
      const value = sheet.getRow(row).getCell(col).value;
      if (value !== null && typeof value !== 'string' && typeof value !== 'number')
        throw Error(`Fila ${row}: sólo se admiten texto y números, sin fórmulas.`);
      if (col === identifier && value !== null && typeof value !== 'string')
        throw Error(`Fila ${row}: el identificador debe ser texto para conservar ceros.`);
      values.push(quote(value === null ? '' : String(value)));
    }
    if (values.some((value) => value !== '')) lines.push(values.join(','));
  }
  const csv = Buffer.from(lines.join('\n'), 'utf8');
  if (csv.length > 20 * 1024 * 1024) throw Error('El contenido supera 20 MiB.');
  return csv;
}
function quote(value) { return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value; }
run().then((data) => parentPort.postMessage({ data }), () => parentPort.postMessage({ error: 'No se pudo procesar el XLSX. Revisá el formato y sus límites.' }));
