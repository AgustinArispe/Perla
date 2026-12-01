import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';
test('registrar factura muestra saldo y fecha sin duplicarla', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Compras');
  await page.getByRole('button', { name: 'Facturas de proveedores' }).click();
  const panel = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Facturas de proveedores' }) });
  await panel.getByLabel('Proveedor').fill('Proveedor factura');
  await panel.getByRole('option', { name: /Proveedor factura/ }).click();
  await panel.getByLabel('Número', { exact: true }).fill('1-234');
  await panel.getByLabel('Agregar producto').fill('Producto factura');
  await panel.getByRole('option', { name: /Producto factura/ }).click();
  await panel.getByLabel('Importe de línea').fill('1500');
  await panel.getByRole('button', { name: 'Registrar factura' }).click();
  await expect(panel.getByText(/1-234/)).toContainText('1.500,00');
  await panel.getByRole('button', { name: 'Ver y conciliar' }).click();
  await expect(panel.getByText(/Conciliar factura/)).toBeVisible();
  await page.getByRole('button', { name: 'Volver a compras' }).click();
  const picker = page.locator('.supplier-picker');
  await picker.getByRole('combobox', { name: 'Proveedor' }).fill('Proveedor factura');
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
  await page.getByRole('button', { name: 'Facturas de proveedores' }).click();
  const panelAgain = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Facturas de proveedores' }) });
  await panelAgain.getByRole('button', { name: 'Ver y conciliar' }).click();
  await panelAgain
    .getByLabel('Línea de factura')
    .selectOption(
      (await panelAgain
        .getByLabel('Línea de factura')
        .locator('option')
        .filter({ hasText: 'Producto factura' })
        .getAttribute('value')) ?? '',
    );
  await expect(
    panelAgain.getByRole('combobox', { name: 'Recepción', exact: true }).locator('option'),
  ).toHaveCount(2);
  await panelAgain
    .getByRole('combobox', { name: 'Recepción', exact: true })
    .selectOption({ index: 1 });
  await panelAgain
    .getByLabel('Línea recibida')
    .selectOption(
      (await panelAgain
        .getByLabel('Línea recibida')
        .locator('option')
        .filter({ hasText: 'Producto factura' })
        .getAttribute('value')) ?? '',
    );
  await panelAgain.getByLabel('Cantidad a conciliar').fill('1');
  await panelAgain.getByLabel('Importe a conciliar').fill('1500');
  await panelAgain.getByRole('button', { name: 'Conciliar', exact: true }).click();
  await expect(panelAgain.getByLabel('Línea de factura')).toContainText('0 pendientes');
  await expect(panelAgain.getByText(/diferencia de.*pendiente de valoración/)).toBeVisible();
  await panelAgain.getByLabel('Parte atribuida al inventario').fill('40');
  await panelAgain.getByLabel('Parte atribuida al período').fill('60');
  await panelAgain.getByLabel('Fundamento de la revisión').fill('Revisión manual documentada');
  await panelAgain.getByRole('button', { name: 'Registrar revisión' }).click();
  await expect(panelAgain.getByText(/Revisión registrada:.*Aún sin aplicar/)).toBeVisible();
  await expect(panelAgain.getByText(/Se valorarán juntas 1 diferencias/)).toBeVisible();
  await panelAgain.getByLabel('Valor total confirmado del stock').fill('1440');
  await panelAgain.getByLabel('Fundamento de la valuación').fill('Stock verificado');
  await panelAgain.getByRole('button', { name: 'Confirmar valuación de stock' }).click();
  await expect(panelAgain.getByText(/Stock valuado con importe confirmado/)).toBeVisible();
  await panelAgain.getByLabel('Fecha de imputación').fill('2099-01-01');
  await panelAgain.getByLabel('Fundamento', { exact: true }).fill('Ajuste documentado');
  await panelAgain.getByRole('button', { name: 'Imputar ajuste al período' }).click();
  await expect(panelAgain.getByText(/Ajuste del período imputado/)).toBeVisible();
});
