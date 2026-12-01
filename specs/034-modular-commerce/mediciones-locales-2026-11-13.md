# Mediciones locales de consultas — 13 de noviembre de 2026

Estas mediciones son una línea de referencia local, no una validación de Railway ni una comparación antes/después. Se utilizó Node 24.13.0 en Windows, AMD Ryzen 7 7700X, 32 GB RAM. SQLite y el proceso se ejecutaron en la misma máquina; no se incluyeron HTTP, red, tablet, ni concurrencia.

Los fixtures son sintéticos y aislados bajo `.data/query-benchmarks/`: perfil A con 4.004 productos y 24.000 ventas; perfil B con 25.000 productos y 250.000 ventas. El benchmark de listado usa 20 iteraciones de calentamiento y 3 series de 200 mediciones. Los tiempos abarcan la llamada al repositorio y SQLite, no solo el motor SQL.

| Operación | Perfil | p50 | p95 | p99 |
|---|---|---:|---:|---:|
| Catálogo activo, primera página de 50 | A | 0,37 ms | 0,45 ms | 0,62 ms |
| Búsqueda por texto sin coincidencias | A | 9,42 ms | 10,09 ms | 12,00 ms |
| Catálogo activo, primera página de 50 | B | 1,44 ms | 1,73 ms | 2,25 ms |
| Búsqueda por texto sin coincidencias | B | 63,44 ms | 74,12 ms | 92,21 ms |
| Búsqueda exacta de código de barras | A | 0,044 ms | 0,078 ms | 0,106 ms |
| Búsqueda exacta de código de barras | B | 0,045 ms | 0,078 ms | 0,103 ms |

El código de barras usa 100 calentamientos y 1.000 mediciones. El script asigna un código a un artículo **solo dentro de un fixture de benchmark** y comprueba su resultado. Ejecutar desde la raíz:

```powershell
node scripts/benchmark-queries.mjs --full --operation=catalog
node scripts/benchmark-queries.mjs --full --operation=catalogSearch
node scripts/benchmark-queries.mjs --profile-b --full --operation=catalog
node scripts/benchmark-queries.mjs --profile-b --full --operation=catalogSearch
node scripts/benchmark-barcode.cjs .data/query-benchmarks/run-<directorio-generado>
```

Se cumplen las metas locales de referencia para estas dos operaciones (p95 ≤30 ms para código exacto y ≤100 ms para listado). El peor caso de búsqueda de texto B medido alcanzó 114,46 ms, aunque su p95 fue 74,12 ms; debe repetirse con datos y carga representativos. Las cifras no prueban fluidez de pantalla ni capacidad simultánea: siguen pendientes p50/p95 HTTP, bytes y solicitudes por recorrido en condiciones controladas, comparación anterior/posterior de Caja, y pruebas en Railway y tablets físicas.
