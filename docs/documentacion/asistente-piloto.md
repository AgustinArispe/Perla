# Usar el asistente en Perla Web

## Cotizaciones y borradores privados

En Ventas → Cotizaciones → Nueva cotización, abrí **Preparar o modificar con el asistente**. Escribí cantidades y presentaciones, revisá la propuesta y elegí **Aplicar al editor**. Si hay dos renglones del mismo artículo, podés indicar «Cambiá línea 2 a 3 kg». Usá Deshacer para recuperar los valores anteriores mientras la propuesta siga vigente.

Para continuar otro día, poné un nombre y elegí **Guardar borrador privado**. Luego abrí **Mis borradores privados** y seleccioná **Retomar**. El borrador pertenece al usuario y a su unidad de negocio. Si cambió el catálogo, el editor muestra las diferencias y conserva el precio negociado para revisión. Si otra pestaña guardó primero, recuperá esa revisión antes de guardar más cambios. **Descartar borrador** pide confirmación.

**Guardar presupuesto** registra la COT mediante el circuito comercial y retira el borrador privado. Desde el detalle de la COT, **Preparar copia** inicia un presupuesto independiente y **Preparar nueva versión** conserva la referencia al original. Ambas opciones abren el editor. La nueva versión verifica que el documento de origen siga en la revisión elegida.

## Consultas del mes

En Gestión → Resultados → Consultar resultados del mes podés consultar ventas, margen o resultado operativo y comparar períodos. Perla reutiliza el informe abierto. La pregunta y su visualización caducan tras 15 minutos de inactividad. Cambiar de usuario, limpiar o recargar elimina el contexto. El guardado de documentos comerciales es explícito.

## Buscar proveedores y documentos

En Ventas → Cotizaciones, abrí **Buscar proveedores y documentos por lote**. Escribí hasta ocho búsquedas, una por línea, y pulsá **Buscar referencias**. Por ejemplo, en la simulación podés probar lo siguiente.

```text
PROVEEDOR Fiambrería
PRODUCTO queso
PRESENTACIÓN caja
COT-PROV Fiambrería
PED-PROV 3
COT Costa Azul
REM 31
```

También podés usar CLIENTE, ORC, PED, CAJA, REE y TRASLADO. COT y PED buscan documentos de venta. CAJA busca pedidos preparados para cobrar. Para remitos, un número solo busca ese número exacto. En COT de venta podés elegir **Preparar copia** y revisar el editor.

Cada línea devuelve hasta cinco alternativas. Si hay más, precisá el nombre o la referencia. Una línea restringida indica que el perfil, el módulo o el plan impide la consulta. Los documentos fuera de tu ámbito se omiten. Los borradores privados se retoman desde **Mis borradores privados**.

Cada lote usa una consulta del cupo de asistencia de cotizaciones. Perla resuelve las referencias localmente. Podés borrar la búsqueda con **Limpiar búsqueda**. También se limpia al salir de la pantalla o después de 15 minutos de inactividad.

## Consultas personalizadas de ventas

En Gestión → Resultados abrí **Consultas personalizadas de ventas**. El período inicial es el mes que estás viendo. Para probarlo escribí «Ventas por rubro», pulsá **Preparar filtros** y después **Consultar datos**. También podés elegir los filtros directamente. **Interpretar con Luna** permite pedir combinaciones más detalladas. Revisá siempre el período, la métrica, el orden y el mínimo de ventas antes de consultar.

Podés agrupar por producto, rubro, local, día o semana. Una comparación admite dos períodos de hasta 366 días y grupos por producto, rubro, local o total. Por ejemplo, pedí «Los ocho rubros con mayor caída en pesos entre el 1 y el 10 de diciembre de 2026 frente al 1 al 10 de noviembre, con al menos dos ventas por rubro en ambos períodos». El resultado puede contener menos de ocho rubros.

Ventas netas descuenta las devoluciones confirmadas en su fecha de movimiento. Operaciones cuenta cada venta una vez dentro del grupo. Una venta con varios rubros puede aparecer en más de uno, y el total general la cuenta una sola vez. Devoluciones muestra el importe neto devuelto en pesos. Margen conocido informa cobertura de costos y requiere rentabilidad habilitada.

El total se calcula sobre los filtros de período, producto, rubro y local antes de recortar grupos. El mínimo de ventas se aplica en cada período. Podés pedir hasta 100 grupos y verlos de a 25. **Ver barras** utiliza las filas ya cargadas. Al cambiar los filtros, caducar la consulta o detectar un cambio de permisos, Perla descarta los resultados. **Limpiar consulta** los borra de inmediato.

