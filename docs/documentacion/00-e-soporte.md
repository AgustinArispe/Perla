# Administración técnica y soporte

[Volver al índice](README.md)

| Tarea | Punto de entrada |
|---|---|
| Levantar el entorno, compilar web o escritorio | [Instalación y comandos](../entorno-desarrollo.md) |
| Desplegar API, verificar salud y recuperar datos | [Operación del backend](../backend-web.md) |
| Revisar copias desde el navegador | [Verificación de backups](../backup-browser-verification.md) |
| Localizar una tabla, relación o migración | [Esquema reconstruido en memoria](referencia-base-datos.md) |
| Localizar rutas, permisos y contratos | [Referencia de API](referencia-api-permisos.md) |
| Localizar scripts, dependencias y pruebas por circuito | [Inventario del repositorio](referencia-inventario.md) |
| Instalar credenciales de un emisor | [Preparación para ARCA](../operacion/facturacion-arca.md) |
| Ver qué módulos aparecen en cada área | [Navegación de documentos](../../src/renderer/document-navigation.ts) |

## Arquitectura y datos

La interfaz React vive en el renderer. La API web autentica la sesión, recibe el comando y lo deriva al servicio. El worker aplica las reglas y persiste en SQLite. La integración fiscal y el servicio de exportación tienen implementaciones específicas en el servidor. Los contratos compartidos definen entradas y tipos entre las capas. Para rastrear un problema seguí pantalla → ruta u operación → servicio → transacción → tablas. El inventario enlaza las pruebas del mismo flujo.

La versión del esquema y el número de migraciones pueden diferir. La referencia de persistencia se reconstruye con las migraciones registradas, en una base en memoria. Los importes monetarios internos suelen expresarse en centavos. Consultá el contrato para unidades, gramos, fechas comerciales y marcas de tiempo. Revisá compatibilidad de web y escritorio por función cuando prepares una entrega.

## Diagnóstico

| Síntoma | Primera comprobación |
|---|---|
| Una acción falta o da acceso denegado | Rol, permisos del servicio, módulo activo, unidad y terminal |
| El saldo no coincide con la venta | Devoluciones, anticipos, imputaciones parciales y cobros posteriores |
| La entrega está bloqueada | Origen de las líneas del PED, ubicación, reservas y saldo pendiente |
| Resultados difiere de caja | Fecha del movimiento, devoluciones, gastos devengados y fecha de cobro |
| Un gasto falta en el listado | Mes seleccionado, fecha comercial y registro de la operación |
| ARCA deja una emisión pendiente | Consultar el mismo comprobante, ambiente y punto de venta |
| El margen parece incompleto | Líneas sin costo y ajustes de factura de proveedor |
| Hay que restaurar | Ubicar copia, clave de recuperación y volumen correcto. Verificar primero en una instancia separada |

En una incidencia registrá identificador del documento, hora, unidad, rol y mensaje de la interfaz. Para probar correcciones usá datos de ensayo. Las semillas y las simulaciones tienen sus propios procedimientos. Para recuperación fiscal, conservá también el material del emisor en el almacenamiento privado previsto por la instalación.

## Mantener la documentación

Actualizá la guía funcional junto al cambio de circuito. Para regenerar las referencias, usá el entorno Node del proyecto y ejecutá desde la raíz:

```sh
node docs/documentacion/generar-referencias.mjs
node docs/documentacion/ensamblar.mjs
node docs/documentacion/verificar-html.cjs
```

El ensamblado necesita Python 3 con markdown-it-py. La verificación visual usa Playwright con Chromium o Chrome mediante PERLA_TEST_CHROME. El índice vincula guías de diciembre, los capítulos de octubre y las referencias generadas. Las pruebas listadas en el inventario identifican escenarios disponibles.
