# Auditoría de las 100 tablas de Perla

8 de diciembre de 2026 · SQLite · esquema v64 · código local. [Diccionario físico](../documentacion/referencia-base-datos.md) · [Consultas de los servicios](consultas.md)

## Resultado en la versión 65

El esquema implementado tiene **95 tablas físicas**. El número de recibo quedó en el pago, el plan en la configuración del negocio, el perfil fiscal en su unidad, el origen del PED en su renglón y la ubicación vigente en su terminal. Esta última relación admitía como máximo una fila por terminal. Se mantienen la fecha de asignación, las claves foráneas, la revisión independiente del plan y los números ya emitidos. El origen del renglón sigue admitiendo una empresa y un depósito. Si se habilita abastecer una misma línea desde varios depósitos, habrá que modelar esas asignaciones múltiples.

La migración aplica también el índice completo para reservas por línea y retira el índice comercial duplicado. El catálogo usa el cursor compuesto. La regresión parte de v64 con datos en las cinco relaciones y verifica integridad, reintentos y reversión de una transacción. Una prueba local adicional emitió 160 recibos con ocho conexiones independientes sin huecos ni duplicados. [Migración](../../src/worker/db/migrations/065_entity_extensions.sql) · [Prueba de actualización](../../tests/integration/entity-extensions-migration.test.ts)

## Decisión inicial sobre v64

Mantener por ahora las 100 tablas. Hay dos optimizaciones de lectura medibles y un índice duplicado que se pueden resolver sin tocar el modelo comercial. Para simplificar el esquema hay dos fusiones razonables para una primera etapa, de 100 a 98 si pasan las pruebas de migración. El beneficio esperado es mantener menos estructuras. No se ha medido una mejora de latencia por esas fusiones.

Relevamiento sobre una copia en memoria del perfil sintético B, con el DDL de la migración 064 aplicado sobre v63. El catálogo contiene 100 tablas propias, 38 vistas, 106 disparadores y 160 índices explícitos. SQLite registra además 182 índices automáticos de restricciones. Se inspeccionaron claves, índices y referencias de las 100 tablas, además de las consultas de catálogo, reservas, documentos, cobranzas y reportes. La muestra sirve para probar planes de ejecución. La frecuencia de uso por empresa, los tiempos con red y los picos de escrituras simultáneas requieren mediciones del despliegue.

## Mejoras de acceso, en orden de prioridad

| Prioridad y operación | Resultado observado | Cambio recomendado |
|---|---|---|
| 1. Consultar la reserva de un renglón de PED | 20.000 reservas, mediana **0,343 → 0,001 ms**. El plan cambia de recorrer todas las reservas a buscar por clave. La consulta se repite por artículo. | Agregar un índice completo en `stock_reservations(line_id)`. Los dos índices únicos existentes distinguen reservas con lote y sin lote. Una consulta que solo filtra por línea no cumple ninguno de esos predicados. Conservar ambos índices únicos. Medir también el costo de reservar, liberar y despachar. |
| 2. Paginar el catálogo | Después de 24.001 productos activos, obtener hasta 51 identificadores pasó de **0,762 → 0,007 ms**. Las filas y el orden coincidieron. | En `products/repository.ts`, expresar el avance como `(p.search_name,p.id) > (?,?)`. El plan actual solo busca por activo y evalúa el cursor fila a fila. El nuevo usa también el nombre y el ID para posicionarse. El índice ya existe. Mantener la validación del cursor y probar nombres repetidos, filtros de marca y rubro, última página y resultados vacíos. |
| 3. Insertar líneas de COT, ORC y PED | `commercial_lines_document(document_id,position)` duplica la clave de `UNIQUE(document_id,position)`. Antes y después de quitar el índice explícito, el listado dio las mismas 101 filas en **0,012 ms**, sin ordenamiento temporal. | Retirar solo el índice explícito en una migración nueva. Cada alta dejaría de mantener una estructura. No se cuantificó el ahorro de escritura o espacio. |

Se compararon los índices normales con otras claves completas de la misma tabla, respetando orden, columnas, sentido y colación. El duplicado anterior fue el único par de cobertura encontrado entre índices completos con columnas simples cuyo índice prescindible era explícito y no único. No alcanza con comparar nombres de columnas en índices parciales, de expresión o únicos.

