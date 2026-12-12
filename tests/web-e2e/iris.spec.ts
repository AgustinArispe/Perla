import { expect, test } from '@playwright/test';
import { mockLunaRouting } from './iris-routing-helper';

test('Iris conserva los cambios manuales y guarda la ORC visible una sola vez', async ({
  page,
}) => {
  await mockLunaRouting(page);
  await page.goto('/#iris');
  await page.getByLabel('Usuario', { exact: true }).fill('pruebairis');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  const board = page.getByRole('region', { name: 'Pizarra de Iris' });
  const input = page.getByLabel('Mensaje para Iris');
  const log = page.getByRole('log');
  const ask = async (text: string) => {
    await input.fill(text);
    await expect(page.getByRole('button', { name: 'Enviar mensaje' })).toBeEnabled();
    await input.press('Enter');
    await expect(board).toHaveAttribute('aria-busy', 'false');
  };
  await expect(board).toBeVisible();
  await expect(board).toHaveText('');
  const luna = page.waitForRequest((request) => request.url().endsWith('/assistant/iris'));
  await ask('Mostrame las ventas por producto en tabla');
  expect((await luna).postDataJSON().text).toBe('Mostrame las ventas por producto en tabla');
  await expect(log).toContainText('gpt-6-luna');
  await expect(board).toContainText('Ventas netas');
  await ask('Prepará una ORC');
  await ask('Guardala');
  await expect(log).toContainText('Indicá el número de OC');
  const reference = 'IRIS-' + Date.now();
  await ask(
    'Armame una ORC para Cliente Cobranzas con OC ' +
      reference +
      ' y 2 unidades de Producto de prueba',
  );
  await expect(board.getByLabel('Cantidad', { exact: true })).toHaveValue('2');
  await ask('Cambiá línea 1 a 3 unidades');
  await expect(board.getByLabel('Cantidad', { exact: true })).toHaveValue('3');
  await board.getByLabel('Cantidad', { exact: true }).fill('4');
  await expect(board.getByLabel('Cantidad', { exact: true })).toHaveValue('4');
  await ask('Buscá producto de prueba');
  await expect(board.getByRole('table')).toContainText('P-TEST');
  await ask('Guardala');
  await expect(log).toContainText('Para guardar, abrí el borrador');
  await board.getByRole('button', { name: 'Volver a ORC' }).click();
  await expect(board.getByLabel('Cantidad', { exact: true })).toHaveValue('4');
  const posts: string[] = [];
  page.on('request', (req) => {
    if (req.url().endsWith('/commercial-orders') && req.method() === 'POST')
      posts.push(req.postData()!);
  });
  await ask('No la guardes');
  expect(posts).toHaveLength(0);
  await page.route(
    '**/api/v1/assistant/iris',
    (route) =>
      route.fulfill({
        status: 503,
        json: {
          ok: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Luna no disponible para la prueba.',
            retryable: false,
          },
        },
      }),
    { times: 1 },
  );
  await ask('Guardala');
  await expect(log).toContainText('Luna no disponible para la prueba.');
  expect(posts).toHaveLength(0);
  await ask('Iris, guardala');
  await expect(log).toContainText('ORC guardada');
  await expect(board.getByLabel('Detalle del documento')).toContainText(reference);
  await ask('Guardala');
  expect(posts).toHaveLength(1);
  expect(JSON.parse(posts[0]!).lines[0].quantityBase).toBe(4);
  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Nuevo chat' }).click();
  await ask('Haceme una cotización con 2 unidades de Producto de prueba');
  await expect(board.getByLabel('Cantidad', { exact: true })).toHaveValue('2');
  await ask('Armá un PED con 3 unidades de Caja de envío');
  await expect(board.getByLabel('Cantidad', { exact: true })).toHaveValue('3');
  await board.getByRole('button', { name: 'Guardar pedido' }).click();
  await expect(board.getByLabel('Detalle del documento')).toBeVisible();
  await ask('Nuevo remito de salida');
  await expect(board.getByLabel('Venta a remitir')).toBeVisible();
  const quote = await page.evaluate(async () => {
    const session = await (await fetch('/api/v1/auth/session')).json();
    async function post(path: string, body: unknown) {
      const response = await fetch('/api/v1/' + path, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.value.csrfToken },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!result.ok) throw Error(result.error.message);
      return result.value;
    }
    const doc = await post('commercial-quotes', {
      operationKey: crypto.randomUUID(),
      customerId: '00000000-0000-4000-8000-000000000888',
      validUntil: '2099-05-01',
      lines: [
        {
          productId: '00000000-0000-4000-8000-000000000099',
          quantityBase: 5,
          unitPriceCents: 10000,
        },
      ],
    });
    await post('commercial-quotes/accept', { id: doc.id, expectedRevision: doc.revision });
    return String(doc.id).slice(0, 8);
  });
  await ask('Prepará una ORC desde la COT ' + quote + '; OC: C-' + reference + '; todo el saldo');
  await expect(board.getByLabel('Cantidad de Producto de prueba')).toHaveValue('5');
  await ask('Guardala');
  await expect(board).toHaveText('');
  await ask('Armá un PED desde la ORC C-' + reference + '; 2 unidades de línea 1');
  await expect(board.getByLabel('Cantidad de Producto de prueba')).toHaveValue('2');
});
