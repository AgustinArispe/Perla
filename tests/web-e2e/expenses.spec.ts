import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('gasto y pago parcial se muestran en Resultados', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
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
          LOCATIONS_TRANSFERS: true,
          MONTHLY_DASHBOARD: true,
          COSTS_MARGIN: true,
          CUSTOMERS: true,
          CUSTOMER_CREDIT: true,
        },
      }),
    });
    const result = await response.json();
    if (!result.ok) throw new Error(JSON.stringify(result));
  });
  await page.reload();
  await openModule(page, 'Resumen mensual');
  const panel = page.getByRole('region', { name: 'Gastos operativos' });
  await expect(panel).toBeVisible();
  await page.getByRole('button', { name: 'Comparar ubicaciones' }).click();
  await page.getByRole('button', { name: 'Stock y traslados' }).click();
  await expect(page.getByText('Merma del mes')).toBeVisible();
  await page.getByRole('button', { name: 'Ventas y resultado' }).click();
  await expect(page.getByText('Ticket medio', { exact: true })).toBeVisible();
  await panel.getByText('Administrar categorías').click();
  await panel.getByLabel('Nueva categoría').fill('Mantenimiento');
  await panel.getByRole('button', { name: 'Agregar categoría' }).click();
  await expect(panel.getByText('Mantenimiento · Activa')).toBeVisible();
  const listResponse = await page.evaluate(async () =>
    (await fetch('/api/v1/expenses?from=2026-10-01&to=2026-10-31')).json(),
  );
  expect(listResponse, JSON.stringify(listResponse)).toMatchObject({ ok: true });
  await panel.getByRole('button', { name: 'Nuevo gasto' }).click();
  await panel.getByLabel('Categoría', { exact: true }).fill('Servicios');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await panel.getByLabel('Descripción').fill('Internet local');
  await panel.getByLabel('Referencia de comprobante').fill('FAC-123');
  await panel.getByLabel('Importe').first().fill('100');
  await panel.getByRole('button', { name: 'Registrar gasto' }).click();
  const item = panel.locator('article').filter({ hasText: 'Internet local' });
  await expect(item).toContainText('100');
  await expect(item).toContainText('FAC-123');
  await item.getByRole('button', { name: 'Registrar pago' }).click();
  await item.getByLabel('Importe').fill('40');
  await item.getByRole('button', { name: 'Confirmar pago' }).click();
  await expect(item).toContainText('60');
  await item.getByRole('button', { name: 'Ver pagos' }).click();
  await item.getByRole('button', { name: 'Registrar reintegro' }).click();
  await item.getByLabel('Motivo', { exact: true }).fill('Reintegro recibido');
  await item.getByRole('button', { name: 'Confirmar reintegro' }).click();
  await expect(item).toContainText('Pendiente $ 100,00');
  await expect(item).toContainText('Reintegrado');
  await openModule(page, 'Cobros y pagos');
  const agendaExpense = page.locator('article').filter({ hasText: 'Internet local' });
  await expect(agendaExpense).toBeVisible();
  await agendaExpense.getByRole('button', { name: 'Acordar fecha' }).click();
  const dateDialog = page.getByRole('dialog');
  await dateDialog.getByLabel('Fecha · opcional').fill('2026-12-01');
  await dateDialog.getByLabel('Motivo del acuerdo').fill('Acuerdo confirmado');
  await dateDialog.getByRole('button', { name: 'Guardar fecha' }).click();
  await expect(agendaExpense).toContainText('2026-12-01');
  await agendaExpense.getByRole('button', { name: 'Registrar pago' }).click();
  const payDialog = page.getByRole('dialog');
  await payDialog.getByLabel('Importe').fill('25');
  await payDialog.getByRole('button', { name: 'Confirmar pago' }).click();
  await expect(agendaExpense).toContainText('75');
  await openModule(page, 'Resumen mensual');
  await expect(page.getByRole('region', { name: 'Resultado operativo estimado' })).toBeVisible();
  await panel.getByRole('button', { name: 'Nuevo gasto' }).click();
  await panel.getByLabel('Categoría', { exact: true }).fill('Servicios');
  await panel.getByLabel('Descripción').fill('Gasto a corregir');
  await panel.getByLabel('Importe').first().fill('20');
  await panel.getByRole('button', { name: 'Registrar gasto' }).click();
  const correction = panel.locator('article').filter({ hasText: 'Gasto a corregir' });
  await correction.getByRole('button', { name: 'Revertir gasto' }).click();
  await correction.getByLabel('Motivo de reversión').fill('Carga incorrecta');
  await correction.getByRole('button', { name: 'Confirmar reversión' }).click();
  await expect(correction).toContainText('Revertido');
  await correction.getByRole('button', { name: 'Duplicar como borrador' }).click();
  await expect(panel.getByLabel('Descripción')).toHaveValue('Gasto a corregir');
  await expect(panel.getByLabel('Importe').first()).toHaveValue('20,00');
  await openModule(page, 'Cobros y pagos');
  await openModule(page, 'Resumen mensual');
  await expect(panel.getByLabel('Descripción')).toHaveValue('Gasto a corregir');
  await expect(panel.getByLabel('Importe').first()).toHaveValue('20,00');
  await panel.getByLabel('Descripción').fill('Limpieza pagada');
  await panel.getByLabel('Importe').first().fill('50');
  await panel.getByLabel('Pagar ahora').check();
  await panel.getByLabel('Medio de pago').selectOption('TRANSFER');
  await panel.getByRole('button', { name: 'Registrar gasto' }).click();
  await expect(panel.locator('article').filter({ hasText: 'Limpieza pagada' })).toContainText(
    'Pagado',
  );
});
