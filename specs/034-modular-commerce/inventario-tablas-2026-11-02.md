# Inventario de tablas: presupuesto e implementación

**Corte:** 2 de noviembre de 2026. Inspección estática de los SQL 039–053 presentes en el workspace. Las migraciones 045 y 047–053 son borradores no registrados; este inventario no garantiza que se hayan implementado, revisado o habilitado los módulos. La 046 no existe actualmente. Antes de activar, volver a contar y evaluar el esquema vigente.

## Resultado y criterio

El presupuesto inicial de [modelo de datos](data-model.md) sumaba 18 nombres como máximo previsto, incluyendo `import_batches`, que **ya existía** antes de esta ampliación. Por eso representaba **17 tablas físicas nuevas**, no 18. Tras consolidar la reversión de crédito de proveedor en su imputación, las migraciones proponen **26 tablas físicas nuevas** sobre la base anterior a M1: una `expenses` ya registrada en 039 y 25 en borradores posteriores. Son **9 tablas nuevas más** que las 17 realmente nuevas del presupuesto inicial. La reversión conserva actor, motivo y fecha con una transición única protegida por trigger; su idempotencia y auditoría permanecen en los registros compartidos.

La cantidad se cuenta por tablas físicas que permanecen al terminar cada migración: no se cuentan índices, triggers, vistas ni tablas temporales de reconstrucción que reemplazan a otra con el mismo nombre final. `account_payments_v41`, `account_payment_allocations_v41/v45/v50` y `users_v48` reconstruyen tablas existentes y no son tablas adicionales permanentes. `import_batches` se reutiliza; no vuelve a crearse. Las columnas añadidas a tablas existentes tampoco se cuentan.

**El límite de diseño inicial fue superado; no se declara cumplido.** Esta ficha documenta razones técnicas propuestas, no aprueba automáticamente el cambio ni reemplaza la revisión de rendimiento, integridad y duplicación por módulo. La implementación de módulos futuros debe evaluar nuevamente sus alternativas; no crear estas tablas para clientes individuales ni una por pantalla.

## Inventario de tablas físicas

| Migración / módulo | Tablas permanentes nuevas | Cantidad | Función y razón de integridad |
|---|---|---:|---|
| 039 / M1 | `expenses` | 1 | Documento económico propio, separado de movimientos de caja y pagos. **Ya registrada**. |
| 045 / M2 | `supplier_invoices`, `supplier_invoice_lines`, `invoice_receipt_allocations`, `supplier_invoice_inventory_valuations`, `supplier_invoice_period_adjustments` | 5 | Cabecera y líneas de factura; vínculo N:M con recepciones; valoración declarada y ajuste de período inmutables, consultables por fecha sin interpretar auditorías. |
| 047 / M7 | `opening_balances`, `opening_credit_allocations`, `opening_balance_allocations` | 3 | Obligaciones/créditos iniciales; imputaciones de créditos a varias obligaciones y de pagos a aperturas con referencias verificables. `import_batches` se reutiliza. |
| 048 / M7 | Ninguna | 0 | `users_v48` reconstruye `users`, no añade tabla final. |
| 049 / M6 | `commercial_documents`, `commercial_lines`, `stock_reservations` | 3 | Documentos y líneas históricas; compromisos de stock independientes del físico y consultables por producto/ubicación. |
| 050 / M4 | Ninguna | 0 | Reconstruye `account_payment_allocations`; anticipos usan pagos, asignaciones y resultados de operación existentes. |
| 051 / M3 | `supplier_returns`, `supplier_return_lines`, `supplier_return_settlements`, `supplier_return_credit_balances`, `supplier_return_credit_applications` | 5 | Documento, líneas y resolución; saldo a favor y aplicaciones con reversión de transición única, separados de movimientos de efectivo. |
| 052 / M8 | `product_presentations`, `price_lists`, `price_list_items`, `obligation_installments`, `installment_adjustments`, `installment_allocations`, `installment_credit_allocations` | 7 | Presentaciones/listas; vencimientos por obligación; ajustes y desgloses de pagos o créditos entre cuotas, con referencias y reversión. |
| 053 / M9 | `fund_accounts`, `fund_movements` | 2 | Cuentas y movimientos con origen verificable y conciliación; evita representar transferencias como ventas o gastos. |
| **Total** | | **26** | **1 registrada + 25 propuestas sin registrar**. |

