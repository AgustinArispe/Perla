# Cierre de período: inventario de controles

Inventario de revisión, no autorización para habilitar PERIOD_LOCKS. Un control en código no demuestra por sí solo todos los caminos HTTP ni su integridad en migraciones combinadas. Los borradores 045–053 siguen sin registrar.

| Circuito | Punto de control | Pruebas dirigidas | Pendiente para darlo por cubierto |
|---|---|---|---|
| Caja apertura/cierre/movimiento | `operations/cash.ts` | `funds-draft.test.ts` | Reintento HTTP, terminal y fallo de disco |
| Ventas y anulación | `sales/service.ts` | `funds-draft.test.ts` | Pedido con seña, combinaciones de módulos |
| Devoluciones de cliente | `returns/service.ts` | `funds-draft.test.ts` | Cuotas/créditos y cierre simultáneos |
| Recepción y anulación de compra | `purchases/service.ts`; reposición delega | `funds-draft.test.ts` | Recepción separada y esquema 045 integrado |
| Ajustes/conteo directo | `stock/service.ts` | `funds-draft.test.ts` | Multiubicación concurrente |
| Conteo guiado y sus lotes | `control/operations.ts` antes de modificar renglones | `control-operations.test.ts` | HTTP y fallo intermedio con lotes |
| Reconciliación inicial de lotes | `lots/service.ts` | `lots.test.ts` | Flujo de importación |
| Traslados envío/recepción/cancelación | `locations/service.ts` | `locations-transfers.test.ts` | Prueba con reservas y lotes |
| Costo de referencia y unidad | `costs/service.ts` | `costs.test.ts`, `business-features.test.ts` | Combinaciones de valoración de factura |
| Cobros/pagos de cuentas | `customers/service.ts`, `supplier-accounts/service.ts` y borrador v45 | `funds-draft.test.ts` | Pagos mixtos, aperturas y cuotas combinados |
| Anticipos: cobro, aplicación, reversión, reintegro | `accounts/advances.ts` | `advances-draft.test.ts` | Integración con entrega y migración 050 |
| Gastos alta/pago/reversión/reintegro | `expenses/service.ts` | `funds-draft.test.ts` | Cargo asociado a fondos y cuotas combinados |
| Fondos: apertura, movimientos, traspaso, cargo/reintegro y conciliación | `funds/service.ts` | `funds-draft.test.ts` | HTTP y escritura simultánea con caja |
| Facturas: alta/anulación/conciliación/valoración/imputación | `supplier-invoices/service.ts` | `supplier-invoice-create.test.ts`, `supplier-invoice-matching.test.ts` | Migración 045 registrada y restore real |
| Devolución proveedor: envío/recupero/aplicación/reversión | `supplier-returns/service.ts` | `supplier-returns-draft.test.ts` | Cada resolución y reintentos bajo cierre |
| Saldos iniciales: importación, aplicación/reversión y pago | `imports/openings.ts`, `imports/opening-accounts.ts` | `onboarding-openings.test.ts` | Maestros, archivos grandes y 047 integrada |
| Programación de cuotas | `accounts/installments.ts` | `installments-draft.test.ts` | Todos los escritores de saldo con 052 |
| Entrega de pedido | `commercial-orders/delivery.ts` delega venta en `sales/service.ts` | `commercial-orders-draft.test.ts` | Cierre + pagos, señas, lotes y reintento por HTTP |

Al cerrar un período el servidor también debe bloquear escrituras directas con funciones apagadas. Se deben probar transacciones sin cambios parciales, actor, fecha comercial Argentina, concurrencia y recuperación del resultado de operaciones previas.

**Criterio: fecha pactada.** Es información administrativa para organizar un cobro o pago futuro, no cambia la fecha comercial, importe, saldo ni reconocimiento de la operación original. Puede acordarse o modificarse aun con el período de origen cerrado, siempre con revisión optimista, motivo y auditoría antes/después. Un cobro, pago, ajuste o reversión posterior sí debe respetar el cierre según su fecha de efecto. Las pruebas de agenda de cliente, factura de proveedor, gasto y apertura verifican el cambio auditado bajo cierre sin alterar fecha ni saldo; la de cliente también comprueba el rechazo del cobro en período cerrado. Faltan equivalentes de pago rechazado para cada tipo y pruebas HTTP antes de declarar cerrada la matriz.

La conciliación de fondos, que tiene reglas propias sobre movimientos cerrados, no equivale a cambiar una fecha pactada. Borradores comerciales sin movimientos no se incluyen como escritura económica.
