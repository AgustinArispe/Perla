import { expect, test } from 'vitest';
import { FeatureFlagsSchema } from '../../src/shared/features';
import { toggleFeatureDraft } from '../../src/renderer/features/settings/feature-draft';
const off = () => FeatureFlagsSchema.parse(Object.fromEntries(Object.keys(FeatureFlagsSchema.shape).map(key => [key, false])));
test('activar entregas parciales prepara dependencias sin modificar estado original', () => {
  const original = off();
  const next = toggleFeatureDraft(original, 'PARTIAL_DELIVERIES');
  expect(next).toMatchObject({ PARTIAL_DELIVERIES: true, CUSTOMER_ORDERS: true, STOCK_CONTROL: true, DELIVERY_NOTES_SALES: true });
  expect(original.PARTIAL_DELIVERIES).toBe(false);
  expect(next.QUOTATIONS).toBe(false);
});
test('anticipos preparan las cuentas correspondientes sin activar la dirección opuesta', () => {
  expect(toggleFeatureDraft(off(), 'CUSTOMER_ADVANCES')).toMatchObject({ CUSTOMER_ADVANCES: true, CUSTOMERS: true, CUSTOMER_CREDIT: true, SUPPLIER_ADVANCES: false });
  expect(toggleFeatureDraft(off(), 'SUPPLIER_ADVANCES')).toMatchObject({ SUPPLIER_ADVANCES: true, SUPPLIER_ACCOUNTS: true, SUPPLIERS_PURCHASES: true, CUSTOMER_ADVANCES: false });
});
test('devoluciones preparan compras y cuenta proveedor', () => {
  expect(toggleFeatureDraft(off(), 'SUPPLIER_RETURNS')).toMatchObject({ SUPPLIER_RETURNS: true, SUPPLIERS_PURCHASES: true, SUPPLIER_ACCOUNTS: true });
});
