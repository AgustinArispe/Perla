import type { FeatureKey, FeatureSelection } from '../shared/features';

// Preserve the legacy defaults explicitly; new features must opt in via persisted settings.
const legacyEnabledByDefault = new Set<string>([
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
]);

export function defaultFeatureEnabled(key: string): boolean {
  return legacyEnabledByDefault.has(key);
}

export interface FeatureDefinition {
  key: FeatureKey;
  name: string;
  description: string;
}

export const availableFeatures: readonly FeatureDefinition[] = [
  {
    key: 'PRODUCT_PRESENTATIONS',
    name: 'Presentaciones',
    description: 'Venta y compra por paquetes.',
  },
  { key: 'CUSTOMER_PRICE_LISTS', name: 'Listas de precios', description: 'Precios por cliente.' },
  { key: 'PAYMENT_TERMS', name: 'Condiciones de pago', description: 'Vencimientos y cuotas.' },
  {
    key: 'MANUAL_TREASURY',
    name: 'Fondos',
    description: 'Cuentas y movimientos de fondos manuales.',
  },
  {
    key: 'PERIOD_LOCKS',
    name: 'Cierres administrativos',
    description: 'Control de períodos cerrados.',
  },
  {
    key: 'SUPPLIER_RETURNS',
    name: 'Devoluciones a proveedores',
    description: 'Envíos y recuperos de mercadería.',
  },
  {
    key: 'OPENING_IMPORTS',
    name: 'Importación inicial',
    description: 'Importar terceros y saldos de apertura.',
  },
  {
    key: 'CUSTOMER_ADVANCES',
    name: 'Señas de clientes',
    description: 'Anticipos y aplicaciones a ventas.',
  },
  {
    key: 'SUPPLIER_ADVANCES',
    name: 'Anticipos a proveedores',
    description: 'Anticipos y aplicaciones a facturas.',
  },
  { key: 'QUOTATIONS', name: 'Presupuestos', description: 'Ofertas comerciales para clientes.' },
  {
    key: 'STOCK_RESERVATIONS',
    name: 'Reservas de stock',
    description: 'Comprometer mercadería para pedidos.',
  },
  {
    key: 'PARTIAL_DELIVERIES',
    name: 'Entregas parciales',
    description: 'Entregar pedidos por partes con remito y venta.',
  },
  {
    key: 'CUSTOMER_ORDERS',
    name: 'Pedidos de clientes',
    description: 'Pedidos, reservas y entregas.',
  },
  {
    key: 'PURCHASE_INVOICING',
    name: 'Facturas de proveedores',
    description: 'Conciliación de facturas y recepciones.',
  },
  { key: 'EXPENSES', name: 'Gastos', description: 'Registro y pago de gastos operativos.' },
  {
    key: 'BUSINESS_UNITS',
    name: 'BiEmpresa · unidades operativas',
    description:
      'Dos unidades identificadas por usuario, con ventas trazables e inventario compartido. Sin facturación fiscal.',
  },
  {
    key: 'REPLENISHMENT',
    name: 'Reposición y pedidos',
    description: 'Sugerencias de compra y recepción de pedidos.',
  },
  {
    key: 'STOCK_CONTROL',
    name: 'Control de stock',
    description: 'Existencias, conteos y alertas de reposición.',
  },
  {
    key: 'MONTHLY_DASHBOARD',
    name: 'Resumen mensual',
    description: 'Ventas y comparativos del negocio.',
  },
  {
    key: 'RECEIPTS',
    name: 'Comprobantes',
    description: 'Comprobantes internos de las ventas.',
  },
  {
    key: 'PRODUCT_LABELS',
    name: 'Etiquetas',
    description: 'Etiquetas internas para productos.',
  },
  {
    key: 'SUPPLIERS_PURCHASES',
    name: 'Proveedores y compras',
    description: 'Recepciones, costos e historial de proveedores.',
  },
  {
    key: 'COSTS_MARGIN',
    name: 'Costos y rentabilidad',
    description: 'Costo de mercadería, margen bruto y cobertura.',
  },
  {
    key: 'RETURNS',
    name: 'Devoluciones',
    description: 'Devoluciones parciales, reintegros y reingreso al stock.',
  },
  {
    key: 'LOTS',
    name: 'Lotes y vencimientos',
    description: 'Trazabilidad y salida automática por próximo vencimiento.',
  },
  {
    key: 'PROMOTIONS',
    name: 'Promociones',
    description: 'Ofertas automáticas aplicadas al cobrar.',
  },
  {
    key: 'NOTIFICATIONS',
    name: 'Notificaciones',
    description: 'Avisos de stock, vencimientos y control del negocio.',
  },
  {
    key: 'SUPPLIER_ACCOUNTS',
    name: 'Cuenta de proveedores',
    description: 'Saldos, pagos parciales y egresos vinculados a compras.',
  },
  { key: 'CUSTOMERS', name: 'Clientes', description: 'Contactos e historial de compras.' },
  {
    key: 'CUSTOMER_CREDIT',
    name: 'Cuenta corriente',
    description: 'Ventas a cuenta, límites y cobros.',
  },
  {
    key: 'LOCATIONS_TRANSFERS',
    name: 'Ubicaciones y traslados',
    description: 'Stock por local y mercadería en tránsito.',
  },
  {
    key: 'DELIVERY_NOTES_SALES',
    name: 'Remitos a clientes',
    description: 'Documentos de entrega vinculados a ventas registradas.',
  },
  {
    key: 'DELIVERY_NOTES_PURCHASES',
    name: 'Remitos de proveedores',
    description: 'Constancias de recepciones vinculadas a compras registradas.',
  },
  {
    key: 'DELIVERY_NOTES_INTERNAL',
    name: 'Remitos internos',
    description: 'Documentos de mercadería vinculados a traslados entre ubicaciones.',
  },
  {
    key: 'PREPARED_ORDERS',
    name: 'Órdenes para caja',
    description: 'Preparar pedidos sin cobrar y recuperarlos por número para pagarlos en caja.',
  },
];

