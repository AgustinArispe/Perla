# Plan de implementación — Comercio modular

> Para ejecutar: leer spec, contratos, modelo y plan del módulo; usar `executing-plans` por entregas verificables. No comenzar todos los módulos simultáneamente.

**Goal:** completar administración y venta por encargo sin ralentizar Caja ni saturar la interfaz.
**Architecture:** monolito modular existente, servicios de dominio y contratos compartidos; API única y SQLite central. No microservicios ni una base por módulo.
**Tech Stack:** Node 24, TypeScript strict, Fastify, worker, better-sqlite3, React/Vite, Vitest y Playwright; lockfile actual.
**Spec:** [spec.md](spec.md). **Fecha:** 2026-10-31. **Rama real:** `codex/desarrollo`, base `2c68e4e`.

## Restricciones globales

- Centavos/gramos/unidades enteras; transacciones atómicas e idempotentes, sin red dentro de ellas.
- No editar migraciones 001–038; nuevas versiones se numeran al implementar, con respaldo y recuperación probada.
- Reutilizar `business_features`, `business_settings`, `parties`, `account_payments`, `audit_events`, `operation_results`.
- No nuevo ORM, Redis, bus distribuido, EAV o JSON universal para datos consultables.
- No crear contenedores ni detener ServiPronto. Pruebas sobre bases aisladas.
- No confundir vistas SQL con tablas físicas: migraciones 032–035 consolidaron entidades y dejaron vistas de compatibilidad.

## Secuencia de entregas

| Entrega | Trabajo | Depende de | Resultado liberable |
|---|---|---|---|
| E0 | M0 funciones y benchmark | Base actual | Activación segura y mediciones |
| E1 | M1 gastos/resultados | E0 | Resultado operativo estimado |
| E2 | M5 multilot/trazabilidad | E0 | Recepción y trazabilidad real |
| E3 | M2 recepción/factura | E0, E2 si LOTS activo | Compra rápida o separada |
| E4 | M3 devolución proveedor | E3 | Recupero conciliado |
| E5 | M4 anticipos | E0, E3 para proveedores | Señar y aplicar |
| E6 | M7 importación/contador | E1, E3, E5 | Apertura y consulta seguras |
| E7 | M6 circuito comercial | E0, E5; E2 si LOTS activo | Venta por encargo completa |
| E8 | M8 presentaciones/listas/plazos | E7, E3 | Mayorista simple optativo |
| E9 | M9 tesorería/control | E1, E4, E5 | Fondos manuales, cierres |

M5 y diseño de M7 pueden prepararse temprano; migraciones y escrituras comunes se integran secuencialmente. M6 se diseña completo aunque presupuestos se libere primero. Una entrega no obliga al cliente a activar las otras.

## Technical Context y estructura

- `src/shared/`: contratos y validación.
- `src/domain/`: dinero, cantidades, dependencias y permisos.
- `src/worker/<dominio>/`: servicios y consultas parametrizadas de cada dominio.
- `src/worker/db/migrations/`: esquema/índices/migración de datos.
- `src/renderer/features/<dominio>/`: UI sobre componentes y tokens existentes.
- Transporte: registro de operaciones actual, no API paralela.
- `tests/unit`, `tests/integration`, `tests/web-e2e`: dominio, SQLite real, HTTP y teclado.

Archivos actuales/propuestos y tareas en [planes de módulos](modules/README.md). No concentrar los nuevos casos en `control/operations.ts`; delegar a servicios acotados. Para efectos entre dominios, operación interna usando la misma transacción, nunca HTTP interno.

## Constitution Check

I–V: Caja corta, exactitud, atomicidad, recuperación y pruebas reales conservadas. VI: el rol de consulta requiere en E6 enmienda minor explícita y matriz de permisos, antes de liberar; no dar al contador rol con escritura. VII: sesión, CSRF, Origin y permisos de servidor conservados. No ampliar a multi-API, multiempresa fiscal o conectores. Diseño compatible excepto la extensión de rol declarada; no cambiar constitución durante esta planificación.

## Rendimiento: metas y protocolo

Metas a validar, no resultados medidos. Referencia: 2 vCPU, 4 GiB RAM, SSD, Node 24, API única, cinco clientes concurrentes. Registrar CPU, SQLite, SO, tamaño DB y versiones.

| Perfil | Datos aislados |
|---|---|
| A | 4.004 artículos y cinco meses, regresión respecto de base actual |
| B | 25.000 artículos, 250.000 ventas, 1.000.000 líneas, 50.000 compras, 20.000 pedidos y 100.000 movimientos de cuenta |

- Calentar 20 operaciones, medir 200 por caso, tres ejecuciones; p50/p95/p99 y lectura fría aparte. Mezclar búsquedas, confirmaciones, informe y exportación.
- Código exacto SQL ≤30 ms p95; listas SQL ≤100 ms y HTTP local ≤500 ms. Escritura normal ≤700 ms p95 para ≤50 líneas, transacción ≤100 ms p95. Documentos mayores se miden aparte.
- Informe mensual ≤2 s p95. Caja ≤110% de baseline y límite absoluto. Incumplir cualquiera bloquea liberación.
- Páginas de 50, máximo 100; cursores `(fecha,id)` estables en nuevos históricos. No OFFSET creciente. Configuración pequeña puede leerse completa con límite fijo.
- Autocompletar debounce 180 ms, descartar respuestas obsoletas, mínimo dos caracteres salvo código exacto. Prefijo normalizado indexado; fragmentos sólo con índice/benchmark específico, no barrido `LIKE '%texto%'` del histórico.
- Listado ≤5 consultas por página, independiente de filas; total sólo cuando se solicite. No N+1 ni cargar todo en React.
- `EXPLAIN QUERY PLAN` para filtros de tablas grandes; justificar scans de tablas pequeñas/agregados acotados. Índices según consultas, sin duplicados; medir costo de escritura. No funciones sobre columnas de fecha en WHERE.
- Exportación por bloques de 500–1.000, memoria incremental ≤100 MiB en B, cancelable, una tarea pesada por servidor, snapshot consistente. Evitar lectura larga que impida checkpoint WAL.
- Si el worker serial bloquea Caja, separar consultas pesadas a conexión/worker de lectura; medir bajo carga. No asumir que sacar SQL del navegador evita bloqueo del servidor.
- Caché sólo configuración por revisión; invalidar al commit/restore. Agregados persistidos sólo si consultas optimizadas fallan, con reconciliación/reconstrucción.
- Apagado: cero fetch/polling/trabajos propios; carga diferida de pantallas. Nuevos chunks administrativos fuera del bundle inicial de Caja; comparar tamaños.

