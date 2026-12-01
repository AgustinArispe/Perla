import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('Resultados carga su código al abrirse, no durante el ingreso', async ({ page }) => {
  const loaded: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (/\/assets\/DashboardPage-[^/]+\.js$/.test(path)) loaded.push(path);
  });
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  expect(loaded).toHaveLength(0);
  await openModule(page, 'Resultados');
  await expect(page.getByRole('heading', { name: 'Resultados', exact: true })).toBeVisible();
  expect(loaded).toHaveLength(1);
});