const protectedOperations: Readonly<Record<string, FeatureKey>> = {
  'dashboard.monthly': 'MONTHLY_DASHBOARD',
  'dashboard.compare': 'MONTHLY_DASHBOARD',
  'products.labels': 'PRODUCT_LABELS',
  'products.createLabel': 'PRODUCT_LABELS',
  'products.markLabelPrinted': 'PRODUCT_LABELS',
};

export const purchaseHistoryOperations = new Set([
  'purchases.findByReceiptKey',
  'purchases.detail',
  'purchases.list',
  'purchases.previewVoid',
  'purchases.void',
]);
export const transferHistoryOperations = new Set(['transfers.list', 'transfers.detail', 'transfers.requests']);

export function featureForOperation(operation: string): FeatureKey | null {
  if (operation.startsWith('presentations.')) return 'PRODUCT_PRESENTATIONS';
  if (operation.startsWith('priceLists.')) return 'CUSTOMER_PRICE_LISTS';
  if (operation.startsWith('installments.')) return 'PAYMENT_TERMS';
  if (operation.startsWith('funds.')) return 'MANUAL_TREASURY';
  if (operation.startsWith('periodLocks.')) return 'PERIOD_LOCKS';
  if (operation.startsWith('supplierReturns.')) return 'SUPPLIER_RETURNS';
  if (operation.startsWith('customerAdvances.')) return 'CUSTOMER_ADVANCES';
  if (operation.startsWith('supplierAdvances.')) return 'SUPPLIER_ADVANCES';
  if (operation.startsWith('commercialQuotes.')) return 'QUOTATIONS';
  if (operation === 'commercialOrders.reserve' || operation === 'commercialOrders.release')
    return 'STOCK_RESERVATIONS';
  if (operation === 'commercialOrders.deliver') return 'PARTIAL_DELIVERIES';
  if (operation.startsWith('commercialOrders.')) return 'CUSTOMER_ORDERS';
  if (operation.startsWith('supplierInvoices.')) return 'PURCHASE_INVOICING';
  if (operation.startsWith('expenses.')) return 'EXPENSES';
  if (operation.startsWith('locations.') || operation.startsWith('transfers.'))
    return 'LOCATIONS_TRANSFERS';
  if (operation.startsWith('customerAccounts.')) return 'CUSTOMERS';
  if (operation.startsWith('customers.')) return 'CUSTOMERS';
  if (operation.startsWith('supplierAccounts.')) return 'SUPPLIER_ACCOUNTS';
  if (operation.startsWith('notifications.')) return 'NOTIFICATIONS';
  if (operation.startsWith('promotions.')) return 'PROMOTIONS';
  if (operation.startsWith('lots.')) return 'LOTS';
  if (operation === 'sales.previewReturn' || operation === 'sales.return') return 'RETURNS';
  if (operation.startsWith('costs.')) return 'COSTS_MARGIN';
  if (operation.startsWith('stock.')) return 'STOCK_CONTROL';
  if (operation.startsWith('receipts.')) return 'RECEIPTS';
  if (
    operation.startsWith('suppliers.') ||
    (operation.startsWith('purchases.') && !purchaseHistoryOperations.has(operation))
  )
    return 'SUPPLIERS_PURCHASES';
  return protectedOperations[operation] ?? null;
}

export function validateFeatureSelection(selection: FeatureSelection): FeatureSelection {
  const validKeys = new Set(availableFeatures.map((feature) => feature.key));
  return Object.fromEntries(
    Object.entries(selection).filter(([key]) => validKeys.has(key as FeatureKey)),
  ) as FeatureSelection;
}