**Cómo reproducir.** Usar un fixture v63/v64, o crear el perfil B desde el commit v64 `46974b2` con `npm run benchmark:queries -- --profile-b` y ejecutar el siguiente comando sobre su archivo cerrado. El script trabaja en memoria. Mide nueve repeticiones después de calentar la consulta, compara todas las filas y muestra el plan. Los números corresponden a SQLite 3.54.0, sin contención. La medición del catálogo excluye el conteo y el armado de los objetos de la API. [Script de verificación](../../scripts/audit/schema-v64.py)

```sh
python3 scripts/audit/schema-v64.py .data/query-benchmarks/run-XXXXXX/fixture.sqlite
```

### Búsquedas y cálculos para una segunda medición

- **Buscar un producto.** El lector de códigos ya dispone de igualdad indexada en código externo e interno. El buscador general acepta coincidencias en medio del nombre, SKU o código, normaliza valores y cuenta todos los resultados antes de devolver una página. Un índice convencional sobre el nombre no resuelve un patrón con comodín inicial. Medir por separado conteo exacto, consulta de filas y tiempo de respuesta del selector. Si un selector solo necesita saber si hay otra página, usar `limit + 1` con un contrato propio. Preservar los totales en pantallas que los muestran. El perfil B anterior midió 24,20 ms para la búsqueda. [Mediciones previas](../query-performance.md)
- **Pendientes y entregas.** La vista `commercial_allocations` agrega entregas y reservas de líneas hijas. En una consulta de detalle conviene comprobar si SQLite materializa los saldos de todo el historial. Probar una agregación restringida a los hijos de las líneas del documento, filtrando primero `origin_line_id` y excluyendo `commercial_line_id IS NULL` de las ventas vinculadas. Comparar ORC sin hijos, múltiples PED, anulaciones y entregas parciales. Unir entregas y reservas antes de agrupar cada conjunto multiplicaría cantidades.
- **Resultados mensuales.** El perfil B anterior registró 869 ms. En `reports/queries.ts` varias consultas vuelven a recorrer ventas y devoluciones para producir totales, evolución y rankings. Perfilar cada sentencia con mes vacío, mes habitual y cierre de alta actividad. Evaluar reutilizar los agregados dentro de la misma lectura. Mantener la fecha propia de cada devolución y los costos históricos. Un resumen persistente agregaría trabajo para corregir anulaciones o movimientos atrasados.
- **Estadísticas.** Repetir los planes con la versión SQLite empaquetada y estadísticas representativas de cada instalación. Un índice que ayuda en una búsqueda selectiva puede sobrar en un informe que lee casi todo el mes. Comprobar mediana y p95 de lectura y escritura antes de desplegar.

## Fusiones y alternativas

| Estructura | Destino posible | Beneficio y condición |
|---|---|---|
| `collection_numbers` | Número de recibo opcional en `account_payments`, único cuando exista | **100 → 99.** El listado de cobranzas evitaría un JOIN y el detalle una consulta por el número. Copiar los números ya emitidos. Mantener la numeración automática atómica solo para ingresos con contraparte que correspondan a recibos, excluyendo anticipos y sus reintegros. Preservar la protección contra eliminar pagos numerados que hoy da la FK con RESTRICT. Probar reintentos y dos cajas cobrando a la vez. |
| `commercial_plan` | Columnas propias en `business_settings` | **99 → 98.** Ambos modelos representan una única configuración por instalación. Conservar el valor inicial LEGACY, la revisión y la fecha independientes del plan. Una edición del negocio no debe sobrescribir un cambio de plan concurrente. El ahorro es de estructura, marginal en rendimiento. |
| `order_sources` | Origen opcional en `commercial_lines` | Un origen por línea hoy. La tabla actual permite que solo los PED con abastecimiento ocupen espacio adicional y conserva FK de empresa y depósito. Medir frecuencia del JOIN y proporción de líneas con origen. Fusionar dificultaría soportar varios depósitos por línea en el futuro. Conservar por ahora. |
| `fiscal_profiles` | Configuración opcional en `business_units` | A lo sumo un perfil por unidad. La separación actual permite leer las unidades sin acoplarlas a la configuración fiscal. El acceso por clave primaria es directo. Conservar. |
| `supplier_return_credit_balances` | Atributos del acuerdo en `supplier_return_settlements` | El saldo tiene la misma identidad que la liquidación, pero es destino de aplicaciones y validaciones. Absorberlo exige conservar la regla que impide imputar contra una liquidación sin crédito. Sin evidencia de costo relevante. |
| `prepared_orders` | Retiro funcional de Órdenes para Caja | Tiene comandos de alta, cobro y anulación, además de referencias en Ventas y Control. Contar pendientes e historial por instalación, detectar clientes antiguos del API y definir cómo consultar operaciones cerradas antes de retirar el módulo. Ocultar una opción del menú no prueba desuso. |

