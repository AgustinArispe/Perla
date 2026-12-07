import { expect, test } from '@playwright/test';
import { openModule } from './navigation-helper';

test('prepara una factura y descarga su PDF sin credenciales de ARCA', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await page.getByRole('navigation', { name: 'Módulos' }).waitFor();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    async function post(path: string, body: unknown) {
      const result = await (
        await fetch('/api/v1' + path, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
          body: JSON.stringify(body),
        })
      ).json();
      if (!result.ok) throw new Error(result.error.message);
      return result.value;
    }
    const terminal = await post('/terminals', { name: 'Caja prueba dashboard', active: true });
    await post('/auth/terminal', { terminalId: terminal.id });
    await post('/cash/open', {
      terminalId: terminal.id,
      openingCashCents: 200000,
      operationKey: crypto.randomUUID(),
    });
    const product = await post('/products', {
      sku: 'DASHBOARD-DAY',
      barcode: 'DASHBOARD-DAY',
      name: 'Artículo para gráfico diario',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100000,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    await post('/sales', {
      checkoutKey: crypto.randomUUID(),
      lines: [
        {
          lineId: crypto.randomUUID(),
          productId: product.id,
          quantityBase: 1,
          expectedProductRevision: product.revision,
          expectedPriceCents: product.priceCents,
        },
      ],
      discount: { type: 'NONE' },
      payments: [{ method: 'DEBIT', amountCents: 100000 }],
    });
  });

  await openModule(page, 'Facturas de venta');
  await expect(page.getByText('Todavía no hay facturas registradas.')).toBeVisible();
  await page.getByRole('button', { name: 'Configurar emisor' }).click();
  await page.getByLabel('Razón social', { exact: true }).fill('Comercio de prueba');
  await page.getByLabel('CUIT (11 dígitos)').fill('20123456786');
  await page.getByLabel('Domicilio comercial').fill('Centro 123');
  await page.getByLabel('Ingresos brutos').fill('Exento');
  await page.getByLabel('Inicio de actividades').fill('2020-01-01');
  await page.getByRole('button', { name: 'Guardar configuración' }).click();
  await expect(page.getByText('Configuración guardada.')).toBeVisible();
  await page.getByRole('button', { name: 'Volver al listado' }).click();
  await page.getByRole('button', { name: 'Nueva factura' }).click();
  await page.getByLabel('Venta o remito').click();
  await page
    .getByRole('listbox')
    .getByRole('option', { name: /1\.000,00/ })
    .first()
    .click();
  await page.getByRole('button', { name: 'Guardar borrador' }).click();
  await page.getByRole('button', { name: 'Ver detalle', exact: true }).click();
  const detail = page.getByRole('dialog');
  await expect(detail.getByRole('table')).toContainText('Artículo para gráfico diario');
  await expect(detail.locator('.line-total')).toContainText('1.000,00');
  await page.keyboard.press('Escape');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar borrador PDF' }).click();
  expect((await download).suggestedFilename()).toMatch(/^Borrador.*pdf$/);
  await page.reload();
  await openModule(page, 'Facturas de venta');
  await expect(page.getByRole('button', { name: 'Descargar borrador PDF' })).toBeVisible();
});
