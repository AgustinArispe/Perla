import { expect, test } from 'vitest';
import { FeatureChangeInputSchema } from '../../src/shared/features';

test('una selección parcial no incorpora valores predeterminados para otras funciones', () => {
  const input = FeatureChangeInputSchema.parse({
    expectedRevision: 1,
    enabled: { PRODUCT_LABELS: false },
  });
  expect(input.enabled).toEqual({ PRODUCT_LABELS: false });
});
import {
  availableFeatures,
  featureForOperation,
  validateFeatureSelection,
  defaultFeatureEnabled,
} from '../../src/domain/features';
import { FeatureKeySchema } from '../../src/shared/features';

test('tesorería y cierres son capacidades independientes y se mantienen apagadas por defecto', () => {
  expect(FeatureKeySchema.parse('MANUAL_TREASURY')).toBe('MANUAL_TREASURY');
  expect(FeatureKeySchema.parse('PERIOD_LOCKS')).toBe('PERIOD_LOCKS');
  expect(defaultFeatureEnabled('MANUAL_TREASURY')).toBe(false);
  expect(defaultFeatureEnabled('PERIOD_LOCKS')).toBe(false);
});

test('mayorista se divide en tres funciones optativas y se preserva en cambios parciales', () => {
  for (const key of ['PRODUCT_PRESENTATIONS', 'CUSTOMER_PRICE_LISTS', 'PAYMENT_TERMS']) {
    expect(FeatureKeySchema.parse(key)).toBe(key);
    expect(defaultFeatureEnabled(key)).toBe(false);
  }
  expect(
    FeatureChangeInputSchema.parse({ expectedRevision: 1, enabled: { PRODUCT_LABELS: false } })
      .enabled,
  ).toEqual({ PRODUCT_LABELS: false });
});

test('las funciones futuras sin configuración se mantienen apagadas', () => {
  expect(defaultFeatureEnabled('FUTURE_MODULE')).toBe(false);
  expect(defaultFeatureEnabled('STOCK_CONTROL')).toBe(true);
  expect(defaultFeatureEnabled('PREPARED_ORDERS')).toBe(false);
  expect(defaultFeatureEnabled('SUPPLIER_RETURNS')).toBe(false);
  expect(featureForOperation('supplierReturns.send')).toBe('SUPPLIER_RETURNS');
  expect(featureForOperation('customerAdvances.receive')).toBe('CUSTOMER_ADVANCES');
  expect(featureForOperation('supplierAdvances.receive')).toBe('SUPPLIER_ADVANCES');
});

test('las operaciones comerciales requieren su función habilitada', () => {
  expect(featureForOperation('commercialQuotes.create')).toBe('QUOTATIONS');
  expect(featureForOperation('commercialOrders.create')).toBe('CUSTOMER_ORDERS');
  expect(defaultFeatureEnabled('QUOTATIONS')).toBe(false);
  expect(defaultFeatureEnabled('CUSTOMER_ORDERS')).toBe(false);
});

test('reservas y entregas parciales son funciones independientes y apagadas por defecto', () => {
  for (const key of ['STOCK_RESERVATIONS', 'PARTIAL_DELIVERIES']) {
    expect(FeatureKeySchema.parse(key)).toBe(key);
    expect(defaultFeatureEnabled(key)).toBe(false);
  }
  expect(featureForOperation('commercialOrders.reserve')).toBe('STOCK_RESERVATIONS');
  expect(featureForOperation('commercialOrders.release')).toBe('STOCK_RESERVATIONS');
  expect(featureForOperation('commercialOrders.deliver')).toBe('PARTIAL_DELIVERIES');
  expect(
    FeatureChangeInputSchema.parse({ expectedRevision: 1, enabled: { PRODUCT_LABELS: false } })
      .enabled,
  ).toEqual({ PRODUCT_LABELS: false });
});

test('solo las funciones opcionales entregadas son visibles y las operaciones protegidas se asignan', () => {
  expect(availableFeatures.map((feature) => feature.key)).toEqual([
    'PRODUCT_PRESENTATIONS',
    'CUSTOMER_PRICE_LISTS',
    'PAYMENT_TERMS',
    'MANUAL_TREASURY',
    'PERIOD_LOCKS',
    'SUPPLIER_RETURNS',
    'OPENING_IMPORTS',
    'CUSTOMER_ADVANCES',
    'SUPPLIER_ADVANCES',
    'QUOTATIONS',
    'STOCK_RESERVATIONS',
    'PARTIAL_DELIVERIES',
    'CUSTOMER_ORDERS',
    'PURCHASE_INVOICING',
    'EXPENSES',
    'BUSINESS_UNITS',
    'REPLENISHMENT',
    'STOCK_CONTROL',
    'MONTHLY_DASHBOARD',
    'RECEIPTS',
    'PRODUCT_LABELS',
    'SUPPLIERS_PURCHASES',
    'COSTS_MARGIN',
    'RETURNS',
    'LOTS',
    'PROMOTIONS',
    'NOTIFICATIONS',
    'SUPPLIER_ACCOUNTS',
    'CUSTOMERS',
    'CUSTOMER_CREDIT',
    'LOCATIONS_TRANSFERS',
    'DELIVERY_NOTES_SALES',
    'DELIVERY_NOTES_PURCHASES',
    'DELIVERY_NOTES_INTERNAL',
    'PREPARED_ORDERS',
  ]);
  expect(featureForOperation('stock.search')).toBe('STOCK_CONTROL');
  expect(featureForOperation('installments.schedule')).toBe('PAYMENT_TERMS');
  expect(featureForOperation('installments.list')).toBe('PAYMENT_TERMS');
  expect(featureForOperation('sales.complete')).toBeNull();
  expect(featureForOperation('purchases.receive')).toBe('SUPPLIERS_PURCHASES');
  expect(featureForOperation('suppliers.save')).toBe('SUPPLIERS_PURCHASES');
  expect(featureForOperation('costs.setReference')).toBe('COSTS_MARGIN');
  expect(featureForOperation('notifications.list')).toBe('NOTIFICATIONS');
  expect(featureForOperation('supplierAccounts.pay')).toBe('SUPPLIER_ACCOUNTS');
  expect(featureForOperation('customers.search')).toBe('CUSTOMERS');
  expect(featureForOperation('customerAccounts.collect')).toBe('CUSTOMERS');
  expect(featureForOperation('dashboard.compare')).toBe('MONTHLY_DASHBOARD');
  expect(featureForOperation('transfers.dispatch')).toBe('LOCATIONS_TRANSFERS');
  expect(validateFeatureSelection({ STOCK_CONTROL: true })).toEqual({ STOCK_CONTROL: true });
});
