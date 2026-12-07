# 4 · Seguir una operación de punta a punta

[Índice](README.md) · [Siguiente](mantenimiento.md)

Los cuerpos JSON son ejemplos de forma. Cada UUID representa una entidad o una operación diferente. Reemplazarlos por IDs de la instalación y usar la revisión devuelta por el detalle. Las fechas y los precios son ilustrativos.

## Ventas · COT → ORC → PED

### Crear una cotización

`POST /api/v1/commercial-quotes` · [Ficha](api-a-c.md#commercialquotes-create)

```json
{
  "operationKey": "10000000-0000-4000-8000-000000000001",
  "customerId": "20000000-0000-4000-8000-000000000001",
  "validUntil": "2026-12-31",
  "conditions": "Entrega parcial",
  "lines": [{
    "productId": "30000000-0000-4000-8000-000000000001",
    "presentation": "Por unidad",
    "quantityBase": 10,
    "unitPriceCents": 230000
  }]
}
```

`customerId` admite `null` al cotizar. `presentation` describe la presentación y `quantityBase` expresa la cantidad base. La creación devuelve `id`, `status`, `revision` y `lines`. Obtener los IDs de línea y los vínculos con `GET /api/v1/commercial-quotes/:id`. El detalle devuelve `document`, `related`, `lines`, `plan` y, si existen, `deliveries`.

### Adjudicar seis de diez unidades

Usar las operaciones de transición y aceptación con la revisión vigente. Desde una COT aceptada con cliente, enviar `POST /api/v1/commercial-orders/convert`. `id` es la COT y `lineId` es su línea. El número de OC lo aporta el cliente.

```json
{
  "id": "40000000-0000-4000-8000-000000000001",
  "operationKey": "10000000-0000-4000-8000-000000000002",
  "customerReference": "OC-157",
  "allocation": {
    "revision": 3,
    "items": [{"lineId":"50000000-0000-4000-8000-000000000001","quantity":6}]
  }
}
```

Quedan cuatro unidades sin adjudicar. Para generar un PED, repetir la operación sobre la ORC con los IDs y revisión de la ORC, otra clave y sin `customerReference`. Se pueden distribuir las seis unidades entre varios PED. La vista `commercial_allocations` calcula lo asignado, entregado y reservado. Al cancelar un hijo conserva lo ya entregado en el cálculo.

La creación directa usa `POST /api/v1/commercial-orders`. Con cliente y referencia crea ORC. Sin referencia crea PED. En `convert`, omitir `allocation` selecciona la conversión histórica de la cotización. Ver [servicio](../../src/worker/commercial-orders/service.ts).

### Consultar pendientes

`GET /api/v1/commercial-orders?referenced=1&status=TO_DISPATCH&limit=25` busca ORC. Para PED omitir `referenced` y usar, por ejemplo, `status=PARTIAL`. El servidor inyecta `kind=ORDER`. La consulta ordena por fecha e ID descendentes. Devuelve `items` y `nextCursor`. Reenviar el cursor sin alterarlo como `cursor` con los mismos filtros. Reiniciar la paginación al cambiarlos.

## PED → REM

Confirmar el pedido con `id`, `expectedRevision` y, cuando corresponda, `sources`. Cada origen lleva `lineId`, `unitId`, `locationId` y `route`. La empresa vendedora queda en `selling_unit_id`. Se puede actualizar el plan con [sources](api-a-c.md#commercialorders-sources). Reservar y liberar son operaciones separadas del despacho.

Agrupar los renglones por empresa de origen, ubicación y circuito. Para un PED confirmado o parcial, enviar `POST /api/v1/commercial-orders/deliver` con las cantidades que salen ahora.

```json
{
  "orderId": "40000000-0000-4000-8000-000000000003",
  "expectedRevision": 2,
  "operationKey": "10000000-0000-4000-8000-000000000003",
  "locationId": "60000000-0000-4000-8000-000000000001",
  "recipient": "Cliente de ejemplo",
  "items": [{"lineId":"50000000-0000-4000-8000-000000000003","quantityBase":2}]
}
```

El [servicio de despacho](../../src/worker/commercial-orders/delivery.ts) valida saldo, origen y revisión. En una transacción registra venta, salida, remito, revisión y resultado repetible. Devuelve `sale`, `note`, `orderRevision` y `status`, que pasa a `PARTIAL` o `FULFILLED`. Si intervienen dos empresas registra REM y REE internos. El circuito RDT agrega un tercer documento interno. El REM al cliente queda en `delivery_notes`.

**El despacho no cobra.** Omitir `payments`, `onAccountCents` y `advance`. El esquema conserva esas claves y el servicio rechaza pagos, un importe distinto de cero o una seña. Anular el documento de entrega por sí solo tampoco revierte mercadería. Para investigar diferencias, seguir la operación de origen.

## Dos operaciones sobre la venta

### FAV

1. `fiscal.configure` guarda el perfil de la unidad. `fiscal.test` comprueba la conexión. Revisar [configuración ARCA](../facturacion-arca.md) y [perfil y receptor](../../src/shared/fiscal.ts).
2. `fiscal.lines` recibe el ID de venta. `fiscal.draft` recibe `sourceId`, `receiver` y `rateIds`, un mapa de ID de línea a código de alícuota. El perfil y la operación determinan las reglas. Guardar el ID del borrador devuelto.
3. `fiscal.issue` recibe ese ID. Consultar `fiscal.view` para distinguir borrador, pendiente, autorizada y rechazada. Ante resultado incierto, revisar la conciliación en el [servicio](../../src/server/fiscal/service.ts) antes de reintentar. `fiscal.pdf` prepara la representación del comprobante.

La autorización fiscal y el saldo del cliente se registran por separado. Para una nota de crédito revisar la devolución y la factura autorizada de la venta original.

### Cobranza

`POST /api/v1/customer-collections` · [Ficha](api-a-c.md#customeraccounts-collect)

```json
{
  "operationKey": "10000000-0000-4000-8000-000000000004",
  "customerId": "20000000-0000-4000-8000-000000000001",
  "amountCents": 460000,
  "businessDate": "2026-12-06",
  "method": "TRANSFER",
  "allocations": [{"saleId":"70000000-0000-4000-8000-000000000001","amountCents":460000}]
}
```

Imputa $4.600,00 a la venta de las dos unidades. Completar `fundAccountId` o `shiftId` según medio y configuración. `saleId` sale del despacho. El servicio devuelve `CustomerCollection`. Consultar el registro con `POST /api/v1/customer-collections/list`. Para rastrear el saldo ver [consultas de clientes](sql-customers.md).

## Compras · cotización, pedido, recepción y factura

`POST /api/v1/control` utiliza `area: "replenishment"`. [Esquemas](../../src/shared/replenishment.ts) · [Servicio](../../src/worker/control/replenishment.ts)

| Acción | Contenido de `input` y efecto |
|---|---|
| `create` | `operationKey`, `supplierId`, `locationId`, fecha prevista opcional y líneas con producto, cantidad base, revisión del producto y costo estimado opcional. `quoteReference` identifica la oferta del proveedor. |
| `detail` | `orderId`. Recupera el pedido, ubicación y líneas para seleccionar cantidades. |
| `confirm` | `orderId`, `expectedRevision`, `operationKey` y fecha prevista opcional. |
| `receive` | Identidad y revisión del pedido, clave, fecha comercial y líneas con ID, cantidad base, costo unitario y revisión de producto. Puede incluir lote, vencimiento y cantidad observada. `allowOverReceipt` vale falso por defecto. |
| `resolveObservation` | Resuelve una observación de recepción. Consultar la validación específica antes de incorporar o devolver unidades. |

```json
{
  "area": "replenishment",
  "action": "detail",
  "input": {"orderId":"80000000-0000-4000-8000-000000000001"}
}
```

Seguir `purchase_items.replenishment_order_line_id` hasta el pedido y `delivery_notes.purchase_id` hasta el REE. Conciliar la factura mediante `invoice_receipt_allocations`. El pago al proveedor se registra por `supplierAccounts.pay`. Revisar [facturas](sql-supplier-invoices.md) y [cuentas](sql-supplier-accounts.md) antes de interpretar saldo, crédito o devolución.