## Borradores de ORC, pedidos y remitos

En el editor, abrí **Preparar borrador con el asistente**, escribí el pedido y elegí **Ver propuesta**. **Aplicar al editor** carga los campos para que los revises. Guardar, reservar o emitir requiere la confirmación habitual. Las propuestas de estas familias son temporales.

| Desde dónde | Qué podés preparar |
|---|---|
| Nueva orden o nuevo pedido | Productos, cantidades y cliente. Para ORC también podés indicar el número de OC. Por ejemplo, `Cliente: Almacén Sur; OC: 452; 2 kg de tomate`. |
| Adjudicar cotización o preparar pedido desde una ORC | El saldo completo o una selección parcial. Por ejemplo, `OC: 452; 2 kg de línea 1`. La selección reemplaza las cantidades de ese formulario y conserva los precios de la versión abierta. |
| Gestionar reserva de un renglón del PED | Cantidad prevista y depósito habilitado. Por ejemplo, `Todo el saldo; depósito: Principal`. Podés revisar el lote antes de reservar. |
| Crear remito desde un PED | Cantidades, destinatario y dirección para el origen elegido. Cada origen muestra sus documentos antes de emitir. Al volver al pedido podés continuar con el saldo pendiente. |
| Nuevo remito de salida, entrada o traslado | Elegí la venta, compra o traslado. Podés completar quién recibe, dirección, referencia y observaciones. La mercadería proviene de la operación elegida. |
| Órdenes para caja | En las instalaciones que usan este circuito, podés preparar los artículos, el nombre del cliente y las observaciones. |

Configuración ofrece interruptores independientes para ORC, PED y remitos. Comparten los límites de consultas y el presupuesto externo con los demás asistentes.

## Administración y continuidad

En Administración → Configuración → Asistente, un jefe o administrador puede habilitar cada familia de documentos, las consultas y la interpretación externa por separado. El límite compartido se ajusta entre 1 y 10 consultas por minuto por usuario. También rigen 100 por hora por usuario, 60 por minuto por instalación, dos interpretaciones simultáneas por instalación y hasta 30 externas por hora por usuario. Las recetas mensuales leen datos ya autorizados y cargados.

Cotizaciones exige el módulo comercial habilitado, el plan correspondiente y perfil jefe, administrador o supervisor. Los permisos del informe siguen vigentes para las métricas. Las peticiones externas envían instrucciones, la fecha de trabajo, el texto del usuario y los nombres de las líneas. La clave queda en el servidor. El adaptador de Responses solicita almacenamiento desactivado.

El piloto usa GPT-6 Luna. El límite configurado mediante PERLA_AI_BUDGET_CENTS se expresa en centavos de dólar y tiene un máximo de 1500. La reserva conservadora por intento se registra fuera de la base comercial. Un error del proveedor también conserva la reserva. El panel muestra reservas acumuladas. El importe facturado se consulta en la cuenta del proveedor.

Para suspender el servicio externo, desactivá Interpretación con GPT-6 Luna. Las instrucciones locales simples y el editor siguen disponibles. Para cambiar de proveedor, implementar el contrato QuoteProvider en src/server/assistant.ts, revisar el cálculo de reserva para las tarifas del nuevo modelo y pasar las pruebas de contrato y el corpus reservado antes de habilitar el adaptador. Volver al adaptador verificado permite revertir el cambio.

Los borradores privados forman parte de los respaldos comerciales desde la migración 66. Para restaurar, seguí la guía de soporte y comprobá Mis borradores privados con el mismo usuario y unidad.

En Configuración → Asistente podés desactivar las consultas personalizadas independientemente de las recetas mensuales. Las búsquedas, las interpretaciones de COT y las consultas personalizadas comparten el cupo individual. Cada página cuenta como una ejecución. Solo **Interpretar con Luna** puede consumir presupuesto externo al preparar un informe. Se envían la pregunta y los filtros visibles.

Una propuesta de COT admite una evaluación voluntaria durante 15 minutos. Configuración muestra cuántas respuestas indicaron **Lista sin cambios** o **Necesita correcciones**. El contador conserva solo esas cantidades. Representa a quienes respondieron.

## Comparar cotizaciones de proveedores

