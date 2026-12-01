import { test, expect } from '@playwright/test';
import { openModule } from './navigation-helper';
import ExcelJS from 'exceljs';
import { randomUUID } from 'node:crypto';

test('perfil B: cadencia independiente de caja durante importación completa', async ({ page }) => {
  test.skip(process.env.PERLA_OPENING_RATE_BENCH !== '1', 'Benchmark optativo aislado');
  test.setTimeout(300000);
  const origin = `http://localhost:${process.env.PERLA_OPENING_TEST_PORT ?? '19451'}`;
  const login = await page.request.post('/api/v1/auth/login', {
    headers: { Origin: origin },
    data: { username: 'benchmark', password: 'Benchmark-Only-2026!' },
  });
  expect(login.ok()).toBeTruthy();
  const {
    value: { csrfToken },
  } = await login.json();
  const headers = { Origin: origin, 'x-csrf-token': csrfToken };
  const post = async (path: string, data: unknown) => {
    const response = await page.request.post(`/api/v1${path}`, { headers, data });
    const body = await response.json();
    expect(body, `${path}: ${JSON.stringify(body)}`).toMatchObject({ ok: true });
    return body.value;
  };
  const terminal = await post('/terminals', { name: `Caja tasa ${randomUUID()}`, active: true });
  await post('/auth/terminal', { terminalId: terminal.id });
  await post('/cash/open', {
    terminalId: terminal.id,
    openingCashCents: 0,
    operationKey: randomUUID(),
  });
  const product = await post('/products', {
    sku: `RATE-${randomUUID()}`,
    name: 'Producto prueba tasa',
    barcode: null,
    category: null,
    saleUnit: 'UNIT',
    priceCents: 1000,
    active: true,
    trackStock: true,
    minStockBase: 0,
  });
  const stock = await post('/stock/opening', {
    productId: product.id,
    countedBase: 1000,
    expectedRevision: 0,
    expectedProductRevision: product.revision,
    operationKey: randomUUID(),
    reason: 'Prueba de carga',
  });
  const sale = async () => {
    const start = performance.now();
    await post('/sales', {
      checkoutKey: randomUUID(),
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 1,
          expectedProductRevision: stock.productRevision,
          expectedPriceCents: 1000,
        },
      ],
      discount: { type: 'NONE' },
      payments: [{ method: 'DEBIT', amountCents: 1000 }],
    });
    return performance.now() - start;
  };
  for (let i = 0; i < 20; i++) await sale();
  const baseline: number[] = [];
  for (let i = 0; i < 200; i++) baseline.push(await sale());
  const parties: Record<string, string> = {};
  const lines = ['id,nombre,tipo,importe'];
  for (let i = 1; i <= 25000; i++) {
    const suffix = String(i).padStart(12, '0');
    parties[suffix] = `00000000-0000-4000-8000-${suffix}`;
    lines.push(`${suffix},Importación ${suffix},COBRAR,1`);
  }
  const preview = await post('/openings/import/preview', {
    contentBase64: Buffer.from(lines.join('\n')).toString('base64'),
    mapping: { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' },
  });
  const pause = Number(process.env.PERLA_OPENING_BENCH_PAUSE_MS ?? 0);
  let done = false;
  let batches = 0;
  let total = 0;
  const concurrent: number[] = [];
  const started = performance.now();
  const importing = (async () => {
    let first = true;
    let result: { applied: number; complete: boolean };
    do {
      result = await post('/openings/import/commit', {
        token: preview.token,
        sourceName: 'rate.csv',
        businessDate: '2026-10-01',
        ...(first ? { parties } : {}),
      });
      first = false;
      batches++;
      total = result.applied;
      if (!result.complete && pause > 0) await new Promise((resolve) => setTimeout(resolve, pause));
    } while (!result.complete);
    done = true;
  })();
  const selling = (async () => {
    while (!done && concurrent.length < 500) {
      concurrent.push(await sale());
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  })();
  await Promise.all([importing, selling]);
  const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * 0.95) - 1]!;
  console.log(
    `Cadencia independiente: pausa ${pause} ms, ${total} saldos, ${batches} lotes, ${(performance.now() - started).toFixed(0)} ms; venta base p95 ${p95(baseline).toFixed(1)} ms (${baseline.length}), simultánea ${p95(concurrent).toFixed(1)} ms (${concurrent.length}).`,
  );
  expect(total).toBe(25000);
});

