import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('conserva borradores separados al alternar presupuesto y pedido', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe2');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Histórico');
  await page.getByLabel('Áreas de Ventas', { exact: true }).getByRole('button', { name: 'Presupuestos', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await panel.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await expect(panel.getByRole('button', { name: 'Quitar' })).toHaveCount(1);
  await panel.getByRole('button', { name: 'Pedidos de clientes', exact: true }).click();
  await expect(panel.getByRole('button', { name: 'Quitar' })).toHaveCount(0);
  await panel.getByRole('button', { name: 'Presupuestos', exact: true }).click();
  await expect(panel.getByRole('button', { name: 'Quitar' })).toHaveCount(1);
});

test('registra y reintegra parcialmente una seña desde la cuenta', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const result = await (
      await fetch('/api/v1/customers', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify({ name: 'Cliente anticipo UI' }),
      })
    ).json();
    if (!result.ok) throw new Error(result.error.message);
  });
  await openModule(page, 'Clientes');
  await page.getByPlaceholder('Buscar por nombre, teléfono o email').fill('Cliente anticipo UI');
  await page.getByRole('button', { name: 'Ver cuenta', exact: true }).click();
  await page.getByRole('button', { name: 'Señas de cliente' }).click();
  await page.getByLabel('Importe', { exact: true }).fill('300');
  await page.getByRole('button', { name: 'Registrar seña' }).click();
  const select = page.getByRole('combobox', { name: 'Anticipo', exact: true });
  await expect(select.locator('option')).toHaveCount(2);
  await select.selectOption({ index: 1 });
  await page.getByLabel('Importe', { exact: true }).fill('100');
  await page.getByLabel('Motivo de reintegro o reversión').fill('Pedido cancelado');
  await page.getByRole('button', { name: 'Registrar reintegro' }).click();
  await expect(select.locator('option').nth(1)).toContainText('200,00');
  await page.getByRole('button', { name: 'Ver aplicaciones' }).click();
  await expect(page.getByText(/Pedido cancelado/)).toBeVisible();
});

test('muestra el historial de reintegros de una seña', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    async function post(path: string, body: unknown) {
      const result = await (
        await fetch('/api/v1' + path, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
          body: JSON.stringify(body),
        })
      ).json();
      if (!result.ok) throw new Error(path + ': ' + result.error.message);
      return result.value;
    }
    const customer = await post('/customers', { name: 'Cliente reintegro' });
    const advance = await post('/customer-advances/receive', {
      operationKey: crypto.randomUUID(),
      partyId: customer.id,
      businessDate: '2026-11-01',
      direction: 'IN',
      method: 'TRANSFER',
      amountCents: 30000,
    });
    await post('/customer-advances/refund', {
      operationKey: crypto.randomUUID(),
      paymentId: advance.paymentId,
      businessDate: '2026-11-01',
      method: 'TRANSFER',
      amountCents: 10000,
      reason: 'Pedido cancelado',
    });
  });
  await openModule(page, 'Clientes');
  await page.getByPlaceholder('Buscar por nombre, teléfono o email').fill('Cliente reintegro');
  await page.getByRole('button', { name: 'Ver cuenta', exact: true }).click();
  await page.getByRole('button', { name: 'Señas de cliente' }).click();
  const select = page.getByRole('combobox', { name: 'Anticipo', exact: true });
  await expect(select.locator('option')).toHaveCount(2);
  await select.selectOption({ index: 1 });
  await page.getByRole('button', { name: 'Ver aplicaciones' }).click();
  await expect(page.getByText(/Pedido cancelado/)).toBeVisible();
});