## Tareas y disciplina de entrega

### Presupuesto de consultas y recursos en Railway

La secuencia de implementación y los criterios de fluidez por recorrido están en el [plan de eficiencia web](eficiencia-web.md).

- **Esquema candidato:** 90 tablas físicas contando `schema_migrations`, frente a 64 del esquema registrado (44). El candidato se midió con el migrador hasta la versión 54 tras reutilizar `import_batches` para el progreso de aperturas. Recontar al cerrar las migraciones. Consolidar relaciones 1:1 que compartan ciclo de vida cuando se preserven restricciones, historial y rendimiento.
- **Menos pedidos por sesión:** reutilizar catálogos y configuración por revisión en el cliente, agrupar lecturas iniciales por pantalla y cargar detalles al abrirlos. Eliminar polling propio de módulos apagados y pantallas inactivas. Invalidar sólo consultas afectadas tras una escritura. Usar `ETag` privado en lecturas aptas cuando la revisión pueda resolverse sin recalcular el resultado. La autorización se verifica antes de responder, incluso para un 304.
- **Menos trabajo por pedido:** consultas agrupadas, proyección de columnas, paginación por cursor e índices verificados con `EXPLAIN QUERY PLAN`. Evitar conteos globales cuando alcanza saber si hay otra página. Cachear configuración y catálogos acotados por revisión, con límite de memoria, ámbito por negocio y permisos, invalidación tras commit y vaciado al restaurar. Agrupar lecturas simultáneas idénticas dentro del mismo ámbito autorizado.
- **Consistencia:** SQLite es la fuente de verdad. Stock disponible, cobros, saldos y cierres se validan dentro de la transacción que escribe. Revisión optimista e idempotencia para reintentos. La respuesta de escritura devuelve el estado confirmado necesario para actualizar la pantalla sin una recarga general. La caché de lectura nunca autoriza ni decide escrituras.
- **Despliegue inicial:** una instancia con SQLite en volumen persistente. Mantener WAL y transacciones cortas. Acotar concurrencia de informes, exportaciones e importaciones para proteger Caja. Medir primero antes de sumar procesos o infraestructura de caché.
- **Criterio de entrega:** ejecutar la misma carga representativa antes y después. Registrar pedidos HTTP por recorrido, bytes transferidos, consultas por operación, p95 SQL y HTTP, espera de escrituras y errores. Comparar CPU, RAM, tráfico y disco en Railway. Además de los límites de rendimiento del plan, exigir menos pedidos repetidos y verificar que las lecturas concurrentes con informes e importaciones no degraden Caja por encima del límite acordado. Probar restauración, invalidación y dos sesiones que compiten por el mismo stock o saldo.

Cada tarea de módulo incluye alcance, archivos, escenarios y criterio de cierre. Secuencia: test de comportamiento fallando → migración/contrato/servicio → integración real → interfaz → recorrido HTTP/teclado → benchmark → revisión y commit acotado. No incluir DB ni documentos fuente de terceros.

Prueba guía de reserva concurrente (fixture propuesta de E7, dos solicitudes HTTP contra SQLite temporal):

```ts
it('impide consumir dos veces el disponible', async () => {
  const f = await commercialFixture({ physical: 10 });
  const outcomes = await Promise.allSettled([
    f.reserve({ order: 'A', quantityBase: 6, operationKey: 'a' }),
    f.reserve({ order: 'B', quantityBase: 6, operationKey: 'b' }),
  ]);
  expect(outcomes.filter(x => x.status === 'fulfilled')).toHaveLength(1);
  expect(await f.stock()).toEqual({ physical: 10, reserved: 6, available: 4 });
});
```

## Migración y rollback

Base vacía y copia esquema 38; funciones encendidas/apagadas; migración interrumpida; restore; histórico previo. Respaldo consistente, `integrity_check`, `foreign_key_check`, totales/cantidades y permisos. Reconstrucciones usan FK a tablas reales, no vistas. Revertir versión requiere restaurar DB compatible en mantenimiento; no restaurar ciegamente si entraron operaciones posteriores sin conciliarlas.

## Complexity Tracking

Se aceptan tablas hijas por cardinalidad múltiple e integridad. No tabla por pantalla/cliente/estado. El presupuesto inicial era de **18 nombres, 17 tablas realmente nuevas** (incluía `import_batches`, ya existente). Tras consolidar la reversión de créditos de proveedor, los borradores contemplan **26 tablas nuevas en total**, una registrada y 25 sin registrar. El [inventario y sus alternativas](inventario-tablas-2026-11-02.md) documenta cada desviación; aún se requiere decidir el diseño final y medir consultas, escrituras y espacio antes de liberar. No construir tablas de módulos futuros anticipadamente.

Comandos y evidencia esperada: [quickstart](quickstart.md).
