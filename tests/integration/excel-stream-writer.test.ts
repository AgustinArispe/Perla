import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { writeStreamingExcel } from '../../src/server/excel-stream-writer';

test('escribe filas incrementalmente con tipos numéricos y códigos de texto', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-stream-test-'));
  const filename = join(dir, 'output.xlsx');
  try {
    let consumed = 0;
    async function* rows() {
      for (let n = 0; n < 1001; n++) {
        consumed++;
        yield [String(n).padStart(13, '0'), n + 0.5];
      }
    }
    await writeStreamingExcel(
      filename,
      'Productos',
      [
        { header: 'Código', width: 22, numFmt: '@' },
        { header: 'Precio', width: 22, numFmt: '0.00' },
      ],
      rows(),
    );
    expect(consumed).toBe(1001);
    const book = new ExcelJS.Workbook();
    await book.xlsx.readFile(filename);
    const sheet = book.getWorksheet('Productos')!;
    expect(sheet.rowCount).toBe(1002);
    expect(sheet.getCell('A2').value).toBe('0000000000000');
    expect(sheet.getCell('B1002').value).toBe(1000.5);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('si falla la lectura de filas no conserva un archivo parcial', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-stream-failure-'));
  const filename = join(dir, 'output.xlsx');
  try {
    async function* rows() {
      yield ['primera'];
      throw new Error('lectura interrumpida');
    }
    await expect(
      writeStreamingExcel(filename, 'Productos', [{ header: 'Nombre', width: 22 }], rows()),
    ).rejects.toThrow('lectura interrumpida');
    expect(existsSync(filename)).toBe(false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('no sobrescribe ni elimina un archivo existente', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'perla-stream-existing-'));
  const filename = join(dir, 'existing.xlsx');
  try {
    writeFileSync(filename, 'existente');
    async function* rows() {
      yield ['uno'];
    }
    await expect(
      writeStreamingExcel(filename, 'Productos', [{ header: 'Nombre', width: 22 }], rows()),
    ).rejects.toThrow();
    expect(readFileSync(filename, 'utf8')).toBe('existente');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
