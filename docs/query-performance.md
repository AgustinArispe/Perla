# Consultas SQLite: diagnóstico y verificación

La [revisión de esquema v31](schema-audit.md) incorpora una segunda mejora de
Inicio. El benchmark actual incluye `homeBeforeSummaryOptimization` para medir
la ruta de v30 sobre los mismos datos que la ruta optimizada `home`.

La migración 030 agrega índices, sin modificar artículos, usuarios, contraseñas,
ventas ni cálculos. Usa el mecanismo existente de respaldo e integridad previo a
migrar una base persistente. Se aplica automáticamente al iniciar la nueva versión;
el primer arranque necesita tiempo y espacio para ese respaldo y los índices.

## Cuello de botella

Inicio obtiene las alertas de Revisión de precios. Esa revisión calcula, para cada
artículo, la última versión y fecha del historial de precios. Sin índices por
`product_id`, esas subconsultas recorren repetidamente el historial completo.

Se agregan índices por artículo/versión y artículo/fecha. Son distintos porque el
orden de inserción no necesariamente coincide con el cronológico. También se
indexan estado/fecha de ventas y devoluciones, usados por indicadores y reportes.
No se cambian permisos, conciliaciones, filtros ni el descuento de devoluciones.

## Reproducir

```sh
npm run benchmark:queries -- --baseline
npm run benchmark:queries
```

Cada ejecución crea su propia base sintética en `.data/query-benchmarks/run-*`.
Nunca abre la base activa ni usa credenciales reales. `--baseline` elimina los
cuatro índices nuevos únicamente en esa base descartable. Los datos generados y
resultados quedan fuera de Git; `results.json` guarda muestras, mediana, máximo,
versión de Node y plan de consulta.

La carga incluye 4.004 artículos, 24.000 ventas, 96.000 líneas de venta y 8.008
eventos de precios. Cada operación se ejecuta cinco veces y verifica conteos.
Estos tiempos miden el servicio y SQLite localmente: no incluyen red, descarga de
JavaScript, renderizado, límites de Railway ni una medición de la base real.

Medianas locales del 15/10/2026 con Node 24.19.0, en milisegundos:

| Operación           | Sin índices nuevos | Con índices nuevos |
| ------------------- | -----------------: | -----------------: |
| Inicio              |           1.127,83 |              92,37 |
| Revisión de precios |           1.057,90 |              82,34 |
| Reporte mensual     |              65,66 |              50,60 |

Los tiempos varían según la máquina y la carga; no son un compromiso de latencia
en producción. Catálogo y búsqueda no mostraron un cuello de botella comparable
en esta prueba (medianas menores a 8 ms), y no se alteraron sus consultas.

## Regresiones

`tests/integration/query-indexes.test.ts` verifica actualización desde v29,
conservación de datos y resultados comerciales, idempotencia, integridad y planes
que buscan por índice sin escanear las tablas. La suite general verifica también
reportes, devoluciones, stock y permisos.

## Verificación previa al despliegue · esquema 64

La migración 064 agrega índices para paginar documentos comerciales por tipo, ventas facturables por empresa y facturas por fecha. La consulta de ventas desempata por ID. SQLite pudo devolver la primera página sin ordenar todo el historial en una tabla temporal.

Mediciones locales en SQLite, con datos sintéticos. Los tiempos de consulta excluyen red y renderizado.

| Operación | Perfil A, mediana | Perfil A, p95 | Perfil B, mediana |
|---|---:|---:|---:|
| Catálogo | 0,11 ms | 0,14 ms | 0,35 ms |
| Buscar producto | 3,80 ms | 4,07 ms | 24,20 ms |
| Inicio | 12,62 ms | 13,31 ms | 125,57 ms |
| Precios | 6,36 ms | 7,00 ms | 53,04 ms |
| Informe mensual | 91,87 ms | 119,65 ms | 868,77 ms |

El perfil A usa 4.004 productos y 24.000 ventas, con tres rondas de 200 muestras (`npm run benchmark:queries -- --full`). El B usa 25.000 productos y 250.000 ventas, con cinco muestras (`npm run benchmark:queries -- --profile-b`). El informe mensual es el principal candidato a seguir optimizando con historiales grandes.

En una prueba adicional sobre el perfil B se asignaron las ventas a una unidad y se simularon 50.000 facturas en una transacción descartada. Se compararon doce consultas por caso con caché caliente, sin filtros de texto y página de 50 filas. La muestra central superior de ventas facturables bajó de 302,17 a 0,03 ms y la de facturas de 12,31 a 0,05 ms. Se comprobó igualdad de las filas y el uso de los índices con EXPLAIN QUERY PLAN. Las búsquedas parciales y las páginas profundas pueden requerir más lecturas.

En una apertura local de Chromium con una instalación de prueba, el formulario de ingreso apareció en 144 ms, Inicio en 307 ms desde el ingreso y Productos en 31 ms desde el menú. Son observaciones puntuales. Medir nuevamente con la red, volumen y concurrencia del despliegue.
