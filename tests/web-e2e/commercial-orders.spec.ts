import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';

test('asistente de documentos adjudica una COT y prepara la entrega parcial', async ({page})=>{
  await page.goto('/');
  await page.getByLabel('Usuario',{exact:true}).fill('jefe2');
  await page.getByLabel('Contraseña',{exact:true}).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button',{name:'Ingresar',exact:true}).click();
  await page.getByRole('navigation',{name:'Módulos'}).waitFor();
  const id=await page.evaluate(async()=>{
    const headers={'content-type':'application/json','x-csrf-token':(await (await fetch('/api/v1/auth/session')).json()).value.csrfToken};
    async function post(path:string,body:unknown){
      const r=await (await fetch('/api/v1/'+path,{method:'POST',headers,body:JSON.stringify(body)})).json();
      if(!r.ok) throw Error(r.error.message);
      return r.value;
    }
    const doc=await post('commercial-quotes',{operationKey:crypto.randomUUID(),customerId:'00000000-0000-4000-8000-000000000888',validUntil:'2099-05-01',lines:[{productId:'00000000-0000-4000-8000-000000000099',quantityBase:5,unitPriceCents:10000}]});
    await post('commercial-quotes/accept',{id:doc.id,expectedRevision:doc.revision});
    return String(doc.id).slice(0,8).toUpperCase();
  });
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const propose=async(text:string)=>{
    const assistant=page.locator('.perla-assistant').filter({hasText:'Preparar borrador con el asistente'}).filter({visible:true}).last();
    await assistant.locator('summary').click();
    await assistant.getByRole('textbox').fill(text);
    await assistant.getByRole('button',{name:'Ver propuesta'}).click();
    await assistant.getByRole('button',{name:'Aplicar al editor'}).click();
  };
  await page.getByText('Cotizaciones',{exact:true}).last().click();
  await page.getByRole('row').filter({hasText:id}).getByRole('button',{name:'Ver detalle'}).click();
  await button('Adjudicar cotización').click();
  await propose('OC: E2E-40; 4 unidades de línea 1');
  await expect(page.getByLabel('Número de OC del cliente')).toHaveValue('E2E-40');
  await button('Generar ORC').click();
  await button('Preparar pedido').click();
  await propose('3 unidades de línea 1');
  await expect(page.getByLabel('Cantidad de Producto de prueba')).toHaveValue('3');
  await button('Generar pedido').click();
  await button('Confirmar pedido').click();
  await page.getByText('Gestionar reserva de Producto de prueba',{exact:true}).click();
  await propose('Todo el saldo');
  const reserve=page.locator('details').filter({has:page.locator('summary').filter({hasText:'Gestionar reserva de Producto de prueba'})}).last();
  await expect(reserve.getByLabel('Cantidad (unidades)')).toHaveValue('3');
  await reserve.getByRole('button',{name:'Reservar',exact:true}).click();
  await expect(reserve.getByLabel('Cantidad (unidades)')).toHaveValue('');
  await button('Crear remito').click();
  await propose('2 unidades de línea 1; recibe: Marta; dirección: Mitre 350');
  const dialog=page.getByRole('dialog',{name:'Crear remito'});
  await expect(dialog.getByLabel('Recibe')).toHaveValue('Marta');
  await expect(dialog.getByLabel('A entregar')).toHaveValue('2');
  await dialog.getByRole('button',{name:'Emitir remito'}).click();
  await expect(page.locator('.delivery-note-print')).toContainText('Mitre 350');
});


