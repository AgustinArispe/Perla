import { expect } from '@playwright/test';
import { openModule } from './navigation-helper';

import { isolatedServer } from './isolated-server';
const test = isolatedServer('scripts/web-funds-test-server.mjs');

test('reintegra devolución no efectiva desde la cuenta elegida', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  const saleNumber = await page.evaluate(async () => {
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
    const terminal = await post('/terminals', { name: 'Caja devolución fondos', active: true });
    await post('/auth/terminal', { terminalId: terminal.id });
    await post('/cash/open', {
      terminalId: terminal.id,
      openingCashCents: 0,
      operationKey: crypto.randomUUID(),
    });
    const account = await post('/funds/open', {
      name: 'Banco devolución',
      openingCents: 0,
      businessDate: '2020-01-01',
      operationKey: crypto.randomUUID(),
    });
    const product = await post('/products', {
      sku: 'FONDO-DEV',
      name: 'Producto devolución fondos',
      barcode: null,
      category: null,
      saleUnit: 'UNIT',
      priceCents: 500,
      active: true,
      trackStock: false,
      minStockBase: 0,
    });
    const sale = await post('/sales', {
      checkoutKey: crypto.randomUUID(),
      lines: [
        {
          lineId: crypto.randomUUID(),
          productId: product.id,
          quantityBase: 1,
          expectedProductRevision: product.revision,
          expectedPriceCents: 500,
        },
      ],
      discount: { type: 'NONE' },
      payments: [{ method: 'DEBIT', amountCents: 500, fundAccountId: account.id }],
    });
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    const changed = await (
      await fetch('/api/v1/settings/features', {
        method: 'PUT',
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify({
          expectedRevision: features.revision,
          enabled: { MANUAL_TREASURY: false },
        }),
      })
    ).json();
    if (!changed.ok) throw new Error(changed.error.message);
    return sale.number as number;
  });
  await openModule(page, 'Histórico');
  await page.getByRole('button', { name: `Ver venta ${saleNumber}` }).click();
  await page.getByRole('button', { name: 'Registrar devolución' }).click();
  const dialog = page.getByRole('dialog', { name: 'Registrar devolución' });
  await dialog.getByLabel('Cantidad a devolver de Producto devolución fondos').fill('1');
  await dialog.getByLabel('Medio de reintegro').selectOption('DEBIT');
  await dialog.getByLabel('Cuenta de fondos').selectOption({ label: 'Banco devolución' });
  await dialog.getByLabel('Motivo').fill('Producto devuelto');
  await dialog.getByRole('button', { name: 'Confirmar devolución' }).click();
  await expect(dialog).toBeHidden();
  await page
    .getByRole('dialog', { name: `Venta N.º ${saleNumber}` })
    .getByRole('button', { name: 'Cerrar' })
    .click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Fondos', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Banco devolución' })).toContainText(
    '0,00',
  );
});

test('vincula un cobro registrado sin duplicar el saldo', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Fondos', exact: true }).click();
  await page.getByLabel('Fecha', { exact: true }).fill('2026-01-01');
  await page.getByLabel('Cuenta nueva').fill('Banco cobros');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await page
    .getByRole('combobox', { name: 'Cuenta', exact: true })
    .selectOption({ label: 'Banco cobros' });
  await page.getByRole('button', { name: 'Vincular cobros y pagos', exact: true }).click();
  const payment = page.getByText('Cliente prueba', { exact: false }).locator('..');
  await payment.getByRole('button', { name: 'Vincular a cuenta' }).click();
  await expect(page.getByText('Banco cobros:', { exact: false })).toContainText('50,00');
  await expect(page.getByText('No hay cobros o pagos para vincular.')).toBeVisible();
});

test('deposita efectivo desde la caja de la sesión sin duplicarlo', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  const terminalId = await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const response = await fetch('/api/v1/terminals', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-csrf-token': session.csrfToken,
      },
      body: JSON.stringify({ name: 'Caja depósito', active: true }),
    });
    const result = await response.json();
    if (!result.ok) throw new Error(result.error.message);
    return result.value.id as string;
  });
  await page.reload();
  await openModule(page, 'Caja');
  await page.getByRole('combobox', { name: 'Terminal', exact: true }).selectOption(terminalId);
  await page.getByRole('button', { name: 'Usar terminal', exact: true }).click();
  await page.getByLabel('Efectivo inicial').fill('1000');
  await page.getByRole('button', { name: 'Abrir caja', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Fondos', exact: true }).click();
  await page.getByLabel('Fecha', { exact: true }).fill('2026-01-01');
  await page.getByLabel('Cuenta nueva').fill('Banco depósito');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await page
    .getByRole('combobox', { name: 'Cuenta', exact: true })
    .selectOption({ label: 'Banco depósito' });
  await page.getByLabel('Importe', { exact: true }).fill('300');
  await page.getByLabel('Motivo', { exact: true }).fill('Depósito de caja');
  await page.getByRole('button', { name: 'Depositar efectivo de mi caja' }).click();
  await expect(page.getByText('Banco depósito:', { exact: false })).toContainText('300,00');
  const cash = await page.evaluate(async (id) => {
    const shift = (await (await fetch(`/api/v1/cash/current?terminalId=${id}`)).json()).value;
    return (await (await fetch(`/api/v1/cash/detail?shiftId=${shift.id}`)).json()).value;
  }, terminalId);
  expect(cash.expectedCashCents).toBe(70000);
});

