# 1 · Arquitectura y funciones

[Índice](README.md) · [Siguiente](datos.md)

## Recorrido de una acción

1. [App](../../src/renderer/App.tsx) compone la navegación y los paneles React. Cada panel conserva la selección, los filtros y el estado de edición. El [cliente web](../../src/renderer/web-client.ts) adapta operaciones a HTTP. Algunas pantallas construyen rutas directamente.
2. [Fastify](../../src/server/app.ts) recibe método, URL, parámetros, cuerpo y cookie. Verifica el acceso web, normaliza la entrada y elige la operación. El proceso de escritorio también tiene un puente IPC y contratos propios. Ver [arquitectura del escritorio](../documentacion/04-arquitectura.md).
3. [RPC](../../src/server/rpc.ts) envía la operación, el payload y el token al proceso de trabajo. [Runtime](../../src/server/runtime.ts) resuelve contexto de sesión, terminal, operaciones web, archivos y facturación. [Application](../../src/worker/application.ts) despacha las operaciones compartidas.
4. El servicio valida reglas, lee o modifica SQLite mediante sentencias preparadas y devuelve el resultado. Las transacciones agrupan cambios que deben confirmarse juntos. El servidor adapta el resultado a JSON, cookie o archivo. El panel vuelve a consultar el detalle cuando necesita el estado actualizado.

## Responsabilidad por área

| Área | Qué buscar | Atributos que conectan las operaciones |
|---|---|---|
| Ventas | [COT, ORC, PED](sql-commercial-orders.md), [REM](sql-delivery-notes.md) | Cliente, origen de documento y línea, presentación, cantidad, revisión, empresa vendedora, depósito |
| Cobranzas | [Caja y turnos](sql-operations.md), [ventas](sql-sales.md), [cuentas de clientes](sql-customers.md), [fondos](sql-funds.md), [gastos](sql-expenses.md) | Venta, vencimiento, cobro, imputación, medio, cuenta y turno |
| Facturación en Cobranzas | [Servicio fiscal](../../src/server/fiscal/service.ts) | Venta o devolución de origen, unidad emisora, ambiente, punto, tipo, número, estado y CAE |
| Compras | [Reposición](sql-control.md), [recepciones](sql-purchases.md), [facturas](sql-supplier-invoices.md), [pagos](sql-supplier-accounts.md), [devoluciones](sql-supplier-returns.md) | Proveedor, pedido, ubicación, cantidades recibidas, línea conciliada, saldo |
| Stock y catálogo | [Artículos](sql-products.md), [precios](sql-pricing.md), [costos](sql-costs.md), [stock](sql-stock.md), [lotes](sql-lots.md), [traslados](sql-locations.md) | Producto, código, unidad base, presentación, ubicación, lote, cantidad, origen del movimiento |
| Gestión | [Informes](sql-reports.md), [Control](sql-control.md), [exportaciones](../documentacion/referencia-api-permisos.md) | Fechas, local, filtros de producto, costo conocido, ventas netas, gastos, revisiones y vistas guardadas |
| Administración | [Identidad](sql-auth.md), [planes](sql-plans.md), [funciones](sql-features.md), [unidades](sql-business-units.md), [servidor](sql-server.md) | Usuario, rol, terminal, ubicaciones habilitadas, sesión, funciones, auditoría y copias |

## Qué determina el acceso

El menú agrupa tareas. La autorización efectiva depende del [rol](../../src/domain/permissions.ts), las [funciones habilitadas](../../src/worker/features/service.ts), el [plan](../../src/worker/plans/service.ts) y las comprobaciones del servicio sobre el usuario, unidad, local o terminal. Una operación de lectura también puede estar restringida. Verificar estas capas antes de cambiar un permiso.

Las órdenes preparadas para caja conservan [servicio y registros propios](sql-prepared-orders.md). Al investigar un pedido actual, empezar en `commercial_documents`. Para compras, revisar la recepción desde el pedido y el historial antes de interpretar la ausencia de un acceso directo como falta de datos.

## Métricas

En Resultados, distinguir la fecha de venta, la de devolución, el período del gasto y la fecha del pago. Un cobro posterior reduce deuda. Contarlo como otra venta duplica ingresos. Revisar la cobertura de costos antes de comparar márgenes y el alcance por ubicación antes de sumar gastos generales. Ver [criterios gerenciales](../documentacion/00-d-gerencia.md).
