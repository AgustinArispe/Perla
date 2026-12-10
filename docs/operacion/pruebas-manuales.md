# Perla | Pruebas manuales por circuito

La etapa 2 queda cerrada por ahora. Esta campaña empieza desde cero. Cada fila es una prueba pendiente. Usá el [registro de ejecución](registro-manual.csv) para anotar qué pasó.

## Cómo trabajar

- Usá una empresa de prueba aislada, plan completo, sin credenciales fiscales productivas. No envíes documentos a terceros. Probá restauraciones únicamente en otra instancia descartable.
- Una tanda por sesión. Anotá versión, navegador, usuario, empresa y números de comprobante. Reabrí los documentos después de guardar. Contrastá siempre con otra pantalla, por ejemplo stock, cuenta corriente o caja.
- Marcá **OK**, **Falla**, **Bloqueada** o **No aplica** con motivo. Si falla un saldo, frená los casos dependientes. Guardá captura, pasos y valores antes y después. Repetí el caso y el siguiente luego de corregirlo.
- Registrá también si cuesta encontrar una acción, hay texto cortado o hacen falta búsquedas repetidas. Medí el tiempo desde abrir el pedido hasta emitir el primer remito.
- Las tandas 1 a 5 comparten datos. Para las demás usá artículos y operaciones independientes. Duplicá el registro por pasada. Repetí primero en escritorio web, después en Safari y en la aplicación de escritorio donde corresponda.

## 1 · Preparar una empresa de prueba

| Caso | Hacer | Verificar |
|---|---|---|
|01|Crear o elegir empresa A, local Centro y depósito Norte. Preparar dos terminales y usuarios de prueba para los cinco perfiles.|Cada sesión identifica empresa, ubicación y usuario correctos.|
|02|Crear cliente Taller Sur y proveedores Uno y Dos. Agregar otro cliente de nombre parecido.|Buscar por nombre y documento. Confirmar que cada cuenta empieza en cero.|
|03|Crear artículo QA-01, cinta por unidad, costo neto $600, venta neta $1.000, IVA 21 %. Agregar código de barras, marca y rubro.|Precio final $1.210. Buscar por código, rubro y nombre desde una cotización.|
|04|Cargar 20 cintas en Centro y 5 en Norte mediante ingreso inicial. Anotar existencias y guardar respaldo de partida.|Total 25, sin reservas ni movimientos de caja. Reingresar y verificar.|

## 2 · Cotizar y tomar la orden

| Caso | Hacer | Verificar |
|---|---|---|
|05|Cotizar 10 cintas a Taller Sur por unidad, con vencimiento y entrega parcial. Usar precio final $1.210 sin descuentos.|COT por $12.100. Sin reserva, deuda ni cobro.|
|06|Cambiar el precio de lista y reabrir la COT. Restablecer el precio de lista.|La cotización conserva precio y condiciones.|
|07|Adjudicar 6 a una ORC. Intentar adjudicar otras 5.|Quedan 4 sin adjudicar. El exceso se rechaza sin crear otra orden.|
|08|Desde la ORC generar PED A por 4 y PED B por 2. Intentar otro por 1.|Total pedido 6. Sin saldo para generar más pedidos. Se conservan cliente, precio y origen.|

## 3 · Preparar y despachar

| Caso | Hacer | Verificar |
|---|---|---|
|09|Elegir Centro como origen y dejar reservadas las 4 de A. Verificar antes si ya existe reserva.|Existencia física 20. Identificar reserva por pedido sin duplicarla.|
|10|Desde A abrir Crear remito y entregar 3. Revisar destinatario e imprimir vista previa.|REM por 3. Centro 17, Norte 5. A pendiente 1. Deuda $3.630. Caja sin cobro.|
|11|Intentar entregar 2 más de A. Luego entregar 1 de A y 2 de B desde Centro.|Exceso rechazado. Tres remitos vigentes, Centro 14, Norte 5. Sin reservas pendientes de esos pedidos.|
|12|Desde cada REM consultar PED, ORC y COT. Filtrar pendientes y entregados en PED. Volver al listado.|Vínculos correctos, últimos primero, sin mezclar tipos. A y B entregados. Deuda total $7.260.|