**Patrones que ya están consolidados.** Clientes y proveedores comparten `parties`; COT, ORC y PED comparten cabeceras y renglones; ventas y devoluciones comparten almacenamiento con vistas específicas. En los pagos, cuotas y créditos se repite el patrón de imputación, pero cada destino tiene reglas diferentes de titularidad, vencimiento, reversión y FK. Una tabla genérica con tipo e ID trasladaría esas garantías al código. En stock, un movimiento histórico y un saldo actual responden a consultas distintas. Recalcular todo el historial en caja puede encarecer cada venta.

## Inventario por tabla

Las columnas cuentan índices explícitos y claves foráneas salientes declaradas (relaciones, incluyendo autorías). Los índices automáticos se excluyen de la columna «Índ.»; un cero puede tener una clave primaria o única indexada. La decisión se aplica al esquema v64. «Conservar» indica que la revisión no identificó una fusión justificada con los datos disponibles.

### Sistema, permisos y configuración

| Tabla | Índ. | FK | Función y decisión |
|---|---:|---:|---|
| `schema_migrations` | 0 | 0 | Historial versionado y sumas de control de migraciones. |
| `app_settings` | 0 | 0 | Configuración interna de la aplicación. |
| `business_settings` | 0 | 0 | Configuración de negocio; posible destino del plan. |
| `business_features` | 0 | 0 | Activación y modo por función, granularidad distinta del plan. |
| `commercial_plan` | 0 | 0 | Fusionar en configuración del negocio bajo las condiciones anteriores. |
| `business_units` | 0 | 0 | Identidad y revisión de cada unidad operativa. |
| `users` | 0 | 1 | Identidad y permisos de los operadores. |
| `auth_sessions` | 1 | 2 | Sesiones con caducidad y revocación independientes por usuario. |
| `auth_attempts` | 0 | 0 | Historial de intentos que alimenta el control de acceso. |
| `terminals` | 0 | 0 | Puestos registrados. |
| `terminal_locations` | 0 | 2 | Relación entre puestos y ubicaciones. |
| `user_operating_locations` | 0 | 2 | Alcance de un operador por ubicación. |
| `audit_events` | 4 | 4 | Historial de acciones y revisiones de varios módulos. |
| `operation_results` | 0 | 0 | Resultado recuperable de operaciones repetidas. |
| `drafts` | 0 | 2 | Borradores de venta y compra por propietario. |
| `saved_views` | 1 | 1 | Filtros guardados por usuario. |
| `notification_reads` | 0 | 1 | Lecturas individuales de notificaciones. |

### Catálogo, precios y promociones

| Tabla | Índ. | FK | Función y decisión |
|---|---:|---:|---|
| `products` | 5 | 2 | Maestro de artículos. Optimizar el cursor del catálogo. |
| `product_brands` | 0 | 0 | Marca reutilizable, filtro independiente del rubro. |
| `product_categories` | 0 | 0 | Rubro reutilizable por múltiples productos. |
| `product_labels` | 2 | 2 | Etiquetas del artículo con identidad propia. |
| `product_presentations` | 2 | 1 | Varias presentaciones y factores por producto. |
| `barcode_sequences` | 0 | 0 | Contador de códigos; conservar la asignación atómica. |
| `import_batches` | 0 | 0 | Trazabilidad de lotes de importación. |
| `price_lists` | 1 | 0 | Cabecera de lista comercial. |
| `price_list_items` | 3 | 3 | Precio por producto en cada lista. |
| `product_cost_events` | 2 | 4 | Evolución del costo, distinta del precio de venta. |
| `price_change_batches` | 2 | 2 | Agrupa simulaciones y aplicaciones de cambios de precio. |
| `price_change_items` | 1 | 2 | Cambios por producto dentro de un lote. |
| `commercial_price_events` | 2 | 1 | Historial de versiones y fechas por artículo. |
| `commercial_price_reviews` | 1 | 2 | Revisión comercial del precio. |
| `promotions` | 1 | 1 | Reglas reutilizadas entre ventas. |
| `sale_promotions` | 0 | 2 | Promoción aplicada a una venta concreta. |
| `sale_promotion_allocations` | 0 | 2 | Distribución por renglón de una promoción aplicada. |