test('administra fondos y concilia movimientos, y cierra y reabre un período', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Fondos', exact: true }).click();
  await page.getByLabel('Fecha', { exact: true }).fill('2026-10-20');
  await page.getByLabel('Cuenta nueva').fill('Banco de prueba');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByText('Banco de prueba:', { exact: false })).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Cuenta', exact: true })
    .selectOption({ label: 'Banco de prueba' });
  await page.getByLabel('Importe', { exact: true }).fill('100');
  await page.getByLabel('Motivo', { exact: true }).fill('Aporte inicial');
  await page.getByRole('button', { name: 'Registrar ingreso' }).click();
  const movement = page.getByRole('listitem').filter({ hasText: 'Ingreso' });
  await expect(movement).toContainText('100,00');
  await page.getByLabel('Referencia bancaria').fill('Ref123');
  await page.getByLabel('Fecha bancaria').fill('2026-10-20');
  await movement.getByRole('button', { name: 'Conciliar', exact: true }).click();
  await expect(movement).toContainText('Conciliado: Ref123');
  await page.getByLabel('Motivo para deshacer conciliación').fill('Referencia incorrecta');
  await movement.getByRole('button', { name: 'Deshacer conciliación' }).click();
  await expect(movement).toContainText('Sin conciliar');
  await page.getByLabel('Importe', { exact: true }).fill('20');
  await page.getByLabel('Motivo', { exact: true }).fill('Comisión bancaria');
  await page.getByLabel('Categoría del gasto').fill('Bancos');
  await page.getByRole('button', { name: 'Registrar cargo bancario' }).click();
  const charge = page.getByRole('listitem').filter({ hasText: 'Retiro' });
  await expect(charge).toContainText('20,00');
  await page.getByLabel('Motivo', { exact: true }).fill('Reintegro bancario');
  await charge.getByRole('button', { name: 'Registrar reintegro del cargo' }).click();
  await expect(page.getByText('Banco de prueba:', { exact: false })).toContainText('100,00');
  await page.getByRole('tab', { name: 'Cierre administrativo' }).click();
  await page.getByLabel('Cerrar hasta').fill('2026-10-20');
  await page.getByRole('button', { name: 'Cerrar período' }).click();
  await expect(page.getByText('Cerrado hasta 2026-10-20')).toBeVisible();
  await page.getByLabel('Motivo de reapertura').fill('Corrección necesaria');
  await page.getByRole('button', { name: 'Reabrir período' }).click();
  await expect(page.getByText('Sin período cerrado')).toBeVisible();
});

test('consulta fondos y reabre un período después de desactivar las funciones', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Fondos', exact: true }).click();
  await page.getByLabel('Fecha', { exact: true }).fill('2026-10-20');
  await page.getByLabel('Cuenta nueva').fill('Banco histórico');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByText('Banco histórico:', { exact: false })).toBeVisible();
  await page.getByRole('tab', { name: 'Cierre administrativo' }).click();
  await page.getByLabel('Cerrar hasta').fill('2026-10-20');
  await page.getByRole('button', { name: 'Cerrar período' }).click();
  await expect(page.getByText('Cerrado hasta 2026-10-20')).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const current = (await (await fetch('/api/v1/settings/features')).json()).value;
    const response = await fetch('/api/v1/settings/features', {
      method: 'PUT',
      headers: {
        'content-type': 'application/json',
        'x-csrf-token': session.csrfToken,
      },
      body: JSON.stringify({
        expectedRevision: current.revision,
        enabled: { MANUAL_TREASURY: false, PERIOD_LOCKS: false },
      }),
    });
    const result = await response.json();
    if (!result.ok) throw new Error(result.error.message);
  });
  await page.reload();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Fondos', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Historial de fondos' })).toBeVisible();
  await page.getByRole('button', { name: 'Banco histórico' }).click();
  await expect(page.getByRole('button', { name: 'Exportar Excel' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Registrar ingreso' })).toHaveCount(0);
  await page.getByRole('tab', { name: 'Cierre administrativo' }).click();
  await expect(page.getByText('Cerrado hasta 2026-10-20')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cerrar período' })).toHaveCount(0);
  await page.getByLabel('Motivo de reapertura').fill('Corrección necesaria');
  await page.getByRole('button', { name: 'Reabrir período' }).click();
  await expect(page.getByText('Sin período cerrado')).toBeVisible();
});

test('Fondos se abre desde Cobranzas y conserva la consulta histórica al desactivarlo', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  await openModule(page, 'Fondos');
  await expect(page.getByRole('heading', { name: 'Fondos', exact: true, level: 1 })).toBeVisible();
  await expect(page.getByLabel('Cuenta nueva')).toBeVisible();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    const response = await (
      await fetch('/api/v1/settings/features', {
        method: 'PUT',
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify({
          expectedRevision: features.revision,
          enabled: { MANUAL_TREASURY: false },
        }),
      })
    ).json();
    if (!response.ok) throw new Error(response.error.message);
  });
  await page.reload();
  await openModule(page, 'Fondos');
  await expect(page.getByRole('status')).toContainText('Fondos está desactivado');
  await expect(page.getByLabel('Cuenta nueva')).toHaveCount(0);
});