test('conserva borradores separados al alternar presupuesto y pedido', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe2');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Cotizaciones');
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await panel.getByRole('button', { name: 'Nueva cotización' }).click();
  await panel.getByLabel('Agregar producto').click();
  const picker = page.getByRole('dialog', { name: 'Agregar producto' });
  await expect(picker.getByLabel('Rubro')).toBeVisible();
  await picker.getByLabel('Unidad').selectOption('KG');
  await picker.getByRole('button', { name: 'Limpiar' }).click();
  await page.keyboard.press('Escape');
  await expect(picker).toHaveCount(0);
  await panel.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await expect(panel.getByRole('button', { name: 'Quitar' })).toHaveCount(1);
  await openModule(page, 'Pedidos de clientes');
  await panel.getByRole('button', { name: 'Nuevo pedido' }).click();
  await expect(panel.getByRole('button', { name: 'Quitar' })).toHaveCount(0);
  await openModule(page, 'Cotizaciones');
  await panel.getByRole('button', { name: 'Nueva cotización' }).click();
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
    await post('/customers/credit',{customerId:customer.id,expectedRevision:customer.revision,creditEnabled:true,creditLimitCents:1000000});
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

test('la entrega registra saldo aun cuando existe una seña', async ({ page }) => {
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
    const customer = await post('/customers', { name: 'Cliente seña' });
    await post('/customers/credit',{customerId:customer.id,expectedRevision:customer.revision,creditEnabled:true,creditLimitCents:1000000});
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
  await openModule(page, 'Cotizaciones');
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await openModule(page, 'Pedidos de clientes');
  await panel.getByRole('button', { name: 'Nuevo pedido' }).click();
  await panel.getByLabel('Cliente (opcional)').fill('Cliente seña');
  await page.getByRole('option', { name: /Cliente seña/ }).click();
  await panel.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await panel.getByRole('button', { name: 'Guardar pedido' }).click();
  await panel.getByRole('button', { name: 'Ver cuenta del cliente' }).click();
  await expect(page.getByRole('dialog', { name: 'Cliente seña' })).toBeVisible();
  await page
    .getByRole('dialog', { name: 'Cliente seña' })
    .getByRole('button', { name: /cerrar/i })
    .click();
  await panel.getByRole('button', { name: 'Confirmar pedido' }).click();
  await panel.getByRole('button', { name: 'Crear remito' }).click();
  const dispatch = page.getByRole('dialog', { name: 'Crear remito' });
  await dispatch.getByLabel('A entregar').fill('1');
  await dispatch.getByLabel('Recibe').fill('Cliente');
  await dispatch.getByLabel('Dirección de entrega').fill('San Martín 123');
  await dispatch.getByRole('button', { name: 'Emitir remito' }).click();
  await expect(page.locator('.delivery-note-print')).toContainText('San Martín 123');
  await page
    .getByRole('dialog', { name: 'Detalle del remito' })
    .getByRole('button', { name: 'Cerrar', exact: true })
    .first()
    .click();
  await expect(
    panel.locator('td[data-label="Entregado"]').filter({ hasText: '1 u.' }),
  ).toBeVisible();
});

