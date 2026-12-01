import { test, expect, type Page } from '@playwright/test';
import { openModule } from './navigation-helper';

async function login(page: Page, username = 'jefe') {
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill(username);
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeVisible();
}

test('finalizar cierre de facturas muestra pendientes antes de confirmar', async ({ page }) => {
  await login(page);
  await page.route('**/api/v1/settings/features', async (route) => {
    if (route.request().method() !== 'GET') throw new Error('No debe guardar con pendientes');
    const response = await route.fetch();
    const payload = await response.json();
    const feature = payload.value.features.find((item: { key: string }) => item.key === 'PURCHASE_INVOICING');
    Object.assign(feature, { enabled: false, mode: 'CLOSING', entitled: true, available: true });
    payload.value.enabled.PURCHASE_INVOICING = false;
    await route.fulfill({ response, json: payload });
  });
  await page.route('**/api/v1/settings/features/preview', (route) => route.fulfill({
    json: { ok: true, value: { dependencies: [], pending: [{ feature: 'PURCHASE_INVOICING', count: 2, description: 'Facturas pendientes de pago o conciliación' }] } },
  }));
  await openModule(page, 'Plan y agregados');
  await page.getByLabel('Buscar herramientas').fill('facturas de proveedores');
  const row = page.locator('.feature-row').filter({ hasText: 'Facturas de proveedores' });
  await row.getByRole('button', { name: 'Finalizar cierre' }).click();
  const dialog = page.getByRole('dialog', { name: 'Finalizar cierre de facturas' });
  await expect(dialog).toContainText('Facturas pendientes de pago o conciliación');
  await expect(dialog.getByRole('button', { name: 'Confirmar cierre' })).toBeDisabled();
});

test('finalizar cierre de facturas requiere confirmación y conserva revisión', async ({ page }) => {
  await login(page);
  let revision = 0;
  let saved = false;
  await page.route('**/api/v1/settings/features', async (route) => {
    if (route.request().method() === 'PUT') {
      const body = route.request().postDataJSON();
      expect(body.expectedRevision).toBe(revision);
      expect(body.modes.PURCHASE_INVOICING).toBe('OFF');
      saved = true;
      return route.fulfill({ json: { ok: true, value: {} } });
    }
    const response = await route.fetch();
    const payload = await response.json();
    revision = payload.value.revision;
    const feature = payload.value.features.find((item: { key: string }) => item.key === 'PURCHASE_INVOICING');
    Object.assign(feature, { enabled: false, mode: 'CLOSING', entitled: true, available: true });
    payload.value.enabled.PURCHASE_INVOICING = false;
    await route.fulfill({ response, json: payload });
  });
  await page.route('**/api/v1/settings/features/preview', (route) => route.fulfill({
    json: { ok: true, value: { dependencies: [], pending: [] } },
  }));
  await openModule(page, 'Plan y agregados');
  await page.getByLabel('Buscar herramientas').fill('facturas de proveedores');
  await page.locator('.feature-row').filter({ hasText: 'Facturas de proveedores' }).getByRole('button', { name: 'Finalizar cierre' }).click();
  const dialog = page.getByRole('dialog', { name: 'Finalizar cierre de facturas' });
  expect(saved).toBe(false);
  await dialog.getByRole('button', { name: 'Confirmar cierre' }).click();
  await expect(dialog).toBeHidden();
  expect(saved).toBe(true);
});
async function flags(page: Page, enabled: Record<string, boolean>) {
  await page.evaluate(async (enabled) => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const current = (await (await fetch('/api/v1/settings/features')).json()).value;
    const result = await (
      await fetch('/api/v1/settings/features', {
        method: 'PUT',
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify({ expectedRevision: current.revision, enabled }),
      })
    ).json();
    if (!result.ok) throw new Error(result.error.message);
  }, enabled);
}

for (const [code, label, entitled] of [
  ['NEGRA', 'Perla Negra', false],
  ['NACAR', 'Perla Nácar', false],
  ['DORADA', 'Perla Dorada', true],
] as const) {
  test(`el plan ${label} informa el acceso a presupuestos`, async ({ page }) => {
    await login(page);
    await page.route('**/api/v1/settings/features', async (route) => {
      const response = await route.fetch();
      const payload = await response.json();
      payload.value.plan = { code, label, revision: 1 };
      const feature = payload.value.features.find((item: { key: string }) => item.key === 'QUOTATIONS');
      feature.enabled = false;
      feature.entitled = entitled;
      feature.available = true;
      feature.minimumPlan = 'DORADA';
      payload.value.enabled.QUOTATIONS = false;
      await route.fulfill({ response, json: payload });
    });
    await openModule(page, 'Plan y agregados');
    await expect(page.getByText(label, { exact: true }).last()).toBeVisible();
    await page.getByLabel('Buscar herramientas').fill('presupuestos');
    const feature = page.locator('.feature-row').filter({ hasText: 'Presupuestos' });
    if (entitled) await expect(feature.getByRole('switch')).toBeEnabled();
    else {
      await expect(feature.getByRole('switch')).toBeDisabled();
      await expect(feature).toContainText('Incluida desde Perla Dorada');
    }
  });
}

