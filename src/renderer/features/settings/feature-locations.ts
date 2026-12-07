import type { FeatureKey } from '../../../shared/features';

/** Match the workspace labels shown to the user, not internal operation names. */
export function featureLocation(key: FeatureKey): string {
  switch (key) {
    case 'QUOTATIONS':
    case 'CUSTOMER_ORDERS':
    case 'STOCK_RESERVATIONS':
    case 'PARTIAL_DELIVERIES':
      return 'Ventas → Presupuestos y pedidos';
    case 'PAYMENT_TERMS':
      return 'Cobros y pagos → Cuotas';
    case 'PRODUCT_PRESENTATIONS':
    case 'CUSTOMER_PRICE_LISTS':
      return 'Productos → Catálogo';
    case 'CUSTOMER_ADVANCES':
      return 'Clientes → Cuenta';
    case 'SUPPLIER_ADVANCES':
      return 'Compras → Proveedores → Cuenta';
    case 'SUPPLIER_RETURNS':
      return 'Compras → Devoluciones';
    case 'PURCHASE_INVOICING':
      return 'Compras → Facturas recibidas';
    case 'MANUAL_TREASURY':
      return 'Cobranzas → Fondos';
    case 'PERIOD_LOCKS':
      return 'Configuración → Cierre administrativo';
    case 'OPENING_IMPORTS':
      return 'Configuración → Importar saldos o Importar terceros';
    case 'REPLENISHMENT':
      return 'Stock → Sugerencias · Compras → Pedidos a proveedores';
    case 'LOCATIONS_TRANSFERS':
    case 'DELIVERY_NOTES_INTERNAL':
      return 'Ubicaciones → Traslados';
    case 'CUSTOMERS':
    case 'CUSTOMER_CREDIT':
      return 'Ventas → Clientes';
    case 'SUPPLIERS_PURCHASES':
    case 'SUPPLIER_ACCOUNTS':
    case 'DELIVERY_NOTES_PURCHASES':
      return 'Compras';
    case 'LOTS':
      return 'Stock → Vencimientos';
    case 'STOCK_CONTROL':
      return 'Stock';
    case 'MONTHLY_DASHBOARD':
    case 'COSTS_MARGIN':
      return 'Gestión → Resultados';
    case 'EXPENSES':
      return 'Cobranzas → Gastos operativos';
    case 'PROMOTIONS':
      return 'Ventas → Promociones';
    case 'PRODUCT_LABELS':
      return 'Productos → Etiquetas';
    case 'PREPARED_ORDERS':
      return 'Cobranzas → Órdenes para caja (instalaciones anteriores)';
    case 'BUSINESS_UNITS':
      return 'Configuración → BiEmpresa';
    case 'NOTIFICATIONS':
      return 'Notificaciones';
    default:
      return 'Ventas';
  }
}