test('crear y aceptar un presupuesto y convertirlo en pedido', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Cotizaciones');
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await expect(panel).toBeVisible();
  await panel.getByRole('button', { name: 'Nueva cotización' }).click();
  await panel.getByLabel('Válido hasta').fill('2099-12-31');
  await panel.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await panel.getByLabel('Cantidad', { exact: true }).fill('2');
  await panel.getByRole('button', { name: 'Guardar presupuesto' }).click();
  await panel.getByRole('button', { name: 'Registrar aceptación' }).click();
  await panel.getByRole('button', { name: 'Convertir en pedido' }).click();
  await expect(panel.getByRole('button', { name: 'Convertir en pedido' })).toHaveCount(0);
  await expect(panel.locator('.line-total')).toContainText('200,00');
  await panel.getByRole('button', { name: 'Ver pedido de cliente' }).click();
  await panel.getByRole('button', { name: 'Confirmar pedido' }).click();
  await panel.getByText('Gestionar reserva de Producto de prueba').click();
  const actions = panel
    .locator('details')
    .filter({ hasText: 'Gestionar reserva de Producto de prueba' });
  await actions.getByLabel('Ubicación').selectOption('00000000-0000-4000-8000-000000000022');
  await actions.getByLabel('Cantidad (unidades)').fill('1');
  await actions.getByRole('button', { name: 'Reservar', exact: true }).click();
  await expect(
    panel.locator('td[data-label="Reservado"]').filter({ hasText: '1 u.' }),
  ).toBeVisible();
  await panel.getByRole('button', { name: 'Crear remito' }).click();
  const dispatch = page.getByRole('dialog', { name: 'Crear remito' });
  await dispatch.getByLabel('A entregar').fill('1');
  await dispatch.getByLabel('Cliente',{exact:true}).fill('Cliente Cobranzas');
  await page.getByRole('option',{name:/Cliente Cobranzas/}).click();
  await dispatch.getByLabel('Recibe').fill('Cliente');
  await dispatch.getByRole('button', { name: 'Emitir remito' }).click();
  await page
    .getByRole('dialog', { name: 'Detalle del remito' })
    .getByRole('button', { name: 'Cerrar', exact: true })
    .first()
    .click();
  await expect(
    panel.locator('td[data-label="Entregado"]').filter({ hasText: '1 u.' }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await panel
      .locator('.document-lines')
      .evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
  ).toBe(true);
  await page.setViewportSize({ width: 1280, height: 720 });
  await panel.getByText('Cancelar saldo pendiente').click();
  await panel.getByLabel('Motivo de cancelación').fill('Cliente cancela el resto');
  await panel.getByRole('button', { name: 'Cancelar pendiente' }).click();
  await expect(panel.getByText('Cancelado', { exact: false }).first()).toBeVisible();
  await openModule(page, 'Remitos de salida');
  await page
    .getByRole('row')
    .filter({ hasText: 'Cliente' })
    .first()
    .getByRole('button', { name: 'Ver e imprimir' })
    .click();
  const related = page.getByRole('dialog').locator('.related-documents');
  await related.getByText(/Pedido · PED/).click();
  await related.getByText(/Cotización · COT/).click();
  await expect(related.getByRole('cell', { name: 'Producto de prueba', exact: true })).toHaveCount(
    2,
  );
});

