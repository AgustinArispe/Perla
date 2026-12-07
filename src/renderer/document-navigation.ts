import type { Icon } from './components/Icon';
export type MenuEntry = {
  title: string;
  icon: Parameters<typeof Icon>[0]['name'];
  group: string;
  code?: string;
  areas: readonly (readonly [string, string])[];
};
export const homeAreas = [
  ['Ventas', 'storefront'],
  ['Cobranzas', 'wallet'],
  ['Stock', 'warehouse'],
  ['Compras', 'basket'],
  ['Gestión', 'briefcase'],
  ['Administración', 'shield'],
] as const;

const documentNames: Record<string, [string, string]> = {
  Presupuestos: ['COT', 'Cotizaciones'],
  'Pedidos de clientes': ['PED', 'Pedidos de clientes'],
  Recibir: ['', 'Recibir mercadería'],
  'Pedidos a proveedores': ['PED', 'Pedidos a proveedores'],
};

export function documentEntries(
  entries: readonly MenuEntry[],
  supplierInvoices: boolean,
  salesInvoices = true,
  policy: { documentPurchases?: boolean; orderArchive?: boolean } = {},
): MenuEntry[] {
  const result: MenuEntry[] = [];
  for (const entry of entries) {
    const separate = ['Ventas', 'Compras'].includes(entry.title);
    const remaining = entry.areas.filter(([, label]) => label !== 'Pedidos a proveedores');
    if (!separate && remaining.length)
      result.push({
        ...entry,
        title:
          entry.title === 'Órdenes para caja' && policy.orderArchive
            ? 'Órdenes anteriores'
            : entry.title === 'Cobranzas'
              ? 'Cobrar a clientes'
              : entry.title,
        group: homeArea(entry),
        areas: remaining,
      });
    if (salesInvoices && entry.title === 'Configuración')
      result.push({
        title: 'Configuración fiscal',
        group: 'Administración',
        icon: 'settings',
        areas: [['Configuración', 'Emisor fiscal']],
      });
    for (const area of entry.areas) {
      const [target, label] = area;
      const supplierOrder = label === 'Pedidos a proveedores';
      if (!separate && !supplierOrder) continue;
      if (label === 'Remitos') {
        result.push({ title: 'Todos los remitos', group: 'Stock', icon: 'history', areas: [area] });
        result.push(
          {
            title: 'Remitos de salida',
            code: 'REM',
            group: 'Ventas',
            icon: entry.icon,
            areas: [[target, 'Remitos de salida']],
          },
          {
            title: 'Remitos de entrada',
            code: 'REE',
            group: 'Compras',
            icon: entry.icon,
            areas: [[target, 'Remitos de entrada']],
          },
        );
        continue;
      }
      const [code, title] = documentNames[label] ?? [
        '',
        label === 'Historial' ? 'Historial de ' + entry.title.toLowerCase() : label,
      ];
      const group = supplierOrder || entry.title === 'Compras' ? 'Compras' : 'Ventas';
      if (!(label === 'Recibir' && policy.documentPurchases))
        result.push({
          title: label === 'Comprobantes' ? 'Tickets de caja' : title,
          code,
          group: label === 'Comprobantes' ? 'Cobranzas' : group,
          icon: entry.icon,
          areas: [[target, label]],
        });
      if (salesInvoices && entry.title === 'Ventas' && label === 'Historial')
        result.push({
          title: 'Facturas de venta',
          code: 'FAV',
          group: 'Cobranzas',
          icon: entry.icon,
          areas: [[target, 'FAV']],
        });
      if (label === 'Pedidos de clientes')
        result.push({
          title: 'Órdenes de compra del cliente',
          code: 'ORC',
          group,
          icon: entry.icon,
          areas: [[target, 'ORC']],
        });
      if (label === 'Recibir' && supplierInvoices)
        result.push({
          title: 'Facturas recibidas',
          group,
          icon: 'history',
          areas: [[target, 'Facturas recibidas']],
        });
      if (supplierOrder)
        result.push({
          title: 'Cotizaciones de proveedores',
          code: 'COT',
          group,
          icon: entry.icon,
          areas: [[target, 'COT proveedor']],
        });
    }
  }
  return result;
}

function homeArea(entry: MenuEntry) {
  if (
    [
      'Caja',
      'Turnos',
      'Órdenes para caja',
      'Cobranzas',
      'Cobros y pagos',
      'Fondos',
      'Gastos operativos',
    ].includes(entry.title)
  )
    return 'Cobranzas';
  if (['Clientes', 'Promociones'].includes(entry.title)) return 'Ventas';
  if (entry.title === 'Compras') return 'Compras';
  if (entry.group === 'Mercadería') return 'Stock';
  if (entry.group === 'Ventas y caja') return 'Ventas';
  return entry.group;
}
