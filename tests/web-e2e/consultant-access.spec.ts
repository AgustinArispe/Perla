import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('contador abre resultados sin navegación o acciones de modificación', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('contador');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Resultados' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Caja', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Usuarios', exact: true })).toHaveCount(0);
  await expect(page.getByText('Gastos operativos')).toHaveCount(0);
  await openModule(page, 'Historial de compras');
  await expect(page.getByRole('heading', { name: 'Compras' })).toBeVisible();
  await expect(page.getByText('Consulta de información registrada.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Recibir compra' })).toHaveCount(0);
  await expect(page.getByText('Proveedor prueba', { exact: false })).toBeVisible();
  await openModule(page, 'Proveedores');
  await page.getByRole('button', { name: 'Proveedor prueba', exact: true }).click();
  await expect(page.getByText('Saldo pendiente: $ 123,45')).toBeVisible();
  await openModule(page, 'Clientes');
  await expect(page.getByRole('heading', { name: 'Clientes' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nuevo cliente' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cliente 100', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Cliente 101', exact: true })).toBeVisible();
});
