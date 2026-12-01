# M7 — Importación guiada y consulta para contador

**Prioridad:** P1/P2, E6. **FR:** 08. Importar no exige activar todas las funciones: cada tipo exige sólo su función destino.

## Spec

- Reutilizar importación de catálogo; sumar clientes, proveedores y saldos iniciales. No importar histórico transaccional completo ni credenciales.
- Recorrido archivo → mapear columnas → previsualizar errores/duplicados/totales → confirmar → resultado conciliado. CSV/XLSX, límites iniciales 20 MiB/25.000 filas, rechazar antes de procesar archivos fuera de límite; archivos mayores se dividen explícitamente.
- Clientes/proveedores se resuelven por identificador externo estable o elección explícita; nombre parecido no fusiona automáticamente. Preservar tercero de doble rol y separar saldos por dirección.
- Apertura de deuda/crédito no crea venta, gasto ni efectivo. Stock inicial se importa por circuito de apertura existente, con ubicación/lote según reglas activas; no sobrescribir stock operativo.
- Antes de confirmar, hash del archivo, mapping, revisión y resultados de validación deben coincidir. Confirmación atómica para maestros/saldos dentro de lote limitado; cargas grandes por lotes identificados con progreso y reintento de filas sin duplicados. No anunciar atomicidad de todo el archivo si se confirmó parcialmente.
- Un archivo repetido devuelve resultado previo salvo que el dueño elija nueva importación con nueva referencia y justificación; cambios de mapping vuelven a validar.
- Rol CONSULTANT de sólo lectura con lista explícita: resultados, compras/facturas, gastos, cuentas y exportaciones autorizadas. Sin gestión de usuarios, backups completos, configuración, escritura ni datos secretos. Revocar acceso invalida sesiones según mecanismos actuales.

## Aceptación

1. Importar dos veces apertura por100.000 deja saldo100.000, sin ventas/gastos del mes.
2. Fallar después del segundo lote y retomar completa los faltantes, conserva listado de filas confirmadas y no duplica.
3. Errores de unidad, fecha, tercero y decimales se muestran por fila; no corrección silenciosa de importes.
4. CONSULTANT consulta/exporta autorizados; cualquier POST financiero/administrativo directo devuelve denegado.
5. Usuario con CONSULTANT revocado pierde sesión, incluido enlace de exportación pendiente.

## Plan

**Crear:** `src/shared/onboarding-imports.ts`, `src/worker/imports/service.ts`, `src/worker/accounts/opening-balances.ts`, `src/renderer/features/imports/ImportWizard.tsx`, `tests/integration/onboarding-imports.test.ts`, `tests/web-e2e/consultant-access.spec.ts`.
**Extender:** importador de productos, parties, agenda/aplicaciones, auth y `src/domain/permissions.ts`; dos tablas propuestas.

- [ ] T7.1 Contratos de mapping y formatos por tipo, preview limitado y deduplicación; fixtures con errores sin datos personales reales.
- [ ] T7.2 Aperturas aplicables/cancelables, conciliación por dirección, commits por lotes y recuperación; probar import repetido/abortado.
- [ ] T7.3 Extensión de rol y enmienda minor de constitución con matriz de operaciones de lectura/exportación; probar HTTP directo y prohibición de escalada.
- [ ] T7.4 Wizard con resumen de impacto y resultados descargables, guía de puesta en marcha; validar consumo de memoria y que la carga no bloquee Caja.

**Decisión de operación:** aperturas de stock/dinero se hacen durante puesta en marcha o mantenimiento acordado. Si hay movimientos posteriores, corregir con ajuste trazable; no permitir deshacer importación borrando datos relacionados.
