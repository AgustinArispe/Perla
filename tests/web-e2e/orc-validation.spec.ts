import { expect, test } from '@playwright/test';
import { mockLunaRouting } from './iris-routing-helper';
import { openModule } from './navigation-helper';

test('Iris conserva el cliente y retoma el pedido al elegir una variante de catálogo', async ({
  page,
}) => {
  await mockLunaRouting(page);
  await page.goto('/#iris');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe2');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  const board = page.getByRole('region', { name: 'Pizarra de Iris' });
  const input = page.getByLabel('Mensaje para Iris');
  async function ask(text: string) {
    await input.fill(text);
    await expect(page.getByRole('button', { name: 'Enviar mensaje' })).toBeEnabled();
    await input.press('Enter');
    await expect(board).toHaveAttribute('aria-busy', 'false');
  }
  await ask('Prepará una ORC para Cliente Cobranzas');
  await expect(board).toContainText('Cliente Cobranzas');
  await ask('agrega cemento 20 bolsas, 1500 ladrillos simples y 1500 ladrillos huecos');
  await expect(page.getByRole('log')).toContainText('¿Cuál elegís');
  await expect(
    board.getByRole('row', { name: /Ladrillo común macizo/ }).getByLabel('Cantidad'),
  ).toHaveValue('1500');
  await page.getByRole('button', { name: 'Cemento Portland bolsa 50 kg', exact: true }).click();
  await expect(page.getByRole('log')).toContainText('¿Cuál elegís para «ladrillos huecos»?');
  await expect(page.getByRole('button', { name: '12 × 18 × 33 · Ladrillo hueco' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: '8 × 18 × 33 · Ladrillo hueco · TEST-LH-8', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: '8 × 18 × 33 · Ladrillo hueco · TEST-LH-8-B', exact: true }),
  ).toBeVisible();
  await ask('usa test lh 12');
  await expect(
    board.getByRole('row', { name: /Cemento Portland/ }).getByLabel('Cantidad'),
  ).toHaveValue('20');
  await expect(
    board.getByRole('row', { name: /Ladrillo hueco 12/ }).getByLabel('Cantidad'),
  ).toHaveValue('1500');
  await expect(board).toContainText('Cliente Cobranzas');
  const contextual = page.waitForRequest(
    (req) => req.url().endsWith('/assistant/document') && req.method() === 'POST',
  );
  await ask('Agregá 3 unidades de material inexistente y 5 unidades de Cajaa de envio');
  expect((await contextual).postDataJSON().history).toContainEqual({
    role: 'user',
    text: 'usa test lh 12',
  });
  await expect(page.getByRole('log')).toContainText('No encontré «material inexistente»');

  await expect(
    board.getByRole('row', { name: /Caja de envío/ }).getByLabel('Cantidad'),
  ).toHaveValue('5');
  await ask('Poné cemento');
  await page.getByRole('button', { name: 'Otro producto', exact: true }).click();
  await expect(input).toHaveValue('Usá ');
  await page.getByRole('button', { name: 'Cemento Portland bolsa 50 kg', exact: true }).click();
  await expect(page.getByRole('log')).toContainText('¿Cuánto querés agregar de Cemento Portland');
  await ask('3 bolsas');
  await expect(
    board
      .getByRole('row', { name: /Cemento Portland/ })
      .last()
      .getByLabel('Cantidad'),
  ).toHaveValue('3');
  await expect(
    board
      .getByRole('row', { name: /Cemento Portland/ })
      .first()
      .getByLabel('Cantidad'),
  ).toHaveValue('20');
  const dialogs: string[] = [];
  page.on('dialog', async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });
  await ask('guardá la orc');
  await expect(page.getByRole('log')).toContainText('Indicá el número de OC del cliente');
  const reference = String(Date.now());
  await ask(reference);
  await expect(board.getByLabel('Número de OC del cliente')).toHaveValue(reference);
  await ask('ahora guardala y prepara el ped de esa orc');
  await page.getByRole('button', { name: 'Continuar sin pendientes' }).click();
  await expect(page.getByRole('log')).toContainText('Preparé el PED con el saldo de esa ORC');
  await expect(board.getByLabel('Cantidad de Ladrillo hueco 12x18x33')).toHaveValue('1500');
  expect(dialogs).toHaveLength(0);
  await ask('limpiá la pizarra');
  await expect(board).toHaveText('');
  expect(dialogs).toHaveLength(0);
});

test('Iris conserva el circuito solicitado mientras se elige un producto y emite el remito', async ({
  page,
}) => {
  await mockLunaRouting(page);
  await page.goto('/#iris');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  const board = page.getByRole('region', { name: 'Pizarra de Iris' });
  const chat = page.getByRole('log');
  const input = page.getByLabel('Mensaje para Iris');
  const dialogs: string[] = [];
  page.on('dialog', async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });
  await input.fill(
    'Haceme una ORC para Cliente Cobranzas cargale 2 unidades de Producto de prueba y 1 bolsa de cemento. Luego asignale un número OC y guardala. Luego hacé el PED correspondiente a esa ORC y remitalo.',
  );
  await expect(page.getByRole('button', { name: 'Enviar mensaje' })).toBeEnabled();
  await input.press('Enter');
  await expect(
    board.getByRole('row', { name: /Producto de prueba/ }).getByLabel('Cantidad'),
  ).toHaveValue('2');
  const savedOrc = page.waitForRequest(
    (request) => request.url().endsWith('/commercial-orders') && request.method() === 'POST',
  );
  const sentRemito = page.waitForRequest(
    (request) =>
      request.url().endsWith('/commercial-orders/deliver') && request.method() === 'POST',
  );
  await page.getByRole('button', { name: 'Cemento Portland bolsa 50 kg', exact: true }).click();
  expect(
    (await savedOrc)
      .postDataJSON()
      .lines.map((line: { quantityBase: number }) => line.quantityBase)
      .sort(),
  ).toEqual([1, 2]);
  expect(
    (await sentRemito)
      .postDataJSON()
      .items.map((line: { quantityBase: number }) => line.quantityBase)
      .sort(),
  ).toEqual([1, 2]);
  await expect(chat).toContainText('Terminé. La ORC quedó guardada y el PED quedó remitido.');
  await expect(board.getByRole('heading', { name: 'Remitos emitidos' })).toBeVisible();
  await board.getByRole('button', { name: 'Limpiar pizarra' }).click();
  await expect(board).toHaveText('');
  expect(dialogs).toHaveLength(0);
});

test('muestra el campo faltante junto a guardar y registra la orden al completarlo', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('pruebairis');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Órdenes de compra del cliente');
  await page.getByRole('button', { name: 'Nueva orden' }).click();
  await page.getByLabel('Cliente', { exact: true }).fill('Cliente Cobranzas');
  await page.getByRole('option', { name: /Cliente Cobranzas/ }).click();
  await page.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await page.getByRole('button', { name: 'Guardar orden' }).click();
  await expect(page.getByRole('alert')).toContainText('Indicá el número de OC');
  await page.getByLabel('Número de OC del cliente').fill('VALIDACION-' + Date.now());
  await page.getByRole('button', { name: 'Guardar orden' }).click();
  await expect(page.getByLabel('Detalle del documento')).toBeVisible();
});