test('el cierre de devoluciones advierte que descarta otros cambios', async ({ page }) => {
  await login(page);
  await page.route('**/api/v1/settings/features', async (route) => {
    const response = await route.fetch();
    const payload = await response.json();
    const feature = payload.value.features.find((item: { key: string }) => item.key === 'SUPPLIER_RETURNS');
    feature.enabled = true;
    feature.mode = 'ACTIVE';
    feature.entitled = true;
    feature.available = true;
    payload.value.enabled.SUPPLIER_RETURNS = true;
    await route.fulfill({ response, json: payload });
  });
  await page.route('**/api/v1/settings/features/preview', (route) => route.fulfill({
    json: { ok: true, value: { dependencies: [], pending: [{ feature: 'SUPPLIER_RETURNS', count: 1, description: 'Devolución pendiente' }] } },
  }));
  await openModule(page, 'Plan y agregados');
  await page.getByLabel('Buscar herramientas').fill('devoluciones a proveedores');
  await page.locator('.feature-row').filter({ hasText: 'Devoluciones a proveedores' }).getByRole('switch').click();
  await page.getByRole('button', { name: 'Aplicar cambios' }).click();
  await expect(page.getByRole('dialog', { name: 'Aplicar cambios' })).toContainText('descarta los demás cambios sin guardar');
});

test('Plan y agregados tiene acceso propio y explica las funciones fuera del plan', async ({ page }) => {
  await login(page);
  await page.route('**/api/v1/settings/features', async (route) => {
    const response = await route.fetch();
    const payload = await response.json();
    payload.value.plan = { code: 'NEGRA', label: 'Perla Negra', revision: 1 };
    const feature = payload.value.features.find((item: { key: string }) => item.key === 'QUOTATIONS');
    if (!feature) throw new Error('Falta la función de presupuestos');
    feature.enabled = false;
    feature.entitled = false;
    feature.available = true;
    feature.minimumPlan = 'DORADA';
    payload.value.enabled.QUOTATIONS = false;
    const pending = payload.value.features.find((item: { key: string }) => item.key === 'SUPPLIER_RETURNS');
    pending.enabled = false;
    pending.mode = 'CLOSING';
    pending.entitled = true;
    pending.available = true;
    payload.value.enabled.SUPPLIER_RETURNS = false;
    await route.fulfill({ response, json: payload });
  });
  await openModule(page, 'Plan y agregados');
  await expect(page.getByRole('heading', { name: 'Plan y agregados', exact: true }).first()).toBeVisible();
  await expect(page.getByText('Perla Negra', { exact: true }).last()).toBeVisible();
  await page.getByLabel('Buscar herramientas').fill('presupuestos');
  const row = page.locator('.feature-row').filter({ hasText: 'Presupuestos' });
  await expect(row).toContainText('Incluida desde Perla Dorada');
  await expect(row.getByRole('switch')).toBeDisabled();
  await page.getByRole('button', { name: 'Comparar planes' }).click();
  await expect(page.getByRole('dialog', { name: 'Planes de Perla' })).toContainText('facturación fiscal no está disponible');
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar' }).last().click();
  await page.getByLabel('Buscar herramientas').fill('devoluciones a proveedores');
  const closing = page.locator('.feature-row').filter({ hasText: 'Devoluciones a proveedores' });
  await expect(closing).toContainText('En cierre');
  await expect(closing.getByRole('button', { name: 'Finalizar cierre' })).toBeVisible();
  await page.getByRole('button', { name: 'En uso', exact: true }).click();
  await expect(closing).toBeVisible();
  await page.getByRole('button', { name: 'Disponibles', exact: true }).click();
  await expect(closing).toHaveCount(0);
});