test('el remito deja saldo y solo el recibo de efectivo mueve la caja', async ({ page }) => {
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
  await openModule(page, 'Cotizaciones');
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await openModule(page, 'Pedidos de clientes');
  await panel.getByRole('button', { name: 'Nuevo pedido' }).click();
  await panel.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await panel.getByRole('button', { name: 'Guardar pedido' }).click();
  await panel.getByRole('button', { name: 'Confirmar pedido' }).click();
  await panel.getByRole('button', { name: 'Crear remito' }).click();
  const dispatch = page.getByRole('dialog', { name: 'Crear remito' });
  await dispatch.getByLabel('A entregar').fill('1');
  await dispatch.getByLabel('Cliente',{exact:true}).fill('Cliente Cobranzas');
  await page.getByRole('option',{name:/Cliente Cobranzas/}).click();
  await dispatch.getByLabel('Recibe').fill('Cliente');
  await dispatch.getByRole('button', { name: 'Emitir remito' }).click();
  await page
    .getByRole('dialog', { name: 'Detalle del remito' })
    .getByRole('button', { name: 'Cerrar', exact: true })
    .first()
    .click();
  await expect(
    panel.locator('td[data-label="Entregado"]').filter({ hasText: '1 u.' }),
  ).toBeVisible();
  const cash = await page.evaluate(async (id) => {
    const shift = (await (await fetch(`/api/v1/cash/current?terminalId=${id}`)).json()).value;
    return (await (await fetch(`/api/v1/cash/detail?shiftId=${shift.id}`)).json()).value;
  }, terminalId);
  expect(cash.expectedCashCents).toBe(10000);
  await openModule(page,'Cobranzas');
  await page.getByRole('row').filter({hasText:'Cliente Cobranzas'}).first().getByRole('button',{name:'Cobrar'}).click();
  const receipt=page.getByRole('dialog',{name:'Nuevo recibo'});
  await receipt.getByRole('combobox',{name:'Medio de cobro'}).selectOption('CASH');
  await receipt.getByRole('button',{name:'Registrar cobro'}).click();
  await expect(page.getByRole('dialog',{name:/REC /})).toContainText('Efectivo');
  const after=await page.evaluate(async(id)=>{
    const shift=(await(await fetch('/api/v1/cash/current?terminalId='+id)).json()).value;
    return (await(await fetch('/api/v1/cash/detail?shiftId='+shift.id)).json()).value;
  },terminalId);
  expect(after.expectedCashCents).toBe(20000);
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
  await openModule(page, 'Cotizaciones');
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await openModule(page, 'Pedidos de clientes');
  await panel.getByRole('button', { name: 'Nuevo pedido' }).click();
  await panel.getByLabel('Agregar producto').fill('Producto con lotes');
  await page.getByRole('option', { name: /Producto con lotes/ }).click();
  await panel.getByRole('button', { name: 'Guardar pedido' }).click();
  await panel.getByRole('button', { name: 'Confirmar pedido' }).click();
  await panel.getByText('Gestionar reserva de Producto con lotes').click();
  const actions = panel
    .locator('details')
    .filter({ hasText: 'Gestionar reserva de Producto con lotes' });
  await actions.getByLabel('Ubicación').selectOption('00000000-0000-4000-8000-000000000022');
  await actions.getByLabel('Cantidad (unidades)').fill('1');
  await actions
    .getByRole('combobox', { name: 'Lote', exact: true })
    .selectOption({ label: 'B-RESERVADO · vence 2099-02-01' });
  await actions.getByRole('button', { name: 'Reservar', exact: true }).click();
  await expect(
    panel.locator('td[data-label="Reservado"]').filter({ hasText: '1 u.' }),
  ).toBeVisible();
  await panel.getByRole('button', { name: 'Crear remito' }).click();
  const dispatch = page.getByRole('dialog', { name: 'Crear remito' });
  await dispatch.getByLabel('A entregar').fill('1');
  await dispatch.getByLabel('Cliente',{exact:true}).fill('Cliente Cobranzas');
  await page.getByRole('option',{name:/Cliente Cobranzas/}).click();
  await dispatch.getByLabel('Recibe').fill('Cliente');
  await dispatch.getByRole('button', { name: 'Emitir remito' }).click();
  await page
    .getByRole('dialog', { name: 'Detalle del remito' })
    .getByRole('button', { name: 'Cerrar', exact: true })
    .first()
    .click();
  await expect(
    panel.locator('td[data-label="Entregado"]').filter({ hasText: '1 u.' }),
  ).toBeVisible();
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

test('ORC reparte su saldo entre pedidos y conserva la referencia', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe2');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Órdenes de compra del cliente');
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const response = await fetch('/api/v1/customers', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
      body: JSON.stringify({ name: 'Cliente de orden' }),
    });
    if (!response.ok) throw Error('Alta de cliente');
  });
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await panel.getByRole('button', { name: 'Nueva orden' }).click();
  await panel.getByLabel('Número de OC del cliente').fill('OC-123');
  await panel.getByLabel('Cliente', { exact: true }).fill('Cliente de orden');
  await page.getByRole('option', { name: /Cliente de orden/ }).click();
  await panel.getByLabel('Agregar producto').fill('Producto de prueba');
  await page.getByRole('option', { name: /Producto de prueba/ }).click();
  await panel.getByLabel('Cantidad', { exact: true }).fill('16');
  await panel.getByText('Guardar orden', { exact: true }).click();
  await panel.getByRole('button', { name: 'Preparar pedido' }).click();
  await page.getByRole('dialog').getByLabel('Cantidad de Producto de prueba').fill('6');
  await page.getByRole('dialog').getByRole('button', { name: 'Generar pedido' }).click();
  await panel.getByText('Confirmar pedido', { exact: true }).click();
  await expect(panel.getByText('Confirmado', { exact: true }).first()).toBeVisible();
  await panel.getByRole('button', { name: 'ORC OC-123' }).click();
  await expect(panel.locator('td[data-label="Por asignar"]')).toContainText('10 u.');
  await panel.getByRole('button', { name: 'Preparar pedido' }).click();
  await page.getByRole('dialog').getByLabel('Cantidad de Producto de prueba').fill('10');
  await page.getByRole('dialog').getByRole('button', { name: 'Generar pedido' }).click();
  await panel.getByRole('button', { name: 'ORC OC-123' }).click();
  await expect(panel.getByRole('button', { name: /^PED / })).toHaveCount(2);
  await page.reload();
  await openModule(page, 'Órdenes de compra del cliente');
  await expect(panel.getByText('ORC OC-123')).toHaveCount(1);
  await panel.getByRole('searchbox').fill('ORC OC-123');
  await expect(panel.getByRole('row').filter({ hasText: 'ORC OC-123' })).toContainText('1.600,00');
});