## 4 · Facturar en entorno de prueba

| Caso | Hacer | Verificar |
|---|---|---|
|13|Revisar emisor, punto de venta, ambiente y condición fiscal del cliente. Preparar FAV por la primera entrega.|Neto $3.000, IVA $630, total $3.630. Origen identificable.|
|14|Autorizar en homologación o simulador habilitado. Reabrir, descargar y consultar estado.|Número, ambiente y autorización coinciden. La deuda sigue en $7.260.|
|15|Intentar volver a facturar lo ya emitido. Facturar las otras dos entregas por separado.|Sin duplicación. Facturado $7.260, neto $6.000, IVA $1.260. Sin nueva salida de stock.|

Si no hay emisor de prueba, marcar la autorización bloqueada. Seguir con cobranzas sobre la deuda de los remitos y registrar esa variante. Distinguir simulación de homologación real.

## 5 · Cobrar y cerrar

| Caso | Hacer | Verificar |
|---|---|---|
|16|Abrir turno con $10.000. En Cobranzas imputar $2.000 en efectivo a la primera entrega.|Recibo único. Saldo de esa entrega $1.630. Saldo global $5.260.|
|17|Cobrar $5.260 por transferencia distribuidos entre los pendientes. Reabrir recibos.|Cuenta en cero. Transferencia identificada, efectivo esperado $12.000.|
|18|Cerrar contando $12.000 y consultar historial y resultados.|Diferencia cero. Conciliar 6 unidades vendidas, 19 físicas, $7.260 cobrados. Sin sumar dos veces venta y factura.|

## 6 · Variantes de ventas y mostrador

| Caso | Hacer | Verificar |
|---|---|---|
|19|Crear ORC directa con dos productos. Pedir ambos y remitir solo uno.|El otro queda pendiente. Sin COT ficticia.|
|20|Vencer o cancelar otra COT. Liberar una reserva con motivo y cancelar un pedido sin entrega.|Estados y filtros correctos. Disponible recuperado.|
|21|En caja escanear dos veces un código y agregar 0,750 kg a $4.000/kg. Probar código inexistente.|Dos unidades y $3.000 de producto pesado. Sin línea fantasma.|
|22|Cobrar con dos medios y volver a imprimir. Devolver parcialmente y probar devolver de más.|Un ticket, importes por medio correctos y un solo reintegro válido.|
|23|Registrar seña, aplicarla parcialmente y consultar saldo. Probar reutilizar más del disponible.|Solo se descuenta lo aplicado. Historial y saldo coinciden.|
|24|Anular un remito de prueba con motivo. Revisar operación de origen. Probar nota de crédito sobre otra FAV autorizada.|Anulación documental sin reversión automática de mercadería. Nota vinculada y saldo conciliado según la operación.|

## 7 · Compras y proveedores

| Caso | Hacer | Verificar |
|---|---|---|
|25|Cotizar el mismo producto con Uno y Dos a distintos precios y plazos. Elegir Uno y pedir 12.|Condiciones identificables y proveedor correcto. Stock sin cambios.|
|26|Recibir 7 y después 5 por REE. Intentar exceder el pendiente.|Dos ingresos por 12 en total. Pendiente cero.|
|27|Conciliar factura por 12 a $500 finales con ambas recepciones. Repetir número del mismo proveedor.|Deuda $6.000 una sola vez. Stock sin otro ingreso.|
|28|Pagar $2.500 y después $3.500. Consultar fondos y cuenta.|Saldo intermedio $3.500 y final cero. Dos egresos.|
|29|En otra compra devolver 2 dañados. Resolver uno con crédito y otro con reposición.|Salida de 2, reingreso de 1, crédito único y recupero cerrado.|
|30|Probar factura previa a la recepción y luego compra rápida independiente.|Conciliación sin duplicar deuda ni stock. Comparar ambos recorridos.|

## 8 · Stock propio, compartido y entre empresas

