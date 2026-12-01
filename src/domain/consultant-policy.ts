// Closed read-only allowlist. The role remains unavailable in existing databases
// until its schema migration and the remaining adoption flows are released.
const allowed = new Set([
  'auth.status',
  'auth.logout',
  'auth.changePassword',
  'settings.features.get',
  'dashboard.monthly',
  'dashboard.compare',
  'sales.list',
  'sales.detail',
  'purchases.list',
  'purchases.detail',
  'suppliers.search',
  'suppliers.get',
  'supplierAccounts.detail',
  'customers.search',
  'customers.get',
  'customerAccounts.detail',
  'expenses.list',
  'expenses.payments',
  'expenses.categories',
  'exports.sales',
  'exports.sale-items',
  'exports.purchases',
]);
export function consultantCanRead(operation: string): boolean {
  return allowed.has(operation);
}