test('un solo remito para varios artículos desde la cabecera del pedido', async ({
  page,
}, info) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe2');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Pedidos de clientes');
  const panel = page.getByRole('region', { name: 'Presupuestos y pedidos' });
  await panel.getByRole('button', { name: 'Nuevo pedido' }).click();
  for (const name of ['Producto de prueba', 'Caja de envío']) {
    await panel.getByLabel('Agregar producto').fill(name);
    await page.getByRole('option', { name: new RegExp(name) }).click();
  }
  await panel.getByRole('button', { name: 'Guardar pedido' }).click();
  await panel.getByRole('button', { name: 'Elegir origen' }).click();
  const origin = page.getByRole('dialog', { name: 'Origen del stock' });
  await origin.getByLabel('Aporta stock').first().selectOption({label:'Segunda unidad'});
  await origin.getByLabel('Entrega').first().selectOption('RDT');
  await origin.getByRole('button',{ name:'Usar este origen en todos' }).click();
  await origin.screenshot({path:info.outputPath('origen.png')});
  await page.setViewportSize({width:390,height:844});
  await origin.screenshot({path:info.outputPath('origen-movil.png')});
  expect(await origin.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await page.setViewportSize({width:1280,height:900});
  await origin.getByRole('button',{ name:'Guardar origen' }).click();
  await expect(panel.locator('.stock-origin')).toContainText('Pase con RDT');
  await panel.getByRole('button', { name: 'Confirmar pedido' }).click();
  await panel.locator('.document-meta').screenshot({ path: info.outputPath('cabecera.png') });
  await panel.getByRole('button', { name: 'Crear remito' }).click();
  const dialog = page.getByRole('dialog', { name: 'Crear remito' });
  await dialog.getByLabel('Recibe').fill('Cliente de prueba');
  const submit = dialog.getByRole('button', { name: 'Emitir remito' });
  await expect(submit).toBeDisabled();
  await dialog.getByLabel('Cliente',{exact:true}).fill('Cliente Cobranzas');
  await page.getByRole('option',{name:/Cliente Cobranzas/}).click();
  await dialog.getByLabel('A entregar Caja').fill('99');
  await expect(submit).toBeDisabled();
  await dialog.getByText('Todo lo pendiente').click();
  await expect(submit).toBeEnabled();
  await page.setViewportSize({ width: 1440, height: 940 });
  await dialog.screenshot({ path: info.outputPath('remitir.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await submit.click();
  await expect(page.locator('.delivery-note-print')).toContainText('Caja de envío');
  await expect(page.locator('.delivery-note-print')).toContainText('Producto de prueba');
  await page.getByRole('button',{name:/REE interno/}).click();
  await expect(page.locator('.delivery-note-print')).toContainText('Segunda unidad → Unidad principal');
  await expect(page.locator('.delivery-note-print')).toContainText('Caja de envío');
  await page.getByRole('button',{name:/^RDT /}).click();
  await expect(page.locator('.delivery-note-print')).toContainText('RDT interno');
});
