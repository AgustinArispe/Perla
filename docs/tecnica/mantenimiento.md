# 5 · Cambiar el sistema sin perder trazabilidad

[Índice](README.md)

## Antes de modificar un campo

1. Identificar pantalla, URL, adaptador y operación en [Rutas](rutas.md). Revisar si el mismo dato se usa desde escritorio, exportaciones, borradores y reintentos.
2. Buscar el validador de entrada, la estructura de salida y el método. Revisar nombres con alias, valores por defecto, precisión, límites y restricciones por rol, plan, terminal y ubicación.
3. Buscar la columna en el diccionario y en las consultas. Examinar vistas y disparadores. Decidir si debe guardarse una copia histórica del valor en el documento.
4. Cambiar en conjunto contrato, lógica, proyección de lectura y panel. Probar ausencia, valor nulo, cero, duplicado, conflicto de revisión y usuario sin permiso. Para movimientos de dinero o stock, verificar saldo previo, asiento, saldo posterior y reversión.
5. Correr `npm run typecheck` y las pruebas del módulo. `npm test` construye la API y ejecuta la suite del repositorio. Ver [entorno](../entorno-desarrollo.md) y [pruebas de seguridad web](../testing-web-security.md).

## Evolución de SQLite

La [conexión](../../src/worker/db/connection.ts) habilita claves foráneas, WAL, sincronización FULL y espera de bloqueo de 5 segundos. Desactiva la confianza en el esquema. Antes de actualizar una base existente comprueba integridad y, cuando corresponde, hace una copia con `VACUUM INTO` en `migration-backups` y verifica la copia.

El [registro de migraciones](../../src/worker/db/migrations.ts) define orden, versión y comprobación de los cambios. El corte actual tiene 63 migraciones registradas y versión final 64. Usar esa secuencia como autoridad. Algunos cambios se construyen en TypeScript.

Agregar una migración nueva y mantener intactas las ya aplicadas. Probar con una base vacía y con una copia de la versión previa. Verificar `PRAGMA quick_check`, `PRAGMA foreign_key_check`, cantidades, saldos y claves históricas. Con WAL activo, copiar únicamente el archivo principal puede omitir cambios. Usar las [herramientas de copia y restauración](../documentacion/00-e-soporte.md).

## Regenerar esta referencia

Desde la raíz, con las dependencias del proyecto y una versión de Node compatible con el módulo nativo better-sqlite3. La generación se verificó con Node 24.

```sh
node docs/documentacion/generar-referencias.mjs
node docs/tecnica/generar.mjs
git diff --stat -- docs
```

El primer script mantiene el diccionario, permisos e inventario. El segundo reconstruye SQLite en memoria y analiza TypeScript. Valida los ejemplos JSON contra los esquemas y ejecuta las consultas de diagnóstico sobre tablas vacías. No inicia el servidor ni contacta a ARCA.

Actualizar a mano los cinco capítulos y el índice cuando cambien reglas o cantidades. Revisar especialmente las entradas especiales declaradas en `generar.mjs` para importación, archivos y fiscal. Algunas replican validaciones locales del servidor. Si cambia la forma de registrar rutas, revisar los bucles del extractor y comparar ambos índices HTTP. Si desaparece un servicio, retirar también su referencia SQL antigua.

## Diagnóstico rápido

| Síntoma | Primera comprobación |
|---|---|
| Pedido ausente | Tipo, `is_orc`, filtro, cursor, permisos y unidad |
| Pendiente inesperado | Adjudicación por línea, ventas vinculadas, cancelaciones y reservas |
| REM sin cobro | Saldo de la venta y aplicaciones en Cobranzas |
| Stock descontado en otro local | Plan por línea, ubicación de despacho y documentos internos |
| FAV pendiente | Ambiente, punto, tipo, número, mensaje y consulta de autorización |
| Venta duplicada en un informe | Cardinalidad de las uniones con líneas, entregas, pagos y facturas |
| Bloqueo o tiempo agotado | Cola de trabajo, transacciones en curso y resultado por clave antes de reenviar |
| Error al abrir la base | Versión, integridad, espacio para la copia, permisos del directorio y registro de migraciones |
