# Perla · Decisiones de producto y funciones previstas

Actualizado el 4 de diciembre de 2026. Este documento reúne las decisiones comerciales y el diseño propuesto para continuar el desarrollo. La presentación para clientes está en [Perla · Presentación comercial](../../output/pdf/Perla-presentacion-comercial.pdf). Su [fuente editable](generar-presentacion.cjs) genera el PDF desde la raíz del proyecto con `node docs/comercial/generar-presentacion.cjs`.

## Planes y acompañamiento

Los nombres comerciales son **Perla Negra, Perla Blanca y Perla Dorada**. Parte del sistema todavía usa Nácar para el plan intermedio. Al actualizar los nombres visibles, conservar la compatibilidad con las instalaciones que guardan el identificador `NACAR`.

| Alcance comercial | Negra | Blanca | Dorada |
| --- | --- | --- | --- |
| Operación | Mostrador de un local, hasta 3 usuarios | Hasta 2 locales, un depósito y 10 usuarios | Red de locales y depósitos según contrato, usuarios sin límite |
| Soporte total | Configuración, primeros pasos y consultas operativas | Mismo acompañamiento | Mismo acompañamiento en toda la red |
| Migración ofrecida | — | Catálogo y clientes del sistema anterior | También existencias por depósito y validación de saldos iniciales con el equipo |
| IA prevista | — | Asistencia comercial para preparar cotizaciones | También pedidos, remitos y trazabilidad por cliente y fecha |
| Emisión fiscal desde Perla, propuesta pausada | — | Opcional | Opcional, integrada con entregas y cuentas corrientes |

El administrador activa o desactiva las funciones habilitadas por el plan. Caja, Ventas y Administración conservan sus ubicaciones para que el equipo encuentre las tareas habituales desde escritorio o tablet. La asistencia personal y el asistente de IA son prestaciones distintas.

## IA comercial · Diseño acordado para desarrollar

**Trazabilidad en Dorada.** Desde la ficha del cliente, preguntar por una fecha, un período o una obra. Mostrar una cronología de cotizaciones, pedidos, remitos y cobros, con un acceso al documento original en cada paso. Ejemplo: sobre un pedido confirmado de 16 cajas y un remito vinculado de 10, quedan 6 por entregar. Un pago a cuenta pendiente de imputación debe figurar como tal. Si existen varias obras o pedidos posibles, pedir que se elija uno.

**Carga asistida.** En Blanca, pegar un mensaje del cliente en Cotizaciones y obtener un borrador con productos, unidades y cantidades. Conservar el texto original para revisión y pedir confirmación cuando una medida o descripción coincida con varios artículos. Dorada extiende el flujo a Pedidos y Remitos. Al preparar un remito, mostrar lo ya entregado y lo pendiente del pedido. La persona confirma antes de guardar el documento definitivo o mover stock.

**Orden propuesto.** Primero, resolver los vínculos y la consulta de historial con datos reales. Después preparar cotizaciones desde texto y extender a pedidos y remitos. Los permisos del usuario y el alcance de sucursal se aplican también a los documentos que la IA consulta o abre. El sistema calcula saldos y cantidades desde sus registros. Probar con entregas parciales, nombres ambiguos, varios pedidos del mismo cliente y pagos sin imputar.

**Ideas para evaluar después.** Priorización de reposición con presupuesto limitado, explicación de variaciones en Resultados, revisión de diferencias de caja, reconstrucción de movimientos de stock y ayuda contextual cuando una operación queda bloqueada. Estas ideas todavía requieren validación con comercios y asignación de alcance por plan.

## Facturación electrónica · Diseño pausado

- **Configuración.** Pantalla propia en Administración para datos del emisor, condición de IVA, credenciales protegidas y puntos de venta. Agus prepara la primera carga y las pruebas. Separar homologación y producción. Una vez verificada la configuración, el administrador puede activar o pausar la emisión por punto de venta dentro de su plan.
- **Caja.** Proponer A, B o C según emisor, receptor, operación y habilitación fiscal. El plan habilita el canal de emisión. En modo externo se puede registrar la venta y vincular el comprobante emitido por otro medio. Identificar el comprobante interno como documento sin validez fiscal.
- **Ventas.** Consultar estados, rechazos, CAE, representación con QR y notas de crédito vinculadas. Conservar los documentos emitidos cuando se pause la integración. Distinguir la venta cobrada de la factura pendiente y resolver solicitudes en curso antes de desactivar.
- **Consistencia.** Persistir la solicitud con la venta, llamar a ARCA fuera de la transacción SQLite y coordinar numeración por CUIT, punto de venta y tipo. Si se pierde la respuesta, consultar el comprobante antes de reintentar. Probar concurrencia entre cajas y recuperación tras una desconexión.
- **Dorada.** Relacionar factura, pedido, remito y cobro. Controlar cantidades facturadas por renglón para admitir entregas parciales. Un pago posterior reduce la deuda pendiente sin volver a facturar la mercadería.

Antes de retomar la implementación, verificar las reglas vigentes y las variantes habilitadas para el comercio piloto. [Clases de comprobantes](https://www.arca.gob.ar/facturacion/regimen-general/comprobantes.asp) · [Documentación técnica de ARCA](https://www.arca.gob.ar/ws/documentacion/ws-factura-electronica.asp)