test('perfil B: venta durante importación por lotes', async ({ page }) => {
  test.skip(!process.env.PERLA_OPENING_BENCH_DB, 'Requiere fixture de benchmark aislado');
  test.setTimeout(300000);
  await page.goto('/');
  const origin = `http://localhost:${process.env.PERLA_OPENING_TEST_PORT ?? '19451'}`;
  const login = await page.request.post('/api/v1/auth/login', {
    headers: { Origin: origin },
    data: { username: 'benchmark', password: 'Benchmark-Only-2026!' },
  });
  expect(login.ok()).toBeTruthy();
  const {
    value: { csrfToken },
  } = await login.json();
  const headers = { Origin: origin, 'x-csrf-token': csrfToken };
  const post = async (path: string, data: unknown) => {
    const response = await page.request.post(`/api/v1${path}`, { headers, data });
    const body = await response.json();
    expect(body, `${path}: ${JSON.stringify(body)}`).toMatchObject({ ok: true });
    return body.value;
  };
  const terminal = await post('/terminals', {
    name: `Caja importación ${randomUUID()}`,
    active: true,
  });
  await post('/auth/terminal', { terminalId: terminal.id });
  await post('/cash/open', {
    terminalId: terminal.id,
    openingCashCents: 0,
    operationKey: randomUUID(),
  });
  const product = await post('/products', {
    sku: `IMPORT-${randomUUID()}`,
    name: 'Producto de prueba',
    barcode: null,
    category: null,
    saleUnit: 'UNIT',
    priceCents: 1000,
    active: true,
    trackStock: true,
    minStockBase: 0,
  });
  const opening = await post('/stock/opening', {
    productId: product.id,
    countedBase: 1000,
    expectedRevision: 0,
    expectedProductRevision: product.revision,
    operationKey: randomUUID(),
    reason: 'Prueba de carga',
  });
  const sale = async () => {
    const started = performance.now();
    await post('/sales', {
      checkoutKey: randomUUID(),
      lines: [
        {
          lineId: randomUUID(),
          productId: product.id,
          quantityBase: 1,
          expectedProductRevision: opening.productRevision,
          expectedPriceCents: 1000,
        },
      ],
      discount: { type: 'NONE' },
      payments: [{ method: 'DEBIT', amountCents: 1000 }],
    });
    return performance.now() - started;
  };
  const full = process.env.PERLA_OPENING_BENCH_FULL === '1';
  const baseline: number[] = [];
  if (full) for (let i = 0; i < 20; i++) await sale();
  for (let i = 0; i < (full ? 200 : 5); i++) baseline.push(await sale());
  const parties: Record<string, string> = {};
  for (let i = 1; i <= (full ? 25000 : 2501); i++) {
    const suffix = String(i).padStart(12, '0');
    parties[suffix] = `00000000-0000-4000-8000-${suffix}`;
  }
  const concurrent: number[] = [];
  let round = 0;
  do {
    const lines = ['id,nombre,tipo,importe'];
    for (const suffix of Object.keys(parties))
      lines.push(`${suffix},Importación ${suffix} ronda ${round},COBRAR,1`);
    const preview = await post('/openings/import/preview', {
      contentBase64: Buffer.from(lines.join('\n')).toString('base64'),
      mapping: { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' },
    });
    const input = {
      token: preview.token,
      sourceName: `carga-${round}.csv`,
      businessDate: '2026-10-01',
      parties,
    };
    let result: { applied: number; complete: boolean };
    let first = true;
    do {
      const [batch, duration] = await Promise.all([
        post('/openings/import/commit', first ? input : { ...input, parties: undefined }),
        sale(),
      ]);
      first = false;
      concurrent.push(duration);
      result = batch;
    } while (!result.complete && (!full || concurrent.length < 200));
    round++;
  } while (full && concurrent.length < 200);
  const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * 0.95) - 1]!;
  console.log(
    `Venta HTTP local en perfil B: ${baseline.length} sin importación, p95 ${p95(baseline).toFixed(1)} ms; ${concurrent.length} con lote simultáneo, p95 ${p95(concurrent).toFixed(1)} ms.`,
  );
});