Las migraciones 040, 042, 043 y 044 modifican atributos/índices pero no crean tablas nuevas permanentes. La 041 reconstruye pagos/asignaciones existentes. La versión actual registrada debe comprobarse en `src/worker/db/migrations.ts` antes de ejecutar una migración.

## Desviaciones respecto del presupuesto original

| Módulo | Inicial, nombres / nuevas reales | Actual nuevas | Diferencia | Motivo y alternativa a revisar |
|---|---:|---:|---:|---|
| M1 | 1 / 1 | 1 | 0 | Se conserva un único documento de gasto. |
| M2 | 3 / 3 | 5 | +2 | Valoración de stock y reconocimiento económico se realizan en momentos distintos; dos registros inmutables permiten auditar e indexar cada fecha. Evaluar si una relación 1:1 con columnas opcionales y restricciones equivalentes conservaría historia e idempotencia sin penalizar consultas. |
| M3 | 3 / 3 | 5 | +2 | Un saldo a favor puede aplicarse parcialmente a varias facturas. La reversión se conserva en la aplicación mediante transición única, actor, motivo y fecha protegidos; las claves de operación y la auditoría se conservan. |
| M4 | 0 / 0 | 0 | 0 | Reutiliza pagos y asignaciones, aunque modifica su estructura y requiere pruebas de migración e invariantes. |
| M6 | 3 / 3 | 3 | 0 | Documentos, líneas y reservas. |
| M7 | 2 / 1 | 3 | +2 | `import_batches` ya existía. Las dos relaciones de apertura distinguen aplicaciones de crédito de aplicaciones de dinero. Evaluar convergencia con asignaciones comunes sólo con FK, reversión y consultas equivalentes. |
| M8 | 4 / 4 | 7 | +3 | Ajustes de cuotas y reparto por cuota de pagos o créditos conservan origen y reversibilidad. Evaluar unificación tipada sólo si preserva FK exclusivas e historial, sin EAV ni campos ambiguos. |
| M9 | 2 / 2 | 2 | 0 | Cuenta y movimiento, compartidos por fondos. |
| **Total** | **18 / 17** | **26** | **+9** | No confundir nombres originalmente presupuestados con tablas nuevas. |

Los IDs e importes históricos necesitan FK y reglas de unicidad; un JSON genérico, agregar columnas nulas sin restricciones o eliminar relaciones no demuestra ser más liviano. Por otro lado, una tabla adicional tampoco se justifica sólo por comodidad: comparar consultas, crecimiento, espacio en disco y costo de escritura sobre datos representativos antes de cerrar cada diseño.

## Pendiente antes de liberar

1. Revisar alternativas de cada desviación, especialmente tablas 1:1 de M2; verificar la transición única de reversión de M3 y registrar decisiones sin eliminar trazabilidad para cumplir un número.
2. Aplicar la cadena real en **copia aislada** de una base compatible, comparar sumas/saldos/stock por tercero y `integrity_check` + `foreign_key_check`; cubrir datos de los módulos nuevos y recuperación tras interrupción.
3. Para cada tabla conservar ficha de cardinalidad, consultas e índices utilizados; medir espacio, tiempo de lectura y escritura, y ejecución de Caja bajo informes/exportaciones. Las métricas y benchmarks anteriores no son una aprobación del nuevo presupuesto.
4. Revisar retención, respaldos, migración y permisos; no registrar/activar migraciones de circuitos incompletos. Reconciliar [plan](plan.md) y [modelo](data-model.md) cuando se elija el diseño final.
