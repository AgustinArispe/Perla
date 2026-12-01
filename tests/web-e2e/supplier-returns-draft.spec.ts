import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('recibe mercadería y registra una devolución con saldo a favor', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Compras');
  await page
    .locator('.supplier-picker')
    .getByRole('combobox', { name: 'Proveedor' })
    .fill('Proveedor factura');
  await page
    .getByRole('listbox', { name: 'Proveedor' })
    .getByRole('option', { name: /Proveedor factura/ })
    .click();
  await page.getByRole('combobox', { name: 'Producto para comprar' }).fill('Producto factura');
  await page
    .getByRole('listbox', { name: 'Producto para comprar' })
    .getByRole('option', { name: /Producto factura/ })
    .click();
  await page.getByLabel('Costo unitario').fill('1400');
  await page.getByLabel('Costo unitario').blur();
  await page.getByLabel('Cantidad', { exact: true }).fill('2');
  await page.getByLabel('Cantidad', { exact: true }).blur();
  await page.getByRole('button', { name: 'Recibir compra', exact: true }).click();
  await expect(page.locator('.notice')).toContainText('Compra');
  await page.getByRole('button', { name: 'Devoluciones a proveedores' }).click();
  const panel = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Devoluciones a proveedores' }) });
  await panel.getByLabel('Proveedor', { exact: true }).fill('Proveedor factura');
  await panel.getByRole('option', { name: /Proveedor factura/ }).click();
  await expect(panel.getByLabel('Recepción').locator('option')).toHaveCount(2);
  await panel.getByLabel('Recepción').selectOption({ index: 1 });
  await panel.getByRole('combobox', { name: 'Producto', exact: true }).selectOption({ index: 1 });
  await panel.getByLabel('Cantidad', { exact: true }).fill('2');
  await panel.getByRole('textbox', { name: 'Motivo', exact: true }).fill('Producto dañado');
  await panel.getByRole('button', { name: 'Guardar borrador' }).click();
  await panel.getByRole('button', { name: /DRAFT · Producto dañado/ }).click();
  await panel.getByLabel('Ubicación de salida').selectOption({ index: 1 });
  await panel.getByRole('button', { name: 'Enviar al proveedor' }).click();
  await expect(panel.getByText('Devolución · SENT')).toBeVisible();
  const download = page.waitForEvent('download');
  await panel.getByRole('button', { name: 'Exportar recuperos pendientes' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.xlsx$/);
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Funciones', exact: true }).click();
  await page.getByRole('switch', { name: 'Devoluciones a proveedores' }).click();
  await page.getByRole('button', { name: 'Aplicar cambios', exact: true }).click();
  await page.getByRole('button', { name: 'Poner devoluciones en cierre' }).click();
  await expect(
    page.getByText('En cierre: podés resolver las operaciones pendientes, sin crear nuevas.'),
  ).toBeVisible();
  await openModule(page, 'Compras');
  await page.getByRole('button', { name: 'Devoluciones a proveedores' }).click();
  await panel.getByLabel('Proveedor', { exact: true }).fill('Proveedor factura');
  await panel.getByRole('option', { name: /Proveedor factura/ }).click();
  await panel.getByRole('button', { name: /SENT · Producto dañado/ }).click();
  await expect(panel.getByRole('button', { name: 'Guardar borrador' })).toBeDisabled();
  await panel.getByLabel('Producto devuelto').selectOption({ index: 1 });
  await panel.getByLabel('Cantidad a resolver').fill('1');
  await panel.getByRole('textbox', { name: 'Motivo', exact: true }).last().fill('Nota de crédito');
  await panel.getByLabel('Importe del crédito').fill('1400');
  await panel.getByRole('button', { name: 'Registrar saldo a favor' }).click();
  await expect(panel.getByLabel('Producto devuelto')).toContainText('pendiente 1');
  await page.getByRole('button', { name: 'Volver a compras' }).click();
  await page
    .locator('.supplier-picker')
    .getByRole('combobox', { name: 'Proveedor' })
    .fill('Proveedor factura');
  await page
    .getByRole('listbox', { name: 'Proveedor' })
    .getByRole('option', { name: /Proveedor factura/ })
    .click();
  await page.getByRole('combobox', { name: 'Producto para comprar' }).fill('Producto factura');
  await page
    .getByRole('listbox', { name: 'Producto para comprar' })
    .getByRole('option', { name: /Producto factura/ })
    .click();
  await page.getByLabel('Costo unitario').fill('1400');
  await page.getByLabel('Costo unitario').blur();
  await page.getByRole('button', { name: 'Recibir sin factura' }).click();
  await expect(page.locator('.notice')).toContainText('Recepción');
  await page.getByRole('button', { name: 'Devoluciones a proveedores' }).click();
  await panel.getByLabel('Proveedor', { exact: true }).fill('Proveedor factura');
  await panel.getByRole('option', { name: /Proveedor factura/ }).click();
  await panel.getByRole('button', { name: /SENT · Producto dañado/ }).click();
  await panel.getByLabel('Producto devuelto').selectOption({ index: 1 });
  await panel.getByLabel('Cantidad a resolver').fill('1');
  await panel
    .getByRole('textbox', { name: 'Motivo', exact: true })
    .last()
    .fill('Reposición recibida');
  await expect(panel.getByLabel('Recepción de reposición').locator('option')).toHaveCount(3);
  await panel.getByLabel('Recepción de reposición').selectOption({ index: 1 });
  await panel.getByLabel('Producto recibido').selectOption({ index: 1 });
  await panel.getByRole('button', { name: 'Vincular reposición' }).click();
  await expect(panel.getByText('Devolución · CLOSED')).toBeVisible();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Funciones', exact: true }).click();
  await page.getByRole('switch', { name: 'Devoluciones a proveedores' }).click();
  await page.getByRole('button', { name: 'Aplicar cambios', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Aplicar cambios' })
    .getByRole('button', { name: 'Confirmar' })
    .click();
  await openModule(page, 'Compras');
  await page.getByRole('button', { name: 'Devoluciones a proveedores' }).click();
  await panel.getByLabel('Proveedor', { exact: true }).fill('Proveedor factura');
  await panel.getByRole('option', { name: /Proveedor factura/ }).click();
  await panel.getByRole('combobox', { name: 'Recepción', exact: true }).selectOption({ index: 2 });
  await panel.getByRole('combobox', { name: 'Producto', exact: true }).selectOption({ index: 1 });
  await panel.getByLabel('Cantidad', { exact: true }).fill('1');
  await panel.getByLabel('Motivo', { exact: true }).first().fill('Borrador equivocado');
  await panel.getByRole('button', { name: 'Guardar borrador' }).click();
  await panel.getByRole('button', { name: /DRAFT · Borrador equivocado/ }).click();
  await panel.getByLabel('Motivo de cancelación').fill('Carga duplicada');
  await panel.getByRole('button', { name: 'Cancelar borrador' }).click();
  await expect(panel.getByText('Devolución · CANCELLED')).toBeVisible();
});

test('devuelve un lote bloqueado conservando la cantidad trazada', async ({ page }) => {
  await page.goto('/');
  const setup = await page.evaluate(async () => {
    const login = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: 'jefe', password: 'Prueba-Web-Bocha-2026!' }),
    }).then((r) => r.json());
    const call = async (url: string, body: unknown) => {
      const response = await fetch('/api/v1' + url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-csrf-token': login.value.csrfToken },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!result.ok) throw new Error(url + ' ' + JSON.stringify(result));
      return result.value;
    };
    const product = await call('/products', {
      sku: 'DEV-LOTE-E2E',
      barcode: '7799999012376',
      name: 'Producto lote devolución',
      category: null,
      saleUnit: 'UNIT',
      priceCents: 10000,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    await call('/stock/opening', {
      productId: product.id,
      countedBase: 0,
      reason: 'Inicio prueba',
      operationKey: crypto.randomUUID(),
      expectedRevision: 0,
      expectedProductRevision: product.revision,
    });
    await call(`/products/${product.id}/lots/enable`, {});
    await call('/suppliers', { name: 'Proveedor lote devolución' });
    return { productId: product.id as string, csrf: login.value.csrfToken as string };
  });
  await page.reload();
  await openModule(page, 'Compras');
  await page
    .getByRole('combobox', { name: 'Proveedor', exact: true })
    .fill('Proveedor lote devolución');
  await page.getByRole('listbox', { name: 'Proveedor' }).getByRole('option').first().click();
  await page.getByPlaceholder('Escanear código + Enter').fill('7799999012376');
  await page.getByPlaceholder('Escanear código + Enter').press('Enter');
  const row = page.locator('.purchase-line').filter({ hasText: 'Producto lote devolución' });
  await row.getByLabel('Lote', { exact: true }).fill('DEV-A');
  await row.getByLabel('Costo unitario').fill('100');
  await row.getByLabel('Costo unitario').blur();
  await page.getByRole('button', { name: 'Recibir compra', exact: true }).click();
  await expect(page.locator('.notice')).toContainText('recibida');
  await page.evaluate(async ({ productId, csrf }) => {
    const response = await fetch(`/api/v1/products/${productId}/lots`).then((r) => r.json());
    const result = await fetch(`/api/v1/lots/${response.value.lots[0].id}/status`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-csrf-token': csrf },
      body: JSON.stringify({ blocked: true }),
    }).then((r) => r.json());
    if (!result.ok) throw new Error(JSON.stringify(result));
  }, setup);
  await page.getByRole('button', { name: 'Devoluciones a proveedores' }).click();
  const panel = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Devoluciones a proveedores' }) });
  await panel.getByLabel('Proveedor', { exact: true }).fill('Proveedor lote devolución');
  await panel.getByRole('option', { name: /Proveedor lote devolución/ }).click();
  await panel.getByRole('combobox', { name: 'Recepción', exact: true }).selectOption({ index: 1 });
  await panel.getByRole('combobox', { name: 'Producto', exact: true }).selectOption({ index: 1 });
  await panel.getByRole('combobox', { name: /Lote/ }).selectOption({ index: 1 });
  await panel.getByLabel('Cantidad', { exact: true }).fill('1');
  await panel.getByRole('textbox', { name: 'Motivo', exact: true }).fill('Lote dañado');
  await panel.getByRole('button', { name: 'Guardar borrador' }).click();
  await panel.getByRole('button', { name: /DRAFT · Lote dañado/ }).click();
  await panel.getByLabel('Ubicación de salida').selectOption({ index: 1 });
  await panel.getByRole('button', { name: 'Enviar al proveedor' }).click();
  await expect(panel.getByText('Devolución · SENT')).toBeVisible();
  const status = await page.evaluate(
    async (id) => (await fetch(`/api/v1/products/${id}/lots`)).json(),
    setup.productId,
  );
  expect(status.ok).toBe(true);
  expect(status.value.lots.find((lot: { code: string }) => lot.code === 'DEV-A').quantityBase).toBe(
    0,
  );
  await panel.getByLabel('Producto devuelto').selectOption({ index: 1 });
  await panel.getByLabel('Cantidad a resolver').fill('1');
  await panel.getByRole('textbox', { name: 'Motivo', exact: true }).last().fill('Proveedor devolvió el lote');
  await panel.getByRole('button', { name: 'Registrar mercadería devuelta al local' }).click();
  await expect(panel.getByText('Devolución · CLOSED')).toBeVisible();
  const after = await page.evaluate(async (id) => (await fetch(`/api/v1/products/${id}/lots`)).json(), setup.productId);
  expect(after.value.lots.find((lot: { code: string }) => lot.code === 'DEV-A').quantityBase).toBe(1);
});
