import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('Ventas distingue historial, presupuestos y pedidos en recorridos reales', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Menú de inicio' })).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    const response = await fetch('/api/v1/settings/features', { method: 'PUT', headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken }, body: JSON.stringify({ expectedRevision: features.revision, enabled: { QUOTATIONS: true, CUSTOMER_ORDERS: true, STOCK_CONTROL: true } }) });
    const result = await response.json();
    if (!result.ok) throw new Error(result.error.message);
  });
  await page.reload();
  await openModule(page, 'Histórico');
  await expect(page.getByRole('heading', { name: 'Presupuestos registrados' })).toHaveCount(0);
  const tabs = page.getByLabel('Áreas de Ventas', { exact: true });
  await tabs.getByRole('button', { name: 'Presupuestos', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Presupuestos registrados' })).toBeVisible();
  await tabs.getByRole('button', { name: 'Pedidos de clientes', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pedidos de clientes registrados' })).toBeVisible();
  await tabs.getByRole('button', { name: 'Historial', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pedidos de clientes registrados' })).toHaveCount(0);
});
