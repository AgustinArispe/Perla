import { expect, test } from '@playwright/test';
import { openModule } from './navigation-helper';

test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true });

test('se recibe una compra desde una tablet y se conserva al girar', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).tap();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeAttached();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const call = async (path: string, body: unknown, method = 'POST') => {
      const response = await fetch('/api/v1' + path, {
        method,
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!data.ok) throw new Error(data.error.message);
      return data.value;
    };
    const flags = (await (await fetch('/api/v1/settings/features')).json()).value;
    await call(
      '/settings/features',
      { expectedRevision: flags.revision, enabled: { SUPPLIERS_PURCHASES: true } },
      'PUT',
    );
    await call('/suppliers', { name: 'Proveedor tablet' });
    await call('/products', {
      sku: 'COMPRA-TABLET',
      name: 'Producto tablet compra',
      barcode: '7799900011111',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 100000,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
  });
  await page.reload();
  await page.getByRole('button', { name: 'Expandir menú', exact: true }).tap();
  await openModule(page, 'Compras');
  await page.getByRole('combobox', { name: 'Proveedor', exact: true }).fill('Proveedor tablet');
  await page
    .getByRole('listbox', { name: 'Proveedor', exact: true })
    .getByRole('option')
    .first()
    .tap();
  const scanner = page.getByPlaceholder('Escanear código + Enter');
  await scanner.fill('7799900011111');
  await scanner.press('Enter');
  await expect(page.locator('.purchase-lines')).toContainText('Producto tablet compra');
  await page.getByLabel('Costo unitario').fill('500');
  await page.getByLabel('Costo unitario').blur();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator('.purchase-lines')).toContainText('Producto tablet compra');
  await page.getByRole('button', { name: 'Recibir compra' }).tap();
  await expect(page.locator('.notice')).toContainText('recibida');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('se registra un pago parcial desde una tablet', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).tap();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeAttached();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    const response = await fetch('/api/v1/settings/features', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
      body: JSON.stringify({
        expectedRevision: features.revision,
        enabled: {
          EXPENSES: true,
          MONTHLY_DASHBOARD: true,
          COSTS_MARGIN: true,
        },
      }),
    });
    const result = await response.json();
    if (!result.ok) throw new Error(JSON.stringify(result));
  });
  await page.reload();
  await page.getByRole('button', { name: 'Expandir menú', exact: true }).tap();
  await openModule(page, 'Resumen mensual');
  const panel = page.getByRole('region', { name: 'Gastos operativos' });
  await panel.getByRole('button', { name: 'Nuevo gasto' }).click();
  await panel.getByLabel('Categoría', { exact: true }).fill('Servicios');
  await panel.getByLabel('Descripción').fill('Pago tablet');
  await panel.getByLabel('Importe').first().fill('100');
  await panel.getByRole('button', { name: 'Registrar gasto' }).tap();
  const item = panel.locator('article').filter({ hasText: 'Pago tablet' });
  await item.getByRole('button', { name: 'Registrar pago' }).tap();
  await item.getByLabel('Importe').fill('40');
  await page.setViewportSize({ width: 1024, height: 768 });
  await item.getByRole('button', { name: 'Confirmar pago' }).tap();
  await expect(item).toContainText('60');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('se despacha un traslado desde una tablet', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).tap();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeAttached();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const call = async (path: string, body: unknown, method = 'POST') => {
      const response = await fetch('/api/v1' + path, {
        method,
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!data.ok) throw new Error(JSON.stringify(data));
      return data.value;
    };
    const flags = (await (await fetch('/api/v1/settings/features')).json()).value;
    await call(
      '/settings/features',
      {
        expectedRevision: flags.revision,
        enabled: { STOCK_CONTROL: true, LOCATIONS_TRANSFERS: true },
      },
      'PUT',
    );
    await call('/locations', { name: 'Depósito tablet', code: 'TAB', active: true });
    const product = await call('/products', {
      sku: 'TRASLADO-TABLET',
      name: 'Artículo traslado tablet',
      barcode: null,
      category: null,
      saleUnit: 'UNIT',
      priceCents: 10000,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    await call('/stock/opening', {
      productId: product.id,
      countedBase: 10,
      expectedRevision: 0,
      expectedProductRevision: product.revision,
      reason: 'Conteo inicial',
      operationKey: crypto.randomUUID(),
    });
  });
  await page.reload();
  await page.getByRole('button', { name: 'Expandir menú', exact: true }).tap();
  await openModule(page, 'Ubicaciones');
  await page.getByRole('button', { name: 'Nuevo traslado' }).tap();
  const dialog = page.getByRole('dialog', { name: 'Nuevo traslado' });
  await dialog.getByLabel('Hacia').selectOption({ label: 'Depósito tablet' });
  await dialog
    .getByRole('combobox', { name: 'Artículo para trasladar' })
    .fill('Artículo traslado tablet');
  await dialog
    .getByRole('listbox', { name: 'Artículo para trasladar' })
    .getByRole('option')
    .first()
    .tap();
  await dialog.getByLabel('Enviar Artículo traslado tablet').fill('2');
  await page.setViewportSize({ width: 1024, height: 768 });
  await dialog.getByRole('button', { name: 'Despachar traslado' }).tap();
  await expect(dialog).not.toBeVisible();
  await page.getByRole('tab', { name: 'Traslados' }).tap();
  await expect(page.getByText('En tránsito').first()).toBeVisible();
  await page.getByRole('button', { name: 'Recibir', exact: true }).first().tap();
  const reception = page.getByRole('dialog', { name: 'Recibir mercadería' });
  await expect(reception).toContainText('Artículo traslado tablet');
  await reception.getByRole('button', { name: 'Confirmar recepción' }).tap();
  await expect(reception).not.toBeVisible();
  await expect(page.getByText('Recibido', { exact: true }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
