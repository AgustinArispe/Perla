import { expect, it } from 'vitest';
import { documentEntries } from '../../src/renderer/document-navigation';
import { navigation } from '../../src/renderer/navigation';

it('separa documentos comerciales y tesorería en el menú y conserva la facturación de proveedores', () => {
  const entries = documentEntries(navigation, true, true, {
    documentPurchases: true,
    orderArchive: true,
  });
  const titles = (group: string) => entries.filter((e) => e.group === group).map((e) => e.title);
  expect(titles('Cobranzas')).toEqual(
    expect.arrayContaining([
      'Caja',
      'Turnos',
      'Cobrar a clientes',
      'Tickets de caja',
      'Facturas de venta',
      'Cobros y pagos',
      'Fondos',
      'Gastos operativos',
      'Órdenes anteriores',
    ]),
  );
  expect(titles('Ventas')).toEqual(
    expect.arrayContaining([
      'Clientes',
      'Cotizaciones',
      'Pedidos de clientes',
      'Órdenes de compra del cliente',
      'Remitos de salida',
    ]),
  );
  expect(titles('Compras')).toContain('Facturas recibidas');
  expect(titles('Compras')).not.toContain('Recibir mercadería');
  expect(
    documentEntries(navigation, false, false).some((e) => e.title === 'Recibir mercadería'),
  ).toBe(true);
  expect(
    documentEntries(
      navigation.filter((e) => e.title === 'Caja'),
      false,
      false,
    ),
  ).toHaveLength(1);
});
