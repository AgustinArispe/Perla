# De la cotización a la entrega en Perla

Revisión funcional del 5 de diciembre de 2026. Las referencias describen SyS. Los cambios de interfaz y las reglas de implementación son propuestas para Perla.

## Qué conservar de los manuales

| Operación | Cómo trabaja el operador |
|---|---|
| [Cotización](../resources/en/ventas/sys/cot/Cotizaciones.pdf), págs. 2–6 | Identifica cliente, fechas y condiciones. Busca artículos, verifica presentación y marca, carga cantidades, precios y aclaraciones. |
| [Orden del cliente](../resources/en/ventas/sys/orc/orc.pdf), págs. 1–4 | La carga directamente o selecciona los renglones adjudicados o preadjudicados de una oferta. Conserva el número interno y la referencia externa. |
| [Pedido desde orden](../resources/en/ventas/manual/pedido-desde-orc.pdf), págs. 2–4 | Consulta pendientes y reservas. Elige cantidades para esta entrega. Distingue mercadería reservada y libre. El pedido queda vinculado. |
| [Pedido directo](../resources/en/ventas/manual/pedido-directo.pdf) | Permite vender sin pasar por una cotización u orden previa. |
| [Remito](../resources/en/ventas/manual/cargar-remito.pdf) | Recupera un pedido pendiente, verifica destinatario y prepara la salida. También existe una [consulta de remitos de factura](../resources/en/ventas/manual/remitos-de-factura.pdf). |
| [Oferta del proveedor](../resources/en/compras/manual/registrar-cotizacion-proveedor.pdf) | Identifica oferta y proveedor. Permite [comparar propuestas](../resources/en/compras/manual/comparar-cotizaciones-proveedores.pdf). |
| [Pedido al proveedor](../resources/en/compras/manual/registrar-pedido-compra.pdf) | Registra presentaciones, cantidades, precio y condiciones de pago. |
| [Recepción](../resources/en/compras/manual/registrar-remito-entrada.pdf) | Identifica el remito externo y relaciona lo efectivamente recibido con el pedido. |

## Brecha principal

En CommercialOrdersPanel, ORC reutiliza ORDER con referencia de cliente. El listado filtra pedidos con referencia. La conversión de COT apunta a un pedido asociado. Esto dificulta representar una orden independiente con varias entregas. En DeliveryNotesPage se elige una operación de origen. Para operar desde PED hay que preservar ese vínculo hasta la salida, sin volver a descontar stock por imprimir el remito.

## Pantalla propuesta

Listado exclusivo por tipo, reciente primero. Número, fecha, contraparte, referencia, estado, pendiente y total cuando corresponda. Abrir conserva búsqueda y posición al volver.

En el detalle, encabezado con número, contraparte, estado y una acción principal. Debajo, documentos vinculados navegables con número y fecha. Los campos ocasionales van en Datos adicionales. Cada producto ocupa una fila, con código, presentación y marca visibles. Enter confirma la búsqueda y lleva a cantidad. El precio se hereda del documento de origen.

### Ejemplo de preparación desde ORC

| Producto | Ordenado | Entregado | En pedidos abiertos | Por asignar | Reservado para esta orden | Preparar ahora |
|---|---:|---:|---:|---:|---:|---:|
| Pincel de 2 pulgadas | 100 | 40 | 15 | 45 | 20 | 20 |

Quedan 60 por entregar y 45 por asignar. La reserva forma parte de las existencias. Mostrar también el stock libre del depósito. Al generar el pedido de 20 quedan 25 por asignar y siguen pendientes de entrega 60. Al despacharlo quedan 40 por entregar. Cancelar un pedido abierto libera su saldo según la política de reserva.

## Orden de implementación y pruebas

1. Separar ORC y PED con identidad propia y vínculos por renglón. Migrar los pedidos referenciados conservando identificadores históricos y sin inventar cotizaciones. Probar duplicados por cliente y unidad.
2. Desde COT permitir adjudicación parcial, ORC o pedido directo. Distinguir preadjudicación de confirmación. No comprometer stock automáticamente por cotizar.
3. Desde ORC generar varios PED. Revalidar saldos y reservas en una transacción. Probar dos operadores simultáneos, reintentos y anulaciones.
4. Desde PED preparar y remitir. Desde REM abrir PED, ORC y COT cuando existan. Separar cantidades entregadas y facturadas. Conservar la emisión fiscal vigente y evitar duplicar movimientos.
5. En Compras separar oferta, pedido y recepción. Comparar precios por unidad equivalente, registrar entregas parciales y consultar diferencias. Mantener las siglas visibles de Perla hasta acordar nomenclatura. SyS usa COP y PEC para distinguir proveedores.