test('importa más de 500 saldos por HTTP y recupera el resultado sin duplicar', async ({
  page,
}) => {
  await page.goto('/');
  const login = await page.request.post('/api/v1/auth/login', {
    data: { username: 'jefe', password: 'Prueba-Web-Bocha-2026!' },
    headers: { Origin: 'http://localhost:19451' },
  });
  expect(login.ok()).toBeTruthy();
  const {
    value: { csrfToken },
  } = await login.json();
  const lines = ['id,nombre,tipo,importe'];
  const parties: Record<string, string> = {};
  for (let i = 1; i <= 501; i++) {
    const suffix = String(i).padStart(12, '0');
    lines.push(`${suffix},Importación ${suffix},COBRAR,1`);
    parties[suffix] = `00000000-0000-4000-8000-${suffix}`;
  }
  const headers = { Origin: 'http://localhost:19451', 'x-csrf-token': csrfToken };
  const preview = await page.request.post('/api/v1/openings/import/preview', {
    headers,
    data: {
      contentBase64: Buffer.from(lines.join('\n')).toString('base64'),
      mapping: { externalId: 'id', name: 'nombre', direction: 'tipo', amount: 'importe' },
    },
  });
  expect(preview.ok()).toBeTruthy();
  const { value } = await preview.json();
  const input = {
    token: value.token,
    sourceName: 'lotes.csv',
    businessDate: '2026-10-01',
    parties,
  };
  const commit = async () => {
    const response = await page.request.post('/api/v1/openings/import/commit', {
      headers,
      data: input,
    });
    expect(response.ok()).toBeTruthy();
    return (await response.json()).value;
  };
  const [first, ...searches] = await Promise.all([
    commit(),
    ...Array.from({ length: 5 }, async () => {
      const started = performance.now();
      const response = await page.request.get('/api/v1/products?query=prueba&limit=10');
      expect(response.ok()).toBeTruthy();
      return performance.now() - started;
    }),
  ]);
  console.log(
    `Búsquedas durante primer lote (ms): ${searches.map((ms) => ms.toFixed(1)).join(', ')}`,
  );
  expect(first).toMatchObject({ applied: 500, complete: false });
  expect(await commit()).toMatchObject({ applied: 501, complete: true });
  expect(await commit()).toMatchObject({ applied: 501, alreadyApplied: true });
});

test('aplica y revierte un saldo inicial del proveedor', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Importar saldos', exact: true }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'proveedor.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'id,nombre,tipo,importe\nprov1,Proveedor prueba,PAGAR,90\nprov1,Proveedor prueba,CREDITO_PROVEEDOR,60\n',
    ),
  });
  await page.getByRole('button', { name: 'Revisar archivo' }).click();
  await page.getByRole('button', { name: 'Buscar tercero' }).first().click();
  await page.getByLabel('Tercero de la fila 2').selectOption({ label: 'Proveedor prueba' });
  await page.getByRole('button', { name: 'Buscar tercero' }).last().click();
  await page.getByLabel('Tercero de la fila 3').selectOption({ label: 'Proveedor prueba' });
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('Importación completada: 2 saldos.')).toBeVisible();
  await openModule(page, 'Compras');
  await openModule(page, 'Proveedores');
  await page.getByRole('button', { name: /Cuenta de Proveedor prueba/ }).click();
  const panel = page.getByRole('region', { name: 'Aplicar saldos iniciales' });
  await panel.getByLabel('Saldo a favor').selectOption({ index: 1 });
  await panel.getByLabel('Deuda').selectOption({ index: 1 });
  await panel.getByLabel('Importe').fill('20');
  await panel.getByRole('button', { name: 'Aplicar saldo' }).click();
  await expect(panel.getByText('Aplicada', { exact: false })).toBeVisible();
  await panel.getByLabel('Motivo de reversión').fill('Error de aplicación');
  await panel.getByRole('button', { name: 'Revertir aplicación' }).click();
  await expect(panel.getByText('Revertida: Error de aplicación', { exact: false })).toBeVisible();
});

