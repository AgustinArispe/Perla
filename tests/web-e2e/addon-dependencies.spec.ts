import { expect, test } from '@playwright/test';
test('activar entregas prepara dependencias y requiere revisión antes de guardar', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Menú de inicio' })).toBeVisible();
  await page.route('**/api/v1/settings/features', async route => {
    const response = await route.fetch();
    const json = await response.json();
    for (const key of ['PARTIAL_DELIVERIES','CUSTOMER_ORDERS','STOCK_CONTROL','DELIVERY_NOTES_SALES']) {
      json.value.enabled[key] = false;
      Object.assign(json.value.features.find((f: {key: string}) => f.key === key), { enabled: false, entitled: true, available: true });
    }
    await route.fulfill({ response, json });
  });
  await page.reload();
  await page.getByRole('navigation', { name: 'Menú de inicio' }).getByRole('button', { name: /Plan y agregados/ }).click();
  const rows = page.locator('.feature-row');
  const partial = rows.filter({ hasText: 'Entregas parciales' });
  await partial.getByRole('switch').click();
  await expect(partial.getByRole('switch')).toHaveAttribute('aria-checked','true');
  await expect(rows.filter({ has: page.getByRole('switch', { name: 'Pedidos de clientes', exact: true }) }).getByRole('switch')).toHaveAttribute('aria-checked','true');
  let previewBody: { enabled: Record<string, boolean> } | undefined;
  await page.route('**/api/v1/settings/features/preview', async route => {
    previewBody = route.request().postDataJSON();
    await route.fulfill({ json: { ok: true, value: { pending: [], dependencies: [] } } });
  });
  await page.getByRole('button', { name: 'Aplicar cambios', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(previewBody?.enabled).toMatchObject({ PARTIAL_DELIVERIES: true, CUSTOMER_ORDERS: true, STOCK_CONTROL: true, DELIVERY_NOTES_SALES: true });
  await expect(page.getByRole('button', { name: 'Confirmar cambios', exact: true })).toBeEnabled();
});