En **Compras → Cotizaciones de proveedores**, seleccioná ofertas de distintos proveedores para el mismo destino. Si todavía no cargaste ninguna, **Probar con Norte y Sur** abre un ejemplo temporal. Podés cambiar los fletes y cerrar sin guardar nada. La comparación requiere acceso a costos y está habilitada para dueño y administrador.

1. Revisá las cantidades que necesitás. Poné cero para quitar un producto. Podés limitar proveedores, fijar uno para un producto o permitir repartir cantidades.
2. Compará **Por producto**, **Un solo proveedor** y **Mejor combinación encontrada**. Elegir el precio más bajo de cada renglón puede sumar varios fletes. En el ejemplo, con $150 por envío conviene comprar todo a Norte o a Sur por $1.850. Sin flete conviene repartir por $1.600.
3. Revisá faltantes, excedentes, mínimos y condiciones de pago antes de decidir. Solo se comparan pesos argentinos. Un total provisional suma los importes conocidos. Confirmá los datos faltantes. Una búsqueda aproximada puede tener mejores alternativas. El cálculo respeta bultos y mínimos, pero no agrega unidades voluntariamente para alcanzar una escala o mínimo de pedido.

Para cargar una oferta, abrí una cotización nueva y elegí **Pegar oferta del proveedor** en el editor vacío. Probá con este formato.

    Proveedor: Norte
    Referencia: A-42
    Flete: 150
    IVA: incluido
    10 kg de Tomate a $100

Revisá cada coincidencia y unidad contra el original. Si el formato requiere Luna, usá la opción externa solo si querés enviar el texto y consumir presupuesto. Elegí **Aplicar al editor**, revisá las condiciones y guardá la cotización. Usá una referencia distinta para una nueva versión y seleccioná una sola por proveedor.

La comparación se recalcula localmente y es temporal. Guardar una cotización conserva el circuito habitual de ORC en borrador con precios base. Verificá por separado los ajustes de la comparación antes de comprar.

## Proponer una compra y preparar pedidos por proveedor

En **Compras → Cotizaciones de proveedores → Proponer compra**, agregá productos y cantidades totales. También podés partir de una comparación con **Descontar stock y proponer compra**. Se conservan cantidades, restricciones y proveedores fijados. Para preparar pedidos se vuelven a usar los fletes guardados.

Otros puntos de entrada disponibles para dueño y administrador con Stock, Reposición y Compras activos son los siguientes.

- En el detalle de una COT, ORC o PED, elegí **Evaluar compra y margen del saldo**. Para COT y ORC se excluyen cantidades ya derivadas. Para PED se descuentan las entregas.
- En **Resultados**, podés revisar los productos para reponer, hasta 200. En una consulta agrupada por producto podés marcar filas y transferir únicamente esos productos. Perla relee sus mínimos actuales. El mínimo del catálogo se aplica al destino elegido. No se usan las ventas históricas como demanda.

### Revisar antes de comprar

1. Elegí el destino y marcá hasta 12 cotizaciones del mismo destino, una por proveedor. Pulsá **Calcular compra**. Si faltan ofertas, copiá la solicitud de precios y revisala antes de enviarla por tu cuenta.
2. Revisá el disponible. Se descuentan lotes bloqueados o vencidos y reservas ajenas. Las reservas propias locales ya forman parte del disponible. Las propias en otro destino se restan de la necesidad. Sin conteo se supone cero. Las entradas pendientes se muestran aparte para que puedas evitar compras duplicadas.
3. Podés fijar un proveedor por producto, limitar la cantidad de proveedores, exigir una fecha o permitir repartir. El costo del selector es previo al flete. La propuesta agrupa los pedidos con flete, mínimos y excedentes. Revisá las advertencias de cobertura parcial, datos pendientes o búsqueda aproximada.
4. Con margen habilitado y precio de venta inequívoco por producto, el importe interno compara la venta de la cantidad faltante con la compra propuesta, incluidos excedentes y flete conocido. Excluye lo cubierto con stock y los gastos generales. Solo se muestra dentro de la propuesta.
5. Revisá y aceptá cada proveedor por separado. Si coincide el borrador de la cotización se reutiliza. Si cambia la compra se prepara otro pedido con el precio de la escala. El original sigue disponible. Evitá confirmar ambos. Los ajustes adicionales del comparador deben revisarse al recibir.

La ORC es la orden del cliente en Perla. El documento de salida se encuentra en **Compras → Pedidos a proveedores**. Queda en borrador hasta la confirmación habitual. El cálculo es local y la vista vence a los 15 minutos. No envía mensajes, mueve stock ni genera deuda.

