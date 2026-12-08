import { test, expect } from '@playwright/test';

test('Inicio permite buscar y abrir tareas por área en escritorio y móvil', async ({ page }, info) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  const menu = page.getByRole('navigation', { name: 'Menú de inicio' });
  await expect(menu.getByRole('region', { name: 'Gestión' }).getByRole('button', { name: 'Resultados' })).toBeVisible();
  const search = page.getByLabel('Buscar en el menú');
  await search.fill('productos');
  await expect(menu.getByRole('button', { name: 'Productos', exact: true })).toBeVisible();
  await expect(menu.getByRole('button', { name: 'Caja', exact: true })).toHaveCount(0);
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await page.screenshot({ path: info.outputPath('home-desktop.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('home-mobile.png') });
  await menu.getByRole('region', { name: 'Cobranzas' }).getByRole('button', { name: 'Caja', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Elegir terminal' })).toBeVisible();
});
