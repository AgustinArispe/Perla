import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('Ventas distingue historial, presupuestos y pedidos en recorridos reales', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Menú de inicio' })).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    const response = await fetch('/api/v1/settings/features', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
      body: JSON.stringify({
        expectedRevision: features.revision,
        enabled: { QUOTATIONS: true, CUSTOMER_ORDERS: true, STOCK_CONTROL: true },
      }),
    });
    const result = await response.json();
    if (!result.ok) throw new Error(result.error.message);
  });
  await page.reload();
  await openModule(page, 'Histórico');
  await expect(page.getByRole('heading', { name: 'Presupuestos registrados' })).toHaveCount(0);
  await openModule(page, 'Cotizaciones');
  await expect(page.getByRole('heading', { name: 'Cotizaciones', exact: true })).toBeVisible();
  await expect(page.getByLabel('Agregar producto')).toHaveCount(0);
  await openModule(page, 'Pedidos de clientes');
  await expect(
    page.getByRole('heading', { name: 'Pedidos de clientes', exact: true }),
  ).toBeVisible();
});

test('una cotización de proveedor conserva el precio al abrir y confirmar el pedido', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Menú de inicio' })).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    const headers = { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken };
    for (const [path, method, body] of [
      [
        '/settings/features',
        'PUT',
        {
          expectedRevision: features.revision,
          enabled: {
            STOCK_CONTROL: true,
            SUPPLIERS_PURCHASES: true,
            REPLENISHMENT: true,
            DELIVERY_NOTES_PURCHASES: true,
          },
        },
      ],
      ['/suppliers', 'POST', { name: 'Mayorista COT' }],
      [
        '/products',
        'POST',
        {
          sku: 'COT-001',
          name: 'Producto de prueba',
          barcode: null,
          category: null,
          saleUnit: 'UNIT',
          priceCents: 15050,
          active: true,
          trackStock: true,
          minStockBase: 0,
        },
      ],
    ] as const) {
      const response = await fetch('/api/v1' + path, {
        method,
        headers,
        body: JSON.stringify(body),
      });
      if (!response.ok) throw Error(await response.text());
      if (path === '/products') {
        const product = (await response.json()).value;
        const opening = await fetch('/api/v1/stock/opening', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            productId: product.id,
            countedBase: 0,
            expectedRevision: 0,
            expectedProductRevision: product.revision,
            reason: 'Conteo inicial',
            operationKey: crypto.randomUUID(),
          }),
        });
        if (!opening.ok) throw Error(await opening.text());
      }
    }
  });
  await page.reload();
  await openModule(page, 'Cotizaciones de proveedores');
  await page.getByRole('button', { name: 'Nueva cotización' }).click();
  await page.getByLabel('Proveedor', { exact: true }).click();
  await page.getByRole('option', { name: /Mayorista COT/ }).click();
  await page.getByLabel('Número de cotización').fill('M-123');
  await page.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await page.getByLabel('Cantidad (un.)').fill('3');
  await page.getByLabel('Precio por unidad (ARS)').fill('150,50');
  await page.getByRole('button', { name: 'Guardar cotización' }).click();
  await expect(page.getByRole('cell', { name: 'M-123' })).toBeVisible();
  await page.reload();
  await openModule(page, 'Cotizaciones de proveedores');
  await page
    .getByRole('button', { name: /Abrir pedido/ })
    .first()
    .click();
  await expect(page.getByText('Cotización del proveedor · M-123')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar pedido', exact: true }).click();
  await expect(page.getByLabel('Costo de Producto de prueba')).toHaveValue('150,50');
  await page.getByLabel('Recibir Producto de prueba').fill('1');
  await page.getByRole('button', { name: 'Recibir mercadería', exact: true }).last().click();
  await expect(page.getByText(/Recepción registrada/)).toBeVisible();
  await openModule(page, 'Cotizaciones de proveedores');
  await expect(page.getByRole('cell', { name: 'Recepción parcial' })).toBeVisible();
  await openModule(page, 'Remitos de entrada');
  await page.getByRole('button', { name: 'Nuevo remito' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Compra recibida').click();
  await page.getByRole('listbox').getByRole('option').first().click();
  await dialog.getByRole('button', { name: 'Emitir remito' }).click();
  await dialog.getByText('Cotización · COT M-123').click();
  await expect(
    dialog.locator('.related-documents').getByRole('cell', { name: 'Producto de prueba' }),
  ).toBeVisible();
});
