# Exportación Excel de gran volumen: trabajo pendiente

Diagnóstico por lectura de código; no constituye una implementación ni una medición de rendimiento.

## Estado actual

- `src/server/excel.ts`: `collectSelections`/`pageAll` acumulan filas en arreglos; `ExcelJS.Workbook` conserva el libro y `writeBuffer()` produce otra copia. Los límites varían según el conjunto; el general es 50.000 filas.
- `src/server/worker.ts`: la cola serial espera el resultado de `exports.excel`; durante la exportación las demás operaciones enviadas a ese worker, incluida Caja, esperan.
- `src/server/rpc.ts` y `src/server/app.ts`: resultado binario entero cruza el worker y se envía como `Buffer`.
- `src/renderer/web-client.ts`: `response.blob()` materializa la descarga en el navegador.
- Los filtros, selección persistente, permisos por operación y hojas múltiples tienen semánticas distintas por conjunto. Cambiar únicamente `writeBuffer()` por un stream no cumple el objetivo del plan.

## Entrega técnica propuesta

1. Autorizar sesión, rol, función, dataset y filtros en el servidor existente. Crear una solicitud acotada y tipada para una exportación; no enviar al worker de lectura credenciales ni aceptar SQL o rutas del cliente. Mantener el bloqueo de una sola exportación pesada por servidor.
2. Crear una copia SQLite consistente temporal mediante el mecanismo de backup existente o una conexión de lectura dedicada y snapshot con duración acotada. La decisión debe probar restauración/reemplazo de base y limpieza después de cortes; un lector WAL prolongado puede impedir checkpoints. Nunca abrir la conexión de exportación con `openDatabase`, que migra y escribe.
3. Ejecutar extracción y `ExcelJS.stream.xlsx.WorkbookWriter` en un worker aislado, con páginas de 500–1.000, consultas e índices por dataset y transformaciones equivalentes. Limitar memoria, tiempo, filas, selecciones y dimensiones; detener si falla la generación. Implementar en orden por dataset y verificar paridad de filtros, selección y permisos; no sustituir todos con una implementación parcial.
4. Entregar bytes con backpressure y cancelación al desconectarse. Si se genera un archivo temporal, servirlo como stream sólo tras generación exitosa, con directorio privado y limpieza en finalización, cancelación y arranque; no exponer rutas arbitrarias. Si se transmite durante generación, definir cómo comunicar errores una vez enviados headers.
5. Evitar `response.blob()` en las descargas grandes; evaluar descarga del navegador mediante mecanismo compatible con sesión/CSRF y nombres de archivo. No pasar tokens por URL. Mantener compatibilidad con navegadores y comportamiento de selección actual.
6. Pruebas reales: equivalencia de Excel pequeño por dataset (columnas, tipos, ceros iniciales, filtros, seleccionados y marca); rol denegado, función apagada y selección ajena; cancelación y limpieza; snapshot mientras otra sesión vende; exportaciones concurrentes y restore; 50.000+ filas en fixture aislada con memoria incremental medida y latencia de Caja bajo carga.

El tope de 100 MiB de memoria incremental y la ausencia de bloqueo de Caja son metas del plan maestro; todavía no se comprobaron. No se debe publicitar esta función como streaming hasta contar con evidencia de los puntos anteriores.
