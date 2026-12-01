import { expect, test } from '@playwright/test';
import { openModule } from './navigation-helper';

test('conserva bajas seleccionadas en distintas páginas al editar una lista', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Productos');
  await page.locator('summary').filter({ hasText: 'Gestionar catálogo' }).click();
  await page.getByRole('button', { name: 'Listas de precios' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Editar', exact: true }).click();
  await expect(dialog.getByText('Página 1.', { exact: false })).toBeVisible();
  const first = await dialog
    .locator('p')
    .filter({ hasText: 'Artículo página' })
    .first()
    .innerText();
  await dialog
    .locator('p')
    .filter({ hasText: 'Artículo página' })
    .first()
    .getByRole('button')
    .click();
  await dialog.getByRole('button', { name: 'Página siguiente' }).click();
  await expect(dialog.getByText('Página 2.', { exact: false })).toBeVisible();
  const second = await dialog
    .locator('p')
    .filter({ hasText: 'Artículo página' })
    .first()
    .innerText();
  await dialog
    .locator('p')
    .filter({ hasText: 'Artículo página' })
    .first()
    .getByRole('button')
    .click();
  await dialog.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(dialog.getByRole('status')).toContainText('actualizada');
  const entries = await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const headers = { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken };
    const list = (
      await (
        await fetch('/api/v1/price-lists/list', { method: 'POST', headers, body: '{}' })
      ).json()
    ).value.items[0];
    const names: string[] = [];
    let cursor: string | undefined;
    do {
      const result = (
        await (
          await fetch('/api/v1/price-lists/detail', {
            method: 'POST',
            headers,
            body: JSON.stringify({ id: list.id, ...(cursor ? { afterId: cursor } : {}) }),
          })
        ).json()
      ).value;
      names.push(...result.items.map((item: { productName: string }) => item.productName));
      cursor = result.nextCursor ?? undefined;
    } while (cursor);
    return names;
  });
  expect(entries).toHaveLength(103);
  expect(entries).not.toContain(first.split(' · ')[0]);
  expect(entries).not.toContain(second.split(' · ')[0]);
});