## Importar una cotización desde un archivo

En **Compras → Cotizaciones de proveedores → Nueva cotización → Importar Excel, PDF o foto**, elegí un archivo de hasta **5 MiB**. El editor debe estar vacío. El acceso requiere perfil de dueño o administrador, compras habilitadas y la opción de importar ofertas activa en **Configuración → Asistente**.

| Formato | Preparación y revisión |
| --- | --- |
| Excel (.xlsx) | Usá una hoja visible. Las cuatro columnas básicas son **Producto**, **Cantidad**, **Unidad** y **Precio unitario**. Perla identifica la hoja, fila y celdas de cada renglón. |
| PDF con texto | Podés cargar hasta cuatro páginas. Expandí cada página para ver el original y el texto extraído. |
| PDF escaneado y fotos (.jpg, .jpeg, .png) | Perla usa reconocimiento de texto en español. Cotejá las comas decimales, unidades y cantidades contra la imagen. Podés corregir la transcripción antes de interpretar. |

Para un Excel, por ejemplo, cargá estas dos filas en la misma hoja.

| Producto | Cantidad | Unidad | Precio unitario |
| --- | ---: | --- | ---: |
| Tomate | 2 | kg | 230,50 |

También podés incluir Proveedor, Referencia, Moneda (ARS), Flete, IVA, Vence, Entrega, Pago y Mínimo de pedido como columnas o como pares de clave y valor antes del encabezado. Disponible, Bulto, Mínimo, Descuento, Cargo y Escalas son columnas opcionales por producto. El lector admite hasta 20 productos, 200 filas, 30 columnas y 2.000 celdas. Convertí las fórmulas en valores y quitá enlaces y objetos antes de importar.

Para PDF o foto, elegí **Leer formato local**. Perla reconoce renglones como «2 kg de Tomate a $230,50» y tablas de Producto, Cantidad, Unidad y Precio unitario. Si el formato requiere interpretación, revisá el texto visible antes de elegir **Interpretar con Luna**. Esa opción envía la transcripción a OpenAI y usa el presupuesto del piloto.

Revisá las correspondencias de catálogo y proveedor. Cada precio lleva su referencia a la hoja, página o foto. Marcá **Cotejé los productos, importes y condiciones con el original**, elegí **Aplicar al editor** y revisá el documento antes de **Guardar cotización**. Solo al guardar se registra la oferta y su evidencia textual. El archivo y las imágenes de revisión se manejan en memoria. Podés descartarlos, cerrar el panel o dejar que la vista venza a los 15 minutos.

## Consultas rápidas de Resultados

En **Resultados → Consultar resultados del mes** podés elegir una pregunta o escribirla. El catálogo respeta los módulos y el perfil vigentes. Las recetas se resuelven localmente.

| Pregunta | Cómo leer el resultado |
| --- | --- |
| ¿Cuánto vendí hoy? | Neto descontadas las devoluciones confirmadas, operaciones, importe devuelto y ticket promedio del día comercial argentino. |
| ¿Qué productos dejan más margen? | Hasta 20 productos del mes elegido. Podés ordenar por importe o por porcentaje sobre la venta con costo conocido. Se indica la cobertura. |
| ¿Qué me falta reponer? | Elegí la ubicación. Muestra disponible, mínimo y cantidad sugerida por Reposición. Los artículos pendientes de conteo aparecen para revisión. |
| ¿Qué mercadería vence pronto? | Existencias por lote y ubicación desde hoy hasta el domingo inclusive. |
| ¿Cuánto me deben y cuánto debo? | Totales separados de la Agenda y hasta 20 compromisos con contraparte, vencimiento y saldo. |
| ¿En qué gasté más? | Hasta 20 categorías del mes por importe imputado. Se excluyen gastos revertidos. |
| ¿Qué pedidos están pendientes? | Cantidad por entregar por cliente, PED y producto. Cuando ya hubo una entrega, muestra la última fecha efectiva. |
| ¿Dónde conviene comprar esta lista? | Abre la propuesta de compra. También podés escribir «¿Dónde conviene comprar 2 kg de tomate y 3 unidades de pan?». Usá el nombre exacto o SKU y la unidad del catálogo. Revisá la lista y elegí ofertas antes de comparar. |

Las recetas de saldos, compras y existencias consultan el estado actual aunque estés viendo un mes histórico.
