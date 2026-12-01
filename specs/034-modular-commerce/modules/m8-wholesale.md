# M8 — Presentaciones, listas y condiciones

**Prioridad:** P2, E8. **FR:** 09. Tres capacidades independientes, activables según uso.

## Spec

- Presentación caja/pack con factor entero en unidad base: caja12 de UNIT son12 unidades; paquete500g de KG son500 gramos. No convertir arbitrariamente unidades a peso; productos con peso variable conservan pesada real.
- Un producto conserva único stock base; presentación tiene código único y precio comercial opcional. Resolver código entre producto y presentación impide colisiones globales.
- Documentos guardan factor/precio aplicados; editar presentación sólo afecta operaciones nuevas. Compra de2 cajas12 ingresa24 unidades; devolución1 caja sale12.
- Lista por cliente con precios explícitos por producto/presentación y vigencia. Prioridad: precio de lista vigente → precio de presentación → precio de catálogo. Promociones se aplican sobre precio resuelto sólo si la lista permite acumulación; default no acumular. Descuento manual mantiene permiso actual y se muestra separado.
- Presupuesto/pedido aceptado conserva precio acordado; cotización nueva utiliza lista vigente. Caja cliente anónimo usa catálogo/presentación sin exigir seleccionar lista.
- Condiciones de pago: vencimiento único o cuotas de obligación, sin intereses automáticos. Suma exacta, residuo de redondeo en última cuota. No duplicar deuda padre. Pago explícito o FIFO por vencimiento; vencimiento desconocido se presenta separado.
- No desactivar presentaciones rompiendo venta de códigos existentes: retirar uso nuevo y conservar resolución histórica; si código de presentación sigue activo para venta, informar que debe retirarse antes de OFF.

## Aceptación

1. Comprar2 cajas12 y vender3 unidades deja21; modificar factor luego no cambia movimientos previos.
2. Precio100, lista90 sin acumulación y promoción10% →90; con acumulación autorizada →81. Mostrar regla aplicada.
3. Deuda100 centavos en3 cuotas →33/33/34, total100; pago40 deja cuota1 saldada y7 aplicados a cuota2.
4. Lista vencida vuelve al precio base con aviso antes de confirmar, no modifica pedido aceptado.

## Plan

**Crear:** `src/shared/presentations.ts`, `src/shared/price-lists.ts`, `src/shared/payment-terms.ts`, `src/worker/products/presentations.ts`, `src/worker/pricing/price-lists.ts`, `src/worker/accounts/installments.ts`, `tests/integration/wholesale-options.test.ts`, `tests/web-e2e/wholesale-options.spec.ts`.
**Extender:** catálogo/códigos, ventas/promociones/compras, partidos/cliente, agenda y allocations; paneles dentro de Productos y Clientes. Cuatro tablas del modelo.

- [ ] T8.1 Factores/snapshots/códigos únicos y cálculos enteros; compras/ventas/devoluciones coherentes y migración de catálogo sin cambios de unidad.
- [ ] T8.2 Resolver lista/precio/promoción en lógica compartida, sin consulta SQL por línea; recuperar precios de hasta100 productos en una consulta acotada.
- [ ] T8.3 Cuotas y aplicaciones, reversión, mora por fecha calculada, saldo padre reconciliado; no convertir todas las deudas antiguas a cuotas.
- [ ] T8.4 Formularios progresivos, explicación del precio, etiquetas de presentación y agenda; teclado y benchmark carrito50 líneas.

**Fuera:** variantes matriz, composición de kits, moneda extranjera y financiación con intereses; [evolución](../future.md).
