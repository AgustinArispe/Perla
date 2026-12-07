# 2 · Cómo leer SQLite

[Índice](README.md) · [Siguiente](contratos.md)

## Tres niveles de lectura

1. El [diccionario físico](../documentacion/referencia-base-datos.md) contiene el esquema final. Leer el DDL para ver restricciones CHECK, unicidad compuesta, acciones de las claves foráneas e índices parciales.
2. Las [vistas y los disparadores](vistas.md) explican nombres alternativos y escrituras indirectas. Buscar `INSTEAD OF` y el nombre de la vista. `NEW` contiene los valores propuestos y `OLD` la fila previa.
3. El [índice SQL](consultas.md) enlaza la sentencia con el método y la línea. En `.get(...)` se espera una fila o ausencia, `.all(...)` devuelve filas y `.run(...)` ejecuta una escritura. Los argumentos ocupan los signos `?` en el orden mostrado. Los parámetros nombrados se toman por clave.

El índice identifica llamadas a `prepare` y `exec` y menciones literales de tablas. Incluye la expresión inicial de variables cuando puede resolverla. Para sentencias reutilizadas, SQL dinámico, CTE y parámetros armados en varios pasos, seguir el enlace al método. «Modifica» identifica un destino sintáctico. Los efectos de disparadores y cascadas se consultan por separado.

## Relaciones que suelen confundirse

| Dato visible | Dónde vive | Cómo seguirlo |
|---|---|---|
| Cliente y proveedor | `parties` | `customers` y `suppliers` filtran por rol de la parte. Usar el ID, incluso si dos nombres coinciden. |
| COT, ORC, PED | `commercial_documents` y `commercial_lines` | `kind` e `is_orc` distinguen el tipo. `origin_id` y `origin_line_id` enlazan adjudicaciones. Revisar también `source_quote_id` para conversiones anteriores. |
| Despacho | `sale_items.commercial_line_id` → `commercial_lines.id` | `sale_id` conecta venta, remito y pases internos. Una línea admite varias entregas. |
| Venta y devolución | `sales`, `sale_items`, `sale_payments` | `sale_orders` y `sale_returns` separan tipos. `sale_orders` representa ventas de caja. |
| Deuda del cliente | `sales.debt_*` | `customer_receivables` expone saldo y vencimiento. `customer_collections` proyecta los pagos entrantes. |
| Cobro aplicado | `account_payments`, `account_payment_allocations` | `collection_numbers.payment_id` da el número del recibo. Revisar créditos, cuotas y saldos iniciales cuando corresponda. |
| Factura emitida | `fiscal_invoices.source_id` → `sales.id` | Unicidad por origen y ambiente. La numeración también depende de CUIT, punto y tipo. `payload` guarda el JSON fiscal. |
| Pedido al proveedor | `replenishment_orders`, `replenishment_order_lines` | `supplier_quotations.order_id` enlaza la cotización. `replenishment_receipts` permite seguir recepciones. |
| Factura recibida | `supplier_invoices` y `supplier_invoice_lines` | `invoice_receipt_allocations` vincula línea facturada con `purchase_items.id`, cantidad e importe. En `supplier_payables` el alias histórico `purchase_id` es el ID de la factura. |
| Existencia y reserva | `inventory_balances`, `location_inventory_balances`, `stock_reservations` | Distinguir saldo agregado, saldo por local y compromiso. Para trazabilidad por lote, consultar `location_lot_balances` y `lot_movements`. |
| Caja y fondos | `register_shifts`, `register_movements`, `fund_accounts`, `fund_movements` | Seguir el vínculo al pago antes de sumar movimientos de caja y banco. |
| Historial técnico | `audit_events`, `operation_results`, `schema_migrations` | Responden respectivamente quién actuó, qué devolvió una operación repetible y qué cambios de esquema se aplicaron. |

## Convenciones

- `id` identifica la fila. `number` es una numeración de negocio. La abreviatura visible del UUID sirve para buscar. Para relaciones y comandos usar el valor completo.
- `*_cents` y `*Cents` son enteros en centavos. `230000` representa $2.300,00. `quantity_base` expresa unidades o gramos según el artículo. Al valorar un peso usar el factor de la unidad y el redondeo del servicio.
- Una línea conserva atributos históricos como nombre, unidad y precio. Cambiar el catálogo no redefine el importe pactado. Para una entrega parcial usar el ID de línea aunque el producto se repita.
- `*_at_utc` representa un instante. `businessDate`, `validUntil` y los vencimientos son fechas civiles. Evitar desplazarlas al convertir zonas horarias.
- `revision` protege contra ediciones simultáneas. `operation_key` y `payload_hash` permiten reconocer reintentos en los servicios que los implementan.

## Dos consultas de diagnóstico

Ejecutar en una copia de lectura. Vincular `:ped` al UUID completo. La primera devuelve una fila por línea del pedido, incluso sin origen asignado.

```sql
SELECT l.position, l.product_name, l.unit, l.quantity_base,
       l.unit_price_cents, l.origin_line_id,
       o.unit_id, o.location_id, o.route
FROM commercial_lines AS l
LEFT JOIN order_sources AS o ON o.line_id = l.id
WHERE l.document_id = :ped
ORDER BY l.position;
```

La segunda deduplica primero las ventas. Devuelve combinaciones de venta, remito y ambiente fiscal. Un saldo puede aparecer varias veces. Para totalizar deuda, agrupar por venta antes de incorporar remitos y facturas.

```sql
WITH despachos AS (
  SELECT DISTINCT i.sale_id
  FROM commercial_lines l
  JOIN sale_items i ON i.commercial_line_id = l.id
  WHERE l.document_id = :ped
)
SELECT s.number AS venta, s.status, n.number AS remito,
       f.environment, f.state, f.number AS factura, c.balance_cents
FROM despachos d
JOIN sales s ON s.id = d.sale_id AND s.document_type = 'SALE'
LEFT JOIN delivery_notes n ON n.sale_id = s.id
LEFT JOIN fiscal_invoices f ON f.source_id = s.id
LEFT JOIN customer_receivables c ON c.sale_id = s.id
ORDER BY s.number DESC, n.number DESC;
```