test('aplica una seña sin exigir crédito al cliente', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  const paymentId = await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    async function post(path: string, body: unknown) {
      const result = await (
        await fetch('/api/v1' + path, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
          body: JSON.stringify(body),
        })
      ).json();
      if (!result.ok) throw new Error(path + ': ' + result.error.message);
      return result.value;
    }
    const customer = await post('/customers', { name: 'Cliente seña' });
    const advance = await post('/customer-advances/receive', {
      operationKey: crypto.randomUUID(),
      partyId: customer.id,
      businessDate: '2026-11-01',
      direction: 'IN',
      method: 'TRANSFER',
      amountCents: 10000,
    });
    return advance.paymentId as string;
  });
  await openModule(page, 'Histórico');
  await page.getByLabel('Áreas de Ventas', { exact: true }).getByRole('button', { name: 'Presupuestos', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await panel.getByRole('button', { name: 'Pedidos de clientes', exact: true }).click();
  await panel.getByLabel('Cliente (opcional)').fill('Cliente seña');
  await page.getByRole('option', { name: /Cliente seña/ }).click();
  await panel.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await panel.getByRole('button', { name: 'Guardar pedido' }).click();
  await panel
    .locator('.order-workflow-record')
    .filter({ hasText: /^Cliente seña.*Borrador/ })
    .getByRole('button', { name: 'Ver detalle' })
    .click();
  await panel.getByRole('button', { name: 'Ver cuenta del cliente' }).click();
  await expect(page.getByRole('dialog', { name: 'Cliente seña' })).toBeVisible();
  await page
    .getByRole('dialog', { name: 'Cliente seña' })
    .getByRole('button', { name: /cerrar/i })
    .click();
  await panel.getByRole('button', { name: 'Confirmar pedido' }).click();
  await panel.getByText('Reservar o entregar Producto de prueba').click();
  const actions = panel
    .locator('details')
    .filter({ hasText: 'Reservar o entregar Producto de prueba' });
  await actions.getByLabel('Ubicación').selectOption('00000000-0000-4000-8000-000000000022');
  await actions.getByLabel('Cantidad (unidades)').fill('1');
  await actions.getByLabel('Recibe').fill('Cliente');
  await actions.getByLabel('Importe a cobrar o imputar').fill('0');
  await actions.getByLabel('Aplicar seña').selectOption(paymentId);
  await actions.getByLabel('Importe de la seña').fill('100');
  await actions.getByRole('button', { name: 'Entregar esta cantidad' }).click();
  await expect(panel.getByText(/Entregado: 1 u/)).toBeVisible();
});

test('crear y aceptar un presupuesto y convertirlo en pedido', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Histórico');
  await page.getByLabel('Áreas de Ventas', { exact: true }).getByRole('button', { name: 'Presupuestos', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await expect(panel).toBeVisible();
  await panel.getByLabel('Válido hasta').fill('2099-12-31');
  await panel.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await panel.getByLabel('Cantidad', { exact: true }).fill('2');
  await panel.getByRole('button', { name: 'Guardar presupuesto' }).click();
  await panel.getByRole('button', { name: 'Ver detalle' }).first().click();
  await panel.getByRole('button', { name: 'Registrar aceptación' }).click();
  await panel.getByRole('button', { name: 'Convertir en pedido' }).click();
  await panel.getByRole('button', { name: 'Ver pedido de cliente' }).click();
  await panel.getByRole('button', { name: 'Confirmar pedido' }).click();
  await panel.getByText('Reservar o entregar Producto de prueba').click();
  const actions = panel
    .locator('details')
    .filter({ hasText: 'Reservar o entregar Producto de prueba' });
  await actions.getByLabel('Ubicación').selectOption('00000000-0000-4000-8000-000000000022');
  await actions.getByLabel('Cantidad (unidades)').fill('1');
  await actions.getByRole('button', { name: 'Reservar', exact: true }).click();
  await expect(panel.getByText(/Reservado: 1 u/)).toBeVisible();
  await actions.getByLabel('Cantidad (unidades)').fill('1');
  await actions.getByLabel('Recibe').fill('Cliente');
  await actions.getByLabel('Importe a cobrar o imputar').fill('60');
  await actions.getByLabel('Segundo medio de pago').selectOption('TRANSFER');
  await actions.getByLabel('Importe del segundo medio').fill('40');
  await actions.getByRole('button', { name: 'Entregar esta cantidad' }).click();
  await expect(panel.getByText(/Entregado: 1 u/)).toBeVisible();
  await panel.getByLabel('Motivo de cancelación').fill('Cliente cancela el resto');
  await panel.getByRole('button', { name: 'Cancelar pendiente' }).click();
  await expect(panel.getByText('Cancelado', { exact: false }).first()).toBeVisible();
});

test('entrega en efectivo usa la caja abierta y conserva su cobro', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  const terminalId = await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const response = await fetch('/api/v1/terminals', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
      body: JSON.stringify({ name: 'Caja pedidos', active: true }),
    });
    const body = await response.json();
    if (!body.ok) throw new Error(body.error.message);
    return body.value.id as string;
  });
  await page.reload();
  await openModule(page, 'Caja');
  await page.getByRole('combobox', { name: 'Terminal', exact: true }).selectOption(terminalId);
  await page.getByRole('button', { name: 'Usar terminal', exact: true }).click();
  await page.getByLabel('Efectivo inicial').fill('100');
  await page.getByRole('button', { name: 'Abrir caja', exact: true }).click();
  await openModule(page, 'Histórico');
  await page.getByLabel('Áreas de Ventas', { exact: true }).getByRole('button', { name: 'Presupuestos', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await panel.getByRole('button', { name: 'Pedidos de clientes', exact: true }).click();
  await panel.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await panel.getByRole('button', { name: 'Guardar pedido' }).click();
  await panel
    .locator('.order-workflow-record')
    .filter({ hasText: /^Sin cliente.*Borrador/ })
    .getByRole('button', { name: 'Ver detalle' })
    .click();
  await panel.getByRole('button', { name: 'Confirmar pedido' }).click();
  await panel.getByText('Reservar o entregar Producto de prueba').click();
  const actions = panel
    .locator('details')
    .filter({ hasText: 'Reservar o entregar Producto de prueba' });
  await actions.getByLabel('Ubicación').selectOption('00000000-0000-4000-8000-000000000022');
  await actions.getByLabel('Cantidad (unidades)').fill('1');
  await actions.getByLabel('Recibe').fill('Cliente');
  await actions.getByRole('combobox', { name: 'Medio de pago', exact: true }).selectOption('CASH');
  await actions.getByLabel('Importe a cobrar o imputar').fill('100');
  await actions.getByRole('button', { name: 'Entregar esta cantidad' }).click();
  await expect(panel.getByText(/Entregado: 1 u/)).toBeVisible();
  const cash = await page.evaluate(async (id) => {
    const shift = (await (await fetch(`/api/v1/cash/current?terminalId=${id}`)).json()).value;
    return (await (await fetch(`/api/v1/cash/detail?shiftId=${shift.id}`)).json()).value;
  }, terminalId);
  expect(cash.expectedCashCents).toBe(20000);
});

