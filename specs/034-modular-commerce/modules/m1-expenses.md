# M1 — Gastos y resultado operativo estimado

**Prioridad:** P1, E1. **FR:** 02. **Requiere:** M0; registrar gasto no obliga a activar tesorería avanzada.

## Spec

- Alta con categoría, fecha de reconocimiento, importe, descripción y tercero/referencia opcionales. ARS. Confirmado inmutable; corregir por reversión y reemplazo.
- Separar reconocido de pagado. Confirmar pagado ejecuta gasto+pago en una transacción; gasto pendiente va a agenda, pagar no genera otro gasto.
- Categorías pequeñas editables en configuración con clave estable. Archivar categoría usada sin renombrar snapshots históricos.
- Retiro/aporte del dueño y transferencias no se clasifican como gasto operativo. Compra de mercadería no se carga de nuevo como gasto: su costo entra por costo de ventas.
- Resultado estimado = ventas netas − costo conocido de esas ventas − gastos reconocidos ± ajustes de costo atribuibles. Mantener detalle de cobertura y exclusiones; si hay ventas sin costo, avisar que resultado es parcial y no imputarles costo cero silencioso.
- Período por fecha comercial de reconocimiento; pago por fecha efectiva. Anulación del gasto revierte reconocimiento y, si estaba pagado, exige definir reintegro real o saldo a favor documentado; nunca crear dinero ficticio.
- Recurrencia primera versión: duplicar como borrador con próxima fecha elegida. Generación automática queda en evolución.

## Aceptación

1. Venta 100.000/costo60.000/gasto10.000 → estimado30.000; pagar gasto mañana no modifica resultado de mañana.
2. Reintento de confirmar gasto pagado deja un gasto, un pago, un movimiento.
3. Caja sin turno abierto rechaza pago CASH y conserva borrador, no gasto parcialmente pagado.
4. Gasto pendiente y pago parcial 4.000 sobre10.000 deja6.000 en agenda.
5. Desactivar EXPENSES conserva10.000 en informe histórico y permite consultar reversión autorizada.

## Plan

**Crear:** `src/shared/expenses.ts`, `src/worker/expenses/service.ts`, `src/worker/expenses/queries.ts`, `src/renderer/features/expenses/ExpensesPage.tsx`, `tests/integration/expenses.test.ts`, `tests/web-e2e/expenses.spec.ts`.
**Extender:** reportes `src/worker/reports/queries.ts`, `src/shared/reports.ts`, permisos, registro operaciones, agenda y pagos existentes; migración expenses y destinos de aplicación.

- [ ] T1.1 Pruebas de fechas/cobertura/reversión y migración; servicio post/reverse con auditoría y categorías. Entrega: gasto reconocido correcto incluso sin pago.
- [ ] T1.2 Pago parcial/completo en transacción compartida con caja y aplicaciones; validar caso de reintegro y reintentos. Entrega: conciliación agenda↔pagos↔caja.
- [ ] T1.3 Consulta mensual indexada y exportación desglosada; tests de fórmula, históricos y costos faltantes. Integrar Resultados sin llamar ganancia neta al estimado.
- [ ] T1.4 UI Gastos, detalle y acción pagar, borrador recuperable; teclado, rol y flag; benchmark páginas/mes.

**Persistencia:** una tabla. Gastos de compra y fondos no duplican documento económico.
