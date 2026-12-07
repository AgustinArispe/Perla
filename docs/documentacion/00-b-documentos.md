# Ventas, entregas, facturación y cobranzas

[Volver al índice](README.md)

## Elegir el documento

| Código | Pregunta | Qué registrar | Control siguiente |
|---|---|---|---|
| COT | ¿Qué ofrecimos? | Cliente, vigencia, presentación, cantidad, precio y condiciones | Cantidad adjudicada |
| ORC | ¿Qué aceptó el cliente? | Referencia de su orden y líneas comprometidas, directas o desde COT | Saldo para pedidos |
| PED | ¿Qué preparamos? | Cantidades, origen y reservas | Pendiente de entrega |
| REM | ¿Qué salió? | Artículos entregados, destinatario y dirección si aplica | Venta vinculada |
| FAV | ¿Qué facturamos? | Venta, receptor fiscal, clase e IVA | Autorización, CAE y PDF |
| Cobranza | ¿Cuánto ingresó? | Cliente, deuda, importe y medio | Saldo y registro del cobro |

Cada listado reúne su tipo. Usá los estados rápidos y abrí los vínculos del detalle para seguir una operación. Una referencia externa puede diferir del identificador interno. Identificá también la unidad y la contraparte.

## Ejemplo de entrega parcial

1. Cotizá diez unidades. Si el cliente acepta ocho, adjudicá ocho. Quedan dos sin adjudicar.
2. Desde la ORC prepará dos pedidos de cinco y tres. La reserva compromete disponibilidad. Revisá el depósito antes de confirmar.
3. En el primer PED elegí **Crear remito** y entregá cuatro. Quedan una en ese pedido y tres en el segundo. El total por entregar es cuatro.
4. Consultá el REM emitido y sus antecedentes. Facturá la venta correspondiente. Cuando ingrese dinero, registralo en Cobranzas y comprobá el saldo.
5. Para la próxima salida retomá las cantidades pendientes. Si el cliente cambia el pedido revisá también las reservas.

## Origen de stock y pases internos

En el PED asigná la empresa y ubicación que aportan cada artículo. Remití por grupos del mismo origen y circuito. La empresa vendedora conserva la operación con el cliente.

| Situación | Documentación interna al entregar |
|---|---|
| La propia unidad aporta stock | Sin par interempresa |
| Otra unidad aporta stock | REM interno de salida y REE interno de entrada |
| Pase entre empresas con circuito RDT | También se registra RDT |

El pase se documenta junto con la entrega. Evitá descontar manualmente la misma cantidad. Si falla, verificá la unidad desde la cual operás, ubicación habilitada, disponibilidad, reserva y lote. Los registros internos por sí solos no acreditan autorización fiscal entre empresas.

**Dos accesos a remitos.** Crear desde PED registra la entrega y la venta asociada. Documentar una operación ya registrada desde Remitos reutiliza su movimiento. Anular solo el documento conserva el movimiento de origen. Corregí la operación correspondiente si también cambia la mercadería.

## Facturar y resolver excepciones

En Facturas de venta elegí Nueva factura, buscá la venta por cliente, número o remito asociado, completá receptor e IVA y guardá. En Revisar y emitir verificá emisor, ambiente, punto, productos y total. La autorización en producción tiene efecto fiscal. Conservá el PDF autorizado y el CAE.

| Estado | Acción |
|---|---|
| Borrador | Revisar y emitir con la configuración correspondiente |
| Pendiente | Consultar y reintentar el mismo registro para recuperar una respuesta incierta |
| Rechazada | Leer el motivo y corregir antes de preparar otro borrador |
| Autorizada | Descargar PDF. Para una devolución vinculada revisar Notas de crédito |

El circuito implementado contempla ventas locales de mercadería en pesos, facturas A/B/C y notas de crédito vinculadas. Validá casos especiales con el responsable fiscal. La prueba de conexión consulta certificado, punto y numeración. Una prueba exitosa no garantiza la aprobación de cada factura.

- [Vinculación del emisor](../facturacion-arca.md)
- [Instalación técnica y certificados](../operacion/facturacion-arca.md)
- [Implementación de entregas](../../src/worker/commercial-orders/delivery.ts), [orígenes](../../src/worker/commercial-orders/sources.ts) y [trazabilidad](../../src/worker/commercial-orders/trace.ts)

## Cobranzas

Abrí la cuenta del cliente, revisá documentos pendientes y anticipos, seleccioná la deuda que corresponda y registrá el importe efectivamente recibido con su medio. Verificá el saldo después de una imputación parcial. Revisá el historial antes de repetir un cobro. Una venta a cuenta puede estar entregada y facturada y seguir pendiente de cobro. Cobrar una deuda anterior no vuelve a sumar la venta.
