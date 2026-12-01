import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { Application } from '../../src/worker/application';
import { FeatureService } from '../../src/worker/features/service';

test('instalación normal activa bloques y permite operaciones por Application sin configurar SQL', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const grant = auth.bootstrap({ name: 'Dueña', username: 'jefe', password: 'Prueba-Perla-2026!' });
    const app = new Application(db, auth);
    const features = new FeatureService(db);
    const status = features.status();
    const enabled = {
      CUSTOMERS: true, CUSTOMER_CREDIT: true, SUPPLIERS_PURCHASES: true, SUPPLIER_ACCOUNTS: true,
      STOCK_CONTROL: true, DELIVERY_NOTES_SALES: true, MONTHLY_DASHBOARD: true,
      QUOTATIONS: true, CUSTOMER_ORDERS: true, STOCK_RESERVATIONS: true, PARTIAL_DELIVERIES: true,
      CUSTOMER_ADVANCES: true, SUPPLIER_ADVANCES: true, PRODUCT_PRESENTATIONS: true,
      CUSTOMER_PRICE_LISTS: true, PAYMENT_TERMS: true, MANUAL_TREASURY: true, PERIOD_LOCKS: true,
      OPENING_IMPORTS: true, SUPPLIER_RETURNS: true,
    };
    const activated = features.change({ expectedRevision: status.revision, enabled }, grant.user);
    for (const key of Object.keys(enabled)) expect(activated.enabled[key as keyof typeof activated.enabled]).toBe(true);
    const product = app.dispatch('products.save', {
      sku: 'NORMAL-1', barcode: null, name: 'Artículo', category: null, saleUnit: 'UNIT',
      priceCents: 100, active: true, trackStock: false, minStockBase: 0,
    }, grant.sessionToken) as { id: string };
    const quote = app.dispatch('commercialQuotes.create', {
      operationKey: randomUUID(), customerId: null, validUntil: '2099-12-31',
      lines: [{ productId: product.id, quantityBase: 2, unitPriceCents: 100 }],
    }, grant.sessionToken) as { id: string };
    expect(quote.id).toBeTruthy();
    expect(app.dispatch('commercialQuotes.detail', { id: quote.id }, grant.sessionToken)).toMatchObject({ document: { id: quote.id } });
    expect(() => app.dispatch('presentations.save', {
      productId: product.id, name: 'Caja de 6', barcode: null, factorBase: 6, priceCents: 550, active: true,
    }, grant.sessionToken)).not.toThrow();
    expect(() => app.dispatch('priceLists.save', { name: 'Mayorista', active: true, validFrom: null,
      validUntil: null, allowPromotion: false, items: [{ productId: product.id, presentationId: null, priceCents: 90 }] }, grant.sessionToken)).not.toThrow();
    const customer = app.dispatch('customers.save', { name: 'Cliente normal' }, grant.sessionToken) as { id: string };
    const supplier = app.dispatch('suppliers.save', { name: 'Proveedor normal' }, grant.sessionToken) as { id: string };
    const businessDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
    const fund = app.dispatch('funds.open', { name: 'Banco normal', openingCents: 1000, businessDate, operationKey: randomUUID() }, grant.sessionToken) as { id: string };
    const advance = { fundAccountId: fund.id, operationKey: randomUUID(), partyId: customer.id, businessDate,
      direction: 'IN', method: 'TRANSFER', amountCents: 100 };
    const received = app.dispatch('customerAdvances.receive', advance, grant.sessionToken);
    expect(app.dispatch('customerAdvances.receive', advance, grant.sessionToken)).toEqual(received);
    expect(() => app.dispatch('supplierAdvances.receive', { ...advance, operationKey: randomUUID(),
      partyId: supplier.id, direction: 'OUT' }, grant.sessionToken)).not.toThrow();
    expect(() => app.dispatch('supplierReturns.list', { supplierId: supplier.id }, grant.sessionToken)).not.toThrow();
    expect(() => features.change({ expectedRevision: features.status().revision, enabled: { CUSTOMER_ADVANCES: false } }, grant.user)).toThrow(/anticipo|saldo/i);
    expect(() => app.dispatch('funds.accounts', {}, grant.sessionToken)).not.toThrow();
    expect(() => app.dispatch('periodLocks.status', {}, grant.sessionToken)).not.toThrow();
  } finally { db.close(); }
});
