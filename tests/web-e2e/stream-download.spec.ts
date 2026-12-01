import { expect, test } from '@playwright/test';
import ExcelJS from 'exceljs';
import { openModule } from './navigation-helper';

test('exporta selección a un archivo escribiendo bloques sin blob', async ({ page }) => {
  await page.addInitScript(() => {
    const state = window as unknown as { exportedBytes?: number[]; pickerCalls?: number };
    Object.defineProperty(window, 'showSaveFilePicker', {
      configurable: true,
      value: async () => {
        state.pickerCalls = (state.pickerCalls ?? 0) + 1;
        const chunks: number[] = [];
        return {
          createWritable: async () =>
            new WritableStream<Uint8Array>({
              write(chunk) {
                chunks.push(...chunk);
              },
              close() {
                state.exportedBytes = chunks;
              },
            }),
        };
      },
    });
  });
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await page.getByRole('navigation', { name: 'Módulos' }).waitFor({ state: 'attached' });
  await page.evaluate(async () => {
    const auth = (await (await fetch('/api/v1/auth/session')).json()).value;
    const result = await (
      await fetch('/api/v1/products', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-csrf-token': auth.csrfToken },
        body: JSON.stringify({
          sku: 'STREAM-1',
          name: 'Producto streaming',
          barcode: '0012345678905',
          category: null,
          saleUnit: 'UNIT',
          priceCents: 12345,
          active: true,
          trackStock: false,
          minStockBase: 0,
        }),
      })
    ).json();
    if (!result.ok) throw new Error(result.error.message);
  });
  await openModule(page, 'Productos');
  await page.getByPlaceholder(/Buscar por nombre, código/).fill('Producto streaming');
  await page.getByRole('checkbox', { name: 'Seleccionar Producto streaming', exact: true }).check();
  await page.getByRole('button', { name: 'Exportar productos a Excel', exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { exportedBytes?: number[] }).exportedBytes?.length ?? 0,
      ),
    )
    .toBeGreaterThan(0);
  const result = await page.evaluate(() => {
    const state = window as unknown as { exportedBytes: number[]; pickerCalls: number };
    return { exportedBytes: state.exportedBytes, pickerCalls: state.pickerCalls };
  });
  expect(result.pickerCalls).toBe(1);
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(Buffer.from(result.exportedBytes) as never);
  expect(book.getWorksheet('Productos')!.getCell('C2').value).toBe('0012345678905');
});