test('aplica y revierte un saldo inicial a favor desde la cuenta del cliente', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Importar saldos', exact: true }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'credito.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'id,nombre,tipo,importe\ncredit1,Cliente 001,COBRAR,40\ncredit1,Cliente 001,CREDITO_CLIENTE,30\n',
    ),
  });
  await page.getByRole('button', { name: 'Revisar archivo' }).click();
  await page.getByRole('button', { name: 'Buscar tercero' }).first().click();
  await page.getByLabel('Tercero de la fila 2').selectOption({ label: 'Cliente 001' });
  await page.getByRole('button', { name: 'Buscar tercero' }).last().click();
  await page.getByLabel('Tercero de la fila 3').selectOption({ label: 'Cliente 001' });
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('Importación completada: 2 saldos.')).toBeVisible();
  await openModule(page, 'Clientes');
  await page
    .locator('article')
    .filter({ hasText: 'Cliente 001' })
    .getByRole('button', { name: 'Ver cuenta' })
    .click();
  const panel = page.getByRole('region', { name: 'Aplicar saldos iniciales' });
  await panel.getByLabel('Saldo a favor').selectOption({ index: 1 });
  await panel.getByLabel('Deuda').selectOption({ index: 1 });
  await panel.getByLabel('Importe').fill('20');
  await panel.getByRole('button', { name: 'Aplicar saldo' }).click();
  await expect(panel.getByText('Aplicada', { exact: false })).toBeVisible();
  await panel.getByLabel('Motivo de reversión').fill('Error de aplicación');
  await panel.getByRole('button', { name: 'Revertir aplicación' }).click();
  await expect(panel.getByText('Revertida: Error de aplicación', { exact: false })).toBeVisible();
});

test('importa un XLSX conservando el identificador textual', async ({ page }) => {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Datos');
  sheet.addRow(['codigo', 'nombre', 'tipo']);
  sheet.addRow(['0005', 'Cliente Excel', 'CLIENTE']);
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Importar terceros' }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'terceros.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from(await wb.xlsx.writeBuffer()),
  });
  await page.getByRole('button', { name: 'Revisar archivo' }).click();
  await expect(page.getByText('Cliente Excel')).toBeVisible();
  await page.getByLabel('Acción para fila 2').selectOption('__CREATE__');
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('Importación completada: 1 filas.')).toBeVisible();
});

test('importa saldos XLSX y conserva el identificador textual', async ({ page }) => {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Saldos');
  sheet.addRow(['id', 'nombre', 'tipo', 'importe']);
  sheet.addRow(['0008', 'Cliente 001', 'COBRAR', 250.5]);
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Importar saldos', exact: true }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'saldos.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from(await wb.xlsx.writeBuffer()),
  });
  await page.getByRole('button', { name: 'Revisar archivo' }).click();
  await expect(page.getByText('Cliente 001', { exact: false })).toBeVisible();
  await expect(page.getByText('0008', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Buscar tercero' }).click();
  await page.getByLabel('Tercero de la fila 2').selectOption({ label: 'Cliente 001' });
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('Importación completada: 1 saldos.')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('Importación ya registrada: 1 saldos.')).toBeVisible();
});

test('importa un tercero de forma explícita y el reintento no lo duplica', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Importar terceros', exact: true }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'terceros.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('codigo,nombre,tipo\n001,Cliente importado,CLIENTE\n'),
  });
  await page.getByRole('button', { name: 'Revisar archivo' }).click();
  await expect(page.getByText('Cliente importado')).toBeVisible();
  await page.getByLabel('Acción para fila 2').selectOption('__CREATE__');
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('Importación completada: 1 filas.')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('Importación ya registrada: 1 filas.')).toBeVisible();
});

test('importa una apertura vinculada y conserva la idempotencia', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await openModule(page, 'Configuración');
  await page.getByRole('tab', { name: 'Importar saldos', exact: true }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'apertura.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('id,nombre,tipo,importe\n001,Cliente 001,COBRAR,1234.50\n'),
  });
  await page.getByRole('button', { name: 'Revisar archivo' }).click();
  await expect(page.getByText('Cliente 001', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Buscar tercero' }).click();
  await page.getByLabel('Tercero de la fila 2').selectOption({ label: 'Cliente 001' });
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('Importación completada: 1 saldos.')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('Importación ya registrada: 1 saldos.')).toBeVisible();
  await openModule(page, 'Cobros y pagos');
  const opening = page
    .locator('article')
    .filter({ hasText: 'Cliente 001' })
    .filter({ hasText: '1.234,50' });
  await expect(opening).toContainText('Saldo inicial');
  await expect(opening).toContainText('1.234,50');
  await opening.getByRole('button', { name: 'Registrar cobro' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Importe').fill('234,50');
  await dialog.getByRole('button', { name: 'Confirmar cobro' }).click();
  await expect(
    page.locator('article').filter({ hasText: 'Cliente 001' }).filter({ hasText: '1.000,00' }),
  ).toBeVisible();
});
