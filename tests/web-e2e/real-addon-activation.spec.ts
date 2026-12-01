import { test, expect } from '@playwright/test';

test('activa los bloques reales desde Plan y agregados y conserva configuración al volver', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  const menu = page.getByRole('navigation', { name: 'Menú de inicio' });
  await expect(menu).toBeVisible();
  await menu.getByRole('button', { name: /Plan y agregados/ }).click();
  const keys = ['QUOTATIONS','CUSTOMER_ORDERS','STOCK_RESERVATIONS','PARTIAL_DELIVERIES', 'CUSTOMER_ADVANCES','SUPPLIER_ADVANCES', 'PRODUCT_PRESENTATIONS','CUSTOMER_PRICE_LISTS','PAYMENT_TERMS', 'MANUAL_TREASURY','PERIOD_LOCKS','SUPPLIER_RETURNS','OPENING_IMPORTS'];
  const before = await page.evaluate(async () => (await (await fetch('/api/v1/settings/features')).json()).value);
  for (const key of keys) {
    const feature = before.features.find((feature: { key: string }) => feature.key === key);
    const toggle = page.getByRole('switch', { name: feature.name, exact: true });
    await expect(toggle).toBeEnabled();
    if (await toggle.getAttribute('aria-checked') !== 'true') await toggle.click();
  }
  await expect(page.getByText('Tenés cambios sin guardar', { exact: true })).toBeVisible();
  await page.screenshot({ path: 'output/qa/addons-polish.png', fullPage: true });
  await page.getByRole('button', { name: 'Aplicar cambios', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar cambios', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('status', { name: 'Cambios guardados' })).toContainText('Los cambios quedaron guardados.');
  await expect(page.getByRole('status', { name: 'Cambios guardados' })).toContainText('Ventas → Presupuestos y pedidos');
  const after = await page.evaluate(async () => (await (await fetch('/api/v1/settings/features')).json()).value);
  for (const key of keys) expect(after.enabled[key], key).toBe(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: '¿Qué necesitás hacer?' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Menú de inicio' }).getByRole('button', { name: /Plan y agregados/ }).click();
  for (const key of keys) {
    const feature = after.features.find((feature: { key: string }) => feature.key === key);
    await expect(page.getByRole('switch', { name: feature.name, exact: true })).toHaveAttribute('aria-checked','true');
  }
});
