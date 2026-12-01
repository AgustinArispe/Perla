# Modelo de datos y reglas de contabilización operativa

Propuesta, no DDL ejecutado. Revalidar esquema vigente al iniciar cada entrega. Base inspeccionada: migraciones 032–038 y servicios actuales. El número de tablas no sustituye integridad ni medición.

**Actualización de implementación:** el borrador 045 incorpora `supplier_invoice_period_adjustments` además de las tablas inicialmente previstas. Registra una sola imputación inmutable por línea con fecha comercial, importe, responsable y clave idempotente; permite consultar el resultado por período sin interpretar registros de auditoría JSON. Es una tabla adicional justificada por integridad y consultas indexadas, no una pantalla nueva. La migración sigue sin registrar y requiere revisión integral antes de habilitarse. El techo inicial de 18 tablas queda sujeto a revisión conforme se integren los demás borradores.

## Presupuesto de persistencia

**Desviación detectada:** el presupuesto original de 18 nombres incluía `import_batches`, que ya existía (17 tablas realmente nuevas). Tras consolidar la reversión de crédito de proveedor en su imputación, los SQL contemplan **26 tablas nuevas** sobre la base previa a M1: una registrada y 25 en borrador. Ver inventario, justificaciones y alternativas pendientes en [inventario de tablas](inventario-tablas-2026-11-02.md). La cifra inicial se conserva debajo como referencia histórica, no como descripción del estado actual ni límite cumplido.

| Módulo | Tablas nuevas propuestas | Reutiliza/extiende |
|---|---|---|
| M0 | 0 | business_features, business_settings, audit_events |
| M1 | expenses (1) | account_payments/allocations, register_movements, reportes |
| M2 | supplier_invoices, supplier_invoice_lines, invoice_receipt_allocations (3) | purchases/items como recepción, deuda/pagos/agenda |
| M3 | supplier_returns, supplier_return_lines, supplier_return_settlements (3) | stock/lotes, account_credits, documentos |
| M4 | 0 | account_payments, account_payment_allocations, operation_results |
| M5 | 0 | purchase_items, lot_movements y lotes actuales |
| M6 | commercial_documents, commercial_lines, stock_reservations (3) | delivery_notes/items, sales/items, movimientos |
| M7 | import_batches, opening_balances (2) | parties, payments/allocations, stock apertura |
| M8 | product_presentations, price_lists, price_list_items, obligation_installments (4) | products, parties, agenda y allocations |
| M9 | fund_accounts, fund_movements (2) | pagos, caja, gastos, settings/auditoría |
| Total original | **18 nombres; 17 tablas realmente nuevas** | `import_batches` ya existía. La propuesta inicial no representa el borrador actual. |

Las tablas se crean en migraciones versionadas al entregar el módulo; activarlo no ejecuta DDL. Una tabla vacía no genera trabajo periódico. Si una estructura existente cubre la relación con integridad, se elimina la tabla propuesta del presupuesto. Si no la cubre, no esconder datos en JSON sólo para reducir el contador.

## Esquema lógico y relaciones

Todas las entidades confirmables: id, fechas UTC y fecha comercial cuando corresponde, actor, revisión, clave de operación/hash vía registro común, motivo de reversión. FK con RESTRICT y checks de importes/cantidades. Borradores pueden usar JSON validado; líneas confirmadas y campos filtrables son columnas tipadas.