test('plan y navegación se pueden usar al rotar una tablet', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await login(page);
  await page.getByRole('button', { name: 'Expandir menú', exact: true }).click();
  await openModule(page, 'Plan y agregados');
  const search = page.getByLabel('Buscar herramientas');
  await expect(search).toBeVisible();
  await search.fill('presupuestos');
  await expect(page.locator('.feature-row').filter({ hasText: 'Presupuestos' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(search).toHaveValue('presupuestos');
  await expect(page.locator('.feature-row').filter({ hasText: 'Presupuestos' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('al vencer la sesión oculta inmediatamente los datos mientras consulta el estado', async ({ page }) => {
  await login(page);
  await page.route('**/api/v1/auth/session', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.fulfill({ json: { ok: true, value: { initialized: true, user: null } } });
  });
  await page.evaluate(() => window.dispatchEvent(new Event('bocha-session-expired')));
  await expect(page.getByLabel('Usuario', { exact: true })).toBeVisible({ timeout: 1000 });
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toHaveCount(0);
});

test('cambiar de dueño a vendedor no conserva el espacio ni la navegación anterior', async ({ page }) => {
  await login(page);
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const response = await fetch('/api/v1/users', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
      body: JSON.stringify({ username: 'cajacache', name: 'Vendedor Cache', role: 'SELLER', active: true, password: 'Prueba-Web-Bocha-2026!' }),
    });
    if (!(await response.json()).ok) throw new Error('No se pudo crear el vendedor');
  });
  await openModule(page, 'Productos');
  await expect(page.locator('.app-shell')).toHaveAttribute('data-module', 'Productos');
  await page.getByRole('button', { name: 'Mi cuenta', exact: true }).click();
  await page.getByRole('button', { name: 'Cerrar sesión', exact: true }).click();
  await page.getByLabel('Usuario', { exact: true }).fill('cajacache');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.locator('.app-shell')).toHaveAttribute('data-module', 'Caja');
  await expect(page.getByRole('navigation', { name: 'Módulos' }).getByRole('button', { name: 'Productos', exact: true })).toHaveCount(0);
});

test('sidebar reorganizado: Inicio directo, categorías cerradas, subopciones y teclado', async ({
  page,
}, testInfo) => {
  await page.addInitScript(() => localStorage.setItem('bocha-sidebar-collapsed', 'true'));
  await login(page);
  const nav = page.getByRole('navigation', { name: 'Módulos' });
  await expect(page.locator('.app-shell')).not.toHaveClass(/sidebar-collapsed/);
  await expect(nav.getByRole('button', { name: /^Desplegar sección/ })).toHaveCount(4);
  await expect(nav.getByRole('button', { name: 'Inicio', exact: true })).toBeVisible();
  await expect(nav.locator('.nav-item')).toHaveCount(1);
  await expect(nav.locator('.sidebar-subitem')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('sidebar-initial.png') });
  await openModule(page, 'Caja');
  await openModule(page, 'Productos');
  const catalog = nav.getByRole('button', { name: 'Productos: Catálogo', exact: true });
  await expect(catalog).toHaveAttribute('aria-current', 'page');
  const close = nav.getByRole('button', { name: 'Ocultar opciones de Productos', exact: true });
  await close.focus();
  await close.press('Enter');
  await expect(catalog).toHaveCount(0);
  await expect(nav.getByRole('button', { name: 'Productos', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  const expand = nav.getByRole('button', { name: 'Mostrar opciones de Productos', exact: true });
  await expand.focus();
  await expand.press('Enter');
  await nav.getByRole('button', { name: 'Productos: Revisión', exact: true }).click();
  await expect(page.locator('.app-shell')).toHaveAttribute('data-module', 'Revisión');
  await nav.getByRole('button', { name: 'Colapsar sección Mercadería', exact: true }).click();
  await expect(
    nav.getByRole('button', { name: 'Desplegar sección Mercadería', exact: true }),
  ).toContainText('Productos · Revisión');
  await page.getByRole('button', { name: 'Colapsar menú', exact: true }).click();
  await expect(nav.getByRole('button', { name: /^Abrir sección/ })).toHaveCount(4);
  await nav.getByRole('button', { name: 'Abrir sección Ventas y caja', exact: true }).click();
  await expect(page.locator('.app-shell')).not.toHaveClass(/sidebar-collapsed/);
  await nav.getByRole('button', { name: 'Turnos', exact: true }).click();
  await nav.getByRole('button', { name: 'Turnos: Diferencias de caja', exact: true }).click();
  await expect(page.locator('.app-shell')).toHaveAttribute('data-module', 'Controles');
  await openModule(page, 'Usuarios');
  await expect(nav.getByRole('button', { name: 'Usuarios', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.getByRole('button', { name: 'Copias de seguridad', exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('sidebar-desktop.png') });
  await page.reload();
  await expect(nav.getByRole('button', { name: /^Desplegar sección/ })).toHaveCount(4);
  await expect(nav.locator('.sidebar-subitem')).toHaveCount(0);
});

test('Stock agrupa reposición y pedidos sin mezclarlos con la recepción de compras', async ({
  page,
}) => {
  await login(page);
  await flags(page, { STOCK_CONTROL: true, SUPPLIERS_PURCHASES: true, REPLENISHMENT: true });
  await page.reload();
  await openModule(page, 'Stock');
  const nav = page.getByRole('navigation', { name: 'Módulos' });
  await expect(
    nav.getByRole('button', { name: 'Stock: Existencias', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('button', { name: 'Stock: Pedidos a proveedores', exact: true }).click();
  await expect(
    nav.getByRole('button', { name: 'Stock: Pedidos a proveedores', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Descargar pedidos', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Órdenes de compra' })).toBeVisible();
  await expect(page.getByText('Todavía no hay órdenes de compra.', { exact: false })).toBeVisible();
  await openModule(page, 'Compras');
  await expect(nav.getByRole('button', { name: 'Compras: Recibir', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await nav.getByRole('button', { name: 'Compras: Proveedores', exact: true }).click();
  await expect(page.locator('.app-shell')).toHaveAttribute('data-module', 'Proveedores');
});

test('módulos opcionales y vendedor sin enlaces de administración; caja no depende de Stock', async ({
  page,
  browser,
}) => {
  await login(page);
  await flags(page, {
    STOCK_CONTROL: false,
    LOTS: false,
    LOCATIONS_TRANSFERS: false,
    REPLENISHMENT: false,
    PREPARED_ORDERS: true,
    DELIVERY_NOTES_INTERNAL: false,
  });
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const result = await (
      await fetch('/api/v1/users', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        body: JSON.stringify({
          username: 'sidebarvendedor',
          name: 'Vendedor',
          role: 'SELLER',
          active: true,
          password: 'Prueba-Web-Bocha-2026!',
        }),
      })
    ).json();
    if (!result.ok) throw new Error(result.error.message);
  });
  await page.reload();
  await openModule(page, 'Turnos');
  const nav = page.getByRole('navigation', { name: 'Módulos' });
  await expect(
    nav.getByRole('button', { name: 'Turnos: Diferencias de caja', exact: true }),
  ).toBeVisible();
  await nav.getByRole('button', { name: 'Turnos: Diferencias de caja', exact: true }).click();
  await expect(page.locator('.app-shell')).toHaveAttribute('data-module', 'Controles');
  const context = await browser.newContext();
  const seller = await context.newPage();
  try {
    await login(seller, 'sidebarvendedor');
    const sellerNav = seller.getByRole('navigation', { name: 'Módulos' });
    await expect(sellerNav.getByRole('button', { name: /^Desplegar sección/ })).toHaveCount(1);
    await expect(sellerNav.getByRole('button', { name: 'Inicio', exact: true })).toHaveCount(0);
    await openModule(seller, 'Órdenes');
    await expect(
      seller.getByRole('heading', { name: 'Órdenes para caja', exact: true }),
    ).toBeVisible();
    await expect(sellerNav.getByRole('button', { name: 'Caja', exact: true })).toBeVisible();
    await expect(sellerNav.getByRole('button', { name: 'Usuarios', exact: true })).toHaveCount(0);
    await expect(sellerNav.getByRole('button', { name: 'Remitos', exact: true })).toHaveCount(0);
    await flags(page, { PREPARED_ORDERS: false });
    await seller.reload();
    await openModule(seller, 'Caja');
    await expect(
      sellerNav.getByRole('button', { name: 'Órdenes para caja', exact: true }),
    ).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('subcategorías en móvil: expandir no navega y elegir una tarea cierra el menú', async ({
  page,
}, testInfo) => {
  await login(page);
  await flags(page, { STOCK_CONTROL: true });
  await page.reload();
  await page.setViewportSize({ width: 390, height: 844 });
  const nav = page.getByRole('navigation', { name: 'Módulos' });
  await page.getByRole('button', { name: 'Expandir menú', exact: true }).click();
  await nav.getByRole('button', { name: 'Desplegar sección Mercadería', exact: true }).click();
  await nav.getByRole('button', { name: 'Mostrar opciones de Stock', exact: true }).click();
  await expect(nav).toBeVisible();
  await expect(page.locator('.app-shell')).toHaveAttribute('data-module', 'Inicio');
  await page.screenshot({ path: testInfo.outputPath('sidebar-mobile.png') });
  await nav.getByRole('button', { name: 'Stock: Conteos', exact: true }).click();
  await expect(nav).not.toBeVisible();
  await expect(page.locator('.app-shell')).toHaveAttribute('data-module', 'Controles');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Expandir menú', exact: true }).click();
  await expect(nav.getByRole('button', { name: 'Stock: Conteos', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.keyboard.press('Escape');
  await expect(nav).not.toBeVisible();
});
