import { expect, test } from '@playwright/test';
import { openModule } from './navigation-helper';

test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true });

test('cobro y pago parcial de cuentas en tablet', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/');
  await page.getByLabel('Usuario', { exact: true }).fill('jefe');
  await page.getByLabel('Contraseña', { exact: true }).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).tap();
  await expect(page.getByRole('navigation', { name: 'Módulos' })).toBeAttached();
  await page.evaluate(async () => {
    const session = (await (await fetch('/api/v1/auth/session')).json()).value;
    const call = async (path: string, body: unknown, method = 'POST') => {
      const response = await fetch('/api/v1' + path, { method, headers: {
        'content-type': 'application/json', 'x-csrf-token': session.csrfToken,
      }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!result.ok) throw new Error(path + ': ' + JSON.stringify(result.error));
      return result.value;
    };
    const features = (await (await fetch('/api/v1/settings/features')).json()).value;
    await call('/settings/features', { expectedRevision: features.revision,
      enabled: { CUSTOMERS: true, CUSTOMER_CREDIT: true, SUPPLIERS_PURCHASES: true, SUPPLIER_ACCOUNTS: true } }, 'PUT');
    const customer = await call('/customers', { name: 'Cliente tablet cuentas' });
    await call('/customers/credit', { customerId: customer.id, expectedRevision: customer.revision,
      creditEnabled: true, creditLimitCents: 500000 });
    const supplier = await call('/suppliers', { name: 'Proveedor tablet cuentas' });
    const terminal = await call('/terminals', { name: 'Caja tablet cuentas', active: true });
    await call('/auth/terminal', { terminalId: terminal.id });
    await call('/cash/open', { terminalId: terminal.id, openingCashCents: 0, operationKey: crypto.randomUUID() });
    const product = await call('/products', { sku: 'TABLET-CUENTAS', name: 'Producto tablet cuentas',
      barcode: null, category: null, saleUnit: 'UNIT', priceCents: 100000,
      active: true, trackStock: false, minStockBase: 0 });
    await call('/sales', { checkoutKey: crypto.randomUUID(), lines: [{ lineId: crypto.randomUUID(),
      productId: product.id, quantityBase: 1, expectedProductRevision: product.revision,
      expectedPriceCents: product.priceCents }], discount: { type: 'NONE' }, customerId: customer.id,
      onAccountCents: 100000, payments: [] });
    await call('/purchases', { receiptKey: crypto.randomUUID(), supplierId: supplier.id,
      businessDate: new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date()),
      lines: [{ lineId: crypto.randomUUID(), productId: product.id, quantityBase: 1,
        unitCostCents: 100000, expectedProductRevision: product.revision }] });
  });
  await page.reload();
  await page.getByRole('button', { name: 'Expandir menú', exact: true }).tap();
  await openModule(page, 'Clientes');
  const customerRow = page.locator('.customer-list article').filter({ hasText: 'Cliente tablet cuentas' });
  await customerRow.getByRole('button', { name: 'Ver cuenta' }).tap();
  const customerAccount = page.getByRole('dialog', { name: 'Cliente tablet cuentas' });
  await expect(customerAccount).toContainText('1.000');
  await customerAccount.getByLabel('Importe', { exact: true }).fill('400');
  await page.setViewportSize({ width: 1024, height: 768 });
  await customerAccount.getByRole('button', { name: 'Confirmar cobro' }).tap();
  await expect(customerAccount).toContainText('600');
  await customerAccount.getByRole('button', { name: 'Cerrar', exact: true }).tap();
  await openModule(page, 'Proveedores');
  const supplierRow = page.locator('.supplier-card').filter({ hasText: 'Proveedor tablet cuentas' });
  await supplierRow.getByRole('button', { name: /Saldo/ }).tap();
  const supplierAccount = page.getByRole('dialog');
  await expect(supplierAccount).toContainText('1.000');
  await supplierAccount.getByRole('button', { name: 'Registrar pago' }).tap();
  await supplierAccount.getByLabel('Importe', { exact: true }).fill('400');
  await page.setViewportSize({ width: 768, height: 1024 });
  await supplierAccount.getByRole('button', { name: 'Confirmar pago' }).tap();
  await expect(supplierAccount).toContainText('600');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
