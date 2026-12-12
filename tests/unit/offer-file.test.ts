import { it, expect } from 'vitest';
import ExcelJS from 'exceljs';
import { readSheet } from '../../src/worker/imports/offer-sheet';
async function sheet(change?: (s: ExcelJS.Worksheet) => void) {
  const wb = new ExcelJS.Workbook(),
    s = wb.addWorksheet('Precios');
  s.addRows([
    ['Proveedor', 'Norte'],
    ['Referencia', 'A-42'],
    ['IVA', 'incluido'],
    ['Producto', 'Cantidad', 'Unidad', 'Precio unitario', 'Descuento'],
    ['Tomate', 2.5, 'kg', 1250.75, 0.1],
  ]);
  s.getCell('E5').numFmt = '0%';
  change?.(s);
  return Buffer.from(await wb.xlsx.writeBuffer());
}
it('lee importes, descuentos y coordenadas originales del Excel', async () => {
  const result = await readSheet(await sheet());
  expect(result.draft).toMatchObject({
    supplier: 'Norte',
    reference: 'A-42',
    tax: '0',
    lines: [
      {
        quantity: '2,5',
        price: '1250,75',
        discount: '10',
        evidence: expect.stringContaining('Precios · fila 5'),
      },
    ],
  });
  expect(result.pages[0]?.text).toContain('D5 1250,75');
});
it('rechaza fórmulas, referencias externas, unidades dudosas, moneda y hojas mezcladas', async () => {
  for (const change of [
    (s: ExcelJS.Worksheet) => {
      s.getCell('D5').value = { formula: '1+2', result: 3 };
    },
    (s: ExcelJS.Worksheet) => {
      s.getCell('A5').value = { text: 'Enlace', hyperlink: 'https://example.com' };
    },
    (s: ExcelJS.Worksheet) => {
      s.getCell('C5').value = 'caja';
    },
    (s: ExcelJS.Worksheet) => {
      s.getCell('D5').value = 'USD 10';
    },
    (s: ExcelJS.Worksheet) => {
      s.workbook.addWorksheet('Otra').addRow(['Otro']);
    },
  ])
    await expect(readSheet(await sheet(change))).rejects.toThrow();
});
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import { parseOfferText } from '../../src/shared/offer-import';
import { readPages } from '../../src/worker/imports/offer-pages';
function photo() {
  const canvas = createCanvas(950, 240),
    ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, 950, 240);
  ctx.fillStyle = 'black';
  ctx.font = '44px Arial';
  ctx.fillText('Proveedor: Norte', 40, 80);
  ctx.fillText('10 kg de Tomate a $1250', 40, 160);
  return canvas;
}
it('ubica cada línea de un PDF digital por página y rechaza acciones o exceso de páginas', async () => {
  const pdf = await PDFDocument.create();
  for (const name of ['Tomate', 'Cebolla'])
    pdf.addPage().drawText('10 kg de ' + name + ' a $1250', { x: 40, y: 650 });
  const pages = await readPages(Buffer.from(await pdf.save()));
  expect(pages.map((p) => [p.label, p.text, p.ocr])).toEqual([
    ['Página 1', '10 kg de Tomate a $1250', false],
    ['Página 2', '10 kg de Cebolla a $1250', false],
  ]);
  expect(pages.every((p) => p.image)).toBe(true);
  for (let i = 0; i < 3; i++) pdf.addPage();
  await expect(readPages(Buffer.from(await pdf.save()))).rejects.toThrow(/cuatro/);
  const active = await PDFDocument.create();
  active.addPage();
  active.addJavaScript('test', 'void 0');
  await expect(readPages(Buffer.from(await active.save()))).rejects.toThrow(/acciones/);
}, 30000);
it('lee un PDF escaneado y una foto JPEG sin red', async () => {
  const canvas = photo(),
    pdf = await PDFDocument.create();
  pdf.addPage([950, 240]).drawImage(await pdf.embedPng(canvas.toBuffer('image/png')));
  for (const input of [Buffer.from(await pdf.save()), canvas.toBuffer('image/jpeg')]) {
    const [page] = await readPages(input);
    expect(page?.ocr).toBe(true);
    expect(page?.text).toMatch(/Tomate.*1250/i);
  }
}, 30000);
it('rechaza tamaños de imagen peligrosos y formatos ajenos', async () => {
  const png = photo().toBuffer('image/png');
  png.writeUInt32BE(50000, 16);
  await expect(readPages(png)).rejects.toThrow(/megapíxeles/);
  await expect(readPages(Buffer.from('<svg></svg>'))).rejects.toThrow(/JPEG/);
});
it('lee la tabla en pesos conservando como evidencia el renglón original', () => {
  const row = 'Papa negra 3,5 kg $120,50';
  expect(
    parseOfferText('Producto Cantidad Unidad Precio unitario\n' + row)?.lines[0],
  ).toMatchObject({ name: 'Papa negra', quantity: '3,5', price: '120,50', evidence: row });
});
it('aplica límites de celdas y cantidad de productos', async () => {
  await expect(
    readSheet(
      await sheet((s) => {
        for (let i = 0; i < 21; i++) s.addRow(['Otro', 1, 'kg', 10]);
      }),
    ),
  ).rejects.toThrow(/20 productos/);
  await expect(
    readSheet(
      await sheet((s) => {
        for (let i = 0; i < 100; i++) s.addRow(Array(25).fill(1));
      }),
    ),
  ).rejects.toThrow(/celdas/);
});
import { resolve } from 'node:path';
import { extractOffer } from '../../src/server/offer-file';
it('valida la firma del archivo y cancela un lector aislado', async () => {
  const reader = resolve('dist/api/offer-file-worker.cjs');
  const file = await sheet(),
    controller = new AbortController();
  await expect(extractOffer(file, 'pdf', controller.signal, reader)).rejects.toThrow(/formato/);
  const pending = extractOffer(file, 'xlsx', controller.signal, reader);
  controller.abort();
  await expect(pending).rejects.toThrow(/cancelada/);
});
import { pageEvidence } from '../../src/shared/offer-file';
it('mantiene los importes citados y señala una reparación manual de OCR', () => {
  const text = '3 kg de Papa a $125,50',
    line = parseOfferText(text)!.lines[0]!;
  expect(pageEvidence([{ label: 'Foto 1', text: 'ilegible' }], [text], line)).toContain(
    'Transcripción revisada',
  );
  expect(() =>
    pageEvidence([{ label: 'Foto 1', text }], [text], { ...line, price: '152,50' }),
  ).toThrow(/precio/);
  expect(() =>
    pageEvidence(
      [
        { label: 'Página 1', text },
        { label: 'Página 2', text },
      ],
      [text, text],
      line,
    ),
  ).toThrow(/una sola página/);
});