| Caso | Hacer | Verificar |
|---|---|---|
|31|Trasladar 5 entre depósitos. Recibir 3 y luego 2.|Tránsito 2 y luego cero. Total conservado incluyendo tránsito.|
|32|Con dos empresas configuradas, vender desde A y elegir stock propio en PED.|Descuento en el origen elegido, sin traslado entre empresas innecesario.|
|33|Repetir eligiendo stock de B. Seguir documentos internos hasta entregar al cliente.|Identificar emisor, receptor, REM y entradas asociadas según circuito. La suma física baja solo por lo entregado al cliente.|
|34|Probar stock compartido y luego aislado en bases separadas. Buscar el mismo código.|Visibilidad y disponibilidad según configuración. Sin doble conteo.|
|35|Ingresar dos lotes con distintos vencimientos. Despachar de uno y hacer recuento con diferencia.|Trazabilidad por lote, ajuste con motivo e historial.|
|36|Bajar del mínimo y revisar reposición. Reponer y volver a consultar.|La sugerencia refleja faltantes y pedidos en curso según configuración.|

## 9 · Fondos y gestión

| Caso | Hacer | Verificar |
|---|---|---|
|37|Registrar gasto de $900 en un mes y pagarlo al siguiente.|Resultado del primer mes y egreso del segundo. Sin gasto duplicado.|
|38|Depositar efectivo en banco y conciliar. Vincular una transferencia ya registrada.|Cambio de composición de fondos sin ingreso adicional.|
|39|Cerrar turno con diferencia conocida. Cerrar período e intentar modificarlo. Reabrir con autorización.|Diferencia visible, bloqueo y reapertura verificables.|
|40|Filtrar resultados por fecha y local. Comparar locales y exportar Excel.|Recalcular totales desde comprobantes, controlar anulaciones, IVA, costos y gastos generales.|

## 10 · Administración y accesos

| Caso | Hacer | Verificar |
|---|---|---|
|41|Entrar como Vendedor y Contador. Buscar ventas ajenas como Vendedor e intentar editar como Contador.|Restricciones de consulta y escritura según perfil.|
|42|Comparar Supervisor, Jefe y Administrador. Intentar desbloquear un administrador como Jefe.|Desbloqueo rechazado. Registrar qué puestos reciben acceso a dinero al habilitar operaciones.|
|43|Desactivar usuario con sesión abierta. Reintentar una operación y volver a ingresar.|Sin operaciones nuevas una vez revocado el acceso. Registrar demora.|
|44|Repetir navegación en Blanca, Dorada y Negra según configuración. Desactivar una función con pendientes.|Opciones coherentes con el plan. Verificar consulta histórica y resolución cuando corresponda.|

## 11 · Fallas, concurrencia y recuperación

| Caso | Hacer | Verificar |
|---|---|---|
|45|Dos terminales intentan vender la última unidad a la vez, con stock negativo deshabilitado.|Una venta válida. Saldo cero.|
|46|Dos usuarios intentan remitir el mismo pendiente y luego cobrar la misma deuda exacta.|Sin sobreentrega ni doble imputación. Revisar ambos historiales.|
|47|En prueba aislada interrumpir red al confirmar. Consultar historial antes de reintentar. Recargar un borrador.|Resultado identificable, sin duplicados. Registrar qué datos se recuperan.|
|48|Importar catálogo con duplicados y errores. Exportar. Respaldar y restaurar en otra instancia.|Errores identificables. Comparar cantidades, saldos, vínculos y permisos antes y después.|
|49|Repetir una jornada con usuarios distintos en ventas, depósito, caja y gestión. Abrir, vender, remitir, cobrar y cerrar sin asistencia.|Registrar tiempos, dudas y permisos excesivos. Conciliar stock, deuda, fondos y resultado.|

## Cierre de cada tanda

Anotar aprobadas, fallidas, bloqueadas y pendientes. Tratar como críticos los errores de dinero, stock, permisos, pérdida de datos o duplicación fiscal. Repetir con datos nuevos después del arreglo. Una tanda bloqueada queda abierta. Para dar por terminado el recorrido, justificar cada exclusión y adjuntar evidencia de los controles críticos.
