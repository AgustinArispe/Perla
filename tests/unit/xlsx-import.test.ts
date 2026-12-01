import { expect, test } from 'vitest';
import ExcelJS from 'exceljs';
import { parseXlsxIsolated } from '../../src/server/xlsx-import';
import { createHash } from 'node:crypto';
import Database from 'better-sqlite3';
import { OpeningPreviewService } from '../../src/worker/imports/opening-previews';

test('convierte XLSX en proceso aislado conservando identificadores de texto', async () => {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Datos');
  sheet.addRow(['codigo', 'nombre', 'tipo']);
  sheet.addRow(['001', 'Ana', 'CLIENTE']);
  const csv = await parseXlsxIsolated(Buffer.from(await wb.xlsx.writeBuffer()), 'codigo');
  expect(csv.toString()).toContain('001,Ana,CLIENTE');
});

test('rechaza identificadores numéricos que podrían perder ceros', async () => {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Datos');
  sheet.addRow(['codigo', 'nombre', 'tipo']);
  sheet.addRow([123, 'Ana', 'CLIENTE']);
  await expect(parseXlsxIsolated(Buffer.from(await wb.xlsx.writeBuffer()), 'codigo')).rejects.toThrow();
});

test('rechaza fórmulas aunque tengan resultado cacheado', async () => {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Datos');
  sheet.addRow(['codigo', 'nombre', 'tipo']);
  sheet.addRow(['001', { formula: '1+1', result: 2 }, 'CLIENTE']);
  await expect(parseXlsxIsolated(Buffer.from(await wb.xlsx.writeBuffer()), 'codigo')).rejects.toThrow();
});

test('rechaza contenido que supere el límite descomprimido', async () => {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Datos');
  sheet.addRow(['codigo', 'nombre', 'tipo']);
  sheet.addRow(['001', 'Ana', 'CLIENTE']);
  await expect(parseXlsxIsolated(Buffer.from(await wb.xlsx.writeBuffer()), 'codigo', { maxExpandedBytes: 64 })).rejects.toThrow();
});

test('la vista previa identifica el XLSX original, no el CSV convertido', () => {
  const db = new Database(':memory:');
  try {
    const source = Buffer.from('archivo original');
    const csv = Buffer.from('id,nombre,tipo,importe\n001,Ana,COBRAR,20.00\n');
    const preview = new OpeningPreviewService(db).preview('owner', csv, {
      externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe',
    }, source);
    expect(preview.fileHash).toBe(createHash('sha256').update(source).digest('hex'));
    expect(preview.rows[0]?.externalId).toBe('001');
  } finally { db.close(); }
});
