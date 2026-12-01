import type { FeatureFlags } from '../../../shared/features';

/** Prepares a visible draft only. Server preview remains authoritative. */
export function toggleFeatureDraft(enabled: FeatureFlags, key: keyof FeatureFlags): FeatureFlags {
    const next = { ...enabled, [key]: !enabled[key] };
    if (key === 'EXPENSES' && next.EXPENSES) next.MONTHLY_DASHBOARD = true;
    if (key === 'SUPPLIER_ACCOUNTS' && next.SUPPLIER_ACCOUNTS) next.SUPPLIERS_PURCHASES = true;
    if (key === 'PURCHASE_INVOICING' && next.PURCHASE_INVOICING) {
      next.SUPPLIERS_PURCHASES = true;
      next.SUPPLIER_ACCOUNTS = true;
    }
    if (key === 'SUPPLIERS_PURCHASES' && !next.SUPPLIERS_PURCHASES) next.SUPPLIER_ACCOUNTS = false;
    if (key === 'REPLENISHMENT' && next.REPLENISHMENT) {
      next.STOCK_CONTROL = true;
      next.SUPPLIERS_PURCHASES = true;
    }
    if (
      (key === 'STOCK_CONTROL' && !next.STOCK_CONTROL) ||
      (key === 'SUPPLIERS_PURCHASES' && !next.SUPPLIERS_PURCHASES)
    )
      next.REPLENISHMENT = false;
    if (key === 'CUSTOMER_CREDIT' && next.CUSTOMER_CREDIT) next.CUSTOMERS = true;
    if (key === 'CUSTOMERS' && !next.CUSTOMERS) next.CUSTOMER_CREDIT = false;
    if (key === 'LOCATIONS_TRANSFERS' && next.LOCATIONS_TRANSFERS) next.STOCK_CONTROL = true;
    if (key === 'STOCK_CONTROL' && !next.STOCK_CONTROL) next.LOCATIONS_TRANSFERS = false;
    if (key === 'DELIVERY_NOTES_PURCHASES' && next.DELIVERY_NOTES_PURCHASES)
      next.SUPPLIERS_PURCHASES = true;
    if (key === 'DELIVERY_NOTES_INTERNAL' && next.DELIVERY_NOTES_INTERNAL) {
      next.LOCATIONS_TRANSFERS = true;
      next.STOCK_CONTROL = true;
    }
    if (!next.SUPPLIERS_PURCHASES) next.DELIVERY_NOTES_PURCHASES = false;
    if (!next.LOCATIONS_TRANSFERS) next.DELIVERY_NOTES_INTERNAL = false;

  if (next[key]) {
    const requirements: Partial<Record<keyof FeatureFlags, (keyof FeatureFlags)[]>> = {
      CUSTOMER_ORDERS: ['STOCK_CONTROL'],
      STOCK_RESERVATIONS: ['CUSTOMER_ORDERS', 'STOCK_CONTROL'],
      PARTIAL_DELIVERIES: ['CUSTOMER_ORDERS', 'STOCK_CONTROL', 'DELIVERY_NOTES_SALES'],
      CUSTOMER_ADVANCES: ['CUSTOMERS', 'CUSTOMER_CREDIT'],
      SUPPLIER_ADVANCES: ['SUPPLIER_ACCOUNTS', 'SUPPLIERS_PURCHASES'],
      SUPPLIER_RETURNS: ['SUPPLIERS_PURCHASES', 'SUPPLIER_ACCOUNTS'],
    };
    const activate = (feature: keyof FeatureFlags) => {
      next[feature] = true;
      for (const required of requirements[feature] ?? []) activate(required);
    };
    activate(key);
  }
  return next;
}