test('reserva y entrega de pedido conservan el lote elegido', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe2');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    async function post(path: string, body: unknown, method = 'POST') {
      const response = await fetch('/api/v1' + path, {
        method,
        headers: {
          'content-type': 'application/json',
          'x-csrf-token': session.csrfToken,
        },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!result.ok) throw new Error(path + ': ' + result.error.message);
      return result.value;
    }
    const product = await post('/products', {
      sku: 'ORDER-LOT',
      name: 'Producto con lotes',
      barcode: null,
      category: null,
      saleUnit: 'UNIT',
      priceCents: 10000,
      active: true,
      trackStock: true,
      minStockBase: 0,
    });
    await post('/stock/opening', {
      productId: product.id,
      countedBase: 5,
      expectedRevision: 0,
      expectedProductRevision: product.revision,
      reason: 'Inicio lote',
      operationKey: crypto.randomUUID(),
    });
    await post(`/products/${product.id}/lots/enable`, {});
    await post(`/products/${product.id}/lots/reconcile`, {
      operationKey: crypto.randomUUID(),
      lots: [
        { code: 'A-temprano', expiresOn: '2099-01-01', quantityBase: 3 },
        { code: 'B-reservado', expiresOn: '2099-02-01', quantityBase: 2 },
      ],
    });
  });
  await page.reload();
  await openModule(page, 'Histórico');
  await page.getByLabel('Áreas de Ventas', { exact: true }).getByRole('button', { name: 'Presupuestos', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await panel.getByRole('button', { name: 'Pedidos de clientes', exact: true }).click();
  await panel.getByLabel('Agregar producto').fill('Producto con lotes');
  await page.getByRole('option', { name: /Producto con lotes/ }).click();
  await panel.getByRole('button', { name: 'Guardar pedido' }).click();
  await panel
    .locator('.order-workflow-record')
    .filter({ hasText: /^Sin cliente.*Borrador/ })
    .getByRole('button', { name: 'Ver detalle' })
    .click();
  await panel.getByRole('button', { name: 'Confirmar pedido' }).click();
  await panel.getByText('Reservar o entregar Producto con lotes').click();
  const actions = panel
    .locator('details')
    .filter({ hasText: 'Reservar o entregar Producto con lotes' });
  await actions.getByLabel('Ubicación').selectOption('00000000-0000-4000-8000-000000000022');
  await actions.getByLabel('Cantidad (unidades)').fill('1');
  await actions
    .getByRole('combobox', { name: 'Lote', exact: true })
    .selectOption({ label: 'B-RESERVADO · vence 2099-02-01' });
  await actions.getByRole('button', { name: 'Reservar', exact: true }).click();
  await expect(panel.getByText(/Reservado: 1 u/)).toBeVisible();
  await actions.getByLabel('Cantidad (unidades)').fill('1');
  await actions.getByLabel('Recibe').fill('Cliente');
  await actions.getByLabel('Importe a cobrar o imputar').fill('100');
  await actions.getByRole('button', { name: 'Entregar esta cantidad' }).click();
  await expect(panel.getByText(/Entregado: 1 u/)).toBeVisible();
  const status = await page.evaluate(async () => {
    const product = (await (await fetch('/api/v1/products?query=ORDER-LOT')).json()).value.items[0];
    return (await (await fetch(`/api/v1/products/${product.id}/lots`)).json()).value;
  });
  expect(status.lots.find((lot: { code: string }) => lot.code === 'A-TEMPRANO').quantityBase).toBe(
    3,
  );
  expect(status.lots.find((lot: { code: string }) => lot.code === 'B-RESERVADO').quantityBase).toBe(
    1,
  );
});