### Ventas, despacho y facturación

| Tabla | Índ. | FK | Función y decisión |
|---|---:|---:|---|
| `commercial_documents` | 4 | 6 | Cabecera compartida de cotización, orden y pedido. |
| `commercial_lines` | 3 | 3 | Renglones compartidos; retirar el índice duplicado. |
| `order_sources` | 0 | 3 | Empresa y ubicación elegidas por renglón de pedido. |
| `stock_reservations` | 4 | 3 | Varias reservas por línea, depósito y lote; indexar por línea. |
| `prepared_orders` | 1 | 6 | Revisar uso real, pendientes e historial antes de retirar. |
| `sales` | 12 | 8 | Venta o devolución con identidad y estado. |
| `sale_items` | 3 | 6 | Artículos y valores históricos, vinculables a pedido y línea devuelta. |
| `sale_payments` | 1 | 3 | Uno o varios medios por venta o reintegro. |
| `sale_events` | 1 | 2 | Eventos del ciclo de una venta. |
| `sale_receipts` | 2 | 2 | Comprobantes de la operación de venta. |
| `delivery_notes` | 5 | 7 | Remitos emitidos, anulados o reemplazados con fotografía documental. |
| `internal_notes` | 0 | 4 | Documentos entre unidades por venta y tipo. |
| `fiscal_profiles` | 0 | 1 | Perfil opcional por unidad; conservar separado. |
| `fiscal_invoices` | 2 | 3 | Estado, numeración y autorización fiscal por origen y ambiente. |

### Compras, recepción y devolución

| Tabla | Índ. | FK | Función y decisión |
|---|---:|---:|---|
| `supplier_quotations` | 0 | 2 | Cotizaciones de proveedor asociables al pedido. |
| `replenishment_orders` | 1 | 3 | Cabecera del pedido de reposición. |
| `replenishment_order_lines` | 1 | 2 | Renglones solicitados al proveedor. |
| `replenishment_events` | 0 | 2 | Eventos del pedido de reposición. |
| `replenishment_receipt_observations` | 1 | 4 | Observaciones de recepción con identidad propia. |
| `purchases` | 5 | 3 | Operación de compra o recepción. |
| `purchase_items` | 2 | 4 | Productos recibidos y cantidades de cada compra. |
| `purchase_events` | 1 | 2 | Historial de la operación de compra. |
| `supplier_invoices` | 3 | 3 | Cabecera y saldo de factura del proveedor. |
| `supplier_invoice_lines` | 0 | 2 | Conceptos facturados. |
| `invoice_receipt_allocations` | 2 | 2 | Imputación de líneas de factura a recepciones. |
| `supplier_invoice_inventory_valuations` | 0 | 3 | Valuación de inventario vinculada a facturación. |
| `supplier_invoice_period_adjustments` | 1 | 2 | Ajustes por período, independientes de la recepción. |
| `supplier_returns` | 2 | 3 | Cabecera de la devolución al proveedor. |
| `supplier_return_lines` | 1 | 3 | Renglones devueltos. |
| `supplier_return_settlements` | 2 | 4 | Liquidaciones de devoluciones, con distintos destinos. |
| `supplier_return_credit_balances` | 1 | 2 | Saldo imputable de la liquidación; conservar sus garantías. |
| `supplier_return_credit_applications` | 2 | 4 | Aplicaciones del crédito a facturas concretas. |

### Stock, depósitos y control

