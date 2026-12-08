import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('gestiona lista y asignación al cliente conservando presentación', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  const seeded = await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const headers = { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken };
    const product = await (
      await fetch('/api/v1/products', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          sku: 'LIST-E2E',
          barcode: null,
          name: 'Producto lista',
          category: null,
          saleUnit: 'UNIT',
          priceCents: 1000,
          active: true,
          trackStock: false,
          minStockBase: 0,
        }),
      })
    ).json();
    const customer = await (
      await fetch('/api/v1/customers', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: 'Cliente lista' }),
      })
    ).json();
    if (!product.ok || !customer.ok) return { product, customer, presentation: null };
    const presentation = await (
      await fetch('/api/v1/presentations/save', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          productId: product.value.id,
          name: 'Caja',
          barcode: 'LIST-BOX',
          factorBase: 12,
          priceCents: 9000,
          active: true,
        }),
      })
    ).json();
    return { product, customer, presentation };
  });
  expect(seeded, JSON.stringify(seeded)).toMatchObject({
    product: { ok: true },
    customer: { ok: true },
    presentation: { ok: true },
  });
  await openModule(page, 'Productos');
  await page.locator('summary').filter({ hasText: 'Gestionar catálogo' }).click();
  await page.getByRole('button', { name: 'Listas de precios' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nombre', { exact: true }).fill('Lista mayorista');
  await dialog.getByRole('combobox', { name: 'Buscar artículo' }).fill('Producto lista');
  await dialog.getByRole('option', { name: /Producto lista/ }).click();
  await dialog
    .getByRole('combobox', { name: 'Presentación', exact: true })
    .selectOption({ label: 'Caja' });
  await dialog.getByLabel('Precio del artículo').fill('90');
  await dialog.getByRole('button', { name: 'Agregar artículo' }).click();
  await dialog.getByRole('button', { name: 'Crear lista' }).click();
  await expect(dialog.locator('.product-save-notice')).toContainText('Lista creada');
  await dialog.getByRole('button', { name: 'Editar', exact: true }).click();
  await expect(dialog.getByText('Producto lista · Caja', { exact: false })).toBeVisible();
  await dialog.getByLabel('Nombre', { exact: true }).fill('Lista editada');
  await dialog.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(dialog.locator('.product-save-notice')).toContainText('actualizada');
  await dialog.getByRole('button', { name: 'Asignar a cliente' }).click();
  await dialog.getByRole('combobox', { name: 'Buscar cliente' }).fill('Cliente lista');
  await dialog.getByRole('option', { name: /Cliente lista/ }).click();
  await dialog.getByRole('button', { name: 'Asignar lista', exact: true }).click();
  await expect(dialog.locator('.product-save-notice')).toContainText('asignada');
  await dialog.getByRole('button', { name: 'Asignar a cliente' }).click();
  await dialog.getByRole('combobox', { name: 'Buscar cliente' }).fill('Cliente lista');
  await dialog.getByRole('option', { name: /Cliente lista/ }).click();
  await dialog.getByRole('button', { name: 'Quitar lista del cliente' }).click();
  await expect(dialog.locator('.product-save-notice')).toContainText('quitada');
});

test('programar cuotas actualiza la agenda sin duplicar el total', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Resumen mensual');
  const panel = page.getByRole('region', { name: 'Gastos operativos' });
  await panel.getByRole('button', { name: 'Nuevo gasto' }).click();
  await panel.getByLabel('Categoría', { exact: true }).fill('Servicios');
  await panel.getByLabel('Descripción').fill('Cuotas luz prueba');
  await panel.getByLabel('Importe').first().fill('1');
  await panel.getByRole('button', { name: 'Registrar gasto' }).click();
  await openModule(page, 'Cobros y pagos');
  const row = page.locator('article').filter({ hasText: 'Cuotas luz prueba' });
  await expect(row).toHaveCount(1);
  await row.getByRole('button', { name: 'Cuotas', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Vencimiento 1').fill('2027-01-10');
  await dialog.getByRole('button', { name: 'Agregar cuota' }).click();
  await dialog.getByLabel('Vencimiento 2').fill('2027-02-10');
  await dialog.getByRole('button', { name: 'Agregar cuota' }).click();
  await dialog.getByLabel('Vencimiento 3').fill('2027-03-10');
  await dialog.getByRole('button', { name: 'Programar cuotas' }).click();
  await expect(dialog.getByText('Cuota 3', { exact: false })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('article').filter({ hasText: 'Cuotas luz prueba' })).toHaveCount(3);
  await expect(
    page.locator('article').filter({ hasText: 'Cuotas luz prueba' }).nth(1),
  ).toContainText('Los pagos se aplican primero a las cuotas más antiguas.');
  await expect(page.getByLabel('Totales de todos los compromisos del filtro')).toContainText(
    '1,00',
  );
  await page
    .locator('article')
    .filter({ hasText: 'Cuotas luz prueba' })
    .nth(1)
    .getByRole('button', { name: 'Registrar pago' })
    .click();
  await expect(dialog).toContainText('aunque hayas elegido otra cuota');
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await expect(dialog).toContainText('Registrar pago');
});

test('responsable administra presentaciones sin perder el código ni la revisión', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  const response = await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    return await (
      await fetch('/api/v1/products', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify({
          sku: 'BOX-001',
          barcode: null,
          name: 'Aceite prueba',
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
  expect(response.ok).toBe(true);
  await openModule(page, 'Productos');
  await page.getByRole('button', { name: 'Presentaciones de Aceite prueba' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nombre', { exact: true }).fill('Caja 12');
  await dialog.getByLabel('Código de barras · opcional').fill('001234567');
  await dialog.getByLabel('Contenido en unidades').fill('12');
  await dialog.getByLabel('Precio por presentación · opcional').fill('90');
  await dialog.getByRole('button', { name: 'Guardar presentación' }).click();
  await expect(dialog.getByText('Caja 12', { exact: false })).toBeVisible();
  await dialog.getByRole('button', { name: 'Editar Caja 12' }).click();
  await expect(dialog.getByLabel('Código de barras · opcional')).toHaveValue('001234567');
  await dialog.getByLabel('Contenido en unidades').fill('6');
  await dialog.getByRole('button', { name: 'Guardar presentación' }).click();
  await expect(dialog.getByText('Caja 12', { exact: false })).toContainText('6 u.');
});
