import ExcelJS from 'exceljs';
import { unlink } from 'node:fs/promises';
import { createWriteStream, openSync } from 'node:fs';

export type StreamingExcelColumn = { header: string; width: number; numFmt?: string };

/** Internal writer. Caller must provide a private path and handle its lifetime after success. */
export async function writeStreamingExcel(
  filename: string,
  sheetName: string,
  columns: readonly StreamingExcelColumn[],
  rows:
    | AsyncIterable<readonly (string | number | boolean | Date | null)[]>
    | Iterable<readonly (string | number | boolean | Date | null)[]>,
  metadata?: { title: string; scope: string; count: number; business?: string; generated?: string },
): Promise<void> {
  const fd = openSync(filename, 'wx', 0o600);
  const stream = createWriteStream(filename, { fd, autoClose: true });
  const book = new ExcelJS.stream.xlsx.WorkbookWriter({
    stream,
    useStyles: true,
    useSharedStrings: false,
    zip: { zlib: { level: 1 } },
  });
  try {
    if (metadata) {
      const cover = book.addWorksheet('Perla', { views: [{ showGridLines: false }] });
      cover.columns = [{ width: 27 }, { width: 65 }];
      const brand = cover.addRow(['Perla', 'Tu negocio en orden']);
      brand.font = { name: 'Calibri', bold: true, size: 18, color: { argb: 'FFFFFFFF' } };
      brand.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF152B36' } };
      brand.commit();
      cover.addRow(['Módulo', metadata.title]).commit();
      if (metadata.business) cover.addRow(['Comercio', metadata.business]).commit();
      if (metadata.generated) cover.addRow(['Generado', metadata.generated]).commit();
      cover.addRow(['Alcance', metadata.scope]).commit();
      cover.addRow(['Filas', metadata.count]).commit();
      cover.commit();
    }
    const sheet = book.addWorksheet(sheetName, { views: [{ state: 'frozen', ySplit: 1 }] });
    sheet.columns = columns.map((column) => ({
      header: column.header,
      width: column.width,
      ...(column.numFmt ? { style: { numFmt: column.numFmt } } : {}),
    }));
    const header = sheet.getRow(1);
    header.font = { name: 'Calibri', bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF152B36' } };
    header.commit();
    for await (const values of rows) sheet.addRow([...values]).commit();
    sheet.commit();
    if (metadata) {
      const context = book.addWorksheet('Filtros');
      context.columns = [{ width: 27 }, { width: 65 }];
      context.addRow(['Detalle', 'Valor']).commit();
      context.addRow(['Módulo', metadata.title]).commit();
      if (metadata.business) context.addRow(['Negocio', metadata.business]).commit();
      if (metadata.generated) context.addRow(['Generado', metadata.generated]).commit();
      context.addRow(['Alcance', metadata.scope]).commit();
      context.addRow(['Filas', metadata.count]).commit();
      context.commit();
    }
    await book.commit();
  } catch (error) {
    if (!stream.closed) {
      const closed = new Promise<void>((resolve) => stream.once('close', () => resolve()));
      stream.destroy();
      await closed;
    }
    await unlink(filename).catch(() => undefined);
    throw error;
  }
}