- **expenses**: fecha de reconocimiento, categoría estable, descripción, monto centavos, tercero opcional, referencia de comprobante, estado DRAFT/POSTED/REVERSED, saldo pendiente, versión. Categorías pequeñas en configuración versionada; desactivar categoría no cambia historia. No adjuntar binarios en SQLite. Esta entrega guarda referencia textual, no repositorio documental.
- **supplier_invoices**: proveedor, tipo/número externo normalizado, fecha, moneda ARS, total, vencimiento, saldo, estado POSTED/REVERSED, referencia legacy_purchase_id única para migración. Unicidad proveedor+tipo+número cuando existe; si falta, exigir referencia interna explícita, sin fingir número fiscal.
- **supplier_invoice_lines**: invoice_id, producto opcional para cargo, cantidad base, neto/costo unitario histórico. **invoice_receipt_allocations**: invoice_line_id, purchase_item_id, cantidad aplicada, importe atribuido; permite N:M. Sumas no superan cantidad de ninguna línea. Diferencias de precio/cargo visibles.
- **supplier_returns/lines**: proveedor, recepción/línea/lote origen, cantidad, motivo, estado DRAFT/SENT/CLOSED/CANCELLED; al enviar sale stock una vez. Cancelar SENT requiere ingreso de retorno explícito; no simple cambio de estado.
- **supplier_return_settlements**: línea de devolución, tipo CREDIT/REPLACEMENT/REJECTED, cantidad resuelta, importe, vínculo a crédito o recepción de reemplazo, motivo. Resolver no inventa factura ni ingreso físico; identifica documentos reales. Resolución parcial y rechazo conservan trazabilidad.
- **account_payments**: ampliar para anticipo y pago de gasto; tercero opcional sólo cuando destino gasto lo permite, dirección IN/OUT, origen identificable, estado/reversión. Saldo disponible = importe vigente − aplicaciones netas − devoluciones de saldo. No mantener segundo saldo sin reconciliación. Reutilizar caja para CASH.
- **account_payment_allocations**: extender destinos a factura proveedor, gasto y apertura además de venta/compra legacy. Exactamente un destino por fila. Aplicaciones y des-aplicaciones son append-only con referencia a fila revertida; revisar unicidad actual payment/sale y payment/purchase para permitir historia, sin borrar la aplicación anterior. Idempotencia en operation_results. Suma neta no excede pago ni obligación. Créditos por devolución siguen diferenciados de dinero recibido.
- **commercial_documents**: kind QUOTE/ORDER, número por tipo, customer_id, documento origen, estado, fecha, vencimiento oferta, condiciones, moneda, importes, revisión. Aceptar cotización la congela; cambiar propuesta crea nueva revisión/documento enlazado en la misma tabla, no altera aceptación previa. unique source_quote para una conversión activa, reintento devuelve mismo pedido.
- **commercial_lines**: documento, producto, presentación opcional, snapshot nombre/unidad/precio/descuento, cantidad acordada; pedido referencia línea de presupuesto si existe. Cantidades entregadas/reservadas se derivan de vínculos o cachés reconciliables.
- **stock_reservations**: order_line_id, location_id, lote opcional, cantidad vigente, revisión; unicidad de línea/ubicación/lote con tratamiento explícito de NULL. Reserva no es movimiento físico. Suma vigente indexada por producto/ubicación y lote. Expiración de oferta no libera reservas de pedido automáticamente.
- **delivery_notes/items**: ampliar source ORDER y order_line_id, sale_item_id, cantidad entregada y vínculos reversión. Remito de venta actual sigue siendo representación de una salida ya aplicada; ORDER es salida física y se aplica sólo al confirmar despacho. No inventar una segunda tabla de entregas.
- **import_batches**: tipo, hash de archivo, mapping normalizado, actor, estado PREVIEW/COMMITTED/FAILED, resumen y cursor de progreso, fecha expiración de vista previa, revisión de configuración. Archivos temporales fuera DB, sin secretos, limpieza definida tras confirmación o 24 h. Fuente por fila estable en entidades creadas para deduplicar también reintento parcial.
- **opening_balances**: party_id, dirección RECEIVABLE/PAYABLE/CUSTOMER_CREDIT/SUPPLIER_CREDIT, importe/saldo, fecha apertura, vencimiento opcional, import_batch_id y clave de fila; no venta ni gasto. Extender agenda y aplicaciones; créditos iniciales no crean movimiento de caja.
- **product_presentations**: product_id, nombre, código opcional único global en resolución de códigos, factor entero en unidad base, activa, precio opcional. Snapshot de factor en documentos; nunca recalcular historia al editar presentación.
- **price_lists/items**: cabecera activa, moneda, vigencia, revisión; detalle lista/producto/presentación, precio entero, unicidad. Cliente tiene lista predeterminada opcional. No crear lista por venta.
- **obligation_installments**: FK exclusiva venta/factura/gasto, número, vencimiento, original/saldo. Suma igual obligación; asignaciones referencian cuota cuando existe. Una cuota simple no obliga a crear registros para todo el histórico; deuda padre sigue siendo total reconciliado.
- **fund_accounts/movements**: cuenta, tipo CASH/BANK/WALLET_MANUAL, moneda ARS, activa; movimiento entrada/salida, origen tipado, importe, referencia, fecha y reversión. Cuenta CASH referencia terminal/caja existente. Cada efecto de caja/pago se vincula por origen único, no se cuenta otra vez como ingreso/egreso económico.

## Migración compra/deuda: evitar dos fuentes

M2 crea factura interna histórica 1:1 por compra previa, preservando total, pagos, créditos, vencimientos y auditoría. Marcar origen LEGACY sin inventar número externo. Migrar aplicaciones desde purchase_id a invoice_id y la deuda a factura; sólo entonces dejar columnas de deuda legacy sin uso y adaptar vistas de compatibilidad. Validar saldo por proveedor antes/después, también compras anuladas/créditos. No permitir que agenda sume ambos.

Para compras nuevas, modo rápido ejecuta recepción+factura+conciliación en una transacción; modo separado registra recepción y costo provisional sin deuda definitiva. No tocar ventas históricas cuando llega costo real: registrar ajuste de costo actual y diferencia de costo del período, con trazabilidad y cobertura explícita.

## Efectos únicos

| Acción | Stock físico | Compromiso | Resultado | Fondos/deuda |
|---|---|---|---|---|
| Presupuesto/pedido | No | Sólo reserva explícita | No | No |
| Seña | No | No | No | Fondos y crédito disponible |
| Aplicar seña | No | No | No | Consume crédito y cancela deuda |
| Recepción separada | Entrada | No | Costo provisional, no gasto operativo | Sin deuda definitiva |
| Factura proveedor | No | No | Diferencia de costo identificada | Genera deuda |
| Enviar devolución proveedor | Salida | Validar reservas | Ajuste trazable | Recupero pendiente |
| Crédito proveedor | No | No | Ajuste atribuible, no venta | Reduce deuda/crédito a favor |
| Entrega de pedido | Salida una vez | Consume reserva | Venta vinculada | Pago/crédito/deuda |
| Gasto confirmado | No | No | Gasto una vez | Pendiente o pago |
| Pago gasto/traspaso fondos | No | No | No nuevo gasto | Cancela o mueve fondos |

## Índices y límites

Índices candidatos, sólo conservar tras EXPLAIN/benchmark: facturas `(supplier_id,status,business_date,id)` y pendientes `(status,due_on,id)`; conciliación por cada FK; devoluciones por proveedor/estado/fecha; anticipos por party/direction/fecha; documentos por kind/status/customer/fecha/id; reservas por product/location/lote mediante FK a línea o product_id validado; gastos por fecha/estado y pendientes; fondos por account/date/id. UNIQUE de origen evita efectos duplicados.

No indexar todas las columnas. Toda nueva tabla requiere ficha: dueño, cardinalidad, claves, retención, consultas, índices y benchmark. Conservación de documentos financieros/stock indefinida en esta etapa; sólo temporales de importación caducan. No purgar idempotencia de efectos confirmados sin política de seguridad equivalente.
