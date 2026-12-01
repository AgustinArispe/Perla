import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('Configuración consulta terminales y ubicaciones solo al abrir Terminales', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  const requests: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path === '/api/v1/terminals' || path === '/api/v1/locations') requests.push(path);
  });
  await openModule(page, 'Configuración');
  await expect(page.getByRole('tab', { name: 'Negocio', exact: true })).toHaveAttribute('aria-selected', 'true');
  await page.waitForTimeout(500);
  expect(requests).toEqual([]);
  await page.getByRole('tab', { name: 'Terminales', exact: true }).click();
  await expect.poll(() => requests.includes('/api/v1/terminals')).toBe(true);
  await expect.poll(() => requests.includes('/api/v1/locations')).toBe(true);
});
