import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('compara ofertas por renglón y canasta con flete sin llamadas externas', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await page.getByRole('navigation', { name: 'Módulos' }).waitFor();
  await page.evaluate(async () => {
    const auth = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    async function send(path: string, body: unknown, method = 'POST') {
      const result = await (
        await fetch('/api/v1/' + path, {
          method,
          headers: { 'content-type': 'application/json', 'x-csrf-token': auth.csrfToken },
          body: JSON.stringify(body),
        })
      ).json();
      if (!result.ok) throw Error(result.error.message);
    }
    await send(
      'settings/features',
      {
        expectedRevision: features.revision,
        enabled: { STOCK_CONTROL: true, SUPPLIERS_PURCHASES: true, REPLENISHMENT: true },
      },
      'PUT',
    );
    for (const name of ['Norte', 'Sur']) await send('suppliers', { name });
    for (const name of ['Tomate', 'Cebolla'])
      await send('products', {
        sku: 'PRE-' + name,
        name,
        barcode: null,
        category: null,
        saleUnit: 'KG',
        priceCents: 20000,
        active: true,
        trackStock: true,
        minStockBase: 0,
      });
  });
  await page.reload();
  await page.getByText('Cotizaciones de proveedores', { exact: true }).last().click();
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('Probar con Norte y Sur').click();
  await expect(page.locator('.offer-scenarios')).toContainText('1.850,00');
  await button('Cerrar comparación').click();
  await expect(page.getByText('Todavía no hay cotizaciones guardadas.')).toBeVisible();
  for (const [name, priceA, priceB] of [
    ['Norte', 100, 140],
    ['Sur', 110, 120],
  ] as const) {
    await button('Nueva cotización').click();
    await page.getByText('Pegar oferta del proveedor', { exact: true }).click();
    await page
      .getByLabel('Texto original en pesos argentinos')
      .fill(
        'Proveedor: ' +
          name +
          '\nReferencia: REF-' +
          name +
          '\nFlete: 150\nIVA: incluido\nVence: 2099-12-31\nEntrega: 2099-06-01\n10 kg de Tomate a $' +
          priceA +
          '\n5 kg de Cebolla a $' +
          priceB,
      );
    await button('Leer formato local').click();
    await button('Aplicar al editor').click();
    await expect(page.getByLabel('Número de cotización')).toHaveValue('REF-' + name);
    for (const item of ['Tomate', 'Cebolla'])
      await page.getByText('Condiciones de ' + item, { exact: true }).click();
    await page.getByLabel('Disponible', { exact: true }).first().fill('10');
    await page.getByLabel('Disponible', { exact: true }).last().fill('5');
    await button('Guardar cotización').click();
    await page.getByLabel('Comparar ' + name + ' REF-' + name).check();
  }
  await button('Comparar ofertas (2)').click();
  const cards = page.locator('.offer-scenarios');
  await expect(cards).toContainText('Empate');
  await expect(cards).toContainText('1.850,00');
  await expect(cards).toContainText('1.900,00');
  await expect(page.locator('.offer-comparison')).toContainText(/Ahorro.*50,00/);
  await expect(page.locator('.offer-low')).toHaveCount(2);
  await page.getByLabel('Flete de Norte ($)').fill('0');
  await page.getByLabel('Flete de Sur ($)').fill('0');
  await expect(cards).toContainText('1.600,00');
  await page.getByLabel('Fijar proveedor de Tomate').selectOption({ label: 'Sur' });
  await expect(cards).toContainText('1.700,00');
  await page.getByLabel('Cantidad de Cebolla').fill('6');
  await expect(page.getByText(/Cobertura incompleta/)).toBeVisible();
  await page.getByLabel('Cantidad de Cebolla').fill('5');
  await expect(cards).toContainText('1.700,00');
  await button('Descontar stock y proponer compra').click();
  await button('Calcular compra').click();
  await expect(page.getByLabel('Proveedor para Tomate')).toHaveValue(/.+/);
  await page.getByLabel('Proveedor para Cebolla').selectOption({ index: 2 });
  await expect(button('Usar borrador existente de Sur')).toBeDisabled();
  await page.getByLabel('Revisé cantidades y condiciones de Sur').check();
  await button('Usar borrador existente de Sur').click();
  await expect(button('Abrir borrador de Sur')).toBeVisible();
  await page.getByLabel('Proveedor para Tomate').selectOption({ index: 1 });
  await expect(button('Preparar borrador de Norte')).toBeDisabled();
  await page.getByLabel('Revisé cantidades y condiciones de Norte').check();
  await button('Preparar borrador de Norte').click();
  await expect(button('Abrir borrador de Norte')).toBeVisible();
  await expect(button('Preparar borrador de Sur')).toBeDisabled();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.purchase-proposal')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await button('Cerrar propuesta').click();
  await expect(page.getByText('REF-Norte', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const auth = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    async function send(path: string, body: unknown, method = 'POST') {
      const result = await (
        await fetch('/api/v1/' + path, {
          method,
          headers: { 'content-type': 'application/json', 'x-csrf-token': auth.csrfToken },
          body: JSON.stringify(body),
        })
      ).json();
      if (!result.ok) throw Error(result.error.message);
      return result.value;
    }
    await send(
      'settings/features',
      { expectedRevision: features.revision, enabled: { QUOTATIONS: true, COSTS_MARGIN: true } },
      'PUT',
    );
    const product = await send('products', {
      sku: 'PROP-1',
      name: 'Albahaca',
      barcode: null,
      category: null,
      saleUnit: 'UNIT',
      priceCents: 20000,
      active: true,
      trackStock: true,
      minStockBase: 2,
    });
    const supplier = await send('suppliers', { name: 'Huerta' });
    const control = (action: string, input: unknown) =>
      send('control', { area: 'replenishment', action, input });
    const locationId = (await control('locations', {}))[0].id;
    await control('create', {
      locationId,
      supplierId: supplier.id,
      quoteReference: 'VERDE',
      operationKey: crypto.randomUUID(),
      lines: [
        {
          productId: product.id,
          quantityBase: 5,
          estimatedCostCents: 8000,
          expectedProductRevision: product.revision,
        },
      ],
    });
    const doc = await send('commercial-quotes', {
      operationKey: crypto.randomUUID(),
      customerId: null,
      validUntil: '2099-12-31',
      lines: [{ productId: product.id, quantityBase: 4, unitPriceCents: 20000 }],
    });
    const detail = await (await fetch('/api/v1/commercial-quotes/' + doc.id)).json();
    if (!detail.ok || /estimatedCostCents|saleTotal|proposal|VERDE/.test(JSON.stringify(detail)))
      throw Error('Detalle comercial incorrecto');
  });
  await page.reload();
  await openModule(page, 'Cotizaciones');
  await button('Ver detalle').first().click();
  await button('Evaluar compra y margen del saldo').click();
  await button('Calcular compra').click();
  await expect(page.getByLabel('Solicitud de precios para copiar')).toHaveValue(/Albahaca/);
  await page.getByLabel('Comparar Huerta VERDE').check();
  await button('Calcular compra').click();
  await expect(page.locator('.purchase-proposal')).toContainText(/Margen interno.*480,00/);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.purchase-proposal')).toBeHidden();
});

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
  await expect(page.getByRole('cell', { name: 'M-123', exact: true })).toBeVisible();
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
test('importa Excel, PDF y foto con evidencia antes de guardar y permite descartar', async ({
  page,
}) => {
  const { default: ExcelJS } = await import('exceljs'),
    { PDFDocument } = await import('pdf-lib'),
    { createCanvas } = await import('@napi-rs/canvas');
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await page.getByRole('navigation', { name: 'Módulos' }).waitFor();
  await page.evaluate(async () => {
    const auth = (await (await fetch('/api/v1/auth/session')).json()).value;
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    async function send(path: string, body: unknown, method = 'POST') {
      const r = await (
        await fetch('/api/v1/' + path, {
          method,
          headers: { 'content-type': 'application/json', 'x-csrf-token': auth.csrfToken },
          body: JSON.stringify(body),
        })
      ).json();
      if (!r.ok) throw Error(r.error.message);
    }
    await send(
      'settings/features',
      {
        expectedRevision: features.revision,
        enabled: { STOCK_CONTROL: true, SUPPLIERS_PURCHASES: true, REPLENISHMENT: true },
      },
      'PUT',
    );
    await send('suppliers', { name: 'Campo' });
    await send('products', {
      sku: 'IM-01',
      name: 'Papa',
      saleUnit: 'KG',
      priceCents: 20000,
      active: true,
      trackStock: true,
      minStockBase: 0,
      barcode: null,
      category: null,
    });
  });
  const wb = new ExcelJS.Workbook();
  wb.addWorksheet('Lista').addRows([
    ['Proveedor', 'Campo'],
    ['Referencia', 'X-42'],
    ['Producto', 'Cantidad', 'Unidad', 'Precio unitario'],
    ['Papa', 3, 'kg', 125.5],
  ]);
  const pdf = await PDFDocument.create();
  pdf
    .addPage()
    .drawText(
      'Proveedor: Campo\nReferencia: P-42\nProducto Cantidad Unidad Precio unitario\nPapa 3 kg $125,50',
      { x: 40, y: 700, size: 18 },
    );
  const image = createCanvas(1200, 240),
    ctx = image.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, 1200, 240);
  ctx.fillStyle = 'black';
  ctx.font = '44px Arial';
  ctx.fillText('Proveedor: Campo', 20, 55);
  ctx.fillText('Referencia: F-42', 20, 115);
  ctx.fillText('3 kg de Papa a $125', 20, 180);
  await page.reload();
  await page.getByText('Cotizaciones de proveedores', { exact: true }).last().click();
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  for (const [name, buffer, mime, ref, where] of [
    [
      'oferta.xlsx',
      Buffer.from(await wb.xlsx.writeBuffer()),
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'X-42',
      'Lista · fila 4',
    ],
    ['oferta.pdf', Buffer.from(await pdf.save()), 'application/pdf', 'P-42', 'Página 1'],
    ['oferta.jpg', image.toBuffer('image/jpeg'), 'image/jpeg', 'F-42', 'Foto 1'],
  ] as const) {
    await button('Nueva cotización').click();
    await page.getByText('Importar Excel, PDF o foto', { exact: true }).click();
    const input = page.getByLabel('Archivo de cotización'),
      file = { name, buffer, mimeType: mime };
    await input.setInputFiles(file);
    if (name.endsWith('xlsx')) {
      await expect(page.getByText('Revisar correspondencias', { exact: true })).toBeVisible();
      await input.setInputFiles(file);
      await expect(page.getByText('Este archivo ya está abierto para revisión.')).toBeVisible();
    } else {
      const src = page.getByLabel('Transcripción de ' + where);
      await expect(src).toHaveValue(/Papa/i);
      await expect(page.getByRole('img', { name: 'Original · ' + where })).toBeVisible();
      await button('Leer formato local').click();
    }
    await expect(page.locator('blockquote').last()).toContainText(where);
    await expect(button('Aplicar al editor')).toBeDisabled();
    await page.getByLabel('Cotejé los productos, importes y condiciones con el original').check();
    await button('Aplicar al editor').click();
    await expect(page.getByLabel('Número de cotización')).toHaveValue(ref);
    await button('Guardar cotización').click();
    await expect(page.getByLabel('Comparar Campo ' + ref)).toBeVisible();
  }
  await button('Nueva cotización').click();
  await page.getByText('Importar Excel, PDF o foto', { exact: true }).click();
  await page
    .getByLabel('Archivo de cotización')
    .setInputFiles({
      name: 'otra.pdf',
      buffer: Buffer.from(await pdf.save()),
      mimeType: 'application/pdf',
    });
  await page.getByLabel('Transcripción de Página 1').waitFor();
  await button('Descartar adjunto').click();
  await expect(page.getByLabel('Transcripción de Página 1')).toHaveCount(0);
});
