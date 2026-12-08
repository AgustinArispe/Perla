import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });

test('Caja funciona al tocar en tablet y conserva la venta al girar', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeAttached();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    async function post(path: string, body: unknown) {
      const response = await fetch('/api/v1' + path, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error.message);
    }
    await post('/terminals', { name: 'Tablet', active: true });
    await post('/products', {
      sku: 'TABLET', barcode: '077900001', name: 'Artículo tablet', category: 'Almacén',
      saleUnit: 'UNIT', priceCents: 150000, active: true, trackStock: false, minStockBase: 0,
    });
  });
  await page.reload();
  await page.getByRole('button', { name: 'Caja', exact: true }).tap();
  await page.getByRole('combobox', { name: 'Terminal', exact: true }).selectOption({ label: 'Tablet' });
  await page.getByRole('button', { name: 'Usar terminal', exact: true }).tap();
  await page.getByLabel('Efectivo inicial').fill('1000');
  await page.getByRole('button', { name: 'Abrir caja', exact: true }).tap();
  const scanner = page.locator('.scanner-field input');
  await scanner.fill('077900001');
  await scanner.press('Enter');
  await expect(page.locator('.checkout-total')).toContainText('1.500');
  await page.screenshot({ path: 'tmp/tablet-checkout-portrait.png', fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(page.locator('.checkout-total')).toContainText('1.500');
  await page.getByRole('button', { name: /Cobrar/ }).tap();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: /Confirmar venta/ })).toBeVisible();
  const shortcut = dialog.getByRole('button', { name: 'Justo', exact: true });
  const shortcutSize = await shortcut.boundingBox();
  expect(shortcutSize!.width).toBeGreaterThanOrEqual(44);
  expect(shortcutSize!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({ path: 'tmp/tablet-checkout-payment.png', fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await dialog.getByRole('button', { name: /Confirmar venta/ }).tap();
  await expect(page.locator('.sale-confirmed')).toBeVisible();
});
