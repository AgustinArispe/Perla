import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('importa un tercero con dos roles y un reintento no duplica', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Administración');
  await page.getByRole('button', { name: 'Importar terceros', exact: true }).click();
  await page.getByLabel('Archivo CSV').setInputFiles({ name: 'clientes.csv', mimeType: 'text/csv',
    buffer: Buffer.from('codigo,nombre,tipo\n001,Ana Perez,CLIENTE\n001,Ana Perez,PROVEEDOR') });
  await page.getByRole('button', { name: 'Revisar archivo' }).click();
  await expect(page.getByText('2 filas · Máximo 25.000')).toBeVisible();
  await page.getByLabel('Acción para fila 2').selectOption('__CREATE__');
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByRole('status')).toContainText('Importación completada: 2 filas');
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByRole('status')).toContainText('Importación ya registrada: 2 filas');
});
