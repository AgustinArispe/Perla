import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('promoción permite definir precio de paquete independiente y volver a editarlo', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  const created = await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const headers = { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken };
    return await (
      await fetch('/api/v1/products', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          sku: 'PACK-PROMO',
          barcode: null,
          name: 'Producto pack promo',
          category: null,
          saleUnit: 'UNIT',
          priceCents: 1000,
          active: true,
          trackStock: false,
          minStockBase: 0,
        }),
      })
    ).json();
  });
  expect(created.ok, JSON.stringify(created)).toBe(true);
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Funciones', exact: true }).click();
  const promotionSwitch = page.getByRole('switch', { name: 'Promociones', exact: true });
  if ((await promotionSwitch.getAttribute('aria-checked')) !== 'true') {
    await promotionSwitch.click();
    await page.getByRole('button', { name: 'Aplicar cambios', exact: true }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Confirmar cambios', exact: true })
      .click();
    await expect(promotionSwitch).toHaveAttribute('aria-checked', 'true');
  }
  await openModule(page, 'Promociones');
  await page.getByRole('button', { name: 'Nueva promoción' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Tipo de promoción').selectOption('QUANTITY_PRICE');
  await dialog.getByPlaceholder('Buscar productos').fill('Producto pack promo');
  await dialog.getByRole('button', { name: /Producto pack promo/ }).click();
  await dialog.getByLabel('Cantidad mínima', { exact: true }).fill('2');
  await dialog.getByLabel('Precio especial', { exact: true }).fill('8');
  await dialog.getByLabel('Cantidad mínima de paquetes').fill('3');
  await dialog.getByLabel('Precio especial por paquete').fill('70');
  await dialog.getByLabel('Nombre', { exact: true }).fill('Precio por paquetes');
  await dialog.getByRole('button', { name: 'Activar promoción' }).click();
  await expect(dialog).not.toBeVisible();
  const card = page.locator('.promotion-card').filter({ hasText: 'Precio por paquetes' });
  await card.getByRole('button', { name: 'Editar' }).click();
  await expect(dialog.getByLabel('Cantidad mínima de paquetes')).toHaveValue('3');
  await expect(dialog.getByLabel('Precio especial por paquete')).toHaveValue('70');
});
