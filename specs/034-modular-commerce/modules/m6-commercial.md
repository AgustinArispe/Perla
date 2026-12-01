# M6 — Presupuestos, pedidos, reservas y entregas

**Prioridad:** P2, E7. **FR:** 07. **Dependencias:** M0, clientes; cuentas para venta a crédito; M4 para señas. Lotes sólo si corresponden. No reemplaza las órdenes preparadas para Caja.

## Spec

- Presupuesto DRAFT/SENT/ACCEPTED/REJECTED/EXPIRED/CANCELLED, con cliente, vigencia, condiciones y snapshot de precios. Enviar no implica enviar correo: genera documento para descargar/imprimir. Aceptación manual auditada por operador autorizado; propuesta vencida requiere nueva versión.
- Convertir aceptación en pedido una sola vez; también crear pedido directo. Pedido DRAFT/CONFIRMED/PARTIAL/FULFILLED/CANCELLED. Líneas confirmadas no se editan sobre cantidades entregadas; reducir pendiente exige liberar reservas correspondientes con motivo.
- Reserva explícita por ubicación y lote opcional. Disponible = físico utilizable − reservado vigente. No reservar lote bloqueado/vencido ni vender en Caja existencias comprometidas. Aplicar esta regla también a traslados, mermas y conteos: ajustes físicos pueden revelar faltante, pero deben señalar reservas afectadas y bloquear su entrega hasta reasignar.
- Confirmar pedido no crea venta ni deuda; seña usa M4. No habilitar facturación completa anticipada en esta entrega: se registra venta económica por cada entrega. Esto evita una segunda política de reconocimiento y salida física.
- Entrega parcial confirma venta, remito, salida física y consumo de reserva en una transacción. Si no tiene reserva, valida disponible libre. La cantidad efectivamente entregada no supera pendiente. Pagos/señas se asignan a esa venta; restante va a cuenta corriente sólo si está autorizada.
- Remito generado representa la salida ya aplicada; imprimir/marcar recibido nunca vuelve a mover stock. Remito tradicional de venta mantiene comportamiento anterior.
- Cancelar remanente libera reservas y conserva ventas/entregas. Devolución de una entrega usa devoluciones actuales y referencia venta; no reabre automáticamente pedido. Reposición se acuerda creando nueva línea/pedido vinculado.
- Conflicto de stock/precio/permiso muestra causa y conserva borrador. No sustituir producto ni cambiar precio acordado automáticamente.

## Aceptación

1. Físico10/reserva6: Caja sólo dispone4; entrega2 deja físico8/reserva4/disponible4.
2. Dos reservas de6 sobre10: una confirma, otra rechazada; sin negativos ni sobreventa.
3. Presupuesto aceptado convertido dos veces devuelve el mismo pedido.
4. Entrega2 con respuesta perdida: reintento devuelve una venta y un remito, no otra salida.
5. Pedido6, entrega2, cancelar4: entregado2 permanece; reserva0, resto cancelado4 y estado explicativo.
6. Seña30.000 y dos entregas20.000 cada una: aplicar20.000+10.000, cobrar/deber10.000; reportes ventas40.000, sin contar seña como venta.

## Plan

**Crear:** `src/shared/commercial-orders.ts`, `src/worker/commercial-orders/service.ts`, `src/worker/commercial-orders/reservations.ts`, `src/worker/commercial-orders/queries.ts`, `src/renderer/features/commercial-orders/CommercialOrdersPage.tsx`, `tests/integration/commercial-orders.test.ts`, `tests/web-e2e/commercial-orders.spec.ts`.
**Extender:** servicios ventas, stock/lotes, remitos, anticipos, contratos y navegación existentes; tres tablas del modelo.

- [ ] T6.1 Presupuestos persistentes, versiones, aceptación y conversión única; snapshots y prueba de vencimiento. Liberable con QUOTATIONS sin pedidos visibles si éstos siguen apagados.
- [ ] T6.2 Pedido directo/desde presupuesto, cantidades pendientes y cancelación parcial; enlaces de documentos y revisión optimista.
- [ ] T6.3 Reserva transaccional y consulta de disponible compartida por Caja/traslados/entregas; pruebas simultáneas, lote bloqueado y conteo con faltante. No crear un cálculo de disponible distinto en cada pantalla.
- [ ] T6.4 Entrega parcial atómica reutilizando venta y remito; incorporar origen comercial para evitar doble descuento. Fallos simulados en cada efecto revierten toda transacción.
- [ ] T6.5 UI bajo Ventas, detalle con línea de documentos y saldos; teclado, señas, exportación y apagado con pendientes. Benchmark disponibilidad durante ventas y listados de pedidos.

**Fuera de esta entrega:** factura total antes de entregar, adjudicaciones, expedientes, picking por olas y logística de rutas.
