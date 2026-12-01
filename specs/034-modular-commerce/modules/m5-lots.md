# M5 — Multilot y trazabilidad operativa

**Prioridad:** P1, E2. **FR:** 06. **Activación:** LOTS actual, sin flag redundante para cada pantalla.

## Spec

- Una línea de recepción admite varios lotes con cantidades cuya suma sea la recibida. Producto/posición comercial sigue único; splits físicos persisten en lot_movements con vínculo a línea.
- Lote con identidad producto+código+vencimiento validada; si código existente tiene vencimiento incompatible, bloquear y pedir resolución explícita, no fusionar silenciosamente.
- Consulta por producto/lote/ubicación/período muestra recepción, traslados, ventas, devoluciones y ajustes con documento y responsable autorizados.
- Respetar FEFO, bloqueos y vencimientos existentes; reserva comercial posterior valida lote entregable. No trazabilidad sanitaria ni psicotrópicos.
- Stock sin lotes sigue simple. Historial sólo detalla destinatario cuando existe y el rol puede verlo; venta anónima no inventa cliente.

## Aceptación

1. Recibir10 en loteA4/loteB6 deja total10, no20. Pedido de compra se considera recibido por10 una sola vez.
2. Suma splits9 o11 rechazada antes de persistir. Reintento conserva un ingreso por split.
3. Venta FEFO de5 consumeA4/B1 y consulta explica ambos movimientos.
4. Traslado/devolución mantienen lote e integridad de sumas por ubicación.
5. Recepciones históricas monolote se leen sin cambios semánticos tras migración.

## Plan

**Extender:** `src/shared/purchases.ts`, `src/shared/lots.ts`, `src/worker/purchases/service.ts`, `src/worker/lots/service.ts`, lot_movements, UI recepción y stock.
**Crear:** `src/worker/lots/trace.ts`, `src/renderer/features/stock/LotTracePanel.tsx`, `tests/integration/multi-lot-receipts.test.ts`, `tests/web-e2e/lot-trace.spec.ts`.

- [ ] T5.1 Test de suma/splits y compatibilidad de input monolote; revisar claves únicas actuales de movimientos, ampliar por identidad split sin permitir duplicado de efecto.
- [ ] T5.2 Recepción transaccional multilot, inventario y reposición cuentan total una vez. Reconciliación física vs lotes al terminar.
- [ ] T5.3 Consulta paginada por lote y documento, índices por FK; integrar permisos/historial y exportación.
- [ ] T5.4 UI fila simple con detalle Lotes sólo al necesitarlo; pruebas scanner, FEFO y devoluciones; benchmark lote con miles de movimientos.

**Persistencia:** cero tablas nuevas. Si esquema de movimientos no soporta split, reconstruir constraints versionadamente, no guardar cantidades únicamente en JSON.
