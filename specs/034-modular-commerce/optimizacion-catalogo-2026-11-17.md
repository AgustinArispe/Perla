# Optimización de catálogo — 17 de noviembre de 2026

Se eliminó la evaluación de LIKE y normalización de SKU/código cuando la búsqueda está vacía. Se mantienen filtros, orden y paginación. No se añadieron tablas ni índices.

Benchmark local reproducible: `node scripts/benchmark-queries.mjs --full --operation=catalog`, perfil A, 4.004 productos, 20 calentamientos y 3 series de 200 muestras.

| Medida | Antes | Después |
|---|---:|---:|
| Mediana | 0,37 ms | 0,22 ms |
| p95 | 0,50 ms | 0,30 ms |

Resultados: `.data/query-benchmarks/run-GU2xSf/results.json` y `.data/query-benchmarks/run-49P58P/results.json`. Son procesos locales distintos con fixtures equivalentes, sin red ni carga concurrente; no equivalen a tiempos de Railway.

Inspección de esquema del fixture migrado: 90 tablas de aplicación y soporte. No se encontraron índices explícitos con idéntica secuencia de columnas. Esto no demuestra ausencia de redundancia por prefijos o semántica y no justifica borrar índices ni unir tablas. No se redujo el número de tablas en esta intervención.

Verificación: TypeScript; 11 pruebas de catálogo/importación, camino crítico de Caja y rendimiento de Compras aprobadas.
