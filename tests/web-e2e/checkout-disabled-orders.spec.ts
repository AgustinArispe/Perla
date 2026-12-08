import { expect, test } from '@playwright/test';

test('Caja no consulta órdenes preparadas cuando el agregado está desactivado', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    const response = await fetch('/api/v1/settings/features', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
      body: JSON.stringify({ expectedRevision: features.revision, enabled: { PREPARED_ORDERS: false } }),
    });
    if (!(await response.json()).ok) throw new Error('No se pudo desactivar el agregado');
    const terminal = await fetch('/api/v1/terminals', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
      body: JSON.stringify({ name: 'Caja rendimiento', active: true }),
    });
    if (!(await terminal.json()).ok) throw new Error('No se pudo crear la terminal');
  });
  await page.reload();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  await page.getByRole('button', { name: 'Caja', exact: true }).click();
  await page.getByRole('combobox', { name: 'Terminal', exact: true }).selectOption({ label: 'Caja rendimiento' });
  let requests = 0;
  page.on('request', request => { if (request.url().includes('/api/v1/prepared-orders?')) requests++; });
  await page.getByRole('button', { name: 'Usar terminal', exact: true }).click();
  await page.getByLabel('Efectivo inicial').fill('1000');
  await page.getByRole('button', { name: 'Abrir caja', exact: true }).click();
  await expect(page.locator('.scanner-field input')).toBeVisible();
  await page.waitForTimeout(500);
  expect(requests).toBe(0);
});
