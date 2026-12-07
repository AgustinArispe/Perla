import type { FeatureKey } from '../../../shared/features';

export const featureGroups: { title: string; keys: FeatureKey[] }[] = [
  {
    title: 'Ventas',
    keys: ['RETURNS', 'PROMOTIONS', 'PRODUCT_LABELS'],
  },
  {
    title: 'Venta por encargo',
    keys: ['QUOTATIONS', 'CUSTOMER_ORDERS', 'STOCK_RESERVATIONS', 'PARTIAL_DELIVERIES'],
  },
  {
    title: 'Remitos',
    keys: ['DELIVERY_NOTES_SALES', 'DELIVERY_NOTES_PURCHASES', 'DELIVERY_NOTES_INTERNAL'],
  },
  {
    title: 'Mercadería y compras',
    keys: [
      'STOCK_CONTROL',
      'REPLENISHMENT',
      'SUPPLIERS_PURCHASES',
      'SUPPLIER_ACCOUNTS',
      'PURCHASE_INVOICING',
      'SUPPLIER_RETURNS',
      'LOTS',
      'LOCATIONS_TRANSFERS',
    ],
  },
  {
    title: 'Clientes y anticipos',
    keys: ['CUSTOMERS', 'CUSTOMER_CREDIT', 'CUSTOMER_ADVANCES', 'SUPPLIER_ADVANCES'],
  },
  {
    title: 'Precios y presentaciones',
    keys: ['PRODUCT_PRESENTATIONS', 'CUSTOMER_PRICE_LISTS', 'PAYMENT_TERMS'],
  },
  {
    title: 'Administración',
    keys: ['BUSINESS_UNITS', 'OPENING_IMPORTS', 'PERIOD_LOCKS'],
  },
  { title: 'Cobranzas', keys: ['RECEIPTS', 'PREPARED_ORDERS', 'MANUAL_TREASURY', 'EXPENSES'] },
  { title: 'Análisis y seguimiento', keys: ['MONTHLY_DASHBOARD', 'COSTS_MARGIN', 'NOTIFICATIONS'] },
];