| Tabla | Índ. | FK | Función y decisión |
|---|---:|---:|---|
| `locations` | 1 | 0 | Depósitos y puntos de operación. |
| `inventory_balances` | 0 | 1 | Saldo agregado por producto para lecturas frecuentes. |
| `location_inventory_balances` | 2 | 2 | Existencia desagregada por depósito. |
| `inventory_lots` | 1 | 1 | Identidad del lote y sus atributos. |
| `location_lot_balances` | 0 | 2 | Existencia por lote y ubicación. |
| `stock_movements` | 9 | 11 | Historial de entradas y salidas de producto. |
| `lot_movements` | 4 | 7 | Trazabilidad de movimientos por lote. |
| `sale_item_lots` | 0 | 2 | Relación entre renglones de venta y lotes afectados. |
| `stock_transfer_requests` | 1 | 4 | Solicitudes con ciclo previo al traslado. |
| `stock_transfer_request_lines` | 0 | 2 | Cantidades solicitadas por artículo. |
| `stock_transfers` | 4 | 6 | Cabecera de traslado efectivo. |
| `stock_transfer_items` | 0 | 2 | Renglones efectivamente trasladados. |
| `stock_transfer_item_lots` | 1 | 2 | Asignación de lotes por renglón de traslado. |
| `stock_transfer_events` | 1 | 2 | Eventos del traslado. |
| `control_count_sessions` | 1 | 2 | Sesiones de conteo físico. |
| `control_count_lines` | 0 | 2 | Artículos contados por sesión. |
| `weekly_snapshots` | 0 | 0 | Cortes históricos de gestión. |

### Cuentas, caja y fondos

| Tabla | Índ. | FK | Función y decisión |
|---|---:|---:|---|
| `parties` | 3 | 1 | Clientes y proveedores comparten identidad con roles. |
| `account_payments` | 6 | 7 | Pagos, cobranzas y anticipos; posible destino del número de recibo. |
| `collection_numbers` | 0 | 1 | Integrar en el pago solo preservando asignación e historial. |
| `account_payment_allocations` | 8 | 4 | Distribución de pagos concretos entre obligaciones. |
| `account_credits` | 1 | 3 | Créditos de cuenta con saldo e identidad. |
| `opening_balances` | 2 | 2 | Saldos iniciales con fecha y titular. |
| `opening_balance_allocations` | 1 | 2 | Aplicaciones de pagos a saldos iniciales. |
| `opening_credit_allocations` | 2 | 4 | Imputaciones y reversiones de créditos iniciales. |
| `obligation_installments` | 4 | 3 | Vencimientos y saldos parciales de la obligación. |
| `installment_allocations` | 1 | 2 | Distribución de pagos por cuota. |
| `installment_adjustments` | 1 | 1 | Ajustes históricos de cuotas. |
| `installment_credit_allocations` | 4 | 4 | Imputación de créditos a cuotas, con origen trazable. |
| `expenses` | 3 | 3 | Gastos y período de imputación. |
| `register_shifts` | 2 | 5 | Apertura y cierre de caja. |
| `register_movements` | 5 | 6 | Movimientos contabilizados dentro del turno. |
| `fund_accounts` | 0 | 1 | Cuentas de tesorería. |
| `fund_movements` | 1 | 8 | Movimientos de las cuentas de fondos. |

## Criterios para aprobar una migración

1. Guardar antes y después las filas de recibos por número, titular, importe y pago, el siguiente número asignado y el plan vigente por instalación. Comparar también permisos de lectura, historial y comportamiento de las bases actualizadas desde versiones anteriores.
2. Ejecutar el cambio primero en una copia. Verificar las restricciones con `PRAGMA foreign_key_check` y `PRAGMA integrity_check`. Revisar las vistas y los disparadores que leen o escriben las tablas afectadas. La vista histórica debe seguir devolviendo los mismos recibos aunque cambie su almacenamiento.
3. Probar dos cobros concurrentes, un reintento con la misma clave y un fallo entre registrar el pago y numerarlo. Para el plan, probar una edición de datos del negocio en paralelo con el cambio de plan. Exigir numeración única y ausencia de escrituras parciales.
4. Medir por separado búsquedas, altas y liberaciones de reserva con uno y varios operadores. Registrar latencia p95 y espacio ocupado con la misma carga antes y después de cambiar índices. Si se opta por retirar Órdenes para Caja, verificar uso e historial en las instalaciones afectadas antes de diseñar esa migración.
