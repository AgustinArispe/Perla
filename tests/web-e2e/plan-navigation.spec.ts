import { test, expect } from '@playwright/test';
test('el circuito de recepción y la caja se ubican según el plan', async ({ page }, info) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  const home = page.getByRole('navigation', { name: 'Menú de inicio' });
  await expect(home).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    const response = await fetch('/api/v1/settings/features', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
      body: JSON.stringify({
        expectedRevision: features.revision,
        enabled: { SUPPLIERS_PURCHASES: true },
      }),
    });
    if (!response.ok) throw Error(await response.text());
  });
  await page.reload();
  await expect(
    home
      .getByRole('region', { name: 'Cobranzas', exact: true })
      .getByRole('button', { name: 'Caja', exact: true }),
  ).toBeVisible();
  await expect(home.getByRole('button', { name: 'Órdenes para caja', exact: true })).toHaveCount(0);
  const direct = home.getByRole('button', { name: 'Recibir mercadería', exact: true });
  if (info.project.name === 'NEGRA') await expect(direct).toBeVisible();
  else {
    await expect(direct).toHaveCount(0);
    await home.getByRole('button', { name: 'Historial de compras', exact: true }).click();
    await page.getByRole('button', { name: 'Registrar compra sin pedido', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Volver al historial', exact: true }),
    ).toBeVisible();
  }
});
