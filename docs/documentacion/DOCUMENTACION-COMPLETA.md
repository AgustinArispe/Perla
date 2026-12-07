# Perla Negra POS — documentación completa

Autor del producto: Luis Agustín Arispe. Corte documental: 6 de diciembre de 2026. Paquete 0.1.0; esquema SQLite 62.

Esta edición reúne el manual funcional, arquitectura, reglas, seguridad, operación y referencias exhaustivas del código local. No contiene credenciales ni datos personales del negocio. Las pruebas históricas se distinguen de las verificaciones realizadas para esta documentación.

[Índice por archivos](README.md)

## Contenido

- [Empezar y trabajar por función](#00-a-operacion)
- [Ventas, entregas, facturación y cobranzas](#00-b-documentos)
- [Comprar, recibir y controlar mercadería](#00-c-compras-stock)
- [Gestión, gastos y resultados](#00-d-gerencia)
- [Administración técnica y soporte](#00-e-soporte)
- [01. Producto y alcance](#01-producto-y-alcance)
- [02. Manual funcional completo](#02-manual-funcional)
- [03. Reglas de negocio y consistencia](#03-reglas-de-negocio)
- [04. Arquitectura e implementación](#04-arquitectura)
- [05. Persistencia y modelo de datos](#05-persistencia)
- [06. Frontend, UX, escáner e impresión](#06-frontend-y-dispositivos)
- [07. API, permisos y seguridad](#07-api-y-seguridad)
- [08. Instalación, despliegue y mantenimiento](#08-operacion-y-despliegue)
- [09. Reportes, Excel y lectura de métricas](#09-reportes-y-exportaciones)
- [10. Pruebas, limitaciones y evolución](#10-calidad-y-evolucion)
- [11. Glosario y guía de mantenimiento del código](#11-glosario-y-mantenimiento)
- [Diccionario completo de la base de datos](#referencia-base-datos)
- [Referencia de rutas, permisos, filtros y contratos](#referencia-api-permisos)
- [Inventario de código, dependencias, comandos y pruebas](#referencia-inventario)


---

<a id="00-a-operacion"></a>

# Empezar y trabajar por función

Edición del 6 de diciembre de 2026. Estas guías describen Perla Web. La disponibilidad depende de los módulos habilitados, la unidad activa y el usuario. Los capítulos numerados del 01 al 11 conservan la edición de octubre para consulta histórica. Para decisiones actuales usá las guías de diciembre y las referencias regeneradas.

## Primera instalación

1. El responsable técnico configura almacenamiento persistente, acceso y copias. Verificá que podés recuperar una copia en un entorno separado.
2. En Administración revisá los datos del negocio y Plan y agregados. Creá usuarios individuales. Probá con el perfil que realmente va a operar.
3. Identificá la unidad que vende, dónde guarda mercadería y qué terminal usa cada caja. Una empresa puede tener varios depósitos. Una terminal identifica el puesto de cobro.
4. Cargá productos, unidades, códigos, precios y costos. Revisá duplicados antes de importar. Registrá el inventario inicial por ubicación y los saldos iniciales que correspondan.
5. Cargá clientes y proveedores. Si vas a facturar, prepará el emisor de cada unidad y verificá homologación.
6. En una instalación de prueba recorré una operación completa, incluida su devolución. Conciliá stock, cuenta y caja antes de abrir al público.

## Qué abrir según la tarea

| Responsable | Inicio de jornada | Durante el día | Cierre |
|---|---|---|---|
| Caja | Usuario, terminal, turno y fondo inicial | Venta directa, órdenes preparadas y medios de pago | Contar efectivo, declarar cierre y revisar diferencias |
| Comercial | Cotizaciones vigentes y pedidos abiertos | Adjudicar, asignar origen y coordinar entregas | Revisar pendientes, remitos y ventas por facturar |
| Depósito | Faltantes, lotes y traslados | Recibir, reservar, preparar y despachar | Conciliar entregas parciales, conteos y mermas |
| Compras | Reposición y pedidos pendientes | Comparar ofertas, recibir y controlar facturas | Revisar diferencias y vencimientos |
| Administración | Agenda y saldos | Facturar, cobrar, pagar y registrar gastos | Conciliar cuentas, fondos y comprobantes pendientes |
| Gerencia | Unidad, período y alertas | Comparar locales y márgenes | Revisar excepciones, cierres y actividad |

## Caja y mostrador

- **Venta inmediata.** Abrí turno cuando corresponda. Buscá o escaneá el artículo. Revisá peso, cantidad, precio, promoción y descuento. Identificá al cliente si queda saldo en cuenta. Distribuí el importe entre los medios admitidos y confirmá una vez.
- **Ventas** reúne clientes, cotizaciones, órdenes del cliente, pedidos y remitos según las funciones habilitadas. **Cobranzas** reúne caja, cobros de clientes, agenda de cobros y pagos, turnos, tickets, facturas emitidas, gastos y fondos según rol, plan y plataforma.
- **Órdenes anteriores.** Los planes comerciales conservan la consulta, el cobro y la cancelación de órdenes preparadas existentes. Las instalaciones de configuración anterior (LEGACY) permiten crear órdenes para caja cuando tienen esa función activa y trabajan sin pedidos de clientes (PED). Al activar PED pasan al circuito comercial por documentos.
- **Correcciones.** Abrí la venta original y distinguí anulación de devolución de artículos. Revisá las cantidades ya devueltas, destino de mercadería, reintegro y eventual nota de crédito.
- **Turno.** Separá efectivo de tarjeta, transferencia y cuenta. Registrá entradas y salidas justificadas. Ante una diferencia consultá movimientos, usuario y terminal.

Consultá [órdenes para caja](../ordenes-para-caja.md), [lector y peso](../scanner-y-peso.md) y [clientes desde caja](../customer-from-checkout.md).

## Administración diaria

Configuración reúne parámetros del negocio. Plan y agregados controla disponibilidad. Usuarios define accesos. Actividad permite investigar operaciones. Las notificaciones orientan hacia pendientes y Ayuda ofrece asistencia contextual. Si falta una opción, verificá primero sesión, unidad, módulo, rol y plataforma. Para soporte anotá fecha, identificador, acción y mensaje exacto. Omití claves y datos personales innecesarios.


---

<a id="00-b-documentos"></a>

# Ventas, entregas, facturación y cobranzas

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


---

<a id="00-c-compras-stock"></a>

# Comprar, recibir y controlar mercadería

| Paso | Dónde trabajar | Qué queda registrado |
|---|---|---|
| Preparar la compra | Compras → Cotizaciones de proveedores | Oferta del proveedor, artículos y condiciones |
| Encargar | Pedidos a proveedores | Cantidad pedida y saldo por recibir |
| Recibir | Pedido a proveedores → Recibir mercadería | Cantidades efectivas, depósito y costo de ingreso |
| Documentar entrada | Remitos de entrada (REE) | Documento vinculado al ingreso |
| Controlar factura | Facturas recibidas | Factura del proveedor y diferencias a revisar |
| Cancelar saldo | Cuenta del proveedor y agenda de pagos | Importe pagado, imputación y saldo |

En Perla Nácar y Dorada, registrá una entrega desde su pedido. Para una compra directa abrí **Historial de compras → Registrar compra sin pedido**. Perla Negra conserva el acceso directo a la recepción.

Elegí el proveedor antes de cargar artículos. Al recibir parcialmente, registrá solo lo que llegó y consultá el pendiente antes de cerrar el pedido. Si recibís nueve cajas de diez, el stock refleja nueve. Abrí la operación original para revisar observaciones, devoluciones o diferencias con la factura.

## Catálogo, precios y promociones

En Productos buscá por nombre o código. Revisá unidad o peso, rubro, códigos, precios y estado. Usá la revisión de catálogo e importación para detectar filas incompatibles antes de confirmar una carga masiva. En Promociones controlá condiciones y vigencia. El detalle histórico de una venta conserva los importes registrados en la operación.

## Stock y logística

| Consulta | Acción |
|---|---|
| Existencias | Elegir ubicación y producto. Revisar movimientos cuando haya diferencias |
| Conteos | Registrar cantidades observadas, revisar desvíos y confirmar la corrección correspondiente |
| Lotes y vencimientos | Identificar lote y fecha para rotación, recepción y merma |
| Reposición | Revisar mínimos y necesidades antes de iniciar un pedido |
| Traslados | Elegir origen, destino y cantidades. Controlar despacho, tránsito y recepción |
| Ubicaciones | Distinguir local de venta y depósito. Revisar terminal y unidad asignadas |

Unidades y kilogramos tienen columnas independientes. En una transferencia pendiente verificá tanto el envío del origen como la recepción del destino. Para circuitos entre unidades consultá [ventas y orígenes del PED](00-b-documentos.md) y [operación biempresa](../biempresa.md).


---

<a id="00-d-gerencia"></a>

# Gestión, gastos y resultados

## Leer el mes

En Gestión → Resultados elegí mes y unidad. **Ventas netas** incorpora las devoluciones del período por su fecha de movimiento. **Ventas** cuenta operaciones completadas. **Ticket promedio** relaciona el neto con la cantidad de ventas del informe. **Promedio diario** distribuye el neto entre los días del período, incluidos los días sin actividad. Abrí un día en el gráfico para consultar las ventas asociadas.

- Para saber si cambia el ritmo comercial, abrí **Explorar períodos**. Hoy, ayer, semana, mes, últimos 7 o 30 días, año y rango calculan la comparación con el tramo anterior de igual duración. El selector mensual sigue gobernando el resto del tablero.
- Para investigar una caída, compará operaciones, ticket, descuentos y anulaciones. La devolución y la anulación tienen efectos distintos en el informe.
- Para estudiar rentabilidad, buscá por producto o categoría y ordená por margen. **Cobertura** indica qué parte tiene costo registrado. **Margen conocido** descuenta el costo conocido de las ventas cubiertas. El porcentaje usa esas ventas como denominador. Una cobertura parcial requiere revisar los costos antes de sacar conclusiones.
- El resultado operativo estimado incorpora los gastos registrados y los ajustes de costos aplicables. Consultá diferencias pendientes de proveedor. Los cobros de cuenta reflejan movimiento financiero y la venta pertenece a su período comercial.

## Comparar locales y depósitos

Abrí **Comparar ubicaciones** y elegí uno o varios nombres. «Todas» incorpora gastos generales y diferencias de cierres sin ubicación cuando corresponda. En **Ventas y resultado** compará venta neta, ticket, margen, gastos, resultado estimado y diferencia de caja por fila. En **Stock y traslados** consultá cantidades actuales, artículos bajo mínimo, envíos pendientes y mermas del mes. La exportación de ubicaciones comprende el informe mensual completo.

## Registrar y pagar un gasto

1. En **Gastos operativos**, pulsá **Nuevo gasto**. Elegí fecha y categoría, describí el concepto e ingresá el importe. Si corresponde, elegí ubicación y agregá la referencia del comprobante.
2. Si ya pagaste, activá **Pagar ahora** y elegí el medio. El efectivo requiere caja abierta. Si lo vas a pagar después, guardá el gasto con el saldo pendiente.
3. Para pagar una parte, buscá la fila del mes y elegí **Registrar pago**. Revisá el saldo. En **Ver pagos** podés consultar los movimientos y registrar un reintegro con motivo.
4. Para un gasto repetido, elegí **Duplicar como borrador** y revisá fecha, ubicación y referencia. Administrar categorías permite agregar, archivar o reactivar nombres.

Ejemplo: un servicio de $100.000 registrado en noviembre y pagado por $40.000 en diciembre pertenece a los gastos de noviembre. Después del pago quedan $60.000 pendientes.

## Agenda y fondos

Clientes y proveedores permiten consultar deuda y movimientos por contraparte. En Cobros y pagos revisá vencimientos, acuerdos y cuotas antes de imputar movimientos. Consultá Fondos para seguir los medios y movimientos habilitados. Antes de conciliar, identificá la fecha del documento, la fecha del pago y el turno cuando interviene efectivo. Para analizar fuera de Perla, revisá los [datasets y filtros de Excel](referencia-api-permisos.md).


---

<a id="00-e-soporte"></a>

# Administración técnica y soporte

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


---

<a id="01-producto-y-alcance"></a>

# 01. Producto y alcance

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

## 1. Qué es Perla Negra POS

Perla Negra POS es un sistema de punto de venta y gestión comercial para un negocio minorista. Reúne la venta de mostrador, el control de mercadería, las compras, las cuentas de clientes y proveedores y la lectura de resultados. Su objetivo es que una operación cotidiana deje información útil sin obligar al operador a mantener planillas paralelas para cada parte del negocio.

La unidad central del programa es la operación comercial: una venta, una recepción de compra, un movimiento de stock, un traslado, un cobro o un cierre de caja. Cada operación puede afectar varios módulos. Una venta confirmada, por ejemplo, conserva sus precios e importes, registra el medio de pago, descuenta existencias cuando corresponde, utiliza el costo conocido para los resultados y puede originar una deuda del cliente o un comprobante para imprimir.

El sistema está pensado para crecer desde una persona que atiende y administra hasta un comercio con empleados, más de una terminal y varias ubicaciones de mercadería. El jefe conserva las capacidades de vendedor y supervisor. No necesita otra cuenta de vendedor para atender su propia caja. Esa acumulación de capacidades no elimina los controles de una operación: también debe seleccionar una terminal válida, abrir su turno y respetar los límites de crédito y estados de inventario.

## 2. Qué problemas organiza

### Venta y atención

Permite identificar productos por búsqueda o código, registrar unidades y porciones por peso, aplicar promociones, cobrar mediante uno o varios medios y recuperar operaciones ante errores de comunicación. Reduce la dependencia de memorizar precios y de calcular manualmente descuentos y vuelto.

### Mercadería y reposición

Distingue la existencia conocida de un producto sin conteo inicial. Registra entradas, salidas, ventas, devoluciones, ajustes y traslados. Los mínimos, el historial de demanda y los pedidos pendientes ayudan a decidir qué comprar o mover entre depósitos. El sistema no puede conocer la mercadería física que nunca se registró; el conteo y la disciplina de carga siguen siendo parte del trabajo.

### Control económico

Relaciona precios, costos, descuentos, cuentas pendientes y ventas. Presenta margen bruto conocido y cobertura de costos para no mostrar como ganancia un importe para el que falta información. Separa una venta a cuenta de su cobro posterior: vender y recibir efectivo no son el mismo hecho.

### Continuidad y trazabilidad

Conserva borradores, identificadores para evitar duplicaciones, revisiones de registros, eventos e historial. Incluye respaldo y restauración. Una corrección importante se expresa mediante un movimiento o reversión, no borrando indiscriminadamente el pasado.

## 3. Conceptos que no deben confundirse

| Concepto | Significado dentro del producto |
|---|---|
| Producto | Identidad del artículo, unidad de venta, precio, clasificación y configuración de seguimiento |
| SKU | Identificador interno del catálogo; puede ser distinto del código de barras |
| Código de barras | Texto que identifica un producto para buscarlo; no contiene necesariamente precio, marca o stock |
| Terminal | Puesto de atención, por ejemplo Caja 1; no es una empresa ni un depósito |
| Turno de caja | Apertura, operaciones y cierre de una terminal con un responsable |
| Ubicación | Lugar donde existe mercadería: salón, depósito, cámara de frío u otro local |
| Lote | Partida identificable de un producto, con existencia y eventual vencimiento |
| Venta | Operación confirmada con líneas, precios, cantidades, descuentos y pagos o saldo a cuenta |
| Borrador | Operación todavía no confirmada; no es una venta ni una compra recibida |
| Compra recibida | Mercadería efectivamente registrada como ingresada, con sus costos y proveedor |
| Pedido de reposición | Necesidad encargada o planificada; puede recibirse parcialmente y no equivale a stock disponible |
| Cuenta corriente | Obligaciones pendientes y sus imputaciones; no es un medio de pago bancario |
| Comprobante | Representación imprimible de una operación del sistema; no presupone autorización fiscal |
| Resumen | Consulta calculada o versión guardada de resultados, según el módulo |

## 4. Plataformas y alcance de esta versión

El repositorio contiene dos caminos de ejecución. La web utiliza un navegador, un servidor Fastify y un hilo worker de Node que accede a SQLite. Electron incluye un renderer React y un puente IPC hacia un worker local. Comparten una parte importante del dominio, contratos y servicios.

La experiencia web concentra la implementación de terminales conectadas, sesión HTTP, exportaciones XLSX y backups del servidor. Electron tiene su propio arranque, almacenamiento y transporte. Compartir interfaz no permite asumir que cada capacidad agregada al servidor está disponible automáticamente en la aplicación local. El inventario técnico identifica esta diferencia para evitar promesas de paridad sin verificar.

El empaquetado de este repositorio está configurado para Windows x64 con NSIS. La preparación de una aplicación Mac se trató como una versión separada. Tampoco hay aquí un sistema de sincronización entre bases locales de varias computadoras: dos cajas web trabajan contra la misma instancia; dos bases independientes no se fusionan solas.

## 5. Mapa general de módulos

| Área | Funciones principales |
|---|---|
| Inicio | Pendientes y acceso a tareas: vender, revisar existencias, vencimientos, diferencias, pagos y precios |
| Caja | Apertura, identificación de productos, carrito, peso, descuentos, cliente, cobro y cierre |
| Ventas | Historial, detalle, anulaciones, devoluciones y comprobantes |
| Productos | Catálogo, categorías, marcas, identificadores, importación, etiquetas y revisión comercial |
| Stock | Existencias, movimientos, mínimos, conteos y vencimientos |
| Compras | Recepción, borradores, historial, proveedores y pedidos de reposición |
| Ubicaciones | Existencias por lugar, asignación de terminales y transferencias |
| Clientes | Datos básicos, disponibilidad de crédito, deuda, cobros y estados |
| Cobros y pagos | Agenda de obligaciones, fechas acordadas, historial y pagos parciales |
| Promociones | Porcentaje, X por Y, precio por cantidad y combos |
| Turnos | Historial de cajas, efectivo esperado, contado y revisión de diferencias |
| Resultados | Resumen mensual, comparaciones, márgenes, rankings y resumen semanal versionado |
| Administración | Negocio, funciones, terminales, usuarios, actividad y copias |
| Ayuda y cuenta | Explicaciones operativas, búsqueda de ayuda y gestión de la sesión |

## 6. Configuración modular

Hay quince funciones configurables: reposición, control de stock, resumen mensual, comprobantes, etiquetas, proveedores y compras, costos y margen, devoluciones, lotes, promociones, notificaciones, cuentas de proveedores, clientes, crédito a clientes y ubicaciones/traslados.

Esto permite reducir la complejidad visible para un comercio que comienza. La configuración no se interpreta como eliminación de datos. Existen dependencias y bloqueos cuando quedan obligaciones o movimientos en curso. Deshabilitar una función tampoco concede permisos a otro rol. Son dos decisiones distintas: qué utiliza el negocio y qué puede hacer la persona que inició sesión.

## 7. Qué no debe venderse como capacidad ya resuelta

No se identificó una integración de facturación fiscal con ARCA/AFIP, emisión de CAE, liquidación tributaria, conexión directa a una balanza, autorización de tarjetas mediante un adquirente, conciliación automática de bancos, catálogo universal por código de barras, tienda online sincronizada ni sincronización offline de múltiples bases. Registrar “Débito” es clasificar un pago recibido por el comercio; no procesa por sí mismo la transacción del posnet.

Tampoco se presenta como contabilidad general de doble partida, cálculo de utilidad final, liquidación de sueldos ni SaaS multiempresa. Las ubicaciones corresponden a mercadería dentro de la instancia. El tratamiento de datos personales, el hospedaje contratado, las obligaciones fiscales y la política comercial del negocio deben definirse al desplegar una instalación real.

## 8. Principio de adopción

La puesta en marcha puede ser gradual: catálogo y caja primero; stock contado después; compras y costos para mejorar márgenes; clientes a cuenta si el comercio fía; ubicaciones y reposición cuando el volumen lo justifica. El diseño modular ayuda a ese proceso, pero cada activación debe acompañarse de datos iniciales fiables y una explicación corta al usuario.

El valor del sistema está en convertir cada acción rutinaria en información consistente. Un tablero vistoso con costos ausentes o stock ficticio no reemplaza una buena carga inicial. Por eso el programa diferencia estados desconocidos, conserva revisiones y ofrece circuitos de conteo y recuperación.

## 9. Perla: nombre, identidad y significado de marca

### Marca del producto y marca del comercio

**Perla** es el nombre elegido para el producto de gestión comercial. **Perla Negra** es la identidad del comercio de pescados y mariscos que utiliza el sistema. Esta definición de marca, trabajada el 9 de octubre de 2026, permite presentar el software a distintos comercios con una identidad propia.

Los capítulos técnicos describen la implementación existente, que todavía utiliza el nombre Perla Negra POS. Documentar la marca Perla no implica que ya se hayan reemplazado nombres, logos, pantallas o identificadores en la aplicación. La disponibilidad comercial del nombre y del dominio sigue sin verificarse.

La presentación propuesta es **«Perla — Gestión para tu comercio»**. Como frase breve de comunicación se propone **«Tu negocio en orden»**.

### Qué significa el nombre

Perla representa lo valioso que hay dentro de cada negocio: el trabajo de sus personas, sus productos, sus clientes y todo lo que construyen día a día. El software ayuda a cuidar ese valor mediante información clara y procesos cotidianos ordenados.

Una perla se forma de a poco, por capas. Como metáfora de marca, ese proceso conecta con un comercio que crece con tiempo, constancia y decisiones cotidianas. El nombre es corto, cercano y fácil de incorporar al lenguaje de trabajo: «cargalo en Perla» o «revisalo en Perla».

La historia de marca acordada se expresa así:

> Cada negocio tiene algo valioso. Perla te ayuda a cuidarlo, ordenarlo y hacerlo crecer.

La sensación que se busca transmitir es: **«Mi negocio está en orden y puedo avanzar con tranquilidad»**. Es una intención de comunicación y experiencia, no una garantía automática de resultados comerciales.

### Qué representa el logo

El símbolo combina una perla con una forma abierta y ondulante inspirada en el mar. Su dirección visual surgió de la búsqueda de ligereza y movimiento suspendido, tomando como referencia expresiva los pliegues del emblema de Qatar 2022. La propuesta de Perla desarrolla una cinta marina abierta y asimétrica, con la perla en su espacio interior.

| Elemento | Significado propuesto |
|---|---|
| Perla central | El negocio y su valor: personas, relaciones, productos y trabajo acumulado. Es el punto de atención que el sistema acompaña. |
| Forma del mar | El movimiento diario de ventas, mercadería, compras y dinero. |
| Curvas abiertas | Libertad, adaptación y capacidad de acompañar distintas etapas del comercio. |
| Perla suspendida | Equilibrio y tranquilidad para manejar la actividad cotidiana con orden. |
| Azul profundo | Serenidad, confianza y estabilidad. |
| Dorado | El valor del negocio y el protagonismo de la perla. |
| Letras de carácter tecnológico | La identidad del producto como herramienta de software contemporánea. |

Estos significados constituyen la narrativa de marca elegida; no se presupone que todas las personas interpreten espontáneamente cada forma o color del mismo modo.

### Paleta y tratamiento visual

La paleta de referencia conserva los colores trabajados en el proyecto:

| Color | Valor de referencia | Uso de marca |
|---|---|---|
| Azul tinta | `#152B36` | Símbolo y nombre; base de la identidad. |
| Azul mar | `#223C49` | Color de apoyo heredado del sistema visual. |
| Dorado latón | `#B38B47` | Perla y acentos que destacan el valor. |
| Marfil | `#F2EFE8` | Interior del pliegue y detalles claros. |
| Blanco | `#FFFFFF` | Fondo principal y espacio alrededor del logo. |

Estos códigos son los valores de diseño indicados durante la generación; el PNG puede contener variaciones tonales y píxeles de suavizado. Para una futura versión vectorial se deberán fijar los rellenos con estos valores.

La dirección más reciente prioriza formas simples y una perla gráfica con un detalle de luz recortado. Se descartó el acabado nacarado realista porque sus brillos y volumen transmitían una estética anterior a la buscada. El objetivo visual es una marca actual, con movimiento libre y pocos elementos.

### Tipografía del logo: qué se utilizó realmente

El nombre **Perla** está dibujado dentro de una imagen generada con la herramienta de generación de imágenes. **No se utilizó ni se identificó una fuente tipográfica comercial o instalada con un nombre concreto.** No existe un archivo de fuente asociado a estas letras ni un alfabeto completo definido por esta exploración.

La dirección tipográfica solicitada fue un lettering de aspecto futurista y profesional: construcción geométrica, trazos de peso medio, curvas suavizadas, proporciones algo extendidas y terminaciones con cortes angulares. La «P» abierta y los recortes de las letras aportan carácter tecnológico; las curvas mantienen relación con el movimiento del símbolo. El texto se presenta como «Perla», con inicial mayúscula.

La versión de letras futuristas recibió la aprobación del autor del producto durante la exploración. Las siguientes iteraciones ajustaron el protagonismo y el acabado de la perla. El último archivo es una propuesta de trabajo; todavía no se registró una aprobación explícita del conjunto definitivo.

Este lettering es distinto de las fuentes de la interfaz existente: **Manrope** se usa en la operación del sistema y **Cinzel 600** se reserva a la identidad de Perla Negra documentada en el diseño actual. Ninguna de las dos debe presentarse como la fuente del nuevo logo Perla.

Para producir una identidad reproducible se deberá vectorizar y ajustar el lettering, revisar espaciado y legibilidad a tamaños pequeños, y conservar el resultado como trazados. Si se desea una familia tipográfica para títulos, web o piezas comerciales, habrá que seleccionarla por separado y comprobar su licencia. La generación de esta imagen no permite atribuir exclusividad tipográfica ni disponibilidad registral.

### Archivos de la exploración

- [Propuesta gráfica más reciente, v9](../../output/branding/perla-logo-grafico-v9.png): perla dorada con detalle claro y lettering futurista.
- [Referencia de tipografía futurista, v7](../../output/branding/perla-logo-futurista-v7.png): versión en la que se aprobó la dirección de las letras.
- [Exploración de perla nacarada, v8](../../output/branding/perla-logo-perla-protagonista-v8.png): antecedente reemplazado por la búsqueda de un acabado más actual.

Los entregables actuales son imágenes PNG. No son archivos vectoriales ni fuentes instalables. Se conservan en `output/branding/`; su incorporación a la aplicación y la preparación de variantes para fondos oscuros, iconos o impresión son trabajos posteriores.


---

<a id="02-manual-funcional"></a>

# 02. Manual funcional completo

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

Los nombres de navegación corresponden a la organización actual. La visibilidad depende del rol y de las funciones activadas. Una pantalla que no aparece puede estar deshabilitada o fuera del permiso del usuario; no significa necesariamente que sus datos se hayan borrado.

## 1. Ingreso, cuenta y jornada

Cada persona entra con su usuario y contraseña. Los perfiles son vendedor, supervisor, jefe y administrador del sistema. Conviene asignar una cuenta a cada responsable para que ventas, cierres y movimientos tengan autor identificable. La cuenta administrativa técnica no reemplaza el usuario cotidiano de la dueña o del jefe.

En la web, la sesión puede vencer por inactividad, duración máxima o cambios de la cuenta. Un nuevo ingreso del mismo usuario reemplaza su sesión anterior bajo la configuración del runtime web. Si dos empleados necesitan atender simultáneamente, deben utilizar usuarios distintos y las terminales correspondientes.

Antes de vender se elige una terminal disponible. Abrir caja registra el efectivo inicial: es fondo para cambio, no una venta. El turno permite reunir los movimientos de esa jornada de atención. Cambiar una terminal o cerrar un turno no debe hacerse mientras se ignora el resultado de un cobro pendiente.

## 2. Inicio: tareas que necesitan atención

Inicio combina actividad y próximos pasos. Cuando el perfil tiene permiso y el módulo de resultados está habilitado, muestra las ventas netas de hoy, cantidad de ventas, ticket promedio y acumulado de la semana. Usa la fecha comercial de Argentina y los mismos cálculos del informe: las devoluciones confirmadas reducen el neto; las ventas anuladas no se cuentan. La fecha de la última venta da contexto a los días sin actividad.

El panel de cajas muestra las terminales activas, si tienen un turno abierto y quién lo abrió. Jefe y administrador también pueden consultar saldos abiertos actuales de clientes y proveedores, con importes vencidos. Estos saldos no representan ventas del día. Los avisos se despliegan por área para ver una muestra y acceder al listado completo, sin llenar Inicio con miles de registros. Los accesos Vender, Hacer conteo, Ver resultados y Revisar cuentas llevan al circuito correspondiente. El resumen se actualiza cada minuto y admite actualización manual, con aviso y reintento si falla la consulta.

Inicio organiza pendientes en grupos con un total y una muestra limitada. Las categorías incluyen vencimientos, reposición, diferencias de caja, obligaciones de cobro/pago y revisión de precios. El usuario entra al módulo correspondiente para trabajar el conjunto completo. El panel no pretende mostrar miles de productos en una sola lista.

“Vender” lleva a Caja. El acceso a conteos inicia la revisión de inventario cuando está habilitada. El total de un grupo es una cantidad de pendientes, no necesariamente dinero ni operaciones nuevas del día. Una muestra breve no significa que los restantes registros hayan desaparecido.

Una buena rutina del jefe es comenzar por obligaciones urgentes, revisar faltantes importantes y atender la caja. El análisis comercial completo puede hacerse en otro momento. Esta separación reduce la cantidad de decisiones que el operador debe tomar al abrir el programa.

### Notificaciones y preferencias

La campana muestra avisos generados a partir del estado del negocio: stock bajo o agotado, lotes próximos a vencer o vencidos y, para jefe/administrador, diferencias de caja y una caída semanal que cumple las condiciones del servicio. No es un canal de mensajes externos ni un sistema de correo automático.

La lectura es individual por usuario y se asocia a una firma de la condición. Si cambia el dato que originó el aviso, puede volver a mostrarse como no leído. Marcar un aviso leído no repone stock, no descarta un lote y no resuelve una diferencia de caja: sólo registra que se vio. Inicio y la campana utilizan consultas y muestras diferentes; sus cantidades no tienen por qué coincidir una a una.

Las preferencias del espacio de trabajo permiten guardar la sección inicial dentro de las opciones autorizadas. Las vistas guardadas conservan filtros privados por usuario; el servicio limita a treinta vistas por persona. Elegir una vista facilita volver a una búsqueda habitual, pero no concede acceso a funciones o datos fuera del rol.

## 3. Caja: identificar y agregar productos

### Escaneo

Con el campo de código enfocado, el lector envía el identificador y termina con Enter. El programa busca ese código en el catálogo. Si el producto está activo y puede venderse, lo agrega o inicia el ingreso de peso. Un producto desconocido requiere buscarlo o cargarlo mediante el circuito autorizado; no se inventa una descripción o un precio.

Los códigos se conservan como texto, incluidos sus ceros iniciales. El lector debe estar configurado como teclado USB HID. El sonido del lector indica que pudo decodificar una etiqueta; la interfaz confirma si el sistema encontró el producto.

### Búsqueda y cantidades

La búsqueda permite seleccionar por nombre o identificador. En una venta por unidades, repetir un producto puede aumentar su cantidad. Las porciones por peso mantienen su identidad de línea para que una porción se pueda corregir sin alterar otra. Quitar una línea modifica el carrito, todavía no una venta confirmada.

El precio del catálogo se copia al borrador junto con su revisión. Si alguien modifica ese producto mientras se prepara la venta, el servidor puede exigir revisar la operación antes de confirmar. No conviene tratar esa advertencia como un error que debe saltarse: protege al negocio de cobrar con una versión incompatible.

### Productos por kilo

Se ingresa el peso leído de la balanza o el importe de una porción usando el diálogo correspondiente. Debe observarse explícitamente la unidad mostrada: gramos y kilos no son intercambiables. Para un producto de $12.000 por kilo, 250 gramos representan $3.000. La existencia de ese producto también se controla en una unidad base equivalente a gramos.

La calculadora ayuda a cargar la porción, pero no recibe automáticamente el peso de cualquier balanza. Una integración de balanza exige otro protocolo y pruebas del equipo real.

## 4. Carrito, promociones y descuento

El carrito muestra productos, cantidades, subtotal, descuentos y total. Las promociones se calculan en función de los productos y cantidades presentes. Agregar o quitar una unidad puede cambiar la promoción aplicable. El sistema conserva en la venta qué promociones participaron y sus importes.

El descuento manual permite porcentaje o importe fijo según el formulario. Debe distinguirse del ahorro por promoción. La cotización del servidor determina el resultado final; no se acepta que el navegador decida libremente cuánto cobrar o cuánto descontar.

Cancelar la venta en curso descarta el borrador del carrito. Anular una venta ya confirmada es otra acción, con consecuencias de stock y dinero y mayores permisos. Esta distinción es importante al capacitar al usuario.

## 5. Cliente desde Caja

Se puede elegir un cliente existente desde el carrito o desde el cobro. También se puede crear uno desde esos lugares: nombre obligatorio y contacto opcional. Al guardar se selecciona para la operación actual. Cancelar la creación vuelve al contexto anterior y conserva el carrito.

El vendedor puede crear los datos básicos necesarios para atender. No puede aprovechar ese formulario para habilitar crédito, cambiar su límite o editar arbitrariamente la ficha de otro cliente. El jefe o administrador habilita la cuenta corriente y define el límite desde el módulo correspondiente.

Asociar un cliente a una venta no obliga a fiarla. Puede pagar de contado y quedar identificado. Para dejar saldo a cuenta, el cliente debe estar activo, tener crédito habilitado y disponibilidad suficiente. Una ficha recién creada no debe interpretarse como autorización automática para fiar.

## 6. Cobrar una venta

1. Revisar el total calculado.
2. Elegir el cliente si la venta debe identificarse o quedar a cuenta.
3. Seleccionar el medio de pago.
4. Si se recibe efectivo, ingresar lo entregado por el cliente y revisar el vuelto.
5. Si se combinan medios, dividir el pago y completar los importes de cada parte.
6. Comprobar que el importe aplicado cubra el total que se paga en el momento.
7. Confirmar expresamente la venta.

Los medios configurables son efectivo, débito, crédito, transferencia y otro. “Crédito” en esa lista se refiere a tarjeta de crédito; “dejar a cuenta” corresponde a la cuenta corriente del cliente. No son equivalentes.

Sólo efectivo admite monto entregado y vuelto. Los pagos se registran por lo aplicado a la venta, no por el efectivo bruto antes de devolver cambio. Dividir el pago no permite que la suma quede corta o exceda el total exigido por el servidor.

Si se corta la conexión al confirmar, no debe generarse otra venta a ciegas. El programa conserva una clave de operación para consultar si la anterior se confirmó. Una respuesta que no llegó al navegador puede corresponder a una venta correctamente guardada en el servidor.

## 7. Borradores y recuperación

Los borradores permiten conservar una venta o una compra que todavía se está preparando. El frontend mantiene su estado y envía escrituras ordenadas; también existen datos locales de recuperación para situaciones pendientes. La recuperación no transforma al navegador en una caja offline autónoma.

Cuando aparece una operación pendiente, la tarea es resolver su estado: recuperar el resultado, reintentar de forma idempotente o descartar el borrador cuando se haya confirmado que no produjo efectos. Borrar manualmente el almacenamiento del navegador puede perder esa ayuda; por eso no es una primera solución recomendable ante una duda de cobro.

## 8. Ingresos, retiros y cierre de caja

Un ingreso o retiro de efectivo debe registrarse con su motivo. Esto permite explicar por qué el dinero físico no coincide sólo con las ventas en efectivo. Las transferencias y tarjetas se controlan en sus medios, pero no aumentan por sí mismas el efectivo del cajón.

Al cerrar se cuenta lo que hay y se compara con el esperado. El cierre conserva el resultado y la diferencia. La revisión posterior de una diferencia agrega una explicación o estado de revisión; no reescribe el importe original para que deje de verse el desvío.

Un terminal con turno abierto no puede desactivarse como si no estuviera trabajando. El responsable debe cerrar o resolver el turno primero. El historial permite consultar quién abrió y cerró, el fondo inicial, los movimientos y el resultado.

## 9. Ventas, detalle, anulaciones y devoluciones

El historial permite filtrar por fechas y estado, recorrer páginas y abrir el detalle. El detalle conserva nombres, unidades, precios y costos relevantes del momento de la venta, además de sus pagos y eventos. Cambiar hoy el nombre o precio del producto no debe reemplazar el comprobante histórico.

**Anulación:** invalida una venta mediante una operación registrada. Se revisa una vista previa y se confirma con las condiciones requeridas. Reversa los efectos permitidos por el circuito, en lugar de eliminar sus filas históricas. Si el estado cambió, la confirmación debe recalcularse.

**Devolución:** permite seleccionar cantidades de líneas vendidas. No puede devolverse más que lo vendido menos lo ya devuelto. El importe devuelto respeta el precio y descuento originales; no toma el precio actual del catálogo. El destino de la mercadería y el tratamiento del dinero se resuelven en el flujo de devolución. Si existe saldo a cuenta, parte de la devolución puede reducir esa deuda antes de producir un reintegro efectivo.

Una devolución de mercadería dañada no debe usarse para aumentar stock vendible sin revisar su destino. En productos con lotes, también importa qué partida se está recuperando.

## 10. Comprobantes y reimpresión

El sistema genera comprobantes en formatos térmicos de 58 y 80 mm y en A4. El comprobante se construye con una instantánea de la operación y conserva su estado de impresión. La cola permite volver a encontrar documentos pendientes.

La impresión utiliza el diálogo del sistema/navegador. Desde allí puede elegirse una impresora o guardar como PDF cuando el entorno lo permite. Registrar el intento o marcar un comprobante como impreso no constituye una confirmación física de que salió el papel: una impresora puede no tener papel o el usuario puede cancelar el diálogo.

La reimpresión debe distinguirse de una venta nueva. El documento sigue representando la misma operación. La presencia de un formato A4 similar a una factura no lo convierte en una factura fiscal autorizada.

## 11. Productos, categorías y marcas

El catálogo contiene nombre, SKU, identificadores, unidad de venta, precio, estado y configuración de stock, entre otros campos del contrato. Categoría y marca son clasificaciones diferentes: “Lácteos” agrupa un rubro; una marca identifica un fabricante o línea comercial. Se usan para buscar, filtrar, exportar y analizar.

Un producto puede desactivarse cuando deja de venderse. Desactivarlo es preferible a borrar su identidad, porque ventas, compras y movimientos históricos siguen referenciándolo. El precio se cambia mediante revisión controlada, y el stock se modifica por movimientos, no reemplazando un número sin explicación.

Si el artículo trae código, se registra el leído del envase. Si no lo trae, el sistema puede proponer un código interno y generar una etiqueta. Ese código identifica el producto dentro de la instalación; no es una alta automática en un registro comercial internacional ni descarga datos del fabricante.

En el formulario, Enter avanza entre campos sin guardar automáticamente; esto evita que el Enter enviado por el lector confirme el alta. Guardar producto termina la carga. Guardar y cargar otro, disponible desde el catálogo, conserva categoría, marca, forma de venta y configuración de stock, limpia nombre, precio e identificadores y vuelve al nombre del siguiente artículo. Ctrl + S guarda el producto. En pantallas pequeñas las acciones permanecen visibles mientras el contenido del formulario se desplaza.

### Importación masiva

La importación utiliza CSV UTF-8, con vista previa de altas, modificaciones, cambios de precio y aperturas de stock. Las columnas actuales son `sku`, `barcode`, `nombre`, `precio_ars`, `unidad`, `activo`, `categoria`, `marca`, `stock_inicial` y `stock_minimo`. También existe compatibilidad con una plantilla anterior sin marca.

Antes de aplicar deben corregirse filas inválidas y revisar los cambios. El archivo admite separador punto y coma o coma según su encabezado y los importes se interpretan con las reglas locales del importador. La vista previa tiene una vigencia limitada y no autoriza a aplicar sobre datos que cambiaron sin validar sus revisiones.

Exportar XLSX e importar CSV son capacidades distintas. No se debe prometer que cualquier planilla descargada pueda volver a importarse sin ajustarse a la plantilla.

## 12. Revisión comercial de productos

La revisión ayuda a encontrar costos faltantes, costos superiores al precio, margen bajo, costos actualizados y precios que llevan tiempo sin revisar. También permite identificar productos nunca vendidos o sin ventas recientes, diferenciando casos donde todavía no hay historial suficiente.

Marcar un artículo como revisado no aumenta automáticamente su precio. Registra que el responsable lo evaluó. Un cambio posterior del costo puede volver a generar la necesidad de revisión. Las decisiones se conservan con información de auditoría.

Las actualizaciones masivas de precios tienen una etapa de vista previa y confirmación. El jefe debe mirar alcance, selección e importes resultantes antes de confirmar. No conviene usar la herramienta para modificar todo el catálogo cuando se pretendía actualizar una categoría filtrada.

## 13. Stock y movimientos

La pantalla distingue sin conteo, agotado, bajo mínimo, negativo, disponible y sin control. “Sin conteo” no equivale a cero: significa que no hay una base fiable para el seguimiento. El mínimo es una referencia de reposición, no una prohibición de venta.

Las entradas y salidas se registran por tipo y motivo. Un ingreso por compra debe utilizar el circuito de recepción para conservar también proveedor y costo. Una merma representa una pérdida de mercadería. Un ajuste corrige una diferencia identificada. El historial permite reconstruir por qué cambió la existencia.

Un saldo negativo requiere el tratamiento explícito previsto por la operación, incluyendo motivo cuando corresponde. La existencia de esa posibilidad sirve para registrar una realidad excepcional; no convierte un inventario negativo en una situación normal o deseable.

## 14. Conteos recuperables

Se elige la ubicación y, cuando corresponde, la categoría a contar. El conteo se guarda como sesión recuperable. Las líneas no contadas permanecen distintas de las contadas en cero. Escanear ayuda a localizar artículos, pero la cantidad debe representar el recuento físico.

Al aplicar, se comprueba que el inventario observado no haya cambiado de manera incompatible desde el inicio. Si se vendió o recibió mercadería durante el conteo, puede aparecer un conflicto que debe revisarse. Esto evita que un recuento viejo sobrescriba movimientos nuevos.

El criterio operativo es trabajar por sectores o momentos de menor movimiento. Un conteo no debe convertirse en un reemplazo global de existencias sin entender qué mercadería se contó y cuál quedó fuera.

## 15. Lotes y vencimientos

El seguimiento por lotes permite registrar partida, fecha de vencimiento, estado y cantidad. La habilitación sobre un producto con stock exige reconciliar las cantidades para que las partidas correspondan con el total existente.

En ventas, la asignación automática prioriza los lotes que vencen antes entre los disponibles y habilitados. Los bloqueados o vencidos quedan fuera de esa asignación. Los lotes sin fecha se ordenan detrás de los fechados. Esa lógica ayuda al control, pero el empleado debe retirar físicamente la mercadería del lote correspondiente.

La vista de vencimientos se filtra por período y ubicación y se pagina. Desde un resultado se abre el lote para revisar la situación. Bloquear una partida no equivale a eliminar sus unidades físicas: requiere después la decisión comercial o movimiento que corresponda.

La revisión de vencimientos estima cuánto podría quedar sin vender usando las ventas netas de los últimos 28 días en esa ubicación y las partidas que salen primero. Cuando hay movimientos en menos de tres días, se indica que el historial es insuficiente. Desde los movimientos del lote se pueden consultar los comprobantes asociados. En la versión web, **Etiqueta de lote** descarga el QR para abrir la consulta desde el navegador.

## 16. Proveedores y recepción de compras

Un proveedor conserva identidad y datos de contacto operativos. Puede desactivarse sin borrar sus compras y deudas previas. Desde Compras se selecciona el proveedor, se agregan productos por búsqueda o escaneo, se indican cantidades y costos y se revisa el total.

La recepción confirmada registra la entrada de mercadería y el costo. Puede incorporar lotes y ubicación según las funciones activas. El borrador permite preparar la carga sin aumentar existencias antes de recibirla. Una compra recibida tiene una clave propia para resolver reintentos sin duplicar el ingreso.

El costo sugerido o último costo es una ayuda; debe cotejarse con la compra actual. Anular una compra puede afectar existencias, costos y cuenta del proveedor, por lo que el sistema utiliza validación y vista previa en lugar de permitir borrar arbitrariamente el documento.

## 17. Pedidos y reposición

La reposición evalúa una ubicación, sus existencias, ventas observadas, calendario de apertura, mínimos, pedidos esperados y múltiplos de compra. Presenta sugerencias que el responsable puede revisar. Una propuesta de compra no es una orden enviada automáticamente a un proveedor.

El pedido pasa por preparación y confirmación, y puede tener fecha esperada. Se registran recepciones parciales, cantidades recibidas y cantidades pendientes. Recibir un pedido reutiliza el circuito de compras para que las existencias, costos, lotes y obligaciones mantengan una misma lógica.

En el detalle de un pedido confirmado, **Registrar mercadería observada** permite separar un lote con diferencias de la cantidad aceptada. La cantidad observada queda fuera del stock vendible hasta que se resuelva. **Aceptar e ingresar al stock** registra la recepción y **Rechazar mercadería** vuelve a dejar esa cantidad pendiente de entrega. Los casos abiertos aparecen en Inicio desde **Mercadería por revisar**.

Los pedidos vencidos o sin fecha y los traslados en tránsito se muestran como información para decidir. El cálculo no presupone que toda mercadería en camino llegará dentro del horizonte elegido. También indica existencias de otras ubicaciones para considerar un traslado antes de comprar.

## 18. Ubicaciones y traslados

Cada ubicación es un lugar de mercadería. Una terminal puede estar asignada al salón de ventas mientras una cámara o depósito conserva reserva. Una ubicación no se trata como una empresa con facturación propia independiente de toda la instalación.

En **Ubicaciones**, configurá cada lugar como **Local de venta** o **Depósito**. En **Configuración**, asigná las cajas a los locales. En **Usuarios**, podés indicar en qué ubicaciones opera cada vendedor o supervisor.

Al preparar un traslado se eligen origen, destino y artículos, revisando lo disponible en origen. Despachar mueve la mercadería a un estado en tránsito; recibir registra lo que efectivamente llegó y sus diferencias según el contrato. Cancelar sigue un circuito específico de reversión. No debe repetirse el despacho para “forzar” que aparezca la recepción.

El historial conserva cada envío y sus productos. Un filtro por estado permite distinguir recibido, cancelado y en tránsito. La exportación del stock por varias ubicaciones identifica el lugar de cada existencia, para no confundir unidades de distintos depósitos.

Activá **Puede pedir mercadería a depósitos** en los locales que se abastecen internamente. Desde **Pedir mercadería**, elegí el depósito y cargá los artículos. El responsable del depósito puede preparar envíos parciales desde **Pedidos internos**. Cada envío genera un traslado vinculado que el local recibe. Las cantidades todavía sin enviar y las diferencias de recepción se conservan en el pendiente.

## 19. Clientes y cuentas corrientes

El cliente puede existir sólo para identificar ventas, o tener crédito habilitado con un límite. La disponibilidad depende de sus obligaciones pendientes. Un cobro reduce deuda y conserva cómo se imputó. Los pagos parciales permiten seguir una cuenta sin exigir que el cliente cancele todo junto.

El jefe controla el límite y la habilitación. La pantalla de cuenta detalla obligaciones, cobros y posibles créditos. Desactivar una ficha no debe usarse para esconder una deuda. La agenda permite acordar cuándo se espera cobrar, sin inventar fechas para operaciones históricas que nunca las tuvieron.

## 20. Cuentas de proveedores y agenda

Una compra puede originar una obligación hacia el proveedor. Los pagos se registran con su importe y aplicación. La cuenta permite distinguir cuánto se compró, cuánto se pagó y qué saldo resta. La anulación de una compra debe tratar también las imputaciones y créditos relacionados.

La agenda reúne cobros a clientes y pagos a proveedores, con filtros de obligaciones vencidas, de la semana, siguientes y sin fecha. Se puede acordar una fecha, revisar su historial e imputar un pago a una obligación específica. Una fecha modificada no borra la trazabilidad del acuerdo anterior.

## 21. Promociones

Las promociones pueden reducir un porcentaje, ofrecer llevar X y pagar Y, fijar un precio a partir de una cantidad o formar un combo con componentes. Se define su alcance, vigencia y prioridad con las validaciones del formulario.

El motor las aplica al carrito; el usuario no necesita recordar cada regla en el mostrador. Las cantidades consumidas por una promoción no vuelven a utilizarse indiscriminadamente en otra. La prioridad configurada importa y el algoritmo no se presenta como un optimizador global de todas las combinaciones posibles.

Antes de usar una promoción en producción conviene probar: cantidad menor al umbral, cantidad exacta, cantidad superior, repetición de productos y convivencia con descuento manual. Una promoción mal configurada puede ser técnicamente válida y comercialmente inconveniente.

## 22. Resultados y exportaciones

El resumen mensual muestra ventas netas, cantidad de ventas, ticket promedio, evolución diaria, medios de pago, productos destacados, margen y situación de mercadería. El resumen semanal conserva versiones para comparar lo que se informó en un momento con un recálculo posterior.

Con Ubicaciones y traslados activo, **Comparar locales y depósitos** muestra cada lugar o una selección. El resultado estimado usa el margen con costo conocido y descuenta los gastos registrados. En Gastos, elegí un local o depósito para atribuirlo. Los gastos generales se muestran en el consolidado.

El botón Exportar Excel toma los filtros del contexto y permite ajustarlos, incluidas selecciones múltiples donde corresponden. Exporta todas las coincidencias hasta el límite permitido, no sólo la página visible. La hoja de filtros explica qué se incluyó. El capítulo 09 detalla cada fórmula y las diferencias entre ventas, efectivo, crédito y rentabilidad.

## 23. Administración y ayuda

Configuración administra nombre del negocio, moneda soportada por el sistema, medios habilitados, terminales y funciones. Los cambios usan revisión para detectar que otro usuario modificó la configuración simultáneamente.

Usuarios permite administrar perfiles según la jerarquía autorizada. Actividad muestra acciones y, para las operaciones que lo registran, el estado anterior y posterior con campos permitidos. Los eventos históricos que no tenían desglose no adquieren mágicamente información retroactiva.

Copias permite generar, descargar, cargar, inspeccionar y restaurar respaldos mediante el circuito protegido. Restaurar vuelve el conjunto de datos al momento del respaldo; no es una forma de importar algunos productos. Ayuda reúne explicaciones buscables; Mi cuenta concentra acciones de la sesión y contraseña.

## 24. Circuito diario recomendado

Al abrir: iniciar sesión, seleccionar terminal, abrir turno y revisar pendientes urgentes. Durante la atención: escanear o buscar, verificar cantidades y cobrar; registrar ingresos, retiros y cobros de cuenta con su circuito. Al recibir mercadería: cargar la compra en la ubicación correcta, verificar costo y lotes. Al terminar: resolver operaciones pendientes, contar efectivo, cerrar turno y revisar diferencias. Periódicamente: contar sectores, revisar vencimientos, precios, deudas y resultados, y comprobar que existan respaldos recuperables.


---

<a id="03-reglas-de-negocio"></a>

# 03. Reglas de negocio y consistencia

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

## 1. Unidades y representación monetaria

Los importes de negocio se representan como enteros en centavos. `$1.250,50` se almacena como `125050`. Evitar importes binarios fraccionarios reduce errores como que varias líneas sumen un centavo distinto al total esperado. Las operaciones que multiplican o prorratean utilizan `BigInt` en partes centrales del dominio y verifican el rango antes de regresar a `number`.

El límite monetario definido en `src/domain/values.ts` es `9_999_999_999` centavos. Las cantidades base tienen límite `1_000_000_000`, aunque cada circuito puede imponer restricciones adicionales. Los productos `UNIT` usan unidades enteras; `KG` utiliza gramos como cantidad base. La calculadora y las líneas de venta por peso limitan una porción a 99.999 gramos. No debe extrapolarse ese límite de venta a toda cantidad de inventario sin leer el contrato específico.

Los porcentajes suelen expresarse en puntos básicos: `10000` representa 100 %, `1250` representa 12,50 %. Esto permite validar descuentos sin depender de una cadena formateada. Para mostrar se emplea formato `es-AR`, moneda ARS, separador de miles y coma decimal. El texto de pantalla no es el formato interno de las operaciones.

## 2. Cálculo de una venta

`calculateSale` admite de 1 a 200 líneas y valida unidad, cantidad y precio. Para unidades, bruto de línea = precio en centavos × cantidad. Para kilos, bruto = precio por kilo × gramos / 1000, redondeado al centavo con la regla del código. La suma forma el subtotal.

El descuento puede ser inexistente, fijo o porcentual. No puede superar el subtotal. Cuando debe distribuirse un descuento total entre líneas, se calcula la parte proporcional entera y se distribuyen los centavos restantes por el mayor resto, con desempate determinista por posición. Así, la suma de descuentos por línea coincide con el descuento de la venta. Esto importa para devolver después una parte sin perder o inventar centavos.

Una cotización no es una confirmación. La confirmación vuelve a comprobar catálogo, revisiones, promociones, stock, pagos y cliente. Los datos enviados por el navegador se consideran una solicitud; el servidor no confía en un total escrito por el cliente.

## 3. Precio, costo y clasificación históricos

Una línea vendida conserva instantáneas: nombre, SKU, código, unidad, precio, cantidad, descuentos, neto y, cuando existe, costo y método. También guarda clasificación relevante como el nombre de categoría para análisis histórico.

Este diseño evita que actualizar el catálogo altere el significado de una venta anterior. Una categoría histórica no siempre coincide con la categoría que hoy tiene el producto. Un reporte debe decidir si quiere clasificar por el momento de la venta o por la clasificación actual; el código usa instantáneas en determinados desgloses de rentabilidad.

La ausencia de costo se representa como falta de información, no como costo cero. Si se vendió un producto sin costo conocido, no puede calcularse su ganancia como si todo el precio fuera margen.

## 4. Confirmación, transacciones e idempotencia

La atomicidad significa que los efectos de una operación se confirman juntos o se revierten juntos. Una venta no debe quedar con cabecera guardada y stock sin descontar por una excepción intermedia. Los servicios utilizan transacciones SQLite; las escrituras sensibles recurren a transacciones inmediatas para obtener el control de escritura antes de avanzar.

La idempotencia evita que un reintento duplique efectos. Una venta utiliza `checkoutKey`; las compras, movimientos y otros circuitos usan claves equivalentes. Se conserva la clave junto con un hash de la solicitud o resultado según el servicio. Repetir la misma operación recupera su resultado; reutilizar la clave con contenido incompatible produce conflicto en los circuitos que comparan ese hash.

Ejemplo: se confirma una venta, el servidor la guarda y la conexión se interrumpe antes de responder. El navegador consulta por la misma clave. Si existía, recupera esa venta. Crear otra clave y volver a cobrar produciría otra operación legítima desde la perspectiva del sistema; por eso la recuperación necesita conservar la identidad original.

No toda acción de lectura o todo registro del programa usa idéntico mecanismo. Los contratos distinguen `operationKey`, revisiones, claves de checkout y tokens de vista previa. No deben intercambiarse.

## 5. Concurrencia y revisión optimista

Muchos registros tienen `revision` y las modificaciones reciben `expectedRevision`. Si un formulario cargó la revisión 4 y otra persona ya guardó la revisión 5, no se aplica silenciosamente el contenido viejo. Se rechaza con conflicto y se solicita recuperar el estado actual.

La revisión se utiliza en productos, configuración, clientes, terminales, existencias, promociones, pedidos y otros objetos según su contrato. En operaciones que abarcan muchas filas, una vista previa o un hash de estado protege el conjunto. No reemplaza una transacción: la revisión detecta la decisión desactualizada y la transacción preserva integridad al escribir.

## 6. Pagos y efectivo

`validatePayments` valida hasta 20 partes y exige que sus importes aplicados sumen exactamente el total que recibe. Sólo `CASH` admite `tenderedCents`; si el dinero recibido es menor al aplicado, se rechaza. El vuelto es recibido menos aplicado. En medios no efectivos, el vuelto es cero y no se admite monto entregado separado.

Cuando existe crédito a cliente, el circuito distingue el componente pagado ahora del componente dejado a cuenta. La suma económica de ambos debe cubrir la venta conforme a `SalesService`; no se permite convertir una diferencia sin pagar en un descuento implícito.

El efectivo esperado del turno se construye con fondo inicial, pagos efectivos vinculados, ingresos, retiros y reintegros registrados. Los cobros en efectivo de cuenta corriente y pagos efectivos a proveedores se vinculan a movimientos del turno dentro de transacciones. El servicio exige una transacción activa en esas integraciones para evitar que una cuenta cambie sin que cambie la caja, o viceversa.

## 7. Inventario y estados

La función `stockState` tiene este orden de evaluación:

1. Si no se controla: `DISABLED`.
2. Si no se inicializó: `UNKNOWN`.
3. Si cantidad < 0: `NEGATIVE`.
4. Si cantidad = 0: `OUT`.
5. Si cantidad ≤ mínimo: `LOW`.
6. En otro caso: `OK`.

El orden evita llamar “agotado” a un producto que nunca se contó. El saldo base y el historial de movimientos permiten explicar el resultado. Una operación verifica rangos y rechaza stock insuficiente cuando no se habilitó expresamente el comportamiento negativo correspondiente.

Activar seguimiento de stock sobre información antigua no vuelve fiable el saldo por sí solo. La desactivación global del control invalida la inicialización de productos controlados para exigir revisión al retomarlo. Es preferible una advertencia “sin conteo” a un saldo presentado como exacto después de vender durante un período sin seguimiento.

## 8. Ubicaciones, lotes y transferencias

Las existencias por ubicación resuelven dónde está cada producto. Los saldos de lote por ubicación agregan la dimensión de partida. No deben sumarse indistintamente una tabla global y una tabla por lugar: pueden representar perspectivas del mismo inventario.

Un despacho descuenta o reserva materialmente la salida de origen mediante los movimientos definidos y conserva el envío en tránsito. Recibir acredita el destino con las cantidades aceptadas. Cancelar genera la reversión permitida por su estado. Se mantienen eventos, líneas y asignaciones de lotes para rastrear el traslado.

Para ventas de productos con lotes se seleccionan partidas activas, con cantidad positiva y no vencidas en la ubicación. El orden es vencimiento más próximo, fecha de creación e identificador como desempate; los lotes sin vencimiento van después. Esa estrategia se conoce como FEFO, “primero vence, primero sale”. La política no lee etiquetas físicas por sí sola.

Los conteos de productos con lotes necesitan reconciliar el detalle y el saldo agregado. Corregir sólo uno dejaría stock que el motor de venta no podría asignar a una partida válida.

## 9. Compras y costos

Una compra recibida conserva proveedor, líneas, cantidades, costo unitario, total y eventos. Su entrada actualiza el inventario cuando corresponde y participa del cálculo de costos. Un pedido todavía no recibido no debe afectar como disponible ese stock.

El costo se maneja con una tasa en microcentavos por cantidad base (`COST_SCALE = 1_000_000`). Para kilo se convierte el costo por kilo a costo por gramo; así se evitan pérdidas de precisión al vender porciones pequeñas. La conversión a centavos de una línea ocurre con redondeo controlado.

El promedio ponderado calcula `(cantidad anterior × costo anterior + cantidad recibida × costo recibido) / cantidad total`. Si no hay cantidad anterior positiva o no hay costo previo, se toma la referencia de la recepción conforme a la función de dominio. Una existencia anterior negativa no actúa como un peso negativo que distorsione el promedio.

Existen estados y eventos de costo. Fijar una referencia es distinto de registrar una compra. Las ventas conservan el costo conocido al confirmarse; cambiar el costo hoy no recalcula automáticamente su margen histórico. Anular una recepción requiere tratar cómo se compensa su efecto y qué movimientos posteriores impiden una reversión simple.

## 10. Promociones y precedencia

El motor recibe líneas de precio y reglas elegibles. Agrupa prioridades de mayor a menor. Dentro de una prioridad calcula candidatos y selecciona el de mayor descuento; usa identificador como desempate estable. Consume la cantidad utilizada y vuelve a evaluar las reglas restantes sobre lo disponible.

Tipos implementados:

- `PERCENT`: descuento proporcional sobre productos elegibles.
- `X_FOR_Y`: grupos de unidades en los que se llevan X y se pagan Y; se limita a productos vendidos por unidad en el cálculo.
- `QUANTITY_PRICE`: precio especial cuando se alcanza un umbral de cantidad.
- `COMBO_PRICE`: precio total para conjuntos de componentes y sus cantidades.

Se descartan candidatos que no generan ahorro positivo. El descuento se distribuye por líneas para conservar detalle y soportar devoluciones. Las asignaciones guardan promoción, revisión, línea, cantidad e importe. El algoritmo es determinista, pero no explora todas las combinaciones posibles para hallar un máximo global. Configurar prioridades equivale a una decisión comercial explícita.

## 11. Devoluciones y anulaciones

Una devolución parcial parte de la venta original, sus cantidades y devoluciones previas. Calcula el neto reintegrable sin superar el remanente. Conserva líneas, eventos, reintegro y tratamiento de stock/lotes. Los centavos se distribuyen de forma que varias devoluciones parciales no excedan el importe original.

Si hay deuda de cliente, se aplica primero la compensación que define el servicio y se calcula el reintegro restante. Cuando el reintegro es efectivo, se integra a un turno válido. No se da por hecho que todo el total devuelto tenga que salir en efectivo: parte puede cancelar una cuenta pendiente.

La anulación cambia el estado e incorpora su evento y motivo. No borra la venta. Los informes excluyen ventas anuladas de los importes de ventas completadas y muestran la información de anulación por separado. El estado actual puede modificar la lectura de un período pasado; el resumen semanal guardado preserva una versión anterior si ya existía.

## 12. Cuentas e imputaciones

Una cuenta de cliente se compone de obligaciones (`customer_receivables`), cobros, imputaciones y créditos. Una cuenta de proveedor utiliza obligaciones de compras, pagos, imputaciones y créditos. El saldo no debe mantenerse como un número aislado sin su origen.

Imputar significa asignar parte de un cobro o pago a una obligación concreta. Un pago parcial puede dejar remanente. Los contratos permiten orientar el pago a una obligación desde Agenda. La corrección de ventas y compras conserva el efecto sobre lo ya imputado y los créditos resultantes según el servicio.

La habilitación de crédito y su límite son decisiones del jefe/administrador. La venta verifica cliente activo, función habilitada y disponibilidad, incluso si el botón había quedado visible en un navegador con información vieja.

## 13. Reposición: cálculo explicable

El servicio toma una ubicación, una fecha de corte, días de referencia y días de cobertura. Cuando hay calendario configurado, calcula días abiertos observados excluyendo cierres declarados. La demanda histórica descuenta devoluciones registradas en el período consultado.

La disponibilidad considera existencia inicializada y descuenta cantidades bloqueadas o vencidas de lotes. La demanda diaria se estima dividiendo demanda neta no negativa por días abiertos observados. El objetivo es el mayor entre mínimo y demanda diaria × cobertura, redondeado hacia arriba.

La sugerencia descuenta disponibilidad y entradas de pedidos con fecha dentro del horizonte; luego redondea al múltiplo de compra. Si no existe inventario conocido o no hay mínimo ni historia suficiente, puede devolver una sugerencia indeterminada en lugar de fabricar un cero. Los pedidos sin fecha, vencidos y traslados sin ETA se presentan por separado. Las existencias de otras ubicaciones informan una alternativa de traslado.

No es una predicción estadística avanzada ni conoce estacionalidad futura, feriados no cargados o promociones que todavía no se realizaron. Es una propuesta basada en reglas y datos observados, revisable por el responsable.

## 14. Conteos, revisiones y agenda

Las sesiones de conteo tienen líneas propias, revisiones y estado. Guardar una línea no aplica inmediatamente un ajuste global. Al cerrar el circuito se validan revisiones y se escriben movimientos. El valor no contado se mantiene separado de cero.

La revisión de diferencia de caja conserva el cierre original y agrega su historial. Las fechas de cobro/pago se guardan con historial de cambios. Los controles comerciales registran qué se revisó, y los eventos de costo pueden invalidar la vigencia de una revisión previa. Los resultados de operaciones de Control permiten recuperar acciones idempotentes.

## 15. Funciones y dependencias

La configuración usa una revisión global y cambios transaccionales. Reposición requiere control de stock y compras; cuentas de proveedores requiere compras; crédito a clientes requiere clientes; ubicaciones y traslados requiere control de stock. Se valida además el estado del negocio antes de deshabilitar.

Ejemplos de bloqueo: pedidos confirmados/parciales pendientes al quitar reposición, traslados en tránsito al quitar ubicaciones, obligaciones pendientes de clientes o proveedores al quitar sus módulos relacionados. Los permisos de consulta de historia al desactivar ciertas funciones son restringidos y se tratan expresamente en el servicio.

## 16. Fechas, días comerciales y tiempo

Se conservan instantes UTC y claves de fecha comercial/mes local. Los reportes usan períodos definidos con la zona de Buenos Aires. La fecha comercial hace que una venta se agrupe por el día del negocio sin depender de cómo formatee la fecha cada navegador.

Algunas tareas técnicas usan otro criterio: la copia diaria agrupa por día UTC en su implementación. No debe suponerse que todo cambio de fecha del programa sucede a la medianoche argentina. El reloj del servidor importa para vigencias, vencimiento de sesiones, promociones y respaldos.

## 17. Reglas transversales para nuevas funciones

Cualquier desarrollo que cambie dinero o inventario debería resolver: permiso, función habilitada, validación de entrada, versión esperada, clave idempotente, transacción, auditoría, recuperación tras respuesta perdida y presentación comprensible del error. Un botón visible no satisface ninguno de estos controles por sí solo. Los límites específicos y nombres exactos están en los contratos y en el diccionario de base enlazados desde el índice.


---

<a id="04-arquitectura"></a>

# 04. Arquitectura e implementación

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

## 1. Panorama técnico

El programa está escrito principalmente en TypeScript. El frontend utiliza React y Vite; la web expone una API Fastify; SQLite se accede mediante `better-sqlite3`. Electron aporta la variante de escritorio. Zod valida contratos compartidos y SQL explícito implementa la persistencia. No se identificó un ORM que genere automáticamente el modelo de datos.

La distribución de responsabilidades evita poner las reglas financieras sólo en componentes visuales. El dominio contiene cálculos puros; los servicios coordinan reglas y persistencia; los adaptadores HTTP/IPC transportan solicitudes; el renderer interpreta resultados y organiza la interacción.

```mermaid
flowchart TB
  UI[React: pantallas y componentes] --> Adapter[api: contrato BochaApi]
  Adapter --> Web[web-client: HTTP y sesión]
  Adapter --> Preload[preload: puente Electron]
  Web --> Fastify[Fastify: rutas, límites y CSRF]
  Fastify --> RPC[WorkerClient: cola y correlación]
  RPC --> Runtime[ServerRuntime]
  Preload --> IPC[Main IPC: emisor y envelope]
  IPC --> LocalWorker[Worker de escritorio]
  Runtime --> App[Application y servicios]
  LocalWorker --> App
  App --> Domain[Dominio y contratos Zod]
  App --> SQLite[SQLite: tablas, movimientos e historial]
  Runtime --> Backup[Backups y exportación del servidor]
```

## 2. Estructura del repositorio

| Directorio | Responsabilidad |
|---|---|
| `src/domain` | Cálculos y políticas: importes, cantidades, venta, pagos, inventario, costos, promociones, permisos y funciones |
| `src/shared` | Esquemas de entrada/salida, tipos, errores, envelopes y contratos usados entre capas |
| `src/worker` | Aplicación, servicios de negocio, repositorios y migraciones |
| `src/server` | Arranque web, HTTP, runtime, worker, lease, CLI, exportación y backups |
| `src/main` | Arranque Electron, ventana, preload, validación IPC y cliente del worker |
| `src/renderer` | React, navegación, adaptadores, componentes, pantallas, estilos y assets del frontend |
| `tests/unit` | Pruebas de reglas y utilidades aisladas |
| `tests/integration` | Pruebas de servicios, base, autorización y circuitos sin navegador |
| `tests/web-e2e` | Circuitos de navegador con Playwright |
| `tests/e2e` | Pruebas de escritorio/Electron y empaquetado según configuración |
| `scripts` | Construcción, instalación nativa, simulación, herramientas y arranque de pruebas |
| `docs` | Decisiones, manuales, informes y esta referencia integral |
| `specs` | Especificaciones y planes de funcionalidades elaborados durante el desarrollo |
| `docker` | Configuración complementaria de despliegue, incluido el proxy |
| `.data` | Datos locales por entorno; no es código fuente ni debe versionarse como catálogo real |
| `dist`, `out`, `release` | Artefactos de construcción y distribución; pueden estar desactualizados respecto de `src` |
| `output`, `test-results` | Evidencia y salidas de trabajo/QA; no son garantía automática de estado actual |

El [inventario](referencia-inventario.md) enlaza cada archivo de implementación y pruebas. La estructura anterior explica su papel; no obliga a recorrer 214 archivos para entender la aplicación.

## 3. Dependencias principales

El manifiesto fija versiones concretas. El corte analizado incluye React 19.3.0, Fastify 5.12.5, Vite 7.3.6, Electron 44.4.1, TypeScript 6.0.3, Zod 4.6.5, `better-sqlite3` 13.0.3, ExcelJS 4.4.0 y TanStack React Query 5.103.1. Node debe pertenecer a la rama 24 y npm a la 11 según `engines`.

La presencia de una dependencia no implica su uso transversal. Por ejemplo, el estado de Caja se gestiona mediante un controlador propio y suscripciones; no debe suponerse que todo el estado está en Zustand sólo porque está declarado. La referencia generada conserva la lista completa de dependencias de ejecución, desarrollo y overrides.

## 4. Camino de una solicitud web

1. La pantalla obtiene el adaptador mediante `api()` o un cliente específico de su módulo.
2. `web-client` prepara URL, JSON y, en escrituras, token CSRF. Utiliza cookies del mismo origen.
3. Fastify comprueba cabeceras, origen, límites, tipo de entrada y sesión según la ruta.
4. La ruta traduce parámetros, query y cuerpo a una operación del servidor.
5. `WorkerClient` envía una solicitud correlacionada al worker.
6. `ServerRuntime` resuelve funciones transversales o delega en `Application`/`OperationsService`.
7. Se autorizan rol y estado, se validan esquemas y se ejecuta la operación sobre SQLite.
8. El resultado vuelve como `Result`, o como descarga en las rutas que corresponden.
9. La interfaz actualiza su estado y sus consultas, o muestra un error de negocio recuperable.

Las consultas GET tienen coerción controlada para `limit`, `offset` y booleanos permitidos. No se aceptan indiscriminadamente campos extra sólo porque llegaron en una URL. Las operaciones que requieren un cuerpo estricto se validan con Zod.

## 5. ServerRuntime: coordinación del negocio web

El runtime obtiene primero un lease del archivo de base. Recupera una restauración interrumpida si corresponde y abre la base con migraciones. Construye `AuthService`, `Application`, `OperationsService` y el servicio de copias.

También resuelve selección de terminal asociada a la sesión, integración de ventas con turno y ubicación, exportaciones XLSX, importación y administración de backups. Es una capa de orquestación, no un reemplazo de las validaciones internas de cada servicio.

Hay tareas periódicas. El runtime intenta recuperar semanas pendientes de resumen comercial, una por ciclo, aproximadamente cada minuto cuando la función está habilitada. El worker comprueba el respaldo diario al iniciar y periódicamente. Estas tareas dependen de que el proceso esté funcionando; no son un servicio externo independiente capaz de trabajar con la aplicación apagada.

## 6. Worker, cola y SQLite síncrono

`better-sqlite3` ofrece consultas síncronas. Separarlas en un hilo de `node:worker_threads` evita que cada consulta bloquee directamente el hilo HTTP principal, pero no las convierte en trabajo ilimitadamente paralelo. El worker no es un servidor independiente ni una réplica de la base. Las solicitudes se ordenan y los recursos siguen teniendo límites.

El cliente RPC maneja una cola máxima de 64 solicitudes y un timeout de 60 segundos. Que un llamador deje de esperar no significa que la operación ejecutándose haya sido cancelada. El cupo se conserva hasta recibir la respuesta real para no permitir que muchos timeouts vacíen artificialmente el límite. La idempotencia de negocio sigue siendo necesaria.

Una consulta larga, la preparación de un reporte o la lectura de muchas filas puede ocupar el worker y retrasar otras operaciones. Excel limita filas y usa una exclusión para no preparar varios archivos simultáneamente. Eso reduce riesgo, pero no constituye una garantía de latencia constante para cajas concurrentes bajo cualquier carga.

## 7. Application y servicios

`Application` funciona como despachador de operaciones de negocio. Relaciona nombre, autorización, esquemas y servicios concretos. Entre éstos se encuentran catálogo, stock, ventas, compras, costos, devoluciones, lotes, promociones, notificaciones, clientes, cuentas, ubicaciones y Control.

`OperationsService` reúne operaciones de configuración, terminales, caja, turnos, actividad y exportaciones CSV. Tiene su propia comprobación de permisos y utiliza `OperationSchemas`. El hecho de que Runtime haya reconocido una solicitud no basta para autorizarla.

El módulo Control tiene cuatro áreas: `workspace`, `replenishment`, `commercial` y `operations`. Una sola ruta HTTP despacha varias acciones. Cada servicio valida sus acciones y restricciones; por ejemplo, el control comercial exige jefe o administrador para revisiones y resúmenes. El permiso base `control.execute` no abre automáticamente todo ese conjunto a un supervisor.

## 8. Repositorios y SQL

El acceso utiliza sentencias preparadas, parámetros y transacciones. Los repositorios separan algunas consultas de catálogo e inventario; otros servicios contienen directamente SQL porque la coordinación de movimientos y agregaciones es específica del caso.

Las tablas usan restricciones CHECK, claves foráneas, índices únicos y tablas STRICT para reforzar validaciones. Una restricción de base no reemplaza mensajes de negocio: el servicio intenta detectar conflictos antes para ofrecer una explicación útil. `normalizeError` traduce fallos de SQLite a categorías conocidas cuando llegan hasta esa capa.

Los listados no tienen una única estrategia universal. Algunos usan cursor, otros offset/página y ciertas colas devuelven todos sus registros. Antes de agregar un panel con miles de filas hay que leer su contrato real; no asumir paginación sólo por compartir estilo visual.

## 9. Camino Electron

El proceso principal configura una única instancia, crea la ventana y arranca un worker de negocio. La ventana tiene aislamiento de contexto y sandbox; no expone Node directamente al contenido. `preload` publica un contrato limitado en `window.bocha`.

La llamada IPC utiliza el canal `bocha:request`. Se valida el emisor, que sea el frame principal y que el envelope tenga una operación permitida. Las acciones de archivo, como elegir CSV, se ejecutan desde el proceso principal después de verificar el permiso. El renderer no recibe una API genérica para leer todo el disco.

La ruta de datos conserva el nombre histórico `ElBochaPOS` o `ElBochaPOS-dev`; la base de escritorio se ubica bajo `data/bocha.sqlite` dentro de `userData`. La opción de prueba puede redirigir ese directorio. No deben confundirse esos datos con `.data/web/bocha.sqlite` o con la base de demostración de la web.

La ventana predeterminada es 1440×960, con mínimo 1024×720. Esto es una restricción de escritorio; el diseño responsive del navegador móvil se maneja en el frontend web.

## 10. Construcción y recursos

`electron-vite` genera el bundle de escritorio; Vite web genera `dist/web`; esbuild construye los entrypoints de API, worker y CLI como CommonJS en `dist/api`. Las migraciones `.sql?raw` se incorporan como texto mediante un plugin de construcción.

El binario nativo de `better-sqlite3` debe corresponder al runtime que lo carga. Los scripts de instalación y prueba contemplan esta particularidad. Copiar `node_modules` desde otro sistema operativo o ABI no es una forma segura de preparar una instalación.

Las fuentes Manrope y Cinzel se distribuyen mediante dependencias locales. La identidad visual utiliza assets de marca e iconos del repositorio. Los estilos tienen capas históricas y actuales, por lo que el orden de importación forma parte del resultado final.

## 11. Límites arquitectónicos

La base pertenece a una instancia de negocio. No hay separación multi-tenant por organización en todas las tablas. No se deben juntar varios clientes comerciales en un mismo archivo esperando que un campo de ubicación los aísle.

El lease exige una única instancia de servidor activa por archivo. Escalar horizontalmente copiando contenedores que escriban el mismo SQLite no es el diseño contemplado. Crecer a una infraestructura distinta requeriría revisar base de datos, transacciones, sesiones, trabajos periódicos, archivos de respaldo e idempotencia distribuida.

La arquitectura privilegia un despliegue pequeño y controlable. Para una tienda real esto puede ser una ventaja operativa, siempre que almacenamiento persistente, respaldo externo, monitoreo y recuperación estén efectivamente preparados.


---

<a id="05-persistencia"></a>

# 05. Persistencia y modelo de datos

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

Actualización de esquema v31: quedan 84 tablas propias. Las decisiones y el
inventario revisado están en [la auditoría del esquema](../schema-audit.md).

## 1. Archivo, conexión y garantías

La persistencia principal es SQLite. `openDatabase` configura `foreign_keys=ON`, `trusted_schema=OFF`, `journal_mode=WAL`, `synchronous=FULL` y espera de bloqueo de 5 segundos. Antes de utilizar una base existente hace `quick_check`; una base no vacía sin historial esperado no se adopta silenciosamente como si perteneciera al producto.

WAL permite que SQLite registre cambios en un archivo auxiliar antes de consolidarlos. El archivo `.sqlite` puede tener acompañantes `-wal` y `-shm` mientras está abierto. Copiar sólo el archivo principal durante escritura no equivale necesariamente a una copia consistente. Para respaldar se utiliza el mecanismo de la aplicación o un procedimiento con la base detenida y validada.

Las transacciones, restricciones e índices mejoran la integridad, pero no protegen contra pérdida física del disco, robo del equipo o una persona con acceso de escritura al directorio. La base en uso no está cifrada por el simple hecho de que los backups sí lo estén.

## 2. Identificadores y convenciones

Predominan identificadores UUID almacenados como texto. Las ventas, compras y devoluciones también pueden tener numeración para lectura humana. Un número visible no reemplaza la clave estable de una relación.

Convenciones frecuentes:

| Sufijo/campo                       | Interpretación                                         |
| ---------------------------------- | ------------------------------------------------------ |
| `_cents`                           | Entero monetario en centavos                           |
| `_base`                            | Cantidad base: unidades o gramos según producto        |
| `_micros` / `rate_micros_per_base` | Tasa de costo con escala adicional                     |
| `_at_utc`                          | Instante UTC serializado                               |
| `business_date`                    | Día comercial utilizado para agrupaciones              |
| `local_month`                      | Clave mensual comercial                                |
| `revision`                         | Versión para concurrencia optimista                    |
| `operation_key`                    | Identidad de una acción para recuperación/idempotencia |
| `payload_hash`                     | Huella de los datos de la solicitud                    |
| `snapshot_json`                    | Instantánea del contenido representado                 |
| `active`                           | Disponibilidad lógica, no borrado físico               |

Cada tabla tiene su definición exacta en el [diccionario completo](referencia-base-datos.md). Las convenciones ayudan a leerlo, pero no deben sustituir CHECKs y tipos declarados.

## 3. Configuración e identidad

`app_settings` conserva parámetros de aplicación. `business_settings` contiene la configuración del negocio, moneda, medios y revisión. `business_features` registra funciones habilitadas. `terminals` define puestos de atención y `terminal_locations` su asignación física.

`users`, `auth_sessions` y `auth_attempts` separan perfiles, sesiones y control de intentos. La representación ADMIN se apoya en el atributo administrativo del usuario; no es simplemente otro nombre decorativo de OWNER. Las consultas de perfil devuelven columnas públicas, no hashes de contraseña.

## 4. Catálogo e identificación

`products` conserva el artículo y su configuración. `product_categories` y `product_brands` normalizan clasificaciones. `barcode_sequences` permite generar identificadores internos; `product_labels` registra etiquetas. `import_batches` conserva aplicación de cargas y sus claves/huellas.

La restricción de unicidad sobre identificadores evita que un escaneo resuelva ambiguamente dos artículos. Las relaciones históricas no dependen de que el nombre actual sea único. Un mismo nombre puede ser insuficiente para identificar una presentación o marca.

## 5. Inventario

`inventory_balances` y `stock_movements` representan saldo e historial. `locations` y `location_inventory_balances` agregan la dimensión de ubicación. La evolución del esquema mantiene estructuras previas por compatibilidad; leer todas como inventarios distintos y sumarlas duplicaría cantidades.

`lot_product_settings` configura seguimiento por lote; `inventory_lots` describe partidas; `location_lot_balances` ubica su cantidad; `lot_movements` y `lot_operations` conservan movimientos y operación. `sale_item_lots` relaciona lo vendido con partidas asignadas. Las devoluciones tienen su relación equivalente.

El saldo acelera consulta; el historial conserva explicación. Reparar una diferencia no debería consistir en editar sólo el saldo con SQL: se perdería la relación con movimientos, revisiones y lotes.

## 6. Ventas, pagos y documentos

`checkout_drafts` conserva borradores. `sales` es la cabecera confirmada; `sale_items` son las instantáneas de líneas; `sale_payments` distribuye el pago; `sale_events` registra hechos como confirmación o anulación. `sale_promotions` y `sale_promotion_allocations` conservan la aplicación de promociones.

`sale_returns`, `sale_return_items`, `sale_return_refunds` y `sale_return_events` modelan devoluciones. `sale_return_item_lots` mantiene trazabilidad de partidas. Las devoluciones no se expresan como una venta negativa inventada sin relación con la original.

`sale_receipts` contiene comprobantes y su instantánea, formato, estado, autor y fecha. La tabla sin uso `printer_profiles` se retiró en v31; cualquier perfil histórico se conserva completo bajo `legacy.printer_profiles.<id>` en `app_settings`. La preferencia de página inicial se guarda ahora en `users.start_module` y reemplaza `workspace_preferences`.

## 7. Turnos y movimientos de efectivo

`register_shifts` guarda apertura y cierre. `register_movements` representa ingresos, retiros y reintegros, con enlaces a operaciones cuando corresponde. Las ventas se vinculan al turno; cobros de clientes y pagos a proveedores pueden generar movimientos específicos.

`control_cash_reviews` y `control_cash_review_history` agregan la revisión posterior sin alterar la evidencia del cierre original. De esta manera la diferencia detectada y su explicación posterior son hechos separados.

## 8. Compras y costos

`suppliers` identifica proveedores. `purchase_drafts` conserva recepción en preparación; `purchases`, `purchase_items` y `purchase_events` guardan recepción e historia. `product_cost_states` mantiene el estado de costo y `product_cost_events` su evolución.

`price_change_previews`, `price_change_batches` y `price_change_items` separan propuesta de actualización masiva, aplicación y detalle. `promotions` almacena las reglas promocionales y sus atributos. El historial de la venta conserva la versión que se aplicó, aunque la promoción se edite después.

## 9. Clientes y cuentas

`customers` conserva datos y condiciones de crédito. `customer_receivables` identifica obligaciones nacidas de ventas. `customer_collections` registra cobros, `customer_collection_allocations` su distribución y `customer_credits` los créditos que surgen del circuito.

El proveedor tiene el conjunto simétrico: `supplier_payables`, `supplier_payments`, `supplier_payment_allocations` y `supplier_credits`. No se debe calcular deuda sumando a la vez obligación original y sus imputaciones como si todas fueran nuevos cargos.

`control_due_history` guarda cambios de fecha de obligaciones. La agenda consulta las obligaciones existentes; no necesita crear un segundo libro de cuentas independiente.

## 10. Traslados

`stock_transfers` guarda origen, destino y estado; `stock_transfer_items` detalla productos; `stock_transfer_item_lots` identifica partidas; `stock_transfer_events` registra hechos del circuito. El estado en tránsito conserva una etapa operativa que no es stock libre de ambos lugares a la vez.

## 11. Control, reposición y revisión

`saved_views` y `workspace_preferences` permiten personalización por usuario. `control_operation_results` conserva resultados recuperables. `control_count_sessions` y `control_count_lines` modelan conteos parciales y su aplicación.

`replenishment_calendars` define días de apertura y cierres; `replenishment_product_rules` registra múltiplos u otras reglas de compra. `replenishment_orders`, `replenishment_order_lines`, `replenishment_receipts` y `replenishment_events` mantienen pedidos, recepciones y trazabilidad.

`commercial_settings`, `commercial_price_reviews` y `commercial_price_events` registran parámetros y revisión de precios. `weekly_snapshots` guarda resúmenes por semana y versión. No es una vista SQL que siempre refleje el presente: contiene información consolidada al generarse.

## 12. Auditoría y notificaciones

`audit_events` conserva eventos de aplicación. `control_audit_details` agrega estado anterior/posterior con selección de campos. `notification_reads` registra qué avisos se leyeron. No necesariamente existe una fila permanente por cada condición de alerta: parte de las notificaciones se deriva de consultas al estado del negocio.

La auditoría sirve para rastrear acciones dentro del sistema. No es un registro criptográficamente inmutable ante un administrador del archivo SQLite. Tampoco reconstruye cambios manuales hechos por fuera de los servicios.

## 13. Migraciones

Hay 29 versiones registradas en `schema_migrations`, cada una con fecha y checksum. La primera crea configuración básica y las siguientes agregan catálogo, inventario, ventas, usuarios, operación web, administración, clasificación, identificación, comprobantes, marca, módulos y el resto de áreas hasta Control y resúmenes semanales.

Antes de actualizar una base existente se crea un respaldo de migración mediante `VACUUM INTO`, validado con comprobaciones de integridad y claves foráneas. La migración se aplica en transacción inmediata. Una base con versión superior al código se rechaza; no existe downgrade automático.

No se deben editar migraciones ya aplicadas para acomodar un cambio nuevo. El checksum detecta diferencias y el programa puede negarse a abrir la base. La compatibilidad contempla normalización de finales de línea para no confundir CRLF/LF con una modificación real. Una evolución debe añadir otra migración y pruebas de actualización desde datos anteriores.

## 14. Diagrama conceptual

```mermaid
erDiagram
  USERS ||--o{ SALES : registra
  CUSTOMERS o|--o{ SALES : identifica
  SALES ||--|{ SALE_ITEMS : contiene
  PRODUCTS ||--o{ SALE_ITEMS : referencia
  SALES ||--o{ SALE_PAYMENTS : distribuye
  SALES ||--o{ SALE_RETURNS : recibe
  TERMINALS ||--o{ REGISTER_SHIFTS : abre
  REGISTER_SHIFTS o|--o{ SALES : agrupa
  LOCATIONS ||--o{ LOCATION_INVENTORY_BALANCES : conserva
  PRODUCTS ||--o{ LOCATION_INVENTORY_BALANCES : existe
  SUPPLIERS ||--o{ PURCHASES : provee
  PURCHASES ||--|{ PURCHASE_ITEMS : contiene
  PRODUCTS ||--o{ PURCHASE_ITEMS : ingresa
  CUSTOMERS ||--o{ CUSTOMER_RECEIVABLES : adeuda
  SUPPLIERS ||--o{ SUPPLIER_PAYABLES : cobra
```

El diagrama es conceptual y omite tablas auxiliares. Las nulabilidades y cardinalidades efectivas de cada FK se consultan en el diccionario; no usar este dibujo como DDL de instalación.

## 15. Datos de demostración y datos reales

El repositorio contiene herramientas de simulación de un comercio y referencias a una base local de cinco meses. Esos datos permiten mostrar ventas variables, compras, stock, clientes y otras situaciones. La documentación no certifica el volumen de una instancia actual sin consultarla, ni copia sus personas o credenciales.

Una simulación sirve para demostrar flujos y probar escala, pero no valida por sí sola consistencia con la caja física de un negocio. Una instalación real requiere separar directorios, definir saldos iniciales, comprobar unidades y costos y acordar qué historia se importa.

## 16. Acceso de análisis y reparación

Para analizar, trabajar sobre una copia consistente y preferir acceso de sólo lectura. Para reparar, preservar el original, reproducir el problema y aplicar una migración o comando específico con auditoría cuando corresponda. No desactivar claves foráneas ni borrar movimientos para lograr que una pantalla “cierre”. La relación entre stock, costo, lotes y cuentas hace que un arreglo aislado pueda crear varias inconsistencias.


---

<a id="06-frontend-y-dispositivos"></a>

# 06. Frontend, UX, escáner e impresión

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

## 1. Estructura de la interfaz

El renderer React organiza las pantallas en `src/renderer/features`. `App.tsx` coordina sesión, funciones habilitadas y vista actual. `navigation.ts` define grupos y pestañas. Los componentes compartidos reúnen diálogos, iconos, herramientas de filtros, exportación y patrones de navegación.

La navegación agrupa trabajo diario, mercadería, negocio y administración. Proveedores se integra a Compras; los controles de existencias, reposición, conteos y vencimientos se agrupan en Stock; los resúmenes se agrupan en Resultados. Ayuda permanece en la zona inferior y la cuenta del usuario tiene su acceso propio. Esta organización intenta que el menú refleje tareas del comercio y no los nombres de tablas de la base.

El filtrado visual por permisos mejora la experiencia, pero no constituye seguridad. El backend vuelve a validar cada acción aunque alguien llame una ruta sin utilizar el menú.

## 2. Sistema visual actual

La marca visible es Perla Negra. La identidad combina azul profundo, superficies claras y acento latón/marrón. El texto operativo usa Manrope; Cinzel queda asociado a identidad de marca, para no dificultar lectura de tablas o importes. Los iconos y la embarcación son recursos de presentación, no indicadores de estado por sí solos.

Tokens comprobados en las capas actuales:

| Token | Valor | Uso previsto |
|---|---|---|
| `--canvas` | `#f5f4f0` | Fondo general |
| `--surface` | `#ffffff` | Superficies principales |
| `--surface-subtle` | `#f1f3f4` | Agrupación suave |
| `--ink` | `#17313d` | Texto principal |
| `--ink-soft` | `#586872` | Texto secundario |
| `--line` | `#d9dfe2` | Separaciones |
| `--navy-dark` | `#152b36` | Identidad y zonas de alto contraste |
| `--brass` | `#b38b47` | Detalles de marca |
| `--accent-action` | `#795824` | Acción primaria |
| `--accent-hover` | `#66491d` | Estado hover de acción |
| `--accent-soft` | `#f5ecdc` | Selección o apoyo de acento |
| `--accent-line` | `#d4b57c` | Borde de acento |

Los estilos se superponen entre tokens, PULSE, Perla y ajustes operativos. Por eso un valor encontrado en una hoja anterior puede quedar sobrescrito. Para modificar el producto hay que revisar el estilo calculado y el orden de importación, no agregar otra excepción al final sin entender el selector.

## 3. Criterios de uso

La interfaz busca una acción principal reconocible, campos alineados y espacios que separen decisiones. Un panel no necesita llenar todo el alto con leyendas. Los detalles secundarios pueden revelarse al abrir una fila, desplegar un bloque o pedir una exportación. El blanco ayuda cuando distingue tareas; un hueco accidental entre controles relacionados, en cambio, perjudica la lectura.

Los botones deberían compartir altura y alineación dentro de una misma fila. En cobro, cliente, medios y pagos parciales deben conservar proporciones legibles. El acento identifica selección y acción relevante, mientras rojo/verde se reservan para significados de error, resultado o estado. No se debe utilizar color como único portador de una diferencia crítica.

Estas pautas explican la intención y las capas existentes. No equivalen a afirmar que toda pantalla y todo tamaño haya pasado una auditoría visual completa en esta entrega documental.

## 4. Estado y consultas

TanStack React Query ayuda a consultar, cachear e invalidar datos del servidor. Cada módulo decide qué datos deben actualizarse luego de una mutación. Una venta afecta más que el carrito: existencias, turno, resultados y cuenta del cliente pueden necesitar una nueva consulta.

Caja utiliza `CheckoutController` y una suscripción explícita, desacoplando el flujo de interacción del ciclo de render. Sus estados actuales son `LOADING`, `SCAN`, `RECOVER`, `SEARCH`, `DISCOUNT`, `WEIGHT`, `EDIT`, `PAYMENT`, `CANCEL`, `BUSY`, `UNCERTAIN` y `ERROR`. El estado distingue carga, captura, diálogos, confirmación y resultado desconocido.

`UNCERTAIN` es especialmente importante: una operación puede haberse guardado aunque no se reciba respuesta. Reducir ese estado a “error, vuelva a cobrar” podría duplicar ventas. La UI ofrece recuperación consultando la operación pendiente.

## 5. Escritura de borradores

`DraftWriter` ordena las escrituras del borrador y expone si hay cambios sin guardar y un error de guardado. Los controladores de compras tienen mecanismos equivalentes. El objetivo es que varias ediciones rápidas no terminen guardando un estado anterior después del más reciente.

El checkout guarda información de recuperación con una clave local que incorpora el usuario (`bocha.checkout.pending.v1.<userId>`). Eso reduce cruces entre usuarios, pero sigue siendo almacenamiento del navegador de ese equipo. No debe utilizarse para secretos ni considerarse respaldo centralizado.

Al desarrollar un cambio, hay que probar desmontaje del componente, sesión vencida y respuestas tardías. El controlador utiliza generaciones de carga/cotización y banderas de disposición para descartar resultados que dejaron de corresponder al contexto actual.

## 6. Búsqueda y selección

Los selectores de producto y cliente deben distinguir texto escrito de selección confirmada. Si se cambia el texto después de elegir un registro, no es correcto seguir enviando invisiblemente el ID anterior. Las respuestas asíncronas también deben asociarse a la búsqueda que las originó para no mostrar resultados viejos sobre una consulta nueva.

Las pruebas de interacción existentes incluyen buscadores y circuitos de compras/clientes. Al modificar los componentes hay que revisar teclado, click, blur, foco, resultados vacíos y navegación móvil. Una respuesta correcta de la API no prueba que el usuario haya seleccionado el registro correcto.

## 7. Diálogos y foco

`Dialog` usa el elemento nativo `dialog` con `showModal()`, título accesible mediante `aria-labelledby`, botón de cierre y tamaños compact, regular y wide. Al abrir elige un foco explícito `data-dialog-focus` o el primer campo habilitado. Al desmontar devuelve el foco al elemento de origen si sigue en el documento.

Cuando está ocupado, bloquea el cierre por cancelación y deshabilita el botón. El uso de `Escape`, teclas de pago y Enter se decide en cada contexto; un Enter enviado por el scanner no debe actuar accidentalmente como confirmación monetaria.

Los diálogos largos necesitan desplazamiento del contenido y acciones alcanzables en pantallas bajas. El encabezado, el total y los botones no deben tapar campos o importes al hacer scroll. Los ajustes visuales recientes se concentraron en esas proporciones, especialmente cobro y pago dividido.

## 8. Cola de escaneo

`ScanQueue` procesa lecturas en orden. Cada lectura legítima repetida representa una intención de agregar un artículo, por lo que no se deben eliminar códigos repetidos sólo por llegar rápido. Si un producto requiere peso, se pausa la resolución hasta completar o cancelar esa porción.

El checkout dispone de caché breve de códigos: 2 segundos y hasta 256 entradas. Esto reduce búsquedas repetidas al escanear varias unidades rápidamente. El servidor vuelve a validar la versión al confirmar, por lo que la caché no es autoridad sobre el precio final.

El foco se administra según el estado. No hay motivo para robarlo continuamente a otro input con un temporizador: eso haría imposible editar un importe o un cliente. `scanner-focus` y las condiciones de captura evitan interferencias cuando se trabaja en otro campo.

## 9. Atajos operativos

| Tecla | Uso en el contexto habilitado |
|---|---|
| F2 | Volver al campo de escaneo |
| F3 | Abrir búsqueda de producto |
| F4 | Descuento manual |
| F6 | Buscar producto por kilo |
| F8 | Iniciar cobro; la confirmación depende del contexto del diálogo |
| Enter | Enviar el código del lector o aceptar un dato según el campo; no debe equivaler a venta automática |
| Escape | Cerrar o volver cuando no hay una operación ocupada que lo impida |

Los atajos sólo se disparan cuando la condición de captura y el modo permiten hacerlo. Una notebook puede requerir la tecla Fn para enviar F2–F8; eso depende de su configuración, no de la aplicación.

## 10. Preparación del lector físico

El modo previsto es USB HID Keyboard/Keyboard Wedge. Debe enviar el código completo y un Enter final. Conservar ceros iniciales y dígito de control. Evitar prefijos, Tab o cambios automáticos de simbología no acordados.

Procedimiento de aceptación:

1. Probar en un editor simple que cada escaneo produzca una línea completa.
2. Comparar varios códigos con el texto del envase.
3. En Caja, escanear un producto y comprobar artículo y precio.
4. Repetirlo varias veces y verificar la cantidad exacta.
5. Intercalar un producto por kilo y revisar que la cola espere la porción.
6. Probar código inexistente, producto inactivo y falta de stock.
7. Abrir cobro y escanear por error: verificar que no se confirme una venta inesperada.
8. Desconectar y reconectar; comprobar foco y continuidad.

La aplicación no puede certificar genéricamente “scanner conectado” sólo porque recibe teclas. Un teclado normal y un scanner HID pueden enviar la misma secuencia. El equipo físico debe probarse antes de afirmar compatibilidad de una marca/modelo.

## 11. Identificadores internos y etiquetas

El generador interno compone prefijo `200`, secuencia de nueve dígitos y dígito de control EAN-13. El cálculo alterna pesos 1 y 3 sobre los doce dígitos base. La secuencia se controla para evitar colisiones y la etiqueta utiliza el identificador persistido.

Este formato sirve como identificación interna. No afirma asignación global por GS1 y no contiene automáticamente el peso o precio. Tampoco hay un parser universal activado para cualquier etiqueta de balanza. Si un proveedor imprime un código con peso embebido, deben definirse y validar posiciones, escala, checksum y producto antes de integrarlo.

## 12. Impresión de comprobantes

`ReceiptService` crea una instantánea titulada explícitamente **COMPROBANTE DE VENTA — NO FISCAL** a partir de una venta completada. El documento conserva marca, detalle y formato. Los formatos son `THERMAL_58`, `THERMAL_80` y `A4`.

`ReceiptPrint` invoca `window.print()` y luego, si estaba pendiente, llama a `markPrinted`. Este comportamiento no recibe un acuse físico de la impresora. Incluso si el diálogo se cancela, el retorno de la función no necesariamente lo distingue. El estado debe entenderse como el registro que maneja la aplicación, y esta limitación debe tenerse presente al verificar una cola de impresión.

La salida depende del tamaño de papel, márgenes, escala y driver configurados. No se identificó una implementación de comandos ESC/POS directa que controle corte, cajón portamonedas o consulta de estado en todas las plataformas. La tabla de perfiles y el modo AUTO no deben convertirse en una promesa de ese hardware sin un circuito probado.

## 13. PDF y reportes

Los reportes tienen una composición HTML para impresión y guardado a PDF mediante el entorno. Esto permite encabezados, colores y tablas coherentes con la marca. El PDF resultante depende del motor de impresión y sus ajustes. No equivale a un servidor que archive automáticamente todos los PDF emitidos ni a una firma digital.

Al verificar un reporte impreso hay que mirar cortes de página, encabezados repetidos, totales, orientación, legibilidad de colores y ocultamiento de botones. Una captura de la pantalla no valida el documento paginado.

## 14. Responsive y accesibilidad

La web contempla navegación y formularios adaptados a celular. La prioridad móvil es alcanzar acciones y leer importes sin zoom obligatorio. Las tablas extensas pueden requerir desplazamiento interno o un detalle por registro; reducir todas las fuentes para hacerlas entrar no es una solución general.

Hay elementos semánticos, etiquetas, foco y estados accesibles, pero esta documentación no certifica cumplimiento integral de WCAG. Las pruebas deben abarcar teclado, lector de pantalla cuando sea necesario, contraste real de estados, tamaño táctil y preferencia de movimiento reducido. Las animaciones de indicadores no deben ocultar el valor definitivo ni bloquear una tarea frecuente.


---

<a id="07-api-y-seguridad"></a>

# 07. API, permisos y seguridad

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

## 1. Superficie HTTP

La API utiliza el prefijo `/api/v1`. Hay 125 rutas registradas en el corte documental, incluidas las familias generadas mediante bucles. La [referencia completa](referencia-api-permisos.md) relaciona método, URL y operación interna. La API es propia del producto; no se identificó un esquema OpenAPI que sustituya automáticamente a los contratos TypeScript/Zod.

La respuesta habitual es una unión discriminada:

```json
{"ok":true,"value":{"dato":"resultado"}}
```

```json
{"ok":false,"error":{"code":"VALIDATION","message":"Revisá los datos.","retryable":false}}
```

Las descargas de Excel, CSV y backups devuelven contenido binario o texto con su MIME y `Content-Disposition`. No debe intentarse parsearlas todas como JSON. Los códigos HTTP se derivan de la categoría de error, con tratamiento específico para sesión, permiso, validación, conflictos y errores internos.

## 2. Familias de endpoints

| Familia | Finalidad |
|---|---|
| `auth` | Ingreso, sesión, salida, contraseña, desbloqueo y terminal |
| `products`, `barcodes` | Catálogo, clasificación, etiquetas, identificadores, importación y costo |
| `checkout`, `sales` | Borrador, cálculo de peso, cotización, venta, recuperación, anulación y devoluciones |
| `receipts` | Documentos de venta y marca de impresión |
| `stock`, `lots` | Existencias, operaciones, movimientos y partidas |
| `suppliers`, `purchases` | Proveedores, recepción, borradores e historial |
| `customers`, `customer-collections` | Clientes, crédito, cuenta e imputaciones de cobros |
| `supplier-payments` | Pagos de obligaciones con proveedores |
| `locations`, `transfers` | Lugares, saldos y circuito de traslado |
| `pricing`, `promotions` | Actualización masiva y reglas promocionales |
| `dashboard`, `notifications` | Resultados, comparaciones y avisos |
| `control` | Vistas, pendientes, reposición, revisión comercial, conteos y agenda |
| `settings`, `terminals`, `cash` | Configuración, cajas y turnos |
| `users`, `audit` | Administración y trazabilidad |
| `exports`, `backups` | Extracción de datos y continuidad |

## 3. Contratos y validación

Los esquemas de `src/shared` definen forma y límites de solicitudes. Muchos son objetos estrictos: campos desconocidos se rechazan en lugar de ignorarse de manera ambigua. UUID, revisiones, cantidades, fechas, importes y enums tienen validaciones específicas.

La validación de formato no alcanza para autorizar una operación. Un UUID válido puede pertenecer a otro usuario o a una caja cerrada. Por eso los servicios verifican propiedad, estado, dependencias, existencia y revisión después de parsear el esquema.

Los límites se mantienen en varias capas: tamaño del cuerpo HTTP, rangos del esquema, límites de consulta, máximo de filas de exportación y restricciones SQLite. No siempre tienen el mismo valor: subir un archivo de backup tiene un límite HTTP distinto del límite interno de su contenido descomprimido.

## 4. Autenticación y contraseñas

Las contraseñas se guardan como hashes scrypt, no como texto recuperable. La implementación usa `N=131072`, `r=8`, `p=1`, límite de memoria de 256 MiB, salt aleatorio y comparación de tiempo constante. El formato incluye algoritmo y parámetros. Un administrador puede restablecer acceso mediante procedimientos autorizados, pero no leer la contraseña original.

Los usuarios se normalizan a minúsculas, tienen de 3 a 40 caracteres y admiten letras, números, punto, guion y guion bajo. El esquema común exige contraseña de 8 a 128 caracteres, mayúscula y símbolo y rechaza ciertas repeticiones triviales. El administrador técnico tiene una política más exigente: al menos 16 caracteres y combinación de mayúscula, minúscula, dígito y símbolo según `AdminPasswordSchema`.

El hash de comparación ficticio ayuda a evitar respuestas claramente distintas por inexistencia del usuario, aunque esto no sustituye una evaluación especializada de todos los canales laterales. La intensidad de scrypt consume recursos; el límite de intentos protege también la disponibilidad.

## 5. Sesiones

Se generan tokens aleatorios de 32 bytes expresados como 64 caracteres hexadecimales. En la base se guarda su SHA-256, no el token original. La sesión conserva usuario, revisión, vencimiento y última actividad.

En el runtime web la configuración predeterminada es 30 minutos de inactividad y 8 horas de vida máxima. Son configurables dentro de límites: inactividad 5–240 minutos y máximo 1–24 horas; la vida máxima no puede ser menor que la inactividad. Se exige una sola sesión por usuario en este runtime. No se debe trasladar esa política a otro constructor de `AuthService` sin revisar sus opciones.

Una cuenta desactivada o con revisión diferente invalida su sesión. Cambiar contraseña, restaurar una base y los procedimientos privados de recuperación tienen efectos de revocación. La cookie se elimina en las respuestas que corresponden. El frontend limpia su token CSRF al perder la sesión.

## 6. Cookies, origen y CSRF

En producción se utiliza la cookie `__Host-bocha`; en desarrollo, `bocha_session`. Se configuran `HttpOnly`, `SameSite=Strict`, `Path=/` y `Secure` en producción. HttpOnly evita que el JavaScript ordinario lea la cookie, pero no elimina el impacto de un XSS capaz de operar con la sesión.

El servidor valida el Host contra el origen configurado. En escrituras verifica Origin y exige un token CSRF, con excepción del ingreso según su ruta. El token se deriva mediante HMAC de la sesión y una clave del proceso; se compara de manera constante. Un cambio de proceso puede requerir recuperar la sesión/CSRF antes de reintentar.

Esta política exige que frontend, proxy y `BOCHA_PUBLIC_ORIGIN` coincidan. Cambiar sólo el dominio visible o el puerto puede causar rechazos legítimos. No conviene resolverlo desactivando CSRF o permitiendo cualquier origen.

## 7. Roles acumulativos

| Perfil | Capacidades generales |
|---|---|
| Vendedor (`SELLER`) | Atender, operar su caja autorizada, buscar productos, vender, emitir comprobante y crear cliente básico |
| Supervisor (`SUPERVISOR`) | Lo anterior más gestión operativa: catálogo, stock, compras, devoluciones, cuentas y movimientos según funciones |
| Jefe (`OWNER`) | Lo anterior más configuración, usuarios permitidos, estadísticas, promociones, crédito, precios masivos, ubicaciones y respaldo |
| Administrador (`ADMIN`) | Conjunto operativo del jefe y condición administrativa especial para mantenimiento protegido |

La matriz contiene 115 operaciones base y se genera directamente de `permissions.ts`. Operaciones desconocidas se rechazan. El permiso del jefe incorpora todos los del supervisor y vendedor, por lo que puede atender un negocio de una sola persona.

La matriz no elimina restricciones de recurso. Un vendedor no puede operar un turno abierto por otro vendedor. La sesión web no puede enviar una terminal distinta para eludir su selección. Los servicios de Control, exportaciones y backups tienen puertas adicionales. OWNER no equivale a poder crear o manipular libremente la identidad del administrador del sistema.

## 8. Alta rápida de clientes: autorización diferenciada

`customers.save` está en la base de permisos del vendedor para permitir un alta desde Caja. La aplicación distingue alta y edición: un vendedor no recibe por ello permiso general para actualizar clientes existentes. `customers.setCredit` queda en el nivel de jefe/administrador.

El contrato de datos básicos no admite inyectar campos de crédito como parte del mismo formulario. Este es un ejemplo importante de defensa en profundidad: la interfaz no muestra el control, el esquema rechaza campos ajenos y el servicio verifica la acción y rol.

## 9. Protección HTTP y límites

Fastify utiliza Helmet y configuración de cabeceras, validación de entrada y tratamiento de errores. El límite habitual de cuerpo es 10 MiB; la carga de backup admite 128 MiB. El timeout de solicitud es 30 segundos y el de conexión 10 segundos.

El rate limit general actual es 1000 solicitudes por minuto. La clave combina IP y, cuando hay sesión, una derivación de su token. El ingreso tiene un límite específico de cinco solicitudes por minuto por combinación de IP y usuario normalizado. Además existe control de intentos por usuario: a partir de cinco fallos se bloquea progresivamente 1, 2, 4, 8 y hasta 15 minutos dentro de la lógica de ventana del servicio.

Estos valores son los del código actual; documentos anteriores mencionaban 300 solicitudes por minuto y no deben utilizarse como referencia de esta versión. El límite no es una defensa absoluta frente a ataques distribuidos ni sustituye la configuración del proxy y hosting.

## 10. Protección de archivos y proceso

El servidor estático sólo sirve extensiones conocidas dentro de la raíz del frontend. Las rutas `/api/` inexistentes no devuelven el HTML de la aplicación. Se rechazan escapes del directorio y URL inválidas. No se publica el árbol entero del repositorio ni la carpeta de base de datos.

El despliegue de contenedor contempla usuario no privilegiado, sistema de archivos de sólo lectura, eliminación de capabilities, `no-new-privileges` y volumen persistente para datos. El proxy confiable se configura mediante redes CIDR explícitas, no mediante confianza indiscriminada en cabeceras de cualquier cliente.

Electron niega ventanas nuevas, navegación no prevista y permisos, y valida el emisor IPC. El preload limita la superficie expuesta. Una vulnerabilidad en una dependencia o en una función nueva aún puede romper estas garantías; deben conservarse las barreras al evolucionar.

## 11. Exportaciones y datos sensibles

Excel requiere sesión y autorización. El vendedor no puede extraer información administrativa por enviar directamente una solicitud. Supervisores y jefes pueden tener diferente alcance: que un supervisor exporte stock no implica que pueda descargar estadísticas exclusivas del jefe.

Los textos se escriben como texto y los códigos de barras conservan su naturaleza de cadena; no se convierten en fórmulas por comenzar con caracteres especiales. Las exportaciones de usuarios no incluyen contraseñas ni hashes. La auditoría estructurada selecciona campos de negocio para evitar registrar secretos.

Un XLSX descargado deja de estar protegido por los permisos de la aplicación. El comercio debe guardarlo y compartirlo con criterio. Esta consideración no modifica el comportamiento del programa, pero forma parte de una operación responsable.

## 12. Errores y resultados inciertos

Se distinguen validación, no encontrado, inactivo, no autenticado, prohibido, revisión incompatible, idempotencia incompatible, stock insuficiente, base ocupada, disco lleno, respaldo inválido y error interno, entre otras categorías de contrato.

`SQLITE_FULL` se presenta como falta de espacio; `SQLITE_BUSY`/`LOCKED` como datos ocupados; corrupción o archivo ilegible como necesidad de preservar y recuperar. Las restricciones SQL tienen un mensaje genérico que puede requerir diagnóstico adicional. No se devuelve automáticamente el stack o SQL privado al usuario final.

`retryable=true` indica que puede haber un camino de reintento; no autoriza a generar una nueva operación monetaria con otra clave. Ante pérdida de respuesta se debe resolver primero si la solicitud anterior produjo efectos.

## 13. Respaldos y secretos

Los backups se cifran con AES-256-GCM y una clave de 32 bytes suministrada por configuración. La clave no va dentro del mismo archivo como un secreto recuperable. Perderla puede volver inútiles los respaldos. La aplicación identifica la clave mediante una huella, no exponiendo su valor.

La base activa no usa SQLCipher en esta implementación. La protección del disco, permisos del sistema operativo y acceso del servidor siguen siendo necesarios. Tampoco se identificaron MFA, rotación automática de claves de backup, integración corporativa de identidad ni auditoría externa inmutable.

## 14. Alcance de la seguridad documentada

Lo anterior describe mecanismos comprobados en el código, no un pentest ni una certificación. Antes de una puesta en producción nueva deben verificarse actualización de dependencias, HTTPS, restauración, permisos reales, cuentas iniciales, origen, límites, directorios y exposición de red. Una prueba funcional de login no prueba todo el modelo de amenazas.


---

<a id="08-operacion-y-despliegue"></a>

# 08. Instalación, despliegue y mantenimiento

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

## 1. Entornos separados

Antes de ejecutar un comando hay que identificar qué entorno se está operando: desarrollo, pruebas automatizadas, demostración o negocio real. Cada uno necesita directorio de base y backups propio. Una variable de entorno equivocada puede hacer que un servidor correcto abra la base incorrecta.

El servidor web predeterminado usa `.data/web/bocha.sqlite`; la demostración de cinco meses tiene su script y directorio `.data/five-month-local`. Electron usa `userData` con el nombre histórico de aplicación. Los tests crean entornos propios. Ninguno debe reutilizar a ciegas la base de producción.

Las instrucciones de este capítulo son procedimientos documentados, no acciones ejecutadas durante esta entrega. No se inició un servidor público ni se restauró o sembró ninguna base al generar la documentación.

## 2. Requisitos de desarrollo

El proyecto declara Node `>=24 <25` y npm `>=11 <12`. El checkout incluye `package-lock.json`; se recomienda instalar con el procedimiento del proyecto para reproducir versiones. El componente SQLite es nativo y debe corresponder a sistema operativo, arquitectura y ABI del runtime.

Comprobaciones iniciales:

```powershell
node --version
npm --version
```

Instalación reproducible:

```powershell
npm run setup
```

Ese script ejecuta `npm ci --ignore-scripts` y después el instalador nativo controlado por el proyecto. No copiar `node_modules` de Windows a Mac, de Node a Electron o entre arquitecturas como mecanismo de instalación.

## 3. Construcción por destino

```powershell
npm run typecheck
npm run build:web
npm run build:api
```

La web compilada queda en `dist/web`; API, worker y CLI en `dist/api`. El servidor sólo registra la entrega del frontend si encuentra su `index.html`. Compilar únicamente el backend puede dejar una API saludable sin interfaz, o una interfaz de una compilación anterior.

Para Electron:

```powershell
npm run dev
npm run build
```

La construcción de escritorio no sustituye la de web. Del mismo modo, instalar una nueva copia de aplicación no significa migrar automáticamente una distribución Mac separada que no se construyó desde este checkout.

## 4. Variables del servidor

| Variable | Predeterminado / requisito | Explicación |
|---|---|---|
| `NODE_ENV` | Producción sólo con `production` | Activa exigencias de HTTPS y cookie segura |
| `BOCHA_PUBLIC_ORIGIN` | `http://localhost:3000` fuera de producción; obligatorio en producción | Origen exacto, sin path, credenciales ni comodines |
| `BOCHA_HOST` | `127.0.0.1` | Dirección de escucha |
| `BOCHA_PORT` | `3000` | Puerto entero de 1 a 65535 |
| `BOCHA_DATABASE_PATH` | `.data/web/bocha.sqlite` | Archivo de negocio |
| `BOCHA_BACKUP_DIRECTORY` | `.data/web/backups` | Directorio de copias cifradas |
| `BOCHA_BACKUP_KEY` | Obligatorio | 32 bytes aleatorios expresados en 64 caracteres hexadecimales; no admite clave cero |
| `BOCHA_TRUST_PROXY` | Sin confianza en proxy por defecto | Lista de CIDR explícitos y separados por coma |
| `BOCHA_SESSION_IDLE_MINUTES` | `30` | Entre 5 y 240 |
| `BOCHA_SESSION_MAX_HOURS` | `8` | Entre 1 y 24; mayor o igual al intervalo de inactividad |
| `BOCHA_API_URL` | `http://127.0.0.1:3000` en Vite | Destino del proxy de desarrollo, no URL pública del navegador |
| `BOCHA_USE_POLLING` | Inactivo salvo `1` | Observación de archivos para entornos donde la vigilancia normal falla |

El servidor lee `process.env`; `npm run start:api` no incorpora por sí solo un cargador genérico de `.env`. Se deben suministrar variables desde el entorno, desde Compose o mediante las opciones del runtime. Los ejemplos `.env.example` y `.env.production.example` son plantillas, no credenciales reales.

La clave de backup debe conservarse en un lugar seguro fuera del mismo disco de los respaldos. No imprimirla en logs, pegarla en un ticket o guardarla dentro de esta documentación. Generarla de nuevo en cada reinicio impediría leer copias anteriores.

## 5. Arranque web local

Con variables configuradas y builds actualizados:

```powershell
npm run start:api
```

Si se usa un archivo de entorno preparado para esa instancia, Node permite arrancar explícitamente con él:

```powershell
node --env-file=.env dist/api/index.cjs
```

El contenido del archivo debe corresponder a la instancia que se quiere iniciar. Antes de reutilizar uno existente, revisar nombres de variables y destino de datos sin publicar sus secretos. La ruta relativa se resuelve desde el directorio de trabajo.

Para desarrollo con recarga de frontend, `npm run dev:web` abre Vite en puerto 5173, con escucha `0.0.0.0`, puerto estricto y proxy `/api/`. La API suele escuchar en 3000, pero su origen público debe coincidir con el origen que usa el navegador de Vite. `changeOrigin:false` conserva el contexto de la solicitud; una configuración incoherente puede ser rechazada por Host/Origin.

Una instancia compilada que sirve frontend y API desde el mismo puerto es más simple para una demostración estable que combinar Vite y un túnel con orígenes distintos.

## 6. Base de demostración existente

`npm run demo:market:start` utiliza `scripts/start-five-month-demo.mjs`. Ese script fija localhost:3087, escucha en 127.0.0.1, usa `.data/five-month-local/pos.sqlite` y lee una clave local de su directorio. Requiere que esa base, la clave y los builds ya existan.

`npm run demo:market:seed` es una herramienta para generar simulación. No debe ejecutarse contra una instancia comercial ni utilizarse como rutina de mantenimiento. Antes de regenerar una demo hay que leer las opciones del script, conservar cualquier evidencia que se quiera mantener y verificar la ruta de salida.

El contenido generado representa historia ficticia de uso. No incluye una garantía automática de que cada saldo coincida con una operación física real. Sirve para demostración, recorridos y pruebas con volumen.

## 7. Acceso desde otra computadora o celular

`127.0.0.1` sólo acepta conexiones locales. Para usar otro equipo de la red se necesita dirección de escucha apropiada, puerto accesible y origen configurado con la dirección o dominio que realmente utiliza el navegador. El firewall y la segmentación de red también influyen.

Un túnel público temporal agrega otra URL. No basta con arrancarlo: la política exacta de origen de la API debe corresponder al dominio del túnel. Debe cerrarse cuando termina la prueba. Esta documentación no activa ningún túnel ni publica credenciales.

Para producción se utiliza HTTPS y un dominio estable. Una URL temporal de prueba no es un esquema de hosting permanente, ni un respaldo de la máquina que mantiene el servidor funcionando.

## 8. Primera cuenta y administración privada

No hay una contraseña universal de jefe que pueda deducirse del programa. La primera cuenta se crea con el circuito correspondiente. La CLI web admite `owner:create`, `owner:recover`, `admin:create`, `admin:recover`, `backup:create` y `restore:offline`.

Sintaxis de creación, con contraseña suministrada mediante entrada estándar por un procedimiento seguro:

```text
node dist/api/cli.cjs owner:create --username jefe --name "Responsable del comercio" --password-stdin
node dist/api/cli.cjs admin:create --username administrador --name "Mantenimiento" --password-stdin
```

La opción `--password-stdin` no implementa por sí misma un prompt oculto; la CLI lee la entrada estándar. El operador debe proporcionar esa entrada sin poner la contraseña en argumentos, archivos compartidos o historial visible. Los ejemplos muestran sintaxis y no incluyen una contraseña de uso real.

La CLI obtiene el mismo lease de base: hay que detener la instancia que la usa antes de ejecutar mantenimiento exclusivo. `owner:recover` y `admin:recover` restablecen acceso y revocan sesiones, con registro de auditoría. No “descifran” la contraseña anterior. Crear administrador exige política reforzada y verifica que no exista ya la identidad administrativa prevista.

## 9. Empaquetado Windows

```powershell
npm run pack:win
npm run dist:win
```

El primer comando prepara el directorio distribuible; el segundo genera instalador NSIS x64. La configuración usa `asar`, mantiene el módulo SQLite nativo fuera del empaquetado cerrado cuando corresponde, incluye icono de Perla Negra y conserva el identificador histórico de aplicación.

El instalador es asistido, por usuario, con elección de directorio y acceso directo según `electron-builder.yml`. Construir un instalador no prueba automáticamente instalación limpia, actualización desde una versión anterior o comportamiento de un antivirus. Existe un circuito específico de prueba empaquetada que debe ejecutarse para una entrega.

## 10. Contenedores y producción

`Dockerfile.api` utiliza Node 24.13.0 sobre bookworm-slim, construcción por etapas y usuario `node`. La etapa final contiene API y frontend construidos, utiliza `/data` para persistencia y expone el puerto de aplicación. El healthcheck comprueba la ruta de salud.

`compose.production.yaml` configura dos servicios: API y gateway Caddy. La API tiene filesystem de sólo lectura, volumen de datos, tmpfs, límites de memoria/CPU, capabilities eliminadas y protección de privilegios. El gateway expone 80/443 y conserva datos/configuración de Caddy. El proxy tiene dirección interna fija en una red explícita y la API confía sólo en su CIDR configurado.

Comando de construcción/arranque una vez preparado dominio y archivo de entorno:

```powershell
docker compose --env-file .env.production -f compose.production.yaml up --build -d
```

Para revisar:

```powershell
docker compose --env-file .env.production -f compose.production.yaml ps
docker compose --env-file .env.production -f compose.production.yaml logs --tail 100 api
```

Para detener sin eliminar volúmenes:

```powershell
docker compose --env-file .env.production -f compose.production.yaml down
```

No agregar `-v` a una operación rutinaria: eliminar volúmenes puede destruir los datos persistentes. La configuración disponible no equivale a un despliegue verificado hoy. Los antecedentes de QA de contenedores y cualquier bloqueo del entorno se consultan como evidencia histórica, no como estado actual certificado.

## 11. Salud y monitoreo

`/api/v1/health` permite comprobar disponibilidad de la aplicación según su implementación. Una respuesta saludable no prueba que una impresora funcione, que exista espacio suficiente para meses de crecimiento o que un respaldo externo pueda restaurarse.

Monitoreo operativo recomendado: disponibilidad HTTPS, espacio y errores de disco, crecimiento de SQLite y backups, reinicios del proceso, fallos de copia, tiempo de respuesta de caja y exportaciones, y antigüedad de la última prueba de recuperación. Hay que conservar los logs sin exponer cookies, Authorization o token CSRF; Fastify redacta esos campos configurados.

## 12. Diseño del backup

El contenedor de copia utiliza encabezado `BOCHABK1`, nonce, etiqueta de autenticación y contenido cifrado AES-256-GCM. Dentro se almacena un manifiesto y una base comprimida con deflate. El manifiesto incluye identificador, fecha, tipo, versión de aplicación y esquema, huella de clave y SHA-256 de la base.

Antes de aceptar la copia se comprueba autenticidad del cifrado, descompresión limitada, hash, integridad SQLite, claves foráneas, esquema y migraciones. Se usa `db.backup()` para crear la instantánea consistente. Los archivos se escriben con permisos restringidos y se sincronizan antes de reemplazos críticos cuando la plataforma lo permite.

El límite interno predeterminado es 512 MiB; la carga HTTP y recuperación CLI limitan archivo a 128 MiB. No son capacidades ilimitadas ni equivalentes. Debe verificarse qué límite alcanza primero una instancia que crece.

## 13. Frecuencia y conservación

Se crea como máximo una copia diaria del tipo DAILY por día UTC cuando la tarea se ejecuta. Se conservan las 14 diarias más recientes según la lógica del servicio. Las manuales y PRE_RESTORE tienen otro propósito y no deben suponerse sujetas automáticamente a la misma purga.

Una copia en el mismo equipo protege frente a determinados errores lógicos, pero no frente a perder ese equipo. Debe existir una política adicional de copia externa de archivos cifrados y custodia de clave. Esa transferencia externa no aparece como un servicio automático universal ya resuelto por la aplicación.

## 14. Restauración desde la interfaz

1. Identificar la instancia y detener la operación comercial de los usuarios.
2. Resolver carritos u operaciones pendientes.
3. Seleccionar o cargar la copia correcta.
4. Inspeccionar sus datos y obtener una vista previa válida.
5. Confirmar con el usuario autorizado y contraseña actual.
6. Dejar que el sistema cree PRE_RESTORE y realice el reemplazo.
7. Volver a iniciar sesión y verificar datos clave.

La vista previa vence a los cinco minutos y está vinculada al archivo y al estado observado de la base. Si cambian, se exige inspección nueva. Existe un journal de restauración y archivos candidatos/originales para recuperar una interrupción durante el reemplazo. Después de restaurar se revocan sesiones e intentos de autenticación.

El servicio controla explícitamente borradores de checkout; no debe inferirse de ello una inspección universal de toda actividad humana en curso. El procedimiento operativo debe coordinar a los usuarios aunque una validación técnica concreta ya exista.

## 15. Restauración offline

Si no se puede ingresar al sistema, existe el procedimiento privado:

```text
node dist/api/cli.cjs restore:offline --service-stopped --file RUTA_A_LA_COPIA
```

Requiere configuración correcta, clave correspondiente y servicio detenido. La bandera no detiene el servicio automáticamente: declara una precondición que el operador debe cumplir, y el lease aporta otro control. El procedimiento preserva original y utiliza su propio journal para recuperación.

No reemplazar archivos manualmente mientras otro proceso escribe. No borrar `-wal`, `-shm`, journals o archivos de recuperación para hacer desaparecer un error sin entender en qué fase quedó el procedimiento.

## 16. Compatibilidad de backups: límite observado

La validación reconstruye un esquema esperado para la versión declarada, pero también compara la cantidad del historial con `MIGRATIONS.length` del ejecutable actual. En el código analizado esto impide asumir que toda copia de una versión anterior será aceptada automáticamente por la última versión. La compatibilidad debe probarse con un backup real de la versión origen antes de una actualización.

La alternativa operativa debe definirse con el responsable técnico: conservar ejecutable compatible, restaurar en entorno aislado y actualizar mediante el camino validado. No se debe editar el manifiesto cifrado, quitar checks ni saltar validaciones para forzar una restauración.

## 17. Actualización de una instalación

Antes: registrar versión, guardar backup comprobado y clave, revisar cambios de esquema y detener la operación. Durante: desplegar código compatible, permitir la migración y comprobar arranque. Después: verificar usuario, terminal, catálogo, una consulta de venta histórica, stock, cuentas y una operación de prueba acordada.

Si hay que retroceder, restaurar una copia compatible con el ejecutable anterior. Volver sólo el JavaScript a una versión que no conoce el esquema nuevo no es un rollback válido. Las migraciones rechazan bases más nuevas por ese motivo.

## 18. Diagnóstico de problemas frecuentes

| Síntoma | Revisar antes de intervenir |
|---|---|
| No inicia API | Node, builds, variables obligatorias, origen válido, clave y acceso a directorios |
| Dice que la base está en uso | Otro servidor o CLI activo; lease; no borrar el bloqueo sin comprobar proceso |
| Health responde pero no hay página | Existencia y vigencia de `dist/web/index.html` |
| 403 al usar otra URL | Host, Origin, cookie, CSRF y `BOCHA_PUBLIC_ORIGIN` coherentes |
| Sesión cae en otro equipo | Política de una sesión por usuario; usar cuentas individuales |
| Error del módulo SQLite | ABI, plataforma, arquitectura e instalación nativa |
| Stock no permite vender | Inicialización, cantidad, ubicación, lotes y función activa |
| Confirmación quedó pendiente | Consultar por clave; no volver a crear la venta indiscriminadamente |
| Excel pide acotar | Límite de filas; combinar filtros; no esperar recorte silencioso |
| Backup rechazado | Clave, versión, integridad, tamaño y compatibilidad del historial |
| Impresión marcada pero sin papel | Diálogo/driver/impresora; el estado no certifica salida física |

Registrar contexto, hora, operación e identificador permite reproducir mejor que una captura aislada. Nunca incluir contraseña o clave de backup en ese diagnóstico.


---

<a id="09-reportes-y-exportaciones"></a>

# 09. Reportes, Excel y lectura de métricas

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

## 1. Para qué sirven los resultados

Los reportes ayudan a responder cuánto se vendió, cómo varía el negocio, qué artículos concentran ventas, cómo se cobra, dónde falta mercadería y qué margen se conoce. Son herramientas de gestión. No sustituyen contabilidad, declaraciones fiscales ni conciliación bancaria.

Para comparar cifras hay que observar cuatro dimensiones: fecha de la operación, estado actual, unidad de medida y cobertura de datos. Dos números parecidos pueden medir cosas distintas. Un total de tarjetas no es efectivo disponible; un saldo de stock actual no es stock al cierre del mes seleccionado; una venta a cuenta no es un cobro inmediato.

## 2. Ventas netas, brutas y descuentos

En `MonthlyReports.totals` se suman las ventas completadas por fecha comercial. Las anuladas se cuentan y suman aparte. Se restan los componentes de devoluciones confirmadas cuya fecha comercial cae dentro del período.

Conceptualmente:

```text
Bruto del período = bruto de ventas completadas del período − bruto devuelto en el período
Descuentos del período = descuentos de esas ventas − descuentos asociados a esas devoluciones
Neto del período = total de esas ventas − neto de devoluciones del período
```

La cantidad de ventas cuenta ventas completadas; una devolución no se convierte en “menos una venta”. Por lo tanto el ticket promedio es neto del período dividido por cantidad de ventas completadas, con el redondeo implementado. Si no hay ventas, se devuelve cero. Un período con devoluciones de ventas anteriores necesita una interpretación especial: puede tener salida económica aunque no haya ventas nuevas que expliquen un promedio habitual.

## 3. Anulaciones

El estado VOIDED excluye una venta del neto de completadas. El importe anulado es información de control. No debe restarse otra vez de un neto que ya la excluyó.

La consulta observa el estado actual de ventas cuya fecha comercial corresponde al período. Si una venta de un mes anterior se anula después, el resumen consultado de ese mes puede cambiar. El resumen mensual es una consulta viva, no un cierre contable inmutable. Para conservar qué se informó se utilizan snapshots semanales o exportaciones archivadas con fecha y contexto.

## 4. Períodos comparables: dos mecanismos distintos

El resumen mensual, cuando consulta el mes en curso, corta en el día actual de Buenos Aires y compara contra los primeros días equivalentes del mes anterior, limitado por la duración de ese mes. Para un mes cerrado utiliza todo el mes y todo el anterior.

El componente de comparación por presets utiliza otra función. TODAY compara hoy contra el período inmediatamente anterior de igual duración. WEEK parte del lunes actual hasta hoy. MONTH parte del primer día del mes hasta hoy. CUSTOM usa el rango indicado. El período anterior es el intervalo inmediatamente precedente de igual cantidad de días, no necesariamente el mismo tramo del mes anterior.

Ejemplo ilustrativo: del 1 al 7 de octubre, la comparación mensual puede mirar del 1 al 7 de septiembre; la comparación genérica de siete días mira del 24 al 30 de septiembre. Es válido que produzcan variaciones distintas. La interfaz y una exportación deben mostrar fechas, no sólo decir “anterior”.

Los rangos personalizados se limitan a entre 1 y 366 días. Si no hay neto anterior que permita dividir, la variación se representa como ausente, no como crecimiento infinito.

## 5. Evolución diaria

La serie diaria agrega ventas completadas y resta devoluciones según la fecha comercial de cada una. Genera los días hasta el corte para mostrar también días sin venta. Las barras deben interpretarse con esa base y no como conteo de tickets por altura si el gráfico muestra dinero.

Un día sin venta puede ser cierre habitual, ausencia de carga, falla operativa o realidad comercial. El gráfico no conoce la causa por sí solo. Para reposición sí existe calendario de apertura; eso no significa que todos los gráficos apliquen automáticamente ese calendario.

## 6. Medios de pago

Se suman pagos de ventas completadas por método y se descuentan reintegros del método registrados en el período. Los medios son efectivo, débito, crédito, transferencia y otro. Tarjeta agrupa débito y crédito cuando se presenta una cifra conjunta.

Una venta dividida participa en más de un medio. Por eso sumar los conteos de ventas por medio puede superar la cantidad de ventas distintas. Los porcentajes de importe y de cantidad responden a preguntas diferentes.

El saldo dejado a cuenta no es un pago inmediato de esos medios. El posterior cobro de una cuenta tiene su propio circuito. El desglose de pagos de ventas del mes no es un libro completo de todos los ingresos y egresos del negocio, ni una conciliación de caja. Esto explica por qué no siempre se puede forzar que la suma de barras sea idéntica al neto vendido en escenarios con crédito y devoluciones.

### Aviso de caída semanal

La notificación de caída usa su propia consulta: compara ventas completadas de la semana/preset con el intervalo anterior, exige al menos cinco ventas en ese período anterior y dispara si el importe actual queda por debajo del 70 % del previo. Esa consulta no resta las devoluciones de la misma forma que `MonthlyReports.totals`. Es un aviso orientativo para abrir el comparativo, no otra fuente de cierre económico. Si se unifican métricas en el futuro, esta diferencia también debe revisarse.

## 7. Margen bruto conocido

El margen se calcula sobre ventas con costo histórico disponible:

```text
Margen bruto conocido = venta neta cubierta por costo − costo conocido de mercadería vendida
Cobertura = venta neta cubierta por costo / neto considerado en la consulta
```

No incluye gastos de alquiler, sueldos, impuestos, comisiones bancarias, fletes no incorporados al costo ni otros gastos generales. No debe llamarse utilidad neta o “lo que ganó la dueña”. El porcentaje de margen sobre precio tampoco es igual al recargo sobre costo: vender a 150 algo que cuesta 100 tiene recargo 50 %, pero margen 33,33 % del precio.

Las líneas sin costo reducen la cobertura y deben revisarse. Cargar un costo después no reescribe automáticamente las instantáneas de ventas anteriores. El tablero puede desglosar por producto o categoría para localizar faltantes o márgenes problemáticos.

## 8. Diferencia temporal observada en rentabilidad

En el código actual, `period()` y el desglose de rentabilidad agrupan las ventas por fecha original, pero descuentan devoluciones asociadas a esas líneas sin acotar todas ellas por la fecha de devolución dentro de ese mismo período. En cambio, los totales de neto descuentan devoluciones por la fecha de devolución.

Esto significa que una devolución en octubre de una venta de septiembre puede influir en el neto de octubre y ajustar la rentabilidad atribuida a la venta de septiembre. La cobertura y el margen pueden no reconciliarse como si ambos usaran exactamente el mismo criterio de devengamiento.

Esta documentación describe el comportamiento observado; no lo presenta como una norma contable. Antes de usar estos resultados como cierre económico formal hay que definir un criterio temporal único y verificar pruebas de devoluciones entre meses. El capítulo de evolución lo identifica como punto técnico a revisar, sin alterar el código en esta entrega.

## 9. Rankings

Se ofrecen ordenamientos por facturación neta, unidades y kilos. No se deben sumar unidades de productos UNIT y gramos de KG como si fueran la misma magnitud. Separar esos rankings evita que una porción en gramos parezca “más unidades” que cientos de artículos envasados.

Los paneles muestran subconjuntos para conservar legibilidad; ciertas consultas limitan resultados de presentación. Las exportaciones de resumen y secciones tienen rutas específicas para ampliar el detalle dentro de los máximos permitidos. Un listado de “más vendidos” no es necesariamente todo el catálogo.

## 10. Reposición y ubicación en el tablero

La reposición consulta la situación actual de existencias y la relaciona con ventas del mes elegido. No reconstruye automáticamente cuánto stock había al final de ese mes. La etiqueta y los filtros deben permitir reconocer esa mezcla de stock actual e historia de ventas.

El tablero limita la muestra y deriva al módulo de Stock para el trabajo completo. Una lista de cientos de faltantes no es una buena pantalla de resumen. La información de ubicaciones expresa unidades/kilos, faltantes y tránsito; las ventas de una ubicación se interpretan según terminal y operación, no como contabilidad independiente de una empresa distinta.

## 11. Resumen semanal y versiones

El módulo comercial calcula semanas y puede guardar snapshots. Consultar un snapshot recupera su versión y fecha de generación. Consultar en vivo calcula la situación actual del período. Recalcular conserva una nueva versión en lugar de reemplazar silenciosamente la anterior.

La recuperación automática busca semanas pendientes y procesa una por ciclo. No debe esperarse que cientos de semanas aparezcan al instante al arrancar. Tampoco debe prometerse que la tarea no afecta la caja bajo cualquier carga: comparte recursos y requiere medición de contención en escenarios exigentes.

El Excel semanal informa fechas, versión, origen y generación junto con las cifras. Eso ayuda a explicar por qué un documento guardado hace unos días difiere de una consulta recalculada luego de anulaciones o devoluciones.

## 12. Excel: diseño y alcance

Se usa ExcelJS para generar `.xlsx` real. Hay encabezados, formato numérico, filtros, filas alternadas y una hoja que conserva filtros aplicados. Los códigos se exportan como texto; importes como números en pesos y cantidades por peso en kilos. La planilla puede ordenarse o filtrarse después sin perder el tipo monetario.

Los 24 datasets principales son: usuarios, productos, stock, clientes, proveedores, promociones, ventas, compras, turnos, actividad, inventario por ubicación, traslados, resumen mensual, medios de pago, ranking, reposición, rentabilidad, ubicaciones, comparación, cuenta de cliente, cuenta de proveedor, movimientos de stock, detalle de venta y detalle de compra.

Existen además exportaciones del módulo Control, como reposición, revisión comercial, operaciones, actividad estructurada y resumen semanal. No se incluyen en el conteo de los 24 datasets de `excelTitles` porque usan otro contrato y endpoint.

Los archivos incorporan una portada `Perla` con el logo, el nombre del comercio, la fecha, el alcance y la cantidad de filas. Los encabezados usan azul profundo y detalles en dorado; las hojas de datos mantienen sus encabezados en la primera fila, filtros y formatos numéricos para seguir trabajando en Excel.

## 13. Filtros simples y múltiples

El diálogo parte de los filtros de la pantalla. Permite elegir varias categorías, marcas, estados, roles, terminales, ubicaciones u operaciones según el dataset. No todas las combinaciones tienen sentido en todos los módulos, por lo que el esquema rechaza filtros ajenos.

La lógica es OR dentro de una selección y AND entre selecciones. Por ejemplo, categorías “Lácteos” o “Fiambres”, marcas A o B y estado activo incluye los productos activos que pertenezcan a una de esas categorías y a una de esas marcas. No incluye todo producto de marca A ignorando categoría.

Se rechazan opciones duplicadas y combinaciones simultáneas de clave simple y múltiple del mismo filtro. Fechas deben tener orden válido. Las selecciones vacías se interpretan según el diálogo y contrato; para inventario se necesita una ubicación válida o conjunto explícito. La referencia generada lista las claves exactas aceptadas por cada dataset.

## 14. Todas las coincidencias, no sólo la página

La exportación recorre páginas o utiliza consultas de reporte para reunir coincidencias. La pantalla puede mostrar 50 registros mientras el archivo contiene cientos. El máximo principal es 50.000 filas sumadas entre hojas. Si se supera, el servidor pide acotar; no corta silenciosamente y presenta el resultado como completo.

Se prepara un Excel a la vez en el runtime. Si otro está en proceso, aparece un error temporal. Esa protección cuida memoria y evita compresiones simultáneas; no significa que una planilla grande no tenga costo de CPU y lectura SQL.

### Exportar filas elegidas

En Productos, la selección se hace directamente en el catálogo. Las casillas conservan las marcas al buscar otros productos, cambiar filtros o pasar de página. Una barra muestra el total seleccionado y permite limpiar las marcas. `Exportar selección` descarga esos productos directamente, incluyendo los que no aparecen en la búsqueda actual. El servidor recupera los datos actuales por identificador y comprueba permisos; la última búsqueda no restringe la selección acumulada.

Sin filas marcadas, `Exportar Excel` permite exportar todas las coincidencias de los filtros. En los demás reportes se mantiene el diálogo: `Todos los resultados` conserva ese alcance y `Elegir filas` abre una vista previa paginada con selección entre páginas y hojas.

La selección admite hasta 5.000 filas y requiere al menos una. En la vista previa del diálogo, cambiar los filtros reinicia las marcas; en el catálogo de Productos se conservan para poder reunir productos de distintas búsquedas. La selección mediante vista previa está disponible tanto en los 24 datasets principales como en las exportaciones del módulo Control.

El servidor vuelve a comprobar permisos, filtros e identidad de las filas antes de generar el archivo. Si un registro seleccionado cambió o ya no pertenece al resultado, solicita actualizar la selección; no exporta silenciosamente otro registro. La hoja `Filtros` conserva el contexto y la portada indica si el archivo contiene todas las coincidencias o sólo filas elegidas.

## 15. Vistas guardadas

Las vistas guardan nombre, módulo y filtros por usuario. Las fechas pueden ser fijas o relativas a semana/mes según el contrato. Una vista de selección múltiple debe recuperar ese conjunto cuando abre la exportación; no reducirlo silenciosamente al primer valor.

Las vistas son privadas del usuario y se controlan con revisión. No conceden permiso sobre un módulo deshabilitado ni deben utilizarse para saltar validación del filtro. Un cambio en categorías, usuarios o funciones puede exigir revisar la selección guardada.

## 16. Excel, CSV y PDF tienen propósitos distintos

XLSX conserva tipos, presentación y filtros para análisis. CSV es intercambio tabular simple y tiene rutas históricas específicas, además del importador de catálogo. PDF o impresión conservan una presentación para compartir o archivar visualmente. Ninguno reemplaza un backup recuperable de SQLite.

Para entregar información a un tercero conviene incluir período, fecha de generación, filtros y significado de las cifras. Para migrar el sistema completo se necesita base/copia válida y versión compatible; un Excel de productos no restaura ventas, sesiones, cuentas, lotes y auditoría.

## 17. Ejemplo de lectura integrada

Una venta de $20.000 con $5.000 a cuenta y $15.000 en efectivo aumenta ventas por $20.000, caja por $15.000 y deuda del cliente por $5.000. Cobrar esos $5.000 al día siguiente aumenta efectivo y reduce deuda, sin crear otra venta. Si el costo histórico conocido era $12.000, el margen bruto de esa venta antes de devoluciones es $8.000; todavía no es utilidad después de gastos.

Este ejemplo resume por qué Caja, Clientes y Resultados deben leerse juntos, pero no sumarse indiscriminadamente. El programa aporta esos vínculos para que el negocio pueda controlar sin duplicar registros.


---

<a id="10-calidad-y-evolucion"></a>

# 10. Pruebas, limitaciones y evolución

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

## 1. Qué significa “está probado”

La calidad se evalúa por evidencia de un circuito y una versión concretos. Que exista un archivo de prueba no demuestra que haya pasado hoy. Que un test de servicio pase no demuestra alineación visual de un diálogo. Que el scanner se simule con teclado no demuestra compatibilidad física con cualquier lector.

En este corte se inventariaron 93 archivos `.test` o `.spec`. El [inventario](referencia-inventario.md) enumera rutas y títulos declarados. El conteo no equivale a casos ejecutados ni a porcentaje de cobertura; hay parametrizaciones y varios escenarios por archivo.

Durante esta entrega documental se ejecutó la reconstrucción de las 29 migraciones en SQLite en memoria y la generación/validación de referencias. No se volvió a ejecutar toda la suite funcional, ni se hizo pentest, ni se conectó hardware. Los informes anteriores permanecen enlazados como antecedentes.

## 2. Capas de pruebas existentes

### Unitarias

Vitest cubre cálculos de peso, dinero, descuentos, pagos, costos, devoluciones, promociones, permisos, fechas de reporte, configuración y validación. También hay pruebas de controladores de checkout/compras, escritores de borrador, cola de escaneo, foco y almacenamiento de operaciones pendientes.

Esta capa permite encontrar rápidamente errores de redondeo, rangos, transiciones o reglas sin arrancar un navegador. Es especialmente útil para entradas pequeñas que de otro modo parecen correctas visualmente: un descuento que deja un centavo, un código con cero inicial o un kilo con tres decimales.

### Integración

Los tests abren bases aisladas y ejercitan servicios: importación, migraciones, ledger de stock, atomicidad de ventas, cuentas, lotes, promociones, compras, transferencias, aislamiento web, permisos, respaldos, CLI, lease y herramientas de Control.

Al probar una escritura se verifica su efecto en más de una tabla y su reversión si falla. También se cubren reintentos, conflictos de revisión y resultados. Los tests de exportación comprueban contenido y filtros, no sólo que exista un archivo con extensión `.xlsx`.

### Navegador web

Playwright recorre módulos, búsquedas, promociones, compras, notificaciones, resultados, control, Excel, día de tienda, backup/recuperación, scanner, seguridad, crédito a cliente y casos de borde. Los proyectos usan servidores y puertos separados para evitar que dinero, sesiones o rate limits de un escenario contaminen otro.

La configuración actual crea catorce escenarios/proyectos web, con un worker de pruebas y ejecución no completamente paralela. La base predeterminada de puertos comienza en 3087 y llega a offsets de +13. Si una demo ocupa esos puertos, hay que elegir otra base mediante `BOCHA_WEB_TEST_PORT`; no detener una instancia ajena sólo para que los tests arranquen.

### Escritorio y paquete

Los tests de Electron incluyen arranque, búsqueda de productos, stock, historial, ventas, usuarios y resumen mensual. Existe un script específico para probar el paquete. Ejecutar la web no valida automáticamente IPC, sandbox, ruta de datos o carga del módulo nativo de escritorio.

## 3. Comandos de calidad

| Comando | Qué verifica |
|---|---|
| `npm run typecheck` | Consistencia de tipos TypeScript |
| `npm run lint` | Reglas ESLint con cero advertencias permitidas |
| `npm test` | Build de API previo y suite Vitest de unidad/integración |
| `npm run test:watch` | Vitest en vigilancia para desarrollo |
| `npm run test:web` | Build web/API y circuitos Playwright web |
| `npm run test:e2e` | Build de escritorio y Playwright Electron |
| `npm run test:packaged` | Verificación específica de distribución empaquetada |
| `npm run check` | Tipos, lint, tests y builds de escritorio/web/API declarados en el script |
| `npm run format:check` | Consistencia de formato, no de comportamiento |

`check` no incluye por sí solo todos los circuitos de navegador, hardware o Docker. Un checklist de release debe añadir las pruebas que correspondan al destino de entrega.

## 4. Matriz de circuitos de aceptación

Los escenarios siguientes describen qué debe verificarse en una entrega. No se presentan como ejecutados en esta sesión.

| Circuito | Pasos esenciales | Invariantes a comprobar |
|---|---|---|
| Venta de contado | Abrir turno, escanear, cobrar, imprimir, cerrar | Una venta, pago exacto, stock descontado, efectivo coherente |
| Pago mixto | Efectivo + transferencia, revisar vuelto | Suma aplicada exacta, vuelto sólo efectivo |
| Producto por kilo | Elegir producto, cargar 250 g, editar porción | Base en gramos, total por kilo, línea corregible |
| Crédito de cliente | Crear básico, habilitar por jefe, fiar, cobrar parcial | Permisos, límite, deuda y movimientos de caja |
| Compra | Borrador, recepción con costo y lote | Stock/costo/cuenta se actualizan juntos |
| Pedido parcial | Crear, confirmar, recibir parte, recibir resto | Pendiente nunca negativo, compras vinculadas |
| Traslado | Despachar, recibir cantidad real o cancelar | Origen, tránsito y destino sin duplicación |
| Conteo | Dejar líneas sin contar, contar cero, venta concurrente, aplicar | Nulo distinto de cero, conflictos detectados |
| Devolución | Devolver parte de venta con descuento | Remanente y reintegro no exceden original |
| Anulación | Vista previa, estado cambiado, confirmación | Revalidación, eventos y reversión coherentes |
| Promoción | Umbral menor/igual/mayor, reglas simultáneas | Prioridad, consumo de cantidades y ahorro correcto |
| Excel | Búsqueda, varias categorías/estados, descarga | Todas las coincidencias, filtros registrados, tipos correctos |
| Backup | Crear, descargar, restaurar en entorno aislado | Integridad, clave, versión, sesiones revocadas |
| Corte de red | Perder respuesta después de confirmar | Recuperación por clave sin duplicar venta |
| Roles | Repetir rutas con vendedor/supervisor/jefe | Negación en backend, no sólo ocultamiento visual |
| Móvil | Carrito, cobro, cliente, filtros y cuenta | Acciones alcanzables, sin desbordes que oculten importes |

## 5. QA de lector y ritmo de atención

Una prueba útil no es sólo escanear un artículo una vez. Debe incluir ráfaga, códigos repetidos, artículo inactivo, código desconocido, peso intercalado, foco en otro campo, apertura de modal, pérdida de red y cierre de sesión.

El criterio es exactitud de unidades y ausencia de efectos inesperados. Si se envían diez lecturas válidas, deben llegar diez unidades o diez decisiones equivalentes de peso, según el producto. Una técnica de deduplicación por tiempo puede mejorar aparente fluidez y a la vez perder ventas legítimas; por eso la cola se prueba por secuencia y resultado.

La aceptación física necesita el scanner final, su configuración y el equipo de mostrador. La misma recomendación aplica a impresora, tamaño de papel y balanza. La simulación automatizada cubre la lógica, no el cable, driver o protocolo de todo fabricante.

## 6. Pruebas de integridad financiera

Para una venta se deben reconciliar bruto, descuentos, neto, pagos, deuda y vuelto. Para devoluciones se deben probar fracciones, varias devoluciones consecutivas y la última devolución que completa el remanente. Para costos debe distinguirse referencia inexistente de cero y comprobar que un cambio actual no reescriba el pasado.

Las pruebas temporales requieren fin de mes, febrero, cambio de año, zona horaria y devolución en un período distinto al de venta. La diferencia de criterio detectada entre neto y rentabilidad exige una decisión explícita antes de afirmar conciliación uniforme de todos los bloques.

## 7. Concurrencia y errores de infraestructura

Hay pruebas de atomicidad, concurrencia web, lease, recuperación y base. Aun así, una entrega debería ensayar dos cajas compitiendo por la última unidad, dos ediciones del mismo producto, cierre mientras se intenta cobrar y recepción repetida tras timeout.

También deben probarse disco sin espacio, permisos insuficientes, base ocupada, proceso interrumpido durante restauración y servidor reiniciado mientras se prepara una exportación. Las operaciones pendientes no deben desaparecer sólo para que la interfaz vuelva a estar limpia.

No se recomienda simular corrupción sobre la única copia de una base real. Los ensayos se ejecutan en un entorno aislado, conservando datos origen y un procedimiento repetible.

## 8. Rendimiento: qué se sabe y qué falta medir

El repositorio incluye pruebas de rendimiento de catálogo/caja, reportes mensuales, ubicaciones, compras y promociones. Los documentos históricos registran mediciones locales sobre miles de productos y ventas. Son observaciones de ese equipo y datos, no un SLA de hosting.

Una prueba de producción representativa debe combinar caja activa, consultas, Excel, trabajo semanal y respaldo. Medir sólo una consulta SQL rápida no demuestra latencia final con red, autenticación, render y dos personas trabajando.

SQLite y un worker serializado son adecuados para una arquitectura pequeña, pero la capacidad real depende del volumen y tipo de consulta. Antes de prometer muchas sucursales o decenas de cajas simultáneas hay que medir cola, memoria, CPU, tiempos p95/p99 y comportamiento ante fallos.

## 9. Antecedentes documentados

Los documentos existentes incluyen informes de día de tienda, seguridad web, casos de borde, backups, escala local, exportaciones y mejoras de interfaz. Entre las referencias útiles están:

- [Control del negocio](../control-implementation.md).
- [Exportación Excel](../excel-export.md).
- [Alta de clientes desde Caja](../customer-from-checkout.md).
- [Pruebas web y seguridad](../testing-web-security.md).
- [Verificación de día de tienda](../store-day-verification.md).
- [Verificación de backups en navegador](../backup-browser-verification.md).
- [Casos de borde QA](../qa-edge-cases.md).
- [Preparación de entrega](../release-readiness.md).
- [Ajustes de controles y acento](../ui-balanced-controls.md).

Sus fechas, cantidad de tests y builds corresponden a esas pasadas. Esta referencia no reemplaza sus resultados por un “todo aprobado” actual ni mezcla los conteos de diferentes días.

## 10. Limitaciones verificadas o no demostradas

| Tema | Situación del corte analizado |
|---|---|
| Fiscalidad | Comprobantes no fiscales; no se identificó integración de autorización fiscal |
| Banco/posnet | Registra medio e importe; no autoriza ni concilia automáticamente la transacción bancaria |
| Balanza | Peso ingresado/calculado; no integración genérica de hardware |
| Impresión | `window.print()` y marca de estado; sin confirmación física garantizada |
| Offline web | Recuperación local de pendientes; no operación multiusuario offline sincronizada |
| Mac | Proyecto separado; paridad con este checkout no verificada |
| Electron/web | Comparten núcleo; rutas y capacidades web requieren revisión de paridad |
| Multiempresa | No es aislamiento SaaS multi-tenant por organización |
| Escalado API | Una instancia activa por base con lease; no réplicas escritoras compartidas |
| Cifrado | Backups cifrados; base activa sin cifrado de contenido propio |
| Autenticación | Sin MFA o proveedor corporativo identificado |
| Backups antiguos | Validación actual requiere comprobar compatibilidad de versiones explícitamente |
| Métricas temporales | Neto y rentabilidad pueden tratar devoluciones de períodos distintos con criterios diferentes |
| Auditoría | Trazabilidad de aplicación; no evidencia inmutable contra acceso directo al archivo |
| Accesibilidad | Hay mecanismos de foco/semántica; no auditoría integral certificada |
| Dependencias | Versiones fijadas; no se hizo evaluación actual de vulnerabilidades en esta entrega |

## 11. Evolución recomendada, separada de lo implementado

**Prioridad operativa:** validar restauración entre versiones y definir una política consistente de devoluciones entre períodos en todos los bloques de métricas. Son temas donde una interpretación errónea puede afectar confianza en el producto.

**Prioridad de entrega:** ejecutar una matriz de paridad web/escritorio/Mac sobre las versiones que realmente se entregan; probar scanner e impresora reales; registrar instalación limpia y actualización. La marca y el menú similares no prueban equivalencia funcional.

**Prioridad de mantenimiento:** consolidar reglas visuales para reducir capas y excepciones, documentar contratos públicos de forma generable y ampliar observabilidad de trabajos/colas sin exponer datos personales.

**Prioridad de crecimiento:** medir carga concurrente representativa, formalizar respaldo externo y procedimiento de recuperación, y decidir cuándo una expansión necesita una arquitectura de datos distinta. No conviene introducir complejidad distribuida sólo por anticipación si la operación actual no la exige.

Estas recomendaciones no forman parte de una implementación realizada en esta tarea. Son conclusiones de la lectura del código que ayudan a planificar el siguiente trabajo.

## 12. Criterio de aceptación de una release

Una versión entregable debe identificar código y esquema, conservar respaldo previo, pasar controles de tipos/lint y pruebas pertinentes, demostrar los circuitos críticos del destino, revisar permisos y datos iniciales, y disponer de recuperación ensayada. La evidencia debe indicar fecha, entorno y límites.

El criterio no es “tiene muchas funcionalidades”. Es que el comercio pueda vender, recibir mercadería, controlar dinero y recuperarse de un error sin perder trazabilidad ni requerir que el operador entienda detalles internos.


---

<a id="11-glosario-y-mantenimiento"></a>

# 11. Glosario y guía de mantenimiento del código

> Edición histórica del 9 de octubre de 2026. Para operar con la versión actual consultá las [guías de diciembre](00-a-operacion.md).

## 1. Glosario funcional y técnico

| Término | Explicación |
|---|---|
| POS | Punto de venta: circuito de atención y cobro |
| API | Interfaz por la que el frontend solicita datos o acciones al backend |
| IPC | Comunicación entre procesos de Electron |
| Renderer | Proceso que dibuja la interfaz React |
| Worker | Proceso/hilo de trabajo que ejecuta operaciones fuera del hilo principal correspondiente |
| Runtime | Coordinador de servicios y ciclo de vida de la instancia |
| Contrato | Forma y reglas acordadas para una solicitud o respuesta |
| Zod | Biblioteca que valida valores reales además del tipado de compilación |
| DTO | Estructura de datos transferida entre capas |
| SQLite | Motor de base relacional almacenada principalmente en un archivo |
| WAL | Registro auxiliar de escritura de SQLite |
| Migración | Cambio versionado del esquema de base |
| FK | Clave foránea: vínculo con otro registro |
| STRICT | Modo de tabla SQLite que impone reglas de tipo más estrictas |
| Transacción | Grupo de cambios que se confirma o revierte como unidad |
| Idempotencia | Poder repetir una solicitud reconocida sin duplicar su efecto |
| Revisión optimista | Detectar que un registro cambió desde que se leyó antes de guardarlo |
| Hash | Huella calculada de un contenido; no es lo mismo que cifrado reversible |
| Snapshot | Copia del estado relevante en un momento |
| Lease | Control de exclusividad para impedir instancias incompatibles sobre la base |
| Ledger | Historial de movimientos usado para explicar saldos |
| Imputación | Asignación de un pago/cobro a una obligación |
| Saldo disponible de crédito | Parte del límite que todavía puede utilizar el cliente, según sus obligaciones |
| Margen bruto | Venta cubierta menos costo conocido de la mercadería correspondiente |
| Cobertura de costos | Porción de ventas para la que se conoce costo |
| Recargo | Aumento respecto del costo, distinto del margen sobre precio |
| FEFO | Salida priorizando el lote que vence primero |
| SKU | Código interno del producto |
| EAN-13 | Identificador numérico de trece dígitos con control; su estructura no implica registro global propio |
| USB HID | Modo en que el scanner se comporta como un teclado |
| CSRF | Ataque que intenta ejecutar una acción autenticada desde un contexto no autorizado |
| HttpOnly | Atributo de cookie que impide lectura ordinaria desde JavaScript |
| SameSite | Regla del navegador para envío de cookies entre sitios |
| RBAC | Permisos organizados por roles |
| TLS/HTTPS | Protección del transporte entre cliente y servidor/proxy |
| AES-GCM | Cifrado autenticado empleado para respaldos |
| CI | Ejecución automatizada de controles al integrar cambios |
| E2E | Prueba de un circuito completo desde una interfaz o entrada realista |
| p95/p99 | Tiempo por debajo del que se ubica 95 %/99 % de las mediciones; no el promedio |

## 2. Dónde empezar según el cambio

| Necesidad | Archivos/capas a revisar primero |
|---|---|
| Corregir suma, descuento o vuelto | `src/domain/sale.ts`, `payment.ts`, pruebas unitarias y confirmación de venta |
| Cambiar campos de producto | `src/shared/catalog.ts`, repositorio/productos, formulario, importador y exportación |
| Agregar un medio de pago | Contratos, validación, configuración, cobro, cierre, reportes, Excel y comprobantes |
| Cambiar permisos | `src/domain/permissions.ts`, restricciones de servicio, navegación y pruebas negativas |
| Agregar una función opcional | Contratos/features, migración, dependencias, gates de servicio y menú |
| Corregir una búsqueda | Contrato, consulta SQL, normalización, paginación y selección del frontend |
| Cambiar stock | Dominio de inventario, servicios de stock, ubicaciones, lotes y circuitos que mueven mercadería |
| Agregar reporte | Consultas y período, contrato, vista, exportación, impresión y reconciliación |
| Modificar copia/restauración | Servicio de backup, CLI/runtime, esquema esperado y pruebas de interrupción |
| Mejorar diálogo | Componente compartido, CSS calculado, foco, teclado, tamaño móvil y estados busy/error |
| Cambiar navegación | `navigation.ts`, estado de App, funciones y test de navegación |

## 3. Ejemplo: agregar un campo comercial

Supongamos que se necesita un dato adicional en proveedores. Primero se define qué representa, si es obligatorio, cuánto mide y quién puede leerlo o modificarlo. Después se agrega una migración si debe persistirse; no se edita una migración aplicada. Se actualiza el contrato y la conversión de fila a objeto.

El servicio valida el campo en altas y ediciones, incluyendo `expectedRevision`. El formulario debe mostrarlo sólo donde ayude a decidir; no añadirlo a todos los paneles por defecto. Si importa en exportación, se agrega a su columna y pruebas. Si es sensible, se define si entra a auditoría o debe excluirse. Finalmente se prueba guardar, recuperar, editar con conflicto y exportar según roles.

Este recorrido evita el cambio incompleto típico: agregar un input que parece funcionar pero se pierde al recargar o se filtra en un Excel a un perfil indebido.

## 4. Ejemplo: cambiar una regla de stock

Una regla de existencia puede afectar ventas, compras, devoluciones, traslados, conteos, lotes y reposición. Antes de tocarla se identifica su invariante: qué total debe conservarse y qué operaciones legítimas lo modifican. Se prepara un caso pequeño con saldo inicial conocido y se recorre el ciclo completo.

No conviene corregir una pantalla calculando otro saldo local que contradiga el servidor. La UI puede cambiar la presentación, pero la autoridad sobre movimientos y cantidades pertenece al servicio y la transacción. Los reportes y Excel deben utilizar el mismo significado.

## 5. Ejemplo: agregar una ruta web

Una ruta nueva necesita contrato de entrada, operación, autorización y política de función. Se define su método y si es lectura o escritura. Se implementa con el mecanismo de respuesta y errores del producto, conservando CSRF y límites.

Si requiere acceso en Electron, se agrega al contrato y puente autorizado de escritorio, no se asume que la ruta HTTP aparecerá automáticamente allí. Si devuelve una descarga, debe conservar MIME y manejo binario. Los tests incluyen usuario autorizado, usuario prohibido, campos extra, revisión vieja e idempotencia cuando hay efectos.

## 6. Estados y transiciones de referencia

| Entidad | Estados/semántica presentes |
|---|---|
| Venta | `COMPLETED`, `VOIDED`; borrador en tabla separada |
| Compra | `RECEIVED`, `VOIDED`; borrador separado |
| Turno | `OPEN`, `CLOSED` |
| Traslado | `IN_TRANSIT`, `RECEIVED`, `CANCELLED` |
| Pedido | `DRAFT`, `ORDERED`, `PARTIAL`, `RECEIVED`, `CANCELLED` |
| Conteo de Control | `DRAFT`, `APPLIED` |
| Comprobante | `PENDING`, `PRINTED` |
| Lote | `ACTIVE`, `BLOCKED`; vencimiento se deriva también de fecha |
| Devolución | `CONFIRMED`, con líneas y reintegro |
| Producto/cliente/proveedor | Activo/inactivo con relaciones históricas conservadas |

Esta tabla no autoriza cualquier transición entre estados. Cada servicio decide precondiciones y efectos. Un PATCH genérico de `status` que omita movimientos rompería el circuito.

## 7. Pautas para soporte y diagnóstico

Pedir módulo, usuario/rol, fecha aproximada, identificador de operación y secuencia de pasos. Distinguir “no aparece”, “no deja guardar”, “se guardó dos veces” y “no llegó respuesta”. Son problemas diferentes. No solicitar la contraseña del usuario para entender un error que puede reproducirse con una cuenta de prueba autorizada.

Conservar logs pertinentes y una copia de datos cuando sea necesario, limitando acceso a información personal. Reproducir en una copia antes de reparar. Si el problema afecta dinero o stock, comprobar también sus contrapartes: turno, lote, cuenta o compra. Dar una solución visual sin reconciliar efectos puede ocultar el error.

## 8. Documentación que debe cambiar con el código

Al agregar una migración, regenerar el diccionario. Al agregar rutas o permisos, regenerar API y revisar explicación de roles. Al cambiar fórmulas, actualizar el capítulo de reportes con ejemplos y límites. Al modificar entorno, mantener la tabla de configuración y los comandos. Al modificar navegación, actualizar el manual para que describa el acceso actual.

La generación usa `src/` y manifiestos. No lee `.env`, datos del negocio ni backups. Ejecuta migraciones exclusivamente en SQLite en memoria. La fecha de corte del generador es explícita y debe actualizarse en una nueva edición; de lo contrario los conteos nuevos quedarían atribuidos erróneamente al corte anterior.

## 9. Cómo se construye esta documentación

`generar-referencias.mjs` compila en memoria las exportaciones necesarias para utilizar migraciones, permisos y filtros reales. Recorre tablas e índices mediante PRAGMA, analiza rutas registradas e inventaría exports y archivos de prueba. No es un generador semántico de toda regla posible: los capítulos explicativos complementan esa extracción.

`ensamblar.mjs` reúne capítulos y referencias en un único Markdown, valida destinos de enlaces locales y produce HTML mediante el renderizador documental. El HTML está pensado para leer, buscar e imprimir sin depender de la aplicación en marcha. Los diagramas conservan su definición en la versión Markdown; la edición HTML ofrece una representación de lectura y acceso a los originales cuando el renderizador no ejecuta Mermaid.

## 10. Principios de continuidad del producto

Mantener la experiencia simple no significa quitar validaciones esenciales. El programa debe pedir poca información en la operación frecuente y conservar internamente suficiente precisión para explicar dinero, mercadería y decisiones. Las opciones avanzadas se muestran cuando aportan valor, y los permisos se aplican en el servidor.

Antes de agregar otra pantalla conviene preguntarse qué decisión facilita, de dónde sale el dato, qué circuito modifica y cómo se recupera de una interrupción. Esa relación entre interfaz sencilla y lógica consistente es lo que permite que el sistema acompañe a un negocio pequeño mientras aumenta su complejidad.


---

<a id="referencia-base-datos"></a>

# Diccionario completo de la base de datos

Referencia generada desde el código del repositorio. Corte documental: 6 de diciembre de 2026. Esquema 64. No contiene datos del comercio.

Se reconstruyeron las 63 migraciones en SQLite en memoria. Se documentan 100 tablas con columnas, claves foráneas, índices y DDL final. La fila PK muestra la posición dentro de una clave primaria compuesta. Un NOT NULL=No no implica que una PK admita nulos en todos los modos de SQLite; leer también el DDL.

- [account_credits](#account-credits)
- [account_payment_allocations](#account-payment-allocations)
- [account_payments](#account-payments)
- [app_settings](#app-settings)
- [audit_events](#audit-events)
- [auth_attempts](#auth-attempts)
- [auth_sessions](#auth-sessions)
- [barcode_sequences](#barcode-sequences)
- [business_features](#business-features)
- [business_settings](#business-settings)
- [business_units](#business-units)
- [collection_numbers](#collection-numbers)
- [commercial_documents](#commercial-documents)
- [commercial_lines](#commercial-lines)
- [commercial_plan](#commercial-plan)
- [commercial_price_events](#commercial-price-events)
- [commercial_price_reviews](#commercial-price-reviews)
- [control_count_lines](#control-count-lines)
- [control_count_sessions](#control-count-sessions)
- [delivery_notes](#delivery-notes)
- [drafts](#drafts)
- [expenses](#expenses)
- [fiscal_invoices](#fiscal-invoices)
- [fiscal_profiles](#fiscal-profiles)
- [fund_accounts](#fund-accounts)
- [fund_movements](#fund-movements)
- [import_batches](#import-batches)
- [installment_adjustments](#installment-adjustments)
- [installment_allocations](#installment-allocations)
- [installment_credit_allocations](#installment-credit-allocations)
- [internal_notes](#internal-notes)
- [inventory_balances](#inventory-balances)
- [inventory_lots](#inventory-lots)
- [invoice_receipt_allocations](#invoice-receipt-allocations)
- [location_inventory_balances](#location-inventory-balances)
- [location_lot_balances](#location-lot-balances)
- [locations](#locations)
- [lot_movements](#lot-movements)
- [notification_reads](#notification-reads)
- [obligation_installments](#obligation-installments)
- [opening_balance_allocations](#opening-balance-allocations)
- [opening_balances](#opening-balances)
- [opening_credit_allocations](#opening-credit-allocations)
- [operation_results](#operation-results)
- [order_sources](#order-sources)
- [parties](#parties)
- [prepared_orders](#prepared-orders)
- [price_change_batches](#price-change-batches)
- [price_change_items](#price-change-items)
- [price_list_items](#price-list-items)
- [price_lists](#price-lists)
- [product_brands](#product-brands)
- [product_categories](#product-categories)
- [product_cost_events](#product-cost-events)
- [product_labels](#product-labels)
- [product_presentations](#product-presentations)
- [products](#products)
- [promotions](#promotions)
- [purchase_events](#purchase-events)
- [purchase_items](#purchase-items)
- [purchases](#purchases)
- [register_movements](#register-movements)
- [register_shifts](#register-shifts)
- [replenishment_events](#replenishment-events)
- [replenishment_order_lines](#replenishment-order-lines)
- [replenishment_orders](#replenishment-orders)
- [replenishment_receipt_observations](#replenishment-receipt-observations)
- [sale_events](#sale-events)
- [sale_item_lots](#sale-item-lots)
- [sale_items](#sale-items)
- [sale_payments](#sale-payments)
- [sale_promotion_allocations](#sale-promotion-allocations)
- [sale_promotions](#sale-promotions)
- [sale_receipts](#sale-receipts)
- [sales](#sales)
- [saved_views](#saved-views)
- [schema_migrations](#schema-migrations)
- [stock_movements](#stock-movements)
- [stock_reservations](#stock-reservations)
- [stock_transfer_events](#stock-transfer-events)
- [stock_transfer_item_lots](#stock-transfer-item-lots)
- [stock_transfer_items](#stock-transfer-items)
- [stock_transfer_request_lines](#stock-transfer-request-lines)
- [stock_transfer_requests](#stock-transfer-requests)
- [stock_transfers](#stock-transfers)
- [supplier_invoice_inventory_valuations](#supplier-invoice-inventory-valuations)
- [supplier_invoice_lines](#supplier-invoice-lines)
- [supplier_invoice_period_adjustments](#supplier-invoice-period-adjustments)
- [supplier_invoices](#supplier-invoices)
- [supplier_quotations](#supplier-quotations)
- [supplier_return_credit_applications](#supplier-return-credit-applications)
- [supplier_return_credit_balances](#supplier-return-credit-balances)
- [supplier_return_lines](#supplier-return-lines)
- [supplier_return_settlements](#supplier-return-settlements)
- [supplier_returns](#supplier-returns)
- [terminal_locations](#terminal-locations)
- [terminals](#terminals)
- [user_operating_locations](#user-operating-locations)
- [users](#users)
- [weekly_snapshots](#weekly-snapshots)

## account-credits

Nombre SQL: `account_credits`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| party_id | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |
| amount_cents | INTEGER | Sí | — | — |
| reason | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `account_credits_party_date`: no único; columnas: party_id, created_at_utc, id; completo. SQL: `CREATE INDEX account_credits_party_date ON account_credits(party_id,created_at_utc DESC,id)`
- `sqlite_autoindex_account_credits_3`: único; columnas: purchase_id; completo.
- `sqlite_autoindex_account_credits_2`: único; columnas: sale_id; completo.
- `sqlite_autoindex_account_credits_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE account_credits (
 id TEXT PRIMARY KEY NOT NULL,party_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
 sale_id TEXT UNIQUE REFERENCES sales(id) ON DELETE RESTRICT,purchase_id TEXT UNIQUE REFERENCES purchases(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),reason TEXT NOT NULL,created_at_utc TEXT NOT NULL,
 CHECK((sale_id IS NOT NULL)+(purchase_id IS NOT NULL)=1),CHECK(purchase_id IS NULL OR length(reason) BETWEEN 3 AND 240)
) STRICT;
```

## account-payment-allocations

Nombre SQL: `account_payment_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| payment_id | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| expense_id | TEXT | No | — | — |
| invoice_id | TEXT | No | — | — |
| amount_cents | INTEGER | Sí | — | — |
| reversal_key | TEXT | No | — | — |
| reversal_hash | TEXT | No | — | — |
| reversal_reason | TEXT | No | — | — |
| reversed_at_utc | TEXT | No | — | — |

**Relaciones**

- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `expense_id` → `expenses.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `account_allocations_active_payment`: no único; columnas: payment_id; parcial. SQL: `CREATE INDEX account_allocations_active_payment ON account_payment_allocations(payment_id) WHERE reversed_at_utc IS NULL`
- `account_allocations_invoice`: no único; columnas: invoice_id, payment_id; parcial. SQL: `CREATE INDEX account_allocations_invoice ON account_payment_allocations(invoice_id,payment_id) WHERE invoice_id IS NOT NULL`
- `account_allocations_expense`: no único; columnas: expense_id, payment_id; parcial. SQL: `CREATE INDEX account_allocations_expense ON account_payment_allocations(expense_id,payment_id) WHERE expense_id IS NOT NULL`
- `account_allocations_sale`: no único; columnas: sale_id, payment_id; parcial. SQL: `CREATE INDEX account_allocations_sale ON account_payment_allocations(sale_id,payment_id) WHERE sale_id IS NOT NULL`
- `allocation_reversal_key`: único; columnas: reversal_key; parcial. SQL: `CREATE UNIQUE INDEX allocation_reversal_key ON account_payment_allocations(reversal_key) WHERE reversal_key IS NOT NULL`
- `allocation_active_expense`: único; columnas: payment_id, expense_id; parcial. SQL: `CREATE UNIQUE INDEX allocation_active_expense ON account_payment_allocations(payment_id,expense_id) WHERE expense_id IS NOT NULL AND reversed_at_utc IS NULL`
- `allocation_active_invoice`: único; columnas: payment_id, invoice_id; parcial. SQL: `CREATE UNIQUE INDEX allocation_active_invoice ON account_payment_allocations(payment_id,invoice_id) WHERE invoice_id IS NOT NULL AND reversed_at_utc IS NULL`
- `allocation_active_sale`: único; columnas: payment_id, sale_id; parcial. SQL: `CREATE UNIQUE INDEX allocation_active_sale ON account_payment_allocations(payment_id,sale_id) WHERE sale_id IS NOT NULL AND reversed_at_utc IS NULL`

**Definición efectiva**

```sql
CREATE TABLE "account_payment_allocations" (
 id INTEGER PRIMARY KEY, payment_id TEXT NOT NULL REFERENCES account_payments(id) ON DELETE RESTRICT,
 sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, expense_id TEXT REFERENCES expenses(id) ON DELETE RESTRICT,
 invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
 reversal_key TEXT, reversal_hash TEXT, reversal_reason TEXT, reversed_at_utc TEXT,
 CHECK((sale_id IS NOT NULL)+(invoice_id IS NOT NULL)+(expense_id IS NOT NULL)=1),
 CHECK((reversal_key IS NULL AND reversal_hash IS NULL AND reversal_reason IS NULL AND reversed_at_utc IS NULL)
    OR (reversal_key IS NOT NULL AND reversal_hash IS NOT NULL AND length(reversal_reason) BETWEEN 3 AND 240 AND reversed_at_utc IS NOT NULL))
) STRICT;
```

## account-payments

Nombre SQL: `account_payments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| party_id | TEXT | No | — | — |
| business_date | TEXT | Sí | — | — |
| method | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| note | TEXT | No | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| shift_id | TEXT | No | — | — |
| register_movement_id | TEXT | No | — | — |
| created_at_utc | TEXT | Sí | — | — |
| direction | TEXT | Sí | — | — |
| refund_operation_key | TEXT | No | — | — |
| refund_payload_hash | TEXT | No | — | — |
| refund_business_date | TEXT | No | — | — |
| refund_reason | TEXT | No | — | — |
| refund_actor_user_id | TEXT | No | — | — |
| refund_shift_id | TEXT | No | — | — |
| refund_movement_id | TEXT | No | — | — |
| is_advance | INTEGER | Sí | 0 | — |
| advance_parent_id | TEXT | No | — | — |

**Relaciones**

- `advance_parent_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `refund_movement_id` → `register_movements.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `refund_shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `refund_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `fund_unlinked_payments_date`: no único; columnas: business_date, id; parcial. SQL: `CREATE INDEX fund_unlinked_payments_date ON account_payments(business_date DESC,id DESC) WHERE method<>'CASH'`
- `account_payments_advance_page`: no único; columnas: party_id, direction, created_at_utc, id; parcial. SQL: `CREATE INDEX account_payments_advance_page ON account_payments(party_id,direction,created_at_utc DESC,id DESC) WHERE is_advance=1`
- `account_payments_advance_party`: no único; columnas: party_id, direction, id; parcial. SQL: `CREATE INDEX account_payments_advance_party ON account_payments(party_id,direction,id) WHERE is_advance=1`
- `account_payments_advance_parent`: no único; columnas: advance_parent_id; parcial. SQL: `CREATE INDEX account_payments_advance_parent ON account_payments(advance_parent_id) WHERE advance_parent_id IS NOT NULL`
- `account_payments_refund_key`: único; columnas: refund_operation_key; parcial. SQL: `CREATE UNIQUE INDEX account_payments_refund_key ON account_payments(refund_operation_key) WHERE refund_operation_key IS NOT NULL`
- `account_payments_party_date`: no único; columnas: direction, party_id, business_date, created_at_utc, id; completo. SQL: `CREATE INDEX account_payments_party_date ON account_payments(direction,party_id,business_date DESC,created_at_utc DESC,id)`
- `sqlite_autoindex_account_payments_2`: único; columnas: direction, operation_key; completo.
- `sqlite_autoindex_account_payments_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "account_payments" (
 id TEXT PRIMARY KEY NOT NULL, operation_key TEXT NOT NULL, payload_hash TEXT NOT NULL,
 party_id TEXT REFERENCES parties(id) ON DELETE RESTRICT,
 business_date TEXT NOT NULL, method TEXT NOT NULL CHECK(method IN ('CASH','DEBIT','CREDIT','TRANSFER','OTHER')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999), note TEXT,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, actor_name TEXT NOT NULL,
 shift_id TEXT REFERENCES register_shifts(id) ON DELETE RESTRICT, register_movement_id TEXT,
 created_at_utc TEXT NOT NULL, direction TEXT NOT NULL CHECK(direction IN ('IN','OUT')), refund_operation_key TEXT, refund_payload_hash TEXT, refund_business_date TEXT, refund_reason TEXT, refund_actor_user_id TEXT REFERENCES users(id), refund_shift_id TEXT REFERENCES register_shifts(id), refund_movement_id TEXT REFERENCES register_movements(id), is_advance INTEGER NOT NULL DEFAULT 0 CHECK(is_advance IN (0,1)), advance_parent_id TEXT REFERENCES account_payments(id) ON DELETE RESTRICT,
 UNIQUE(direction,operation_key), CHECK(direction='OUT' OR party_id IS NOT NULL),
 CHECK((method='CASH' AND shift_id IS NOT NULL) OR (method<>'CASH' AND shift_id IS NULL))
) STRICT;
```

## app-settings

Nombre SQL: `app_settings`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| key | TEXT | Sí | — | 1 |
| value_json | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | '' | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_app_settings_1`: único; columnas: key; completo.

**Definición efectiva**

```sql
CREATE TABLE app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value_json TEXT NOT NULL
    , updated_at_utc TEXT NOT NULL DEFAULT '') STRICT;
```

## audit-events

Nombre SQL: `audit_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 2 |
| event_type | TEXT | Sí | 'ACTION' | 1 |
| operation | TEXT | Sí | — | — |
| entity_type | TEXT | No | — | — |
| entity_id | TEXT | No | — | — |
| before_json | TEXT | No | — | — |
| after_json | TEXT | No | — | — |
| reason | TEXT | No | — | — |
| note | TEXT | No | — | — |
| revision | INTEGER | No | — | — |
| shift_id | TEXT | No | — | — |
| sale_id | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |
| obligation_kind | TEXT | No | — | — |
| previous_due_on | TEXT | No | — | — |
| due_on | TEXT | No | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `audit_due_purchase`: no único; columnas: obligation_kind, purchase_id, revision; parcial. SQL: `CREATE INDEX audit_due_purchase ON audit_events(obligation_kind,purchase_id,revision) WHERE event_type='DUE_DATE'`
- `audit_due_sale`: no único; columnas: obligation_kind, sale_id, revision; parcial. SQL: `CREATE INDEX audit_due_sale ON audit_events(obligation_kind,sale_id,revision) WHERE event_type='DUE_DATE'`
- `audit_entity`: no único; columnas: event_type, entity_type, entity_id, created_at_utc; completo. SQL: `CREATE INDEX audit_entity ON audit_events(event_type,entity_type,entity_id,created_at_utc)`
- `audit_events_date`: no único; columnas: event_type, created_at_utc, id; completo. SQL: `CREATE INDEX audit_events_date ON audit_events(event_type,created_at_utc,id)`
- `sqlite_autoindex_audit_events_1`: único; columnas: event_type, id; completo.

**Definición efectiva**

```sql
CREATE TABLE "audit_events" (
 id TEXT NOT NULL,event_type TEXT NOT NULL DEFAULT 'ACTION' CHECK(event_type IN ('ACTION','DETAIL','CASH_REVIEW','DUE_DATE')),
 operation TEXT NOT NULL,entity_type TEXT,entity_id TEXT,
 before_json TEXT CHECK(before_json IS NULL OR json_valid(before_json)),after_json TEXT CHECK(after_json IS NULL OR json_valid(after_json)),
 reason TEXT,note TEXT,revision INTEGER,
 shift_id TEXT REFERENCES register_shifts(id),sale_id TEXT REFERENCES sales(id),purchase_id TEXT REFERENCES purchases(id),
 obligation_kind TEXT CHECK(obligation_kind IN ('CUSTOMER','SUPPLIER')),previous_due_on TEXT,due_on TEXT,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,actor_name TEXT NOT NULL,created_at_utc TEXT NOT NULL,
 PRIMARY KEY(event_type,id),
 CHECK(event_type<>'DETAIL' OR (entity_type IS NOT NULL AND entity_id IS NOT NULL AND before_json IS NOT NULL AND after_json IS NOT NULL AND reason IS NOT NULL)),
 CHECK(event_type<>'CASH_REVIEW' OR (shift_id IS NOT NULL AND revision IS NOT NULL AND note IS NOT NULL)),
 CHECK(event_type<>'DUE_DATE' OR (revision IS NOT NULL AND reason IS NOT NULL AND ((obligation_kind='CUSTOMER' AND sale_id IS NOT NULL AND purchase_id IS NULL) OR (obligation_kind='SUPPLIER' AND purchase_id IS NOT NULL AND sale_id IS NULL))))
) STRICT;
```

## auth-attempts

Nombre SQL: `auth_attempts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| username | TEXT | Sí | — | 1 |
| failures | INTEGER | Sí | — | — |
| blocked_until_ms | INTEGER | Sí | — | — |
| updated_at_ms | INTEGER | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_auth_attempts_1`: único; columnas: username; completo.

**Definición efectiva**

```sql
CREATE TABLE auth_attempts (username TEXT PRIMARY KEY NOT NULL,failures INTEGER NOT NULL,blocked_until_ms INTEGER NOT NULL,updated_at_ms INTEGER NOT NULL) STRICT;
```

## auth-sessions

Nombre SQL: `auth_sessions`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| token_hash | TEXT | Sí | — | 1 |
| user_id | TEXT | Sí | — | — |
| user_revision | INTEGER | Sí | — | — |
| expires_at_ms | INTEGER | Sí | — | — |
| last_seen_ms | INTEGER | Sí | 0 | — |
| terminal_id | TEXT | No | — | — |

**Relaciones**

- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `auth_sessions_user`: no único; columnas: user_id; completo. SQL: `CREATE INDEX auth_sessions_user ON auth_sessions(user_id)`
- `sqlite_autoindex_auth_sessions_1`: único; columnas: token_hash; completo.

**Definición efectiva**

```sql
CREATE TABLE auth_sessions (token_hash TEXT PRIMARY KEY NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,user_revision INTEGER NOT NULL,expires_at_ms INTEGER NOT NULL, last_seen_ms INTEGER NOT NULL DEFAULT 0, terminal_id TEXT REFERENCES terminals(id)) STRICT;
```

## barcode-sequences

Nombre SQL: `barcode_sequences`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| namespace | TEXT | Sí | — | 1 |
| next_value | INTEGER | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_barcode_sequences_1`: único; columnas: namespace; completo.

**Definición efectiva**

```sql
CREATE TABLE barcode_sequences (
  namespace TEXT PRIMARY KEY NOT NULL,
  next_value INTEGER NOT NULL CHECK(next_value BETWEEN 1 AND 999999999)
) STRICT;
```

## business-features

Nombre SQL: `business_features`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| feature_key | TEXT | Sí | — | 1 |
| enabled | INTEGER | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| mode | TEXT | Sí | 'OFF' | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_business_features_1`: único; columnas: feature_key; completo.

**Definición efectiva**

```sql
CREATE TABLE business_features (
  feature_key TEXT PRIMARY KEY NOT NULL,
  enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
  updated_at_utc TEXT NOT NULL
, mode TEXT NOT NULL DEFAULT 'OFF' CHECK(mode IN ('ACTIVE','CLOSING','OFF'))) STRICT;
```

## business-settings

Nombre SQL: `business_settings`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| business_name | TEXT | Sí | — | — |
| currency | TEXT | Sí | — | — |
| payment_methods_json | TEXT | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| features_revision | INTEGER | Sí | 1 | — |
| margin_basis_points | INTEGER | Sí | 2000 | — |
| stale_days | INTEGER | Sí | 60 | — |
| commercial_revision | INTEGER | Sí | 1 | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

Sin índices adicionales.

**Definición efectiva**

```sql
CREATE TABLE business_settings (
 id INTEGER PRIMARY KEY CHECK(id=1), business_name TEXT NOT NULL, currency TEXT NOT NULL CHECK(currency='ARS'),
 payment_methods_json TEXT NOT NULL CHECK(json_valid(payment_methods_json)), revision INTEGER NOT NULL CHECK(revision>0),
 updated_at_utc TEXT NOT NULL
, features_revision INTEGER NOT NULL DEFAULT 1 CHECK(features_revision>0), margin_basis_points INTEGER NOT NULL DEFAULT 2000, stale_days INTEGER NOT NULL DEFAULT 60, commercial_revision INTEGER NOT NULL DEFAULT 1) STRICT;
```

## business-units

Nombre SQL: `business_units`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| secondary | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_business_units_2`: único; columnas: secondary; completo.
- `sqlite_autoindex_business_units_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE business_units (
 id TEXT PRIMARY KEY NOT NULL,
 name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 100),
 secondary INTEGER NOT NULL UNIQUE CHECK(secondary IN (0,1)),
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)
) STRICT;
```

## collection-numbers

Nombre SQL: `collection_numbers`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| number | INTEGER | No | — | 1 |
| payment_id | TEXT | Sí | — | — |

**Relaciones**

- `payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_collection_numbers_1`: único; columnas: payment_id; completo.

**Definición efectiva**

```sql
CREATE TABLE collection_numbers (
  number INTEGER PRIMARY KEY,
  payment_id TEXT NOT NULL UNIQUE REFERENCES account_payments(id) ON DELETE RESTRICT
) STRICT;
```

## commercial-documents

Nombre SQL: `commercial_documents`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| kind | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| customer_id | TEXT | No | — | — |
| valid_until | TEXT | No | — | — |
| conditions | TEXT | No | — | — |
| source_quote_id | TEXT | No | — | — |
| source_version_id | TEXT | No | — | — |
| created_at_utc | TEXT | Sí | — | — |
| actor_id | TEXT | Sí | — | — |
| customer_reference | TEXT | No | — | — |
| is_orc | INTEGER | Sí | 0 | — |
| origin_id | TEXT | No | — | — |
| selling_unit_id | TEXT | No | — | — |

**Relaciones**

- `selling_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `origin_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `actor_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `source_version_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `source_quote_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `customer_id` → `parties.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `commercial_kind_page`: no único; columnas: kind, is_orc, created_at_utc, id; completo. SQL: `CREATE INDEX commercial_kind_page ON commercial_documents(kind,is_orc,created_at_utc DESC,id DESC)`
- `commercial_origin`: no único; columnas: origin_id; completo. SQL: `CREATE INDEX commercial_origin ON commercial_documents(origin_id)`
- `commercial_customer_reference`: único; columnas: customer_id, customer_reference; parcial. SQL: `CREATE UNIQUE INDEX commercial_customer_reference
      ON commercial_documents(customer_id, customer_reference COLLATE NOCASE)
      WHERE customer_reference IS NOT NULL`
- `commercial_documents_listing`: no único; columnas: kind, created_at_utc, id; completo. SQL: `CREATE INDEX commercial_documents_listing ON commercial_documents(kind,created_at_utc DESC,id DESC)`
- `sqlite_autoindex_commercial_documents_3`: único; columnas: source_quote_id; completo.
- `sqlite_autoindex_commercial_documents_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_commercial_documents_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE commercial_documents (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('QUOTE','ORDER')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SENT','ACCEPTED','REJECTED','EXPIRED','CONFIRMED','PARTIAL','FULFILLED','CANCELLED')),
 revision INTEGER NOT NULL DEFAULT 1, operation_key TEXT NOT NULL UNIQUE, payload_hash TEXT NOT NULL,
 customer_id TEXT REFERENCES parties(id), valid_until TEXT, conditions TEXT CHECK(conditions IS NULL OR length(conditions)<=2000), source_quote_id TEXT UNIQUE REFERENCES commercial_documents(id),
 source_version_id TEXT REFERENCES commercial_documents(id),
 created_at_utc TEXT NOT NULL, actor_id TEXT NOT NULL REFERENCES users(id)
, customer_reference TEXT, is_orc INTEGER NOT NULL DEFAULT 0 CHECK(is_orc IN(0,1)), origin_id TEXT REFERENCES commercial_documents(id), selling_unit_id TEXT REFERENCES business_units(id)) STRICT;
```

## commercial-lines

Nombre SQL: `commercial_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| document_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| product_name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| unit_price_cents | INTEGER | Sí | — | — |
| origin_line_id | TEXT | No | — | — |
| presentation | TEXT | No | — | — |

**Relaciones**

- `origin_line_id` → `commercial_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `document_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `commercial_line_origin`: no único; columnas: origin_line_id; completo. SQL: `CREATE INDEX commercial_line_origin ON commercial_lines(origin_line_id)`
- `commercial_lines_product`: no único; columnas: product_id, id; completo. SQL: `CREATE INDEX commercial_lines_product ON commercial_lines(product_id,id)`
- `commercial_lines_document`: no único; columnas: document_id, position; completo. SQL: `CREATE INDEX commercial_lines_document ON commercial_lines(document_id,position)`
- `sqlite_autoindex_commercial_lines_2`: único; columnas: document_id, position; completo.
- `sqlite_autoindex_commercial_lines_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE commercial_lines (
 id TEXT PRIMARY KEY, document_id TEXT NOT NULL REFERENCES commercial_documents(id), position INTEGER NOT NULL,
 product_id TEXT NOT NULL REFERENCES products(id), product_name TEXT NOT NULL, unit TEXT NOT NULL,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0), unit_price_cents INTEGER NOT NULL CHECK(unit_price_cents>=0), origin_line_id TEXT REFERENCES commercial_lines(id), presentation TEXT,
 UNIQUE(document_id,position)
) STRICT;
```

## commercial-plan

Nombre SQL: `commercial_plan`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| plan | TEXT | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

Sin índices adicionales.

**Definición efectiva**

```sql
CREATE TABLE commercial_plan (
  id INTEGER PRIMARY KEY CHECK(id=1),
  plan TEXT NOT NULL CHECK(plan IN ('LEGACY','NEGRA','NACAR','DORADA')),
  revision INTEGER NOT NULL CHECK(revision>0),
  updated_at_utc TEXT NOT NULL
) STRICT;
```

## commercial-price-events

Nombre SQL: `commercial_price_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| product_id | TEXT | Sí | — | — |
| before_cents | INTEGER | Sí | — | — |
| after_cents | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `commercial_events_product_time`: no único; columnas: product_id, created_at_utc; completo. SQL: `CREATE INDEX commercial_events_product_time ON commercial_price_events(product_id,created_at_utc DESC)`
- `commercial_events_product_version`: no único; columnas: product_id, id; completo. SQL: `CREATE INDEX commercial_events_product_version ON commercial_price_events(product_id,id DESC)`

**Definición efectiva**

```sql
CREATE TABLE commercial_price_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT, product_id TEXT NOT NULL REFERENCES products(id),
 before_cents INTEGER NOT NULL, after_cents INTEGER NOT NULL, created_at_utc TEXT NOT NULL
) STRICT;
```

## commercial-price-reviews

Nombre SQL: `commercial_price_reviews`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| price_cents | INTEGER | Sí | — | — |
| price_version | INTEGER | Sí | — | — |
| cost_revision | INTEGER | No | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `commercial_reviews_product`: no único; columnas: product_id, created_at_utc, id; completo. SQL: `CREATE INDEX commercial_reviews_product ON commercial_price_reviews(product_id,created_at_utc DESC,id)`
- `sqlite_autoindex_commercial_price_reviews_2`: único; columnas: operation_key, product_id; completo.
- `sqlite_autoindex_commercial_price_reviews_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE commercial_price_reviews (
 id TEXT PRIMARY KEY, operation_key TEXT NOT NULL, product_id TEXT NOT NULL REFERENCES products(id),
 price_cents INTEGER NOT NULL, price_version INTEGER NOT NULL, cost_revision INTEGER, actor_user_id TEXT NOT NULL REFERENCES users(id),
 actor_name TEXT NOT NULL, created_at_utc TEXT NOT NULL, UNIQUE(operation_key,product_id)
) STRICT;
```

## control-count-lines

Nombre SQL: `control_count_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| session_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | 2 |
| counted_base | INTEGER | No | — | — |
| observed_base | INTEGER | No | — | — |
| stock_revision | INTEGER | No | — | — |
| product_revision | INTEGER | No | — | — |
| counted_at_utc | TEXT | No | — | — |
| applied_at_utc | TEXT | No | — | — |
| lot_counts_json | TEXT | No | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `session_id` → `control_count_sessions.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_control_count_lines_1`: único; columnas: session_id, product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE control_count_lines (
 session_id TEXT NOT NULL REFERENCES control_count_sessions(id), product_id TEXT NOT NULL REFERENCES products(id),
 counted_base INTEGER CHECK(counted_base IS NULL OR counted_base BETWEEN 0 AND 1000000000), observed_base INTEGER,
 stock_revision INTEGER, product_revision INTEGER, counted_at_utc TEXT, applied_at_utc TEXT,
 lot_counts_json TEXT CHECK(lot_counts_json IS NULL OR json_valid(lot_counts_json)),
 PRIMARY KEY(session_id,product_id)
) STRICT;
```

## control-count-sessions

Nombre SQL: `control_count_sessions`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| location_id | TEXT | Sí | — | — |
| category_id | TEXT | No | — | — |
| revision | INTEGER | Sí | 1 | — |
| status | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `control_counts_location_date`: no único; columnas: location_id, updated_at_utc; completo. SQL: `CREATE INDEX control_counts_location_date ON control_count_sessions(location_id,updated_at_utc DESC)`
- `sqlite_autoindex_control_count_sessions_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE control_count_sessions (
 id TEXT PRIMARY KEY NOT NULL, location_id TEXT NOT NULL REFERENCES locations(id), category_id TEXT,
 revision INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL CHECK(status IN ('DRAFT','APPLIED')),
 actor_user_id TEXT NOT NULL REFERENCES users(id), actor_name TEXT NOT NULL, created_at_utc TEXT NOT NULL, updated_at_utc TEXT NOT NULL
) STRICT;
```

## delivery-notes

Nombre SQL: `delivery_notes`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| kind | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |
| transfer_id | TEXT | No | — | — |
| supersedes_id | TEXT | No | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| snapshot_json | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |
| created_at_utc | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| delivered_at_utc | TEXT | No | — | — |
| delivered_by | TEXT | No | — | — |
| delivered_by_name | TEXT | No | — | — |
| delivery_reason | TEXT | No | — | — |
| delivery_key | TEXT | No | — | — |
| delivery_hash | TEXT | No | — | — |
| cancelled_at_utc | TEXT | No | — | — |
| cancelled_by | TEXT | No | — | — |
| cancelled_by_name | TEXT | No | — | — |
| cancel_reason | TEXT | No | — | — |
| cancel_key | TEXT | No | — | — |
| cancel_hash | TEXT | No | — | — |

**Relaciones**

- `cancelled_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `delivered_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supersedes_id` → `delivery_notes.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_id` → `stock_transfers.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `delivery_notes_transfer_active`: único; columnas: transfer_id; parcial. SQL: `CREATE UNIQUE INDEX delivery_notes_transfer_active ON delivery_notes(transfer_id) WHERE status<>'CANCELLED'`
- `delivery_notes_purchase_active`: único; columnas: purchase_id; parcial. SQL: `CREATE UNIQUE INDEX delivery_notes_purchase_active ON delivery_notes(purchase_id) WHERE status<>'CANCELLED'`
- `delivery_notes_sale_active`: único; columnas: sale_id; parcial. SQL: `CREATE UNIQUE INDEX delivery_notes_sale_active ON delivery_notes(sale_id) WHERE status<>'CANCELLED'`
- `delivery_notes_status_number`: no único; columnas: status, number; completo. SQL: `CREATE INDEX delivery_notes_status_number ON delivery_notes(status,number DESC)`
- `delivery_notes_kind_number`: no único; columnas: kind, number; completo. SQL: `CREATE INDEX delivery_notes_kind_number ON delivery_notes(kind,number DESC)`
- `sqlite_autoindex_delivery_notes_6`: único; columnas: cancel_key; completo.
- `sqlite_autoindex_delivery_notes_5`: único; columnas: delivery_key; completo.
- `sqlite_autoindex_delivery_notes_4`: único; columnas: operation_key; completo.
- `sqlite_autoindex_delivery_notes_3`: único; columnas: supersedes_id; completo.
- `sqlite_autoindex_delivery_notes_2`: único; columnas: number; completo.
- `sqlite_autoindex_delivery_notes_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE delivery_notes (
 id TEXT PRIMARY KEY NOT NULL,
 number INTEGER NOT NULL UNIQUE CHECK(number>0),
 kind TEXT NOT NULL CHECK(kind IN ('SALE','PURCHASE','TRANSFER')),
 sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT,
 purchase_id TEXT REFERENCES purchases(id) ON DELETE RESTRICT,
 transfer_id TEXT REFERENCES stock_transfers(id) ON DELETE RESTRICT,
 supersedes_id TEXT UNIQUE REFERENCES delivery_notes(id) ON DELETE RESTRICT,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json)),
 status TEXT NOT NULL CHECK(status IN ('ISSUED','DELIVERED','CANCELLED')),
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 created_at_utc TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 actor_name TEXT NOT NULL,
 delivered_at_utc TEXT,
 delivered_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
 delivered_by_name TEXT,
 delivery_reason TEXT,
 delivery_key TEXT UNIQUE,
 delivery_hash TEXT,
 cancelled_at_utc TEXT,
 cancelled_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
 cancelled_by_name TEXT,
 cancel_reason TEXT,
 cancel_key TEXT UNIQUE,
 cancel_hash TEXT,
 CHECK((kind='SALE' AND sale_id IS NOT NULL AND purchase_id IS NULL AND transfer_id IS NULL)
 OR (kind='PURCHASE' AND purchase_id IS NOT NULL AND sale_id IS NULL AND transfer_id IS NULL)
 OR (kind='TRANSFER' AND transfer_id IS NOT NULL AND sale_id IS NULL AND purchase_id IS NULL)),
 CHECK((status='ISSUED' AND delivered_at_utc IS NULL AND cancelled_at_utc IS NULL)
 OR (status='DELIVERED' AND delivered_at_utc IS NOT NULL AND delivered_by IS NOT NULL AND cancelled_at_utc IS NULL)
 OR (status='CANCELLED' AND cancelled_at_utc IS NOT NULL AND cancelled_by IS NOT NULL AND cancel_reason IS NOT NULL))
) STRICT;
```

## drafts

Nombre SQL: `drafts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| document_type | TEXT | Sí | — | 1 |
| id | TEXT | Sí | — | 2 |
| owner_user_id | TEXT | No | — | — |
| terminal_id | TEXT | No | — | — |
| revision | INTEGER | Sí | — | — |
| body_json | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: SET NULL.
- `owner_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_drafts_2`: único; columnas: document_type, owner_user_id; completo.
- `sqlite_autoindex_drafts_1`: único; columnas: document_type, id; completo.

**Definición efectiva**

```sql
CREATE TABLE drafts (
 document_type TEXT NOT NULL CHECK(document_type IN ('SALE','PURCHASE')),id TEXT NOT NULL,
 owner_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,terminal_id TEXT REFERENCES terminals(id) ON DELETE SET NULL,
 revision INTEGER NOT NULL CHECK(revision>0),body_json TEXT NOT NULL CHECK(json_valid(body_json)),updated_at_utc TEXT NOT NULL,
 PRIMARY KEY(document_type,id),UNIQUE(document_type,owner_user_id),CHECK(document_type='SALE' OR (owner_user_id IS NOT NULL AND owner_user_id=id))
) STRICT;
```

## expenses

Nombre SQL: `expenses`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| category | TEXT | Sí | — | — |
| description | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |
| party_id | TEXT | No | — | — |
| reference | TEXT | No | — | — |
| status | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| reversed_at_utc | TEXT | No | — | — |
| reverse_reason | TEXT | No | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |
| location_id | TEXT | No | — | — |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `expenses_location_date`: no único; columnas: location_id, business_date; parcial. SQL: `CREATE INDEX expenses_location_date ON expenses(location_id,business_date) WHERE status='POSTED'`
- `expenses_due`: no único; columnas: status, due_on, id; completo. SQL: `CREATE INDEX expenses_due ON expenses(status,due_on,id)`
- `expenses_date_status`: no único; columnas: business_date, status, id; completo. SQL: `CREATE INDEX expenses_date_status ON expenses(business_date,status,id)`
- `sqlite_autoindex_expenses_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_expenses_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE expenses (
  id TEXT PRIMARY KEY NOT NULL,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  business_date TEXT NOT NULL,
  category TEXT NOT NULL CHECK(length(category) BETWEEN 1 AND 100),
  description TEXT NOT NULL CHECK(length(description) BETWEEN 1 AND 240),
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  balance_cents INTEGER NOT NULL CHECK(balance_cents BETWEEN 0 AND amount_cents),
  party_id TEXT REFERENCES parties(id) ON DELETE RESTRICT,
  reference TEXT,
  status TEXT NOT NULL CHECK(status IN ('POSTED','REVERSED')),
  revision INTEGER NOT NULL DEFAULT 1,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL,
  reversed_at_utc TEXT,
  reverse_reason TEXT, due_on TEXT, due_revision INTEGER NOT NULL DEFAULT 1 CHECK(due_revision>0), location_id TEXT REFERENCES locations(id),
  CHECK((status='POSTED' AND reversed_at_utc IS NULL AND reverse_reason IS NULL) OR
        (status='REVERSED' AND reversed_at_utc IS NOT NULL AND reverse_reason IS NOT NULL))
) STRICT;
```

## fiscal-invoices

Nombre SQL: `fiscal_invoices`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| unit_id | TEXT | Sí | — | — |
| source_id | TEXT | Sí | — | — |
| environment | TEXT | Sí | — | — |
| cuit | TEXT | Sí | — | — |
| point | INTEGER | Sí | — | — |
| type | INTEGER | Sí | — | — |
| number | INTEGER | No | — | — |
| payload | TEXT | Sí | — | — |
| state | TEXT | Sí | — | — |
| cae | TEXT | No | — | — |
| expires | TEXT | No | — | — |
| message | TEXT | No | — | — |
| actor_id | TEXT | Sí | — | — |

**Relaciones**

- `actor_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `source_id` → `sales.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `fiscal_unit_issue_date`: no único; columnas: unit_id, (expresión); completo. SQL: `CREATE INDEX fiscal_unit_issue_date ON fiscal_invoices(unit_id,json_extract(payload,'$.date'))`
- `fiscal_pending_series`: único; columnas: environment, cuit, point, type; parcial. SQL: `CREATE UNIQUE INDEX fiscal_pending_series ON fiscal_invoices(environment,cuit,point,type) WHERE state='PENDIENTE'`
- `sqlite_autoindex_fiscal_invoices_3`: único; columnas: environment, cuit, point, type, number; completo.
- `sqlite_autoindex_fiscal_invoices_2`: único; columnas: source_id, environment; completo.
- `sqlite_autoindex_fiscal_invoices_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE fiscal_invoices(
 id TEXT PRIMARY KEY,unit_id TEXT NOT NULL REFERENCES business_units(id),source_id TEXT NOT NULL REFERENCES sales(id),
 environment TEXT NOT NULL, cuit TEXT NOT NULL,point INTEGER NOT NULL,type INTEGER NOT NULL,number INTEGER,
 payload TEXT NOT NULL CHECK(json_valid(payload)),state TEXT NOT NULL CHECK(state IN('BORRADOR','PENDIENTE','AUTORIZADA','RECHAZADA')),
 cae TEXT, expires TEXT,message TEXT,actor_id TEXT NOT NULL REFERENCES users(id),
 UNIQUE(source_id,environment), UNIQUE(environment,cuit,point,type,number)
) STRICT;
```

## fiscal-profiles

Nombre SQL: `fiscal_profiles`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| unit_id | TEXT | Sí | — | 1 |
| config | TEXT | Sí | — | — |

**Relaciones**

- `unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_fiscal_profiles_1`: único; columnas: unit_id; completo.

**Definición efectiva**

```sql
CREATE TABLE fiscal_profiles(unit_id TEXT PRIMARY KEY REFERENCES business_units(id), config TEXT NOT NULL CHECK(json_valid(config))) STRICT;
```

## fund-accounts

Nombre SQL: `fund_accounts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| active | INTEGER | Sí | 1 | — |
| opening_date | TEXT | Sí | — | — |
| opening_cents | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_fund_accounts_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE fund_accounts (
  id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  opening_date TEXT NOT NULL, opening_cents INTEGER NOT NULL CHECK(opening_cents>=0),
  created_at_utc TEXT NOT NULL, actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT
) STRICT;
```

## fund-movements

Nombre SQL: `fund_movements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| account_id | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| reconcile_reference | TEXT | No | — | — |
| reconcile_date | TEXT | No | — | — |
| reconcile_revision | INTEGER | Sí | 0 | — |
| reason | TEXT | No | — | — |
| expense_id | TEXT | No | — | — |
| account_payment_id | TEXT | No | — | — |
| sale_payment_id | TEXT | No | — | — |
| sale_void_payment_id | TEXT | No | — | — |
| register_movement_id | TEXT | No | — | — |
| reverses_id | TEXT | No | — | — |

**Relaciones**

- `reverses_id` → `fund_movements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `register_movement_id` → `register_movements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_void_payment_id` → `sale_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_payment_id` → `sale_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `account_payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `expense_id` → `expenses.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `account_id` → `fund_accounts.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `fund_movements_account_date`: no único; columnas: account_id, business_date, id; completo. SQL: `CREATE INDEX fund_movements_account_date ON fund_movements(account_id,business_date DESC,id DESC)`
- `sqlite_autoindex_fund_movements_8`: único; columnas: operation_key, kind; completo.
- `sqlite_autoindex_fund_movements_7`: único; columnas: reverses_id; completo.
- `sqlite_autoindex_fund_movements_6`: único; columnas: register_movement_id; completo.
- `sqlite_autoindex_fund_movements_5`: único; columnas: sale_void_payment_id; completo.
- `sqlite_autoindex_fund_movements_4`: único; columnas: sale_payment_id; completo.
- `sqlite_autoindex_fund_movements_3`: único; columnas: account_payment_id; completo.
- `sqlite_autoindex_fund_movements_2`: único; columnas: expense_id; completo.
- `sqlite_autoindex_fund_movements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE fund_movements (
  id TEXT PRIMARY KEY NOT NULL, account_id TEXT NOT NULL REFERENCES fund_accounts(id) ON DELETE RESTRICT,
  operation_key TEXT NOT NULL, payload_hash TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('OPENING','TRANSFER_IN','TRANSFER_OUT','MANUAL_IN','MANUAL_OUT','REFUND_IN')),
  amount_cents INTEGER NOT NULL CHECK(amount_cents>=0), business_date TEXT NOT NULL,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, created_at_utc TEXT NOT NULL,
  reconcile_reference TEXT, reconcile_date TEXT, reconcile_revision INTEGER NOT NULL DEFAULT 0, reason TEXT,
  expense_id TEXT UNIQUE REFERENCES expenses(id) ON DELETE RESTRICT,
  account_payment_id TEXT UNIQUE REFERENCES account_payments(id) ON DELETE RESTRICT,
  sale_payment_id TEXT UNIQUE REFERENCES sale_payments(id) ON DELETE RESTRICT,
  sale_void_payment_id TEXT UNIQUE REFERENCES sale_payments(id) ON DELETE RESTRICT,
  register_movement_id TEXT UNIQUE REFERENCES register_movements(id) ON DELETE RESTRICT,
  reverses_id TEXT UNIQUE REFERENCES fund_movements(id) ON DELETE RESTRICT,
  CHECK((kind='REFUND_IN')=(reverses_id IS NOT NULL)),
  CHECK(expense_id IS NULL OR kind='MANUAL_OUT'),
  CHECK((reconcile_reference IS NULL AND reconcile_date IS NULL) OR (reconcile_reference IS NOT NULL AND reconcile_date IS NOT NULL)),
  UNIQUE(operation_key,kind)
) STRICT;
```

## import-batches

Nombre SQL: `import_batches`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| source_name | TEXT | Sí | — | — |
| source_hash | TEXT | Sí | — | — |
| preview_token | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| rows_applied | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| opening_total_rows | INTEGER | No | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_import_batches_4`: único; columnas: operation_key; completo.
- `sqlite_autoindex_import_batches_3`: único; columnas: preview_token; completo.
- `sqlite_autoindex_import_batches_2`: único; columnas: source_hash; completo.
- `sqlite_autoindex_import_batches_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE import_batches (
  id TEXT PRIMARY KEY NOT NULL,
  source_name TEXT NOT NULL,
  source_hash TEXT UNIQUE NOT NULL,
  preview_token TEXT UNIQUE NOT NULL,
  operation_key TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL CHECK(status='APPLIED'),
  rows_applied INTEGER NOT NULL CHECK(rows_applied>0),
  created_at_utc TEXT NOT NULL
, opening_total_rows INTEGER
  CHECK(opening_total_rows IS NULL OR (opening_total_rows > 0 AND rows_applied <= opening_total_rows))) STRICT;
```

## installment-adjustments

Nombre SQL: `installment_adjustments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| installment_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `installment_id` → `obligation_installments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `installment_adjustments_item`: no único; columnas: installment_id, id; completo. SQL: `CREATE INDEX installment_adjustments_item ON installment_adjustments(installment_id,id)`
- `sqlite_autoindex_installment_adjustments_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE installment_adjustments (
 id TEXT PRIMARY KEY NOT NULL,
 installment_id TEXT NOT NULL REFERENCES obligation_installments(id) ON DELETE RESTRICT,
 kind TEXT NOT NULL CHECK(kind IN ('SALE_RETURN','SALE_VOID','INVOICE_VOID')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 created_at_utc TEXT NOT NULL
) STRICT;
```

## installment-allocations

Nombre SQL: `installment_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| allocation_id | INTEGER | Sí | — | 1 |
| installment_id | TEXT | Sí | — | 2 |
| amount_cents | INTEGER | Sí | — | — |
| reversed_at_utc | TEXT | No | — | — |

**Relaciones**

- `installment_id` → `obligation_installments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `allocation_id` → `account_payment_allocations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `installment_allocations_installment`: no único; columnas: installment_id, allocation_id; completo. SQL: `CREATE INDEX installment_allocations_installment ON installment_allocations(installment_id,allocation_id)`
- `sqlite_autoindex_installment_allocations_1`: único; columnas: allocation_id, installment_id; completo.

**Definición efectiva**

```sql
CREATE TABLE installment_allocations (
  allocation_id INTEGER NOT NULL REFERENCES account_payment_allocations(id) ON DELETE RESTRICT,
  installment_id TEXT NOT NULL REFERENCES obligation_installments(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  reversed_at_utc TEXT,
  PRIMARY KEY(allocation_id,installment_id)
) STRICT;
```

## installment-credit-allocations

Nombre SQL: `installment_credit_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | INTEGER | No | — | 1 |
| installment_id | TEXT | Sí | — | — |
| opening_credit_id | TEXT | No | — | — |
| return_settlement_id | TEXT | No | — | — |
| return_credit_application_id | TEXT | No | — | — |
| amount_cents | INTEGER | Sí | — | — |
| reversed_at_utc | TEXT | No | — | — |

**Relaciones**

- `return_credit_application_id` → `supplier_return_credit_applications.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_settlement_id` → `supplier_return_settlements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `opening_credit_id` → `opening_credit_allocations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `installment_id` → `obligation_installments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `installment_credit_allocations_installment`: no único; columnas: installment_id, id; completo. SQL: `CREATE INDEX installment_credit_allocations_installment ON installment_credit_allocations(installment_id,id)`
- `installment_return_credit_unique`: único; columnas: return_credit_application_id, installment_id; parcial. SQL: `CREATE UNIQUE INDEX installment_return_credit_unique ON installment_credit_allocations(return_credit_application_id,installment_id) WHERE return_credit_application_id IS NOT NULL`
- `installment_return_settlement_unique`: único; columnas: return_settlement_id, installment_id; parcial. SQL: `CREATE UNIQUE INDEX installment_return_settlement_unique ON installment_credit_allocations(return_settlement_id,installment_id) WHERE return_settlement_id IS NOT NULL`
- `installment_opening_credit_unique`: único; columnas: opening_credit_id, installment_id; parcial. SQL: `CREATE UNIQUE INDEX installment_opening_credit_unique ON installment_credit_allocations(opening_credit_id,installment_id) WHERE opening_credit_id IS NOT NULL`

**Definición efectiva**

```sql
CREATE TABLE installment_credit_allocations (
 id INTEGER PRIMARY KEY,
 installment_id TEXT NOT NULL REFERENCES obligation_installments(id) ON DELETE RESTRICT,
 opening_credit_id TEXT REFERENCES opening_credit_allocations(id) ON DELETE RESTRICT,
 return_settlement_id TEXT REFERENCES supplier_return_settlements(id) ON DELETE RESTRICT,
 return_credit_application_id TEXT REFERENCES supplier_return_credit_applications(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
 reversed_at_utc TEXT,
 CHECK((opening_credit_id IS NOT NULL)+(return_settlement_id IS NOT NULL)+(return_credit_application_id IS NOT NULL)=1)
) STRICT;
```

## internal-notes

Nombre SQL: `internal_notes`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| number | INTEGER | No | — | 1 |
| kind | TEXT | Sí | — | — |
| sale_id | TEXT | Sí | — | — |
| order_id | TEXT | Sí | — | — |
| source_unit_id | TEXT | Sí | — | — |
| seller_id | TEXT | Sí | — | — |
| source_name | TEXT | Sí | — | — |
| seller_name | TEXT | Sí | — | — |
| location_name | TEXT | Sí | — | — |

**Relaciones**

- `seller_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `source_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `order_id` → `commercial_documents.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_internal_notes_1`: único; columnas: sale_id, kind; completo.

**Definición efectiva**

```sql
CREATE TABLE internal_notes (
 number INTEGER PRIMARY KEY,
 kind TEXT NOT NULL CHECK(kind IN ('REM','REE','RDT')),
 sale_id TEXT NOT NULL REFERENCES sales(id),
 order_id TEXT NOT NULL REFERENCES commercial_documents(id),
 source_unit_id TEXT NOT NULL REFERENCES business_units(id),
 seller_id TEXT NOT NULL REFERENCES business_units(id),
 source_name TEXT NOT NULL, seller_name TEXT NOT NULL,
 location_name TEXT NOT NULL,
 UNIQUE(sale_id,kind), CHECK(source_unit_id<>seller_id)
) STRICT;
```

## inventory-balances

Nombre SQL: `inventory_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| product_id | TEXT | Sí | — | 1 |
| quantity_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_inventory_balances_1`: único; columnas: product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE inventory_balances (
  product_id TEXT PRIMARY KEY NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN -1000000000 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision >= 1)
) STRICT;
```

## inventory-lots

Nombre SQL: `inventory_lots`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| code | TEXT | Sí | — | — |
| expires_on | TEXT | No | — | — |
| status | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `inventory_lots_fefo`: no único; columnas: product_id, status, expires_on, created_at_utc, id; completo. SQL: `CREATE INDEX inventory_lots_fefo ON inventory_lots(product_id,status,expires_on,created_at_utc,id)`
- `sqlite_autoindex_inventory_lots_2`: único; columnas: product_id, code; completo.
- `sqlite_autoindex_inventory_lots_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE inventory_lots (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  code TEXT NOT NULL,
  expires_on TEXT,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','BLOCKED')),
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN 0 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision>0),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL,
  UNIQUE(product_id,code)
) STRICT;
```

## invoice-receipt-allocations

Nombre SQL: `invoice_receipt_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| invoice_line_id | TEXT | Sí | — | — |
| purchase_item_id | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |

**Relaciones**

- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_line_id` → `supplier_invoice_lines.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `invoice_receipt_by_receipt`: no único; columnas: purchase_item_id; completo. SQL: `CREATE INDEX invoice_receipt_by_receipt ON invoice_receipt_allocations(purchase_item_id)`
- `invoice_receipt_by_invoice`: no único; columnas: invoice_line_id; completo. SQL: `CREATE INDEX invoice_receipt_by_invoice ON invoice_receipt_allocations(invoice_line_id)`
- `sqlite_autoindex_invoice_receipt_allocations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE invoice_receipt_allocations (
 id TEXT PRIMARY KEY NOT NULL,
 invoice_line_id TEXT NOT NULL REFERENCES supplier_invoice_lines(id) ON DELETE RESTRICT,
 purchase_item_id TEXT NOT NULL REFERENCES purchase_items(id) ON DELETE RESTRICT,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>=0)
) STRICT;
```

## location-inventory-balances

Nombre SQL: `location_inventory_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| location_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | 2 |
| quantity_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `location_balances_location_quantity`: no único; columnas: location_id, quantity_base, product_id; completo. SQL: `CREATE INDEX location_balances_location_quantity ON location_inventory_balances(location_id,quantity_base,product_id)`
- `location_balances_product`: no único; columnas: product_id, location_id; completo. SQL: `CREATE INDEX location_balances_product ON location_inventory_balances(product_id,location_id)`
- `sqlite_autoindex_location_inventory_balances_1`: único; columnas: location_id, product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE location_inventory_balances (
  location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN -1000000000 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision>0),
  PRIMARY KEY(location_id,product_id)
) STRICT;
```

## location-lot-balances

Nombre SQL: `location_lot_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| location_id | TEXT | Sí | — | 1 |
| lot_id | TEXT | Sí | — | 2 |
| quantity_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_location_lot_balances_1`: único; columnas: location_id, lot_id; completo.

**Definición efectiva**

```sql
CREATE TABLE location_lot_balances (
  location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  lot_id TEXT NOT NULL REFERENCES inventory_lots(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN 0 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision>0),
  PRIMARY KEY(location_id,lot_id)
) STRICT;
```

## locations

Nombre SQL: `locations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| code | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| is_default | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| calendar_revision | INTEGER | No | — | — |
| weekdays_json | TEXT | No | — | — |
| closed_dates_json | TEXT | No | — | — |
| kind | TEXT | Sí | 'STORE' | — |
| requests_enabled | INTEGER | Sí | 0 | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `one_default_location`: único; columnas: is_default; parcial. SQL: `CREATE UNIQUE INDEX one_default_location ON locations(is_default) WHERE is_default=1`
- `sqlite_autoindex_locations_3`: único; columnas: code; completo.
- `sqlite_autoindex_locations_2`: único; columnas: name; completo.
- `sqlite_autoindex_locations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE locations (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  code TEXT NOT NULL COLLATE NOCASE UNIQUE,
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  is_default INTEGER NOT NULL CHECK(is_default IN (0,1)),
  revision INTEGER NOT NULL CHECK(revision>0),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL
, calendar_revision INTEGER CHECK(calendar_revision>0), weekdays_json TEXT CHECK(weekdays_json IS NULL OR json_valid(weekdays_json)), closed_dates_json TEXT CHECK(closed_dates_json IS NULL OR json_valid(closed_dates_json)), kind TEXT NOT NULL DEFAULT 'STORE' CHECK(kind IN ('STORE','WAREHOUSE')), requests_enabled INTEGER NOT NULL DEFAULT 0 CHECK(requests_enabled IN (0,1))) STRICT;
```

## lot-movements

Nombre SQL: `lot_movements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sequence | INTEGER | No | — | 1 |
| id | TEXT | Sí | — | — |
| lot_id | TEXT | Sí | — | — |
| delta_base | INTEGER | Sí | — | — |
| balance_after_base | INTEGER | Sí | — | — |
| kind | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| sale_item_id | TEXT | No | — | — |
| purchase_item_id | TEXT | No | — | — |
| return_item_id | TEXT | No | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| operation_scope | TEXT | Sí | 'LOTS' | — |
| location_id | TEXT | No | — | — |

**Relaciones**

- `operation_scope` → `operation_results.scope`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `operation_key` → `operation_results.operation_key`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `lot_movements_purchase_item`: no único; columnas: purchase_item_id, sequence; parcial. SQL: `CREATE INDEX lot_movements_purchase_item ON lot_movements(purchase_item_id,sequence) WHERE purchase_item_id IS NOT NULL`
- `lot_movements_trace_location`: no único; columnas: lot_id, location_id, created_at_utc, sequence; completo. SQL: `CREATE INDEX lot_movements_trace_location ON lot_movements(lot_id,location_id,created_at_utc,sequence)`
- `lot_movements_sale_item`: no único; columnas: sale_item_id, sequence; completo. SQL: `CREATE INDEX lot_movements_sale_item ON lot_movements(sale_item_id,sequence)`
- `lot_movements_lot_sequence`: no único; columnas: lot_id, sequence; completo. SQL: `CREATE INDEX lot_movements_lot_sequence ON lot_movements(lot_id,sequence DESC)`
- `sqlite_autoindex_lot_movements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "lot_movements" (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  lot_id TEXT NOT NULL REFERENCES inventory_lots(id) ON DELETE RESTRICT,
  delta_base INTEGER NOT NULL CHECK(delta_base!=0),
  balance_after_base INTEGER NOT NULL CHECK(balance_after_base BETWEEN 0 AND 1000000000),
  kind TEXT NOT NULL CHECK(kind IN ('RECEIPT','SALE','RETURN','VOID','WASTE','ADJUSTMENT')),
  reason TEXT NOT NULL,
  operation_key TEXT NOT NULL ,
  sale_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT,
  purchase_item_id TEXT REFERENCES purchase_items(id) ON DELETE RESTRICT,
  return_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL
,operation_scope TEXT NOT NULL DEFAULT 'LOTS' CHECK(operation_scope='LOTS'), location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT,FOREIGN KEY(operation_scope,operation_key) REFERENCES operation_results(scope,operation_key) ON DELETE RESTRICT) STRICT;
```

## notification-reads

Nombre SQL: `notification_reads`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| user_id | TEXT | Sí | — | 1 |
| notification_key | TEXT | Sí | — | 2 |
| signature | TEXT | Sí | — | — |
| read_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `user_id` → `users.id`; al actualizar: NO ACTION; al borrar: CASCADE.

**Índices**

- `sqlite_autoindex_notification_reads_1`: único; columnas: user_id, notification_key; completo.

**Definición efectiva**

```sql
CREATE TABLE notification_reads (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  notification_key TEXT NOT NULL,
  signature TEXT NOT NULL,
  read_at_utc TEXT NOT NULL,
  PRIMARY KEY(user_id,notification_key)
) STRICT;
```

## obligation-installments

Nombre SQL: `obligation_installments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | No | — | — |
| invoice_id | TEXT | No | — | — |
| expense_id | TEXT | No | — | — |
| position | INTEGER | Sí | — | — |
| due_on | TEXT | Sí | — | — |
| original_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |

**Relaciones**

- `expense_id` → `expenses.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `installments_due`: no único; columnas: due_on, id; parcial. SQL: `CREATE INDEX installments_due ON obligation_installments(due_on,id) WHERE balance_cents > 0`
- `installments_expense_position`: único; columnas: expense_id, position; parcial. SQL: `CREATE UNIQUE INDEX installments_expense_position ON obligation_installments(expense_id,position) WHERE expense_id IS NOT NULL`
- `installments_invoice_position`: único; columnas: invoice_id, position; parcial. SQL: `CREATE UNIQUE INDEX installments_invoice_position ON obligation_installments(invoice_id,position) WHERE invoice_id IS NOT NULL`
- `installments_sale_position`: único; columnas: sale_id, position; parcial. SQL: `CREATE UNIQUE INDEX installments_sale_position ON obligation_installments(sale_id,position) WHERE sale_id IS NOT NULL`
- `sqlite_autoindex_obligation_installments_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE obligation_installments (
  id TEXT PRIMARY KEY NOT NULL,
  sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT,
  invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
  expense_id TEXT REFERENCES expenses(id) ON DELETE RESTRICT,
  position INTEGER NOT NULL CHECK(position > 0),
  due_on TEXT NOT NULL,
  original_cents INTEGER NOT NULL CHECK(original_cents BETWEEN 1 AND 9999999999),
  balance_cents INTEGER NOT NULL CHECK(balance_cents BETWEEN 0 AND original_cents),
  CHECK((sale_id IS NOT NULL)+(invoice_id IS NOT NULL)+(expense_id IS NOT NULL)=1)
) STRICT;
```

## opening-balance-allocations

Nombre SQL: `opening_balance_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| payment_id | TEXT | Sí | — | 1 |
| opening_id | TEXT | Sí | — | 2 |
| amount_cents | INTEGER | Sí | — | — |

**Relaciones**

- `opening_id` → `opening_balances.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `opening_allocations_opening`: no único; columnas: opening_id, payment_id; completo. SQL: `CREATE INDEX opening_allocations_opening ON opening_balance_allocations(opening_id,payment_id)`
- `sqlite_autoindex_opening_balance_allocations_1`: único; columnas: payment_id, opening_id; completo.

**Definición efectiva**

```sql
CREATE TABLE opening_balance_allocations (
  payment_id TEXT NOT NULL REFERENCES account_payments(id) ON DELETE RESTRICT,
  opening_id TEXT NOT NULL REFERENCES opening_balances(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  PRIMARY KEY(payment_id,opening_id)
) STRICT;
```

## opening-balances

Nombre SQL: `opening_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| batch_id | TEXT | Sí | — | — |
| row_number | INTEGER | Sí | — | — |
| party_id | TEXT | Sí | — | — |
| direction | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |

**Relaciones**

- `party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `batch_id` → `import_batches.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `opening_balances_pending`: no único; columnas: direction, business_date, id; parcial. SQL: `CREATE INDEX opening_balances_pending ON opening_balances(direction,business_date,id) WHERE balance_cents>0`
- `opening_balances_party`: no único; columnas: party_id, direction, business_date, id; completo. SQL: `CREATE INDEX opening_balances_party ON opening_balances(party_id,direction,business_date,id)`
- `sqlite_autoindex_opening_balances_2`: único; columnas: batch_id, row_number; completo.
- `sqlite_autoindex_opening_balances_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE opening_balances (
  id TEXT PRIMARY KEY NOT NULL,
  batch_id TEXT NOT NULL REFERENCES import_batches(id) ON DELETE RESTRICT,
  row_number INTEGER NOT NULL CHECK(row_number >= 2),
  party_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
  direction TEXT NOT NULL CHECK(direction IN ('RECEIVABLE','PAYABLE','CUSTOMER_CREDIT','SUPPLIER_CREDIT')),
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  balance_cents INTEGER NOT NULL CHECK(balance_cents BETWEEN 0 AND amount_cents),
  business_date TEXT NOT NULL,
  due_on TEXT,
  due_revision INTEGER NOT NULL DEFAULT 1 CHECK(due_revision>0),
  UNIQUE(batch_id,row_number)
) STRICT;
```

## opening-credit-allocations

Nombre SQL: `opening_credit_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| credit_id | TEXT | Sí | — | — |
| target_id | TEXT | No | — | — |
| invoice_id | TEXT | No | — | — |
| sale_id | TEXT | No | — | — |
| amount_cents | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| reversal_operation_key | TEXT | No | — | — |
| reversal_payload_hash | TEXT | No | — | — |
| reversed_at_utc | TEXT | No | — | — |
| reversal_reason | TEXT | No | — | — |

**Relaciones**

- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `target_id` → `opening_balances.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `credit_id` → `opening_balances.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `opening_credit_allocations_target`: no único; columnas: target_id; completo. SQL: `CREATE INDEX opening_credit_allocations_target ON opening_credit_allocations(target_id)`
- `opening_credit_allocations_credit`: no único; columnas: credit_id; completo. SQL: `CREATE INDEX opening_credit_allocations_credit ON opening_credit_allocations(credit_id)`
- `sqlite_autoindex_opening_credit_allocations_3`: único; columnas: reversal_operation_key; completo.
- `sqlite_autoindex_opening_credit_allocations_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_opening_credit_allocations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE opening_credit_allocations (
  id TEXT PRIMARY KEY NOT NULL,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  credit_id TEXT NOT NULL REFERENCES opening_balances(id) ON DELETE RESTRICT,
  target_id TEXT REFERENCES opening_balances(id) ON DELETE RESTRICT,
  invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
  sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999),
  created_at_utc TEXT NOT NULL,
  reversal_operation_key TEXT UNIQUE,
  reversal_payload_hash TEXT,
  reversed_at_utc TEXT,
  reversal_reason TEXT,
  CHECK((reversal_operation_key IS NULL AND reversal_payload_hash IS NULL AND reversed_at_utc IS NULL AND reversal_reason IS NULL) OR
        (reversal_operation_key IS NOT NULL AND reversal_payload_hash IS NOT NULL AND reversed_at_utc IS NOT NULL AND reversal_reason IS NOT NULL)),
  CHECK((target_id IS NOT NULL)+(invoice_id IS NOT NULL)+(sale_id IS NOT NULL)=1),
  CHECK(target_id IS NULL OR credit_id<>target_id)
) STRICT;
```

## operation-results

Nombre SQL: `operation_results`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| scope | TEXT | Sí | — | 1 |
| operation_key | TEXT | Sí | — | 2 |
| payload_hash | TEXT | Sí | — | — |
| kind | TEXT | No | — | — |
| result_json | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_operation_results_1`: único; columnas: scope, operation_key; completo.

**Definición efectiva**

```sql
CREATE TABLE operation_results (
 scope TEXT NOT NULL CHECK(scope IN ('LOTS','CONTROL')),operation_key TEXT NOT NULL,payload_hash TEXT NOT NULL,
 kind TEXT CHECK(kind IN ('RECEIPT','ALLOCATION','RECONCILIATION','VOID')),result_json TEXT NOT NULL CHECK(json_valid(result_json)),created_at_utc TEXT NOT NULL,
 PRIMARY KEY(scope,operation_key),CHECK(scope<>'LOTS' OR kind IS NOT NULL)
) STRICT;
```

## order-sources

Nombre SQL: `order_sources`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| line_id | TEXT | Sí | — | 1 |
| unit_id | TEXT | Sí | — | — |
| location_id | TEXT | Sí | — | — |
| route | TEXT | Sí | — | — |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `line_id` → `commercial_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_order_sources_1`: único; columnas: line_id; completo.

**Definición efectiva**

```sql
CREATE TABLE order_sources (
 line_id TEXT PRIMARY KEY REFERENCES commercial_lines(id),
 unit_id TEXT NOT NULL REFERENCES business_units(id),
 location_id TEXT NOT NULL REFERENCES locations(id),
 route TEXT NOT NULL CHECK(route IN ('REM','RDT'))
) STRICT;
```

## parties

Nombre SQL: `parties`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| search_name | TEXT | Sí | — | — |
| phone | TEXT | No | — | — |
| email | TEXT | No | — | — |
| contact_name | TEXT | No | — | — |
| address | TEXT | No | — | — |
| notes | TEXT | No | — | — |
| active | INTEGER | Sí | 1 | — |
| revision | INTEGER | Sí | 1 | — |
| credit_enabled | INTEGER | Sí | 0 | — |
| credit_limit_cents | INTEGER | Sí | 0 | — |
| is_customer | INTEGER | Sí | 0 | — |
| is_supplier | INTEGER | Sí | 0 | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| default_price_list_id | TEXT | No | — | — |

**Relaciones**

- `default_price_list_id` → `price_lists.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `parties_supplier_name`: no único; columnas: is_supplier, search_name, id; completo. SQL: `CREATE INDEX parties_supplier_name ON parties(is_supplier,search_name,id)`
- `parties_supplier_search`: no único; columnas: is_supplier, active, search_name, id; completo. SQL: `CREATE INDEX parties_supplier_search ON parties(is_supplier,active,search_name,id)`
- `parties_customer_search`: no único; columnas: is_customer, active, search_name, id; completo. SQL: `CREATE INDEX parties_customer_search ON parties(is_customer,active,search_name,id)`
- `sqlite_autoindex_parties_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE parties (
 id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 140), search_name TEXT NOT NULL,
 phone TEXT,email TEXT,contact_name TEXT CHECK(contact_name IS NULL OR length(contact_name) BETWEEN 1 AND 120),
 address TEXT CHECK(address IS NULL OR length(address) BETWEEN 1 AND 240), notes TEXT,
 active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)), revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 credit_enabled INTEGER NOT NULL DEFAULT 0 CHECK(credit_enabled IN (0,1)), credit_limit_cents INTEGER NOT NULL DEFAULT 0 CHECK(credit_limit_cents BETWEEN 0 AND 9999999999),
 is_customer INTEGER NOT NULL DEFAULT 0 CHECK(is_customer IN (0,1)), is_supplier INTEGER NOT NULL DEFAULT 0 CHECK(is_supplier IN (0,1)),
 created_at_utc TEXT NOT NULL,updated_at_utc TEXT NOT NULL, default_price_list_id TEXT REFERENCES price_lists(id) ON DELETE RESTRICT,
 CHECK(is_customer=1 OR is_supplier=1),
 CHECK(is_supplier=0 OR ((phone IS NULL OR length(phone) BETWEEN 1 AND 40) AND (notes IS NULL OR length(notes) BETWEEN 1 AND 1000)))
) STRICT;
```

## prepared-orders

Nombre SQL: `prepared_orders`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| status | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| checkout_key | TEXT | Sí | — | — |
| location_id | TEXT | Sí | — | — |
| customer_name | TEXT | Sí | — | — |
| note | TEXT | Sí | — | — |
| body_json | TEXT | Sí | — | — |
| quote_json | TEXT | Sí | — | — |
| items_json | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| prepared_by | TEXT | Sí | — | — |
| prepared_by_name | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| paid_at_utc | TEXT | No | — | — |
| paid_by | TEXT | No | — | — |
| paid_by_name | TEXT | No | — | — |
| cancelled_at_utc | TEXT | No | — | — |
| cancelled_by | TEXT | No | — | — |
| cancelled_by_name | TEXT | No | — | — |
| cancel_reason | TEXT | No | — | — |
| cancel_key | TEXT | No | — | — |
| cancel_hash | TEXT | No | — | — |
| business_unit_id | TEXT | No | — | — |
| business_unit_name | TEXT | Sí | 'Unidad principal' | — |

**Relaciones**

- `business_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `cancelled_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `paid_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `prepared_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `prepared_orders_status_number`: no único; columnas: status, number; completo. SQL: `CREATE INDEX prepared_orders_status_number ON prepared_orders(status,number DESC)`
- `sqlite_autoindex_prepared_orders_6`: único; columnas: cancel_key; completo.
- `sqlite_autoindex_prepared_orders_5`: único; columnas: sale_id; completo.
- `sqlite_autoindex_prepared_orders_4`: único; columnas: checkout_key; completo.
- `sqlite_autoindex_prepared_orders_3`: único; columnas: operation_key; completo.
- `sqlite_autoindex_prepared_orders_2`: único; columnas: number; completo.
- `sqlite_autoindex_prepared_orders_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE prepared_orders (
 id TEXT PRIMARY KEY NOT NULL,
 number INTEGER NOT NULL UNIQUE CHECK(number>0),
 status TEXT NOT NULL CHECK(status IN ('READY','PAID','CANCELLED')),
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 checkout_key TEXT NOT NULL UNIQUE,
 location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
 customer_name TEXT NOT NULL,
 note TEXT NOT NULL,
 body_json TEXT NOT NULL CHECK(json_valid(body_json)),
 quote_json TEXT NOT NULL CHECK(json_valid(quote_json)),
 items_json TEXT NOT NULL CHECK(json_valid(items_json)),
 created_at_utc TEXT NOT NULL,
 prepared_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 prepared_by_name TEXT NOT NULL,
 sale_id TEXT UNIQUE REFERENCES sales(id) ON DELETE RESTRICT,
 paid_at_utc TEXT,
 paid_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
 paid_by_name TEXT,
 cancelled_at_utc TEXT,
 cancelled_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
 cancelled_by_name TEXT,
 cancel_reason TEXT,
 cancel_key TEXT UNIQUE,
 cancel_hash TEXT, business_unit_id TEXT REFERENCES business_units(id) ON DELETE RESTRICT, business_unit_name TEXT NOT NULL DEFAULT 'Unidad principal',
 CHECK((status='READY' AND sale_id IS NULL AND paid_at_utc IS NULL AND cancelled_at_utc IS NULL)
 OR (status='PAID' AND sale_id IS NOT NULL AND paid_at_utc IS NOT NULL AND paid_by IS NOT NULL AND cancelled_at_utc IS NULL)
 OR (status='CANCELLED' AND sale_id IS NULL AND paid_at_utc IS NULL AND cancelled_at_utc IS NOT NULL AND cancelled_by IS NOT NULL AND cancel_reason IS NOT NULL))
) STRICT;
```

## price-change-batches

Nombre SQL: `price_change_batches`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| operation_key | TEXT | No | — | — |
| payload_hash | TEXT | No | — | — |
| change_json | TEXT | No | — | — |
| item_count | INTEGER | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |
| created_at_utc | TEXT | No | — | — |
| record_type | TEXT | Sí | 'APPLIED' | — |
| input_json | TEXT | No | — | — |
| result_json | TEXT | No | — | — |
| expires_at_ms | INTEGER | No | — | — |
| source_preview_id | TEXT | No | — | — |

**Relaciones**

- `source_preview_id` → `price_change_batches.id`; al actualizar: NO ACTION; al borrar: SET NULL.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `price_preview_source`: no único; columnas: source_preview_id; parcial. SQL: `CREATE INDEX price_preview_source ON price_change_batches(source_preview_id) WHERE source_preview_id IS NOT NULL`
- `price_preview_expiry`: no único; columnas: expires_at_ms; parcial. SQL: `CREATE INDEX price_preview_expiry ON price_change_batches(expires_at_ms) WHERE record_type='PREVIEW'`
- `sqlite_autoindex_price_change_batches_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_price_change_batches_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "price_change_batches" (
  id TEXT PRIMARY KEY NOT NULL,
  operation_key TEXT UNIQUE,
  payload_hash TEXT,
  change_json TEXT CHECK(json_valid(change_json)),
  item_count INTEGER CHECK(item_count>0),
  actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT,
  created_at_utc TEXT
,record_type TEXT NOT NULL DEFAULT 'APPLIED' CHECK(record_type IN ('PREVIEW','APPLIED')),
 input_json TEXT CHECK(input_json IS NULL OR json_valid(input_json)),result_json TEXT CHECK(result_json IS NULL OR json_valid(result_json)),expires_at_ms INTEGER,
 source_preview_id TEXT REFERENCES price_change_batches(id) ON DELETE SET NULL,
 CHECK((record_type='PREVIEW' AND input_json IS NOT NULL AND result_json IS NOT NULL AND expires_at_ms IS NOT NULL AND operation_key IS NULL)
 OR (record_type='APPLIED' AND operation_key IS NOT NULL AND payload_hash IS NOT NULL AND change_json IS NOT NULL AND item_count IS NOT NULL AND actor_user_id IS NOT NULL AND actor_name IS NOT NULL AND created_at_utc IS NOT NULL))
) STRICT;
```

## price-change-items

Nombre SQL: `price_change_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| batch_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | 2 |
| product_name | TEXT | Sí | — | — |
| before_cents | INTEGER | Sí | — | — |
| after_cents | INTEGER | Sí | — | — |
| before_revision | INTEGER | Sí | — | — |
| after_revision | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `batch_id` → `price_change_batches.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `price_change_items_product`: no único; columnas: product_id, batch_id; completo. SQL: `CREATE INDEX price_change_items_product ON price_change_items(product_id,batch_id)`
- `sqlite_autoindex_price_change_items_1`: único; columnas: batch_id, product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE price_change_items (
  batch_id TEXT NOT NULL REFERENCES price_change_batches(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  before_cents INTEGER NOT NULL CHECK(before_cents>0),
  after_cents INTEGER NOT NULL CHECK(after_cents>0),
  before_revision INTEGER NOT NULL CHECK(before_revision>0),
  after_revision INTEGER NOT NULL CHECK(after_revision>0),
  PRIMARY KEY(batch_id,product_id)
) STRICT;
```

## price-list-items

Nombre SQL: `price_list_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| list_id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| presentation_id | TEXT | No | — | — |
| price_cents | INTEGER | Sí | — | — |

**Relaciones**

- `presentation_id` → `product_presentations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `list_id` → `price_lists.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `price_list_presentation_unique`: único; columnas: list_id, product_id, presentation_id; parcial. SQL: `CREATE UNIQUE INDEX price_list_presentation_unique ON price_list_items(list_id,product_id,presentation_id) WHERE presentation_id IS NOT NULL`
- `price_list_items_page`: no único; columnas: list_id, id; completo. SQL: `CREATE INDEX price_list_items_page ON price_list_items(list_id,id)`
- `price_list_base_unique`: único; columnas: list_id, product_id; parcial. SQL: `CREATE UNIQUE INDEX price_list_base_unique ON price_list_items(list_id,product_id) WHERE presentation_id IS NULL`
- `sqlite_autoindex_price_list_items_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE price_list_items (
  id TEXT PRIMARY KEY NOT NULL,
  list_id TEXT NOT NULL REFERENCES price_lists(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  presentation_id TEXT REFERENCES product_presentations(id) ON DELETE RESTRICT,
  price_cents INTEGER NOT NULL CHECK(price_cents BETWEEN 1 AND 9999999999)
) STRICT;
```

## price-lists

Nombre SQL: `price_lists`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| valid_from | TEXT | No | — | — |
| valid_until | TEXT | No | — | — |
| allow_promotion | INTEGER | Sí | 0 | — |
| revision | INTEGER | Sí | 1 | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `price_lists_name_id`: no único; columnas: name, id; completo. SQL: `CREATE INDEX price_lists_name_id ON price_lists(name,id)`
- `sqlite_autoindex_price_lists_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE price_lists (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 100),
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  valid_from TEXT,
  valid_until TEXT,
  allow_promotion INTEGER NOT NULL DEFAULT 0 CHECK(allow_promotion IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0),
  CHECK(valid_from IS NULL OR valid_until IS NULL OR valid_from <= valid_until)
) STRICT;
```

## product-brands

Nombre SQL: `product_brands`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| search_name | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_product_brands_2`: único; columnas: name; completo.
- `sqlite_autoindex_product_brands_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE product_brands (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  search_name TEXT NOT NULL,
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  revision INTEGER NOT NULL CHECK(revision>=1),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL
) STRICT;
```

## product-categories

Nombre SQL: `product_categories`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| search_name | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_product_categories_2`: único; columnas: name; completo.
- `sqlite_autoindex_product_categories_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE product_categories (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  search_name TEXT NOT NULL,
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  revision INTEGER NOT NULL CHECK(revision>=1),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL
) STRICT;
```

## product-cost-events

Nombre SQL: `product_cost_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| before_method | TEXT | No | — | — |
| before_rate_micros_per_base | INTEGER | No | — | — |
| before_covered_quantity_base | INTEGER | No | — | — |
| before_revision | INTEGER | No | — | — |
| after_method | TEXT | No | — | — |
| after_rate_micros_per_base | INTEGER | No | — | — |
| after_covered_quantity_base | INTEGER | No | — | — |
| after_revision | INTEGER | No | — | — |
| purchase_id | TEXT | No | — | — |
| purchase_item_id | TEXT | No | — | — |
| reason | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `product_cost_event_purchase_kind`: único; columnas: purchase_item_id, kind; parcial. SQL: `CREATE UNIQUE INDEX product_cost_event_purchase_kind ON product_cost_events(purchase_item_id,kind)
  WHERE purchase_item_id IS NOT NULL`
- `product_cost_events_product_time`: no único; columnas: product_id, created_at_utc, id; completo. SQL: `CREATE INDEX product_cost_events_product_time ON product_cost_events(product_id,created_at_utc,id)`
- `sqlite_autoindex_product_cost_events_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE product_cost_events (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK(kind IN ('REFERENCE','RECEIPT','VOID','INVALIDATED')),
  before_method TEXT CHECK(before_method IS NULL OR before_method IN ('WEIGHTED_AVERAGE','REFERENCE')),
  before_rate_micros_per_base INTEGER,
  before_covered_quantity_base INTEGER,
  before_revision INTEGER,
  after_method TEXT CHECK(after_method IS NULL OR after_method IN ('WEIGHTED_AVERAGE','REFERENCE')),
  after_rate_micros_per_base INTEGER,
  after_covered_quantity_base INTEGER,
  after_revision INTEGER,
  purchase_id TEXT REFERENCES purchases(id) ON DELETE RESTRICT,
  purchase_item_id TEXT REFERENCES purchase_items(id) ON DELETE RESTRICT,
  reason TEXT NOT NULL,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL
) STRICT;
```

## product-labels

Nombre SQL: `product_labels`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| barcode | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| printed_at_utc | TEXT | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `product_labels_product`: no único; columnas: product_id, created_at_utc; completo. SQL: `CREATE INDEX product_labels_product ON product_labels(product_id,created_at_utc)`
- `product_labels_status_created`: no único; columnas: status, created_at_utc, id; completo. SQL: `CREATE INDEX product_labels_status_created ON product_labels(status,created_at_utc,id)`
- `sqlite_autoindex_product_labels_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE product_labels (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id),
  barcode TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('PENDING','PRINTED')),
  created_at_utc TEXT NOT NULL,
  printed_at_utc TEXT,
  actor_user_id TEXT REFERENCES users(id),
  actor_name TEXT,
  CHECK((status='PENDING' AND printed_at_utc IS NULL) OR (status='PRINTED' AND printed_at_utc IS NOT NULL))
) STRICT;
```

## product-presentations

Nombre SQL: `product_presentations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| name | TEXT | Sí | — | — |
| barcode | TEXT | No | — | — |
| factor_base | INTEGER | Sí | — | — |
| price_cents | INTEGER | No | — | — |
| active | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `product_presentations_listing`: no único; columnas: product_id, name, id; completo. SQL: `CREATE INDEX product_presentations_listing ON product_presentations(product_id,name,id)`
- `product_presentations_product`: no único; columnas: product_id, active, id; completo. SQL: `CREATE INDEX product_presentations_product ON product_presentations(product_id,active,id)`
- `sqlite_autoindex_product_presentations_2`: único; columnas: barcode; completo.
- `sqlite_autoindex_product_presentations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE product_presentations (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 100),
  barcode TEXT UNIQUE,
  factor_base INTEGER NOT NULL CHECK(factor_base BETWEEN 1 AND 1000000000),
  price_cents INTEGER CHECK(price_cents BETWEEN 1 AND 9999999999),
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0)
) STRICT;
```

## products

Nombre SQL: `products`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sku | TEXT | Sí | — | — |
| barcode | TEXT | No | — | — |
| name | TEXT | Sí | — | — |
| search_name | TEXT | Sí | — | — |
| category | TEXT | No | — | — |
| sale_unit | TEXT | Sí | — | — |
| price_cents | INTEGER | Sí | — | — |
| active | INTEGER | Sí | — | — |
| track_stock | INTEGER | Sí | — | — |
| stock_initialized | INTEGER | Sí | 0 | — |
| min_stock_base | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| category_id | TEXT | No | — | — |
| brand_id | TEXT | No | — | — |
| internal_barcode | TEXT | No | — | — |
| cost_method | TEXT | No | — | — |
| cost_rate_micros_per_base | INTEGER | No | — | — |
| cost_covered_quantity_base | INTEGER | No | — | — |
| cost_revision | INTEGER | No | — | — |
| cost_effective_at_utc | TEXT | No | — | — |
| cost_actor_user_id | TEXT | No | — | — |
| cost_actor_name | TEXT | No | — | — |
| lots_enabled | INTEGER | No | — | — |
| lots_reconciled | INTEGER | No | — | — |
| lots_revision | INTEGER | No | — | — |
| lots_updated_at_utc | TEXT | No | — | — |
| lots_actor_user_id | TEXT | No | — | — |
| lots_actor_name | TEXT | No | — | — |
| replenishment_revision | INTEGER | No | — | — |
| purchase_multiple_base | INTEGER | No | — | — |
| vat_rate_id | INTEGER | No | — | — |

**Relaciones**

- `lots_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `cost_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `products_internal_barcode_unique`: único; columnas: internal_barcode; parcial. SQL: `CREATE UNIQUE INDEX products_internal_barcode_unique ON products(internal_barcode) WHERE internal_barcode IS NOT NULL`
- `products_brand_search_idx`: no único; columnas: brand_id, search_name, id; completo. SQL: `CREATE INDEX products_brand_search_idx ON products(brand_id,search_name,id)`
- `products_category_search_idx`: no único; columnas: category_id, search_name, id; completo. SQL: `CREATE INDEX products_category_search_idx ON products(category_id,search_name,id)`
- `products_active_search`: no único; columnas: active, search_name, id; completo. SQL: `CREATE INDEX products_active_search ON products(active,search_name,id)`
- `products_search`: no único; columnas: search_name, id; completo. SQL: `CREATE INDEX products_search ON products(search_name,id)`
- `sqlite_autoindex_products_3`: único; columnas: barcode; completo.
- `sqlite_autoindex_products_2`: único; columnas: sku; completo.
- `sqlite_autoindex_products_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  barcode TEXT UNIQUE,
  name TEXT NOT NULL,
  search_name TEXT NOT NULL,
  category TEXT,
  sale_unit TEXT NOT NULL CHECK(sale_unit IN ('UNIT','KG')),
  price_cents INTEGER NOT NULL CHECK(price_cents BETWEEN 1 AND 9999999999),
  active INTEGER NOT NULL CHECK(active IN (0,1)),
  track_stock INTEGER NOT NULL CHECK(track_stock IN (0,1)),
  stock_initialized INTEGER NOT NULL DEFAULT 0 CHECK(stock_initialized IN (0,1)),
  min_stock_base INTEGER NOT NULL CHECK(min_stock_base BETWEEN 0 AND 1000000000),
  revision INTEGER NOT NULL CHECK(revision >= 1),
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL
, category_id TEXT, brand_id TEXT, internal_barcode TEXT, cost_method TEXT CHECK(cost_method IN ('WEIGHTED_AVERAGE','REFERENCE')), cost_rate_micros_per_base INTEGER CHECK(cost_rate_micros_per_base>0), cost_covered_quantity_base INTEGER CHECK(cost_covered_quantity_base>=0), cost_revision INTEGER CHECK(cost_revision>0), cost_effective_at_utc TEXT, cost_actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, cost_actor_name TEXT CHECK(
 (cost_method IS NULL AND cost_rate_micros_per_base IS NULL AND cost_covered_quantity_base IS NULL AND cost_revision IS NULL AND cost_effective_at_utc IS NULL AND cost_actor_user_id IS NULL AND cost_actor_name IS NULL)
 OR (cost_method IS NOT NULL AND cost_rate_micros_per_base IS NOT NULL AND cost_covered_quantity_base IS NOT NULL AND cost_revision IS NOT NULL AND cost_effective_at_utc IS NOT NULL AND cost_actor_user_id IS NOT NULL AND cost_actor_name IS NOT NULL)), lots_enabled INTEGER CHECK(lots_enabled IN (0,1)), lots_reconciled INTEGER CHECK(lots_reconciled IN (0,1)), lots_revision INTEGER CHECK(lots_revision>0), lots_updated_at_utc TEXT, lots_actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, lots_actor_name TEXT CHECK(
 (lots_enabled IS NULL AND lots_reconciled IS NULL AND lots_revision IS NULL AND lots_updated_at_utc IS NULL AND lots_actor_user_id IS NULL AND lots_actor_name IS NULL)
 OR (lots_enabled IS NOT NULL AND lots_reconciled IS NOT NULL AND lots_revision IS NOT NULL AND lots_updated_at_utc IS NOT NULL AND lots_actor_user_id IS NOT NULL AND lots_actor_name IS NOT NULL)), replenishment_revision INTEGER CHECK(replenishment_revision>0), purchase_multiple_base INTEGER CHECK(purchase_multiple_base BETWEEN 1 AND 1000000000), vat_rate_id INTEGER CHECK(vat_rate_id IN (3,4,5,6,8,9))) STRICT;
```

## promotions

Nombre SQL: `promotions`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| type | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| priority | INTEGER | Sí | — | — |
| starts_at_utc | TEXT | No | — | — |
| ends_at_utc | TEXT | No | — | — |
| rule_json | TEXT | Sí | — | — |
| targets_json | TEXT | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `promotions_active_window`: no único; columnas: status, starts_at_utc, ends_at_utc, priority; completo. SQL: `CREATE INDEX promotions_active_window ON promotions(status,starts_at_utc,ends_at_utc,priority)`
- `sqlite_autoindex_promotions_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE promotions (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('PERCENT','X_FOR_Y','QUANTITY_PRICE','COMBO_PRICE')),
  status TEXT NOT NULL CHECK(status IN ('DRAFT','ACTIVE','PAUSED')),
  priority INTEGER NOT NULL CHECK(priority BETWEEN 0 AND 100),
  starts_at_utc TEXT,
  ends_at_utc TEXT,
  rule_json TEXT NOT NULL CHECK(json_valid(rule_json)),
  targets_json TEXT NOT NULL CHECK(json_valid(targets_json)),
  revision INTEGER NOT NULL CHECK(revision>0),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL,
  updated_at_utc TEXT NOT NULL,
  CHECK(ends_at_utc IS NULL OR starts_at_utc IS NULL OR ends_at_utc>starts_at_utc)
) STRICT;
```

## purchase-events

Nombre SQL: `purchase_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| purchase_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| result_json | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `purchase_events_purchase`: no único; columnas: purchase_id, created_at_utc; completo. SQL: `CREATE INDEX purchase_events_purchase ON purchase_events(purchase_id,created_at_utc)`
- `sqlite_autoindex_purchase_events_3`: único; columnas: purchase_id, kind; completo.
- `sqlite_autoindex_purchase_events_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_purchase_events_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE purchase_events (
  id TEXT PRIMARY KEY NOT NULL,
  purchase_id TEXT NOT NULL REFERENCES purchases(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK(kind IN ('RECEIVED','VOIDED')),
  reason TEXT NOT NULL,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  result_json TEXT NOT NULL CHECK(json_valid(result_json)),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL,
  UNIQUE(purchase_id,kind)
) STRICT;
```

## purchase-items

Nombre SQL: `purchase_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| purchase_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| line_id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| sku | TEXT | Sí | — | — |
| barcode | TEXT | No | — | — |
| name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| unit_cost_cents | INTEGER | Sí | — | — |
| subtotal_cents | INTEGER | Sí | — | — |
| product_revision | INTEGER | Sí | — | — |
| replenishment_order_line_id | TEXT | No | — | — |
| replenishment_received_base | INTEGER | No | — | — |
| presentation_id | TEXT | No | — | — |
| presentation_revision | INTEGER | No | — | — |
| presentation_factor_base | INTEGER | No | — | — |
| presentation_count | INTEGER | No | — | — |
| presentation_price_cents | INTEGER | No | — | — |

**Relaciones**

- `presentation_id` → `product_presentations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `replenishment_order_line_id` → `replenishment_order_lines.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `purchase_items_replenishment_line`: no único; columnas: replenishment_order_line_id; parcial. SQL: `CREATE INDEX purchase_items_replenishment_line ON purchase_items(replenishment_order_line_id) WHERE replenishment_order_line_id IS NOT NULL`
- `purchase_items_product_purchase`: no único; columnas: product_id, purchase_id; completo. SQL: `CREATE INDEX purchase_items_product_purchase ON purchase_items(product_id,purchase_id)`
- `sqlite_autoindex_purchase_items_4`: único; columnas: purchase_id, product_id; completo.
- `sqlite_autoindex_purchase_items_3`: único; columnas: purchase_id, line_id; completo.
- `sqlite_autoindex_purchase_items_2`: único; columnas: purchase_id, position; completo.
- `sqlite_autoindex_purchase_items_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE purchase_items (
  id TEXT PRIMARY KEY NOT NULL,
  purchase_id TEXT NOT NULL REFERENCES purchases(id) ON DELETE RESTRICT,
  position INTEGER NOT NULL CHECK(position>=0),
  line_id TEXT NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  sku TEXT NOT NULL,
  barcode TEXT,
  name TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')),
  quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN 1 AND 1000000000),
  unit_cost_cents INTEGER NOT NULL CHECK(unit_cost_cents BETWEEN 1 AND 9999999999),
  subtotal_cents INTEGER NOT NULL CHECK(subtotal_cents BETWEEN 0 AND 9999999999),
  product_revision INTEGER NOT NULL CHECK(product_revision>0), replenishment_order_line_id TEXT REFERENCES replenishment_order_lines(id) ON DELETE RESTRICT, replenishment_received_base INTEGER CHECK((replenishment_order_line_id IS NULL AND replenishment_received_base IS NULL) OR (replenishment_order_line_id IS NOT NULL AND replenishment_received_base IS NOT NULL AND replenishment_received_base>0)), presentation_id TEXT REFERENCES product_presentations(id) ON DELETE RESTRICT, presentation_revision INTEGER CHECK(presentation_revision > 0), presentation_factor_base INTEGER CHECK(presentation_factor_base > 0), presentation_count INTEGER CHECK(presentation_count > 0), presentation_price_cents INTEGER CHECK(presentation_price_cents > 0),
  UNIQUE(purchase_id,position),
  UNIQUE(purchase_id,line_id),
  UNIQUE(purchase_id,product_id)
) STRICT;
```

## purchases

Nombre SQL: `purchases`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| receipt_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| supplier_id | TEXT | Sí | — | — |
| supplier_name | TEXT | Sí | — | — |
| supplier_phone | TEXT | No | — | — |
| status | TEXT | Sí | — | — |
| received_at_utc | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| total_cents | INTEGER | Sí | — | — |
| stock_applied | INTEGER | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| debt_party_id | TEXT | No | — | — |
| debt_original_cents | INTEGER | No | — | — |
| debt_balance_cents | INTEGER | No | — | — |
| debt_status | TEXT | No | — | — |
| debt_created_at_utc | TEXT | No | — | — |
| debt_updated_at_utc | TEXT | No | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |
| receipt_only | INTEGER | Sí | 0 | — |

**Relaciones**

- `debt_party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `purchases_supplier_date`: no único; columnas: supplier_id, business_date, number; completo. SQL: `CREATE INDEX purchases_supplier_date ON purchases(supplier_id,business_date DESC,number DESC)`
- `purchases_status_number`: no único; columnas: status, number; completo. SQL: `CREATE INDEX purchases_status_number ON purchases(status,number DESC)`
- `purchases_debt_party`: no único; columnas: debt_party_id, debt_status, debt_created_at_utc, id; completo. SQL: `CREATE INDEX purchases_debt_party ON purchases(debt_party_id,debt_status,debt_created_at_utc,id)`
- `purchases_debt_due`: no único; columnas: debt_status, due_on, id; completo. SQL: `CREATE INDEX purchases_debt_due ON purchases(debt_status,due_on,id)`
- `purchases_date_number`: no único; columnas: business_date, number; completo. SQL: `CREATE INDEX purchases_date_number ON purchases(business_date,number DESC)`
- `sqlite_autoindex_purchases_3`: único; columnas: receipt_key; completo.
- `sqlite_autoindex_purchases_2`: único; columnas: number; completo.
- `sqlite_autoindex_purchases_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "purchases" (
  id TEXT PRIMARY KEY NOT NULL,
  number INTEGER NOT NULL UNIQUE CHECK(number>0),
  receipt_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
  supplier_name TEXT NOT NULL,
  supplier_phone TEXT,
  status TEXT NOT NULL CHECK(status IN ('RECEIVED','VOIDED')),
  received_at_utc TEXT NOT NULL,
  business_date TEXT NOT NULL,
  total_cents INTEGER NOT NULL CHECK(total_cents BETWEEN 0 AND 9999999999),
  stock_applied INTEGER NOT NULL CHECK(stock_applied IN (0,1)),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL
, debt_party_id TEXT REFERENCES parties(id) ON DELETE RESTRICT, debt_original_cents INTEGER CHECK(debt_original_cents BETWEEN 1 AND 9999999999), debt_balance_cents INTEGER CHECK(debt_balance_cents BETWEEN 0 AND debt_original_cents), debt_status TEXT CHECK(debt_status IN ('OPEN','PAID','VOIDED')), debt_created_at_utc TEXT, debt_updated_at_utc TEXT, due_on TEXT, due_revision INTEGER NOT NULL DEFAULT 1, receipt_only INTEGER NOT NULL DEFAULT 0 CHECK(receipt_only IN (0,1))) STRICT;
```

## register-movements

Nombre SQL: `register_movements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| shift_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| reason | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| return_id | TEXT | No | — | — |
| supplier_payment_id | TEXT | No | — | — |
| customer_collection_id | TEXT | No | — | — |

**Relaciones**

- `customer_collection_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supplier_payment_id` → `account_payments.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `register_supplier_payment`: único; columnas: supplier_payment_id; parcial. SQL: `CREATE UNIQUE INDEX register_supplier_payment ON register_movements(supplier_payment_id)
  WHERE supplier_payment_id IS NOT NULL`
- `register_return_refund`: único; columnas: return_id; parcial. SQL: `CREATE UNIQUE INDEX register_return_refund ON register_movements(return_id)
  WHERE return_id IS NOT NULL`
- `register_movements_shift`: no único; columnas: shift_id; completo. SQL: `CREATE INDEX register_movements_shift ON register_movements(shift_id)`
- `register_customer_collection`: único; columnas: customer_collection_id; parcial. SQL: `CREATE UNIQUE INDEX register_customer_collection ON register_movements(customer_collection_id) WHERE customer_collection_id IS NOT NULL`
- `one_cash_refund_per_sale`: único; columnas: sale_id; parcial. SQL: `CREATE UNIQUE INDEX one_cash_refund_per_sale ON register_movements(sale_id) WHERE kind='REFUND'`
- `sqlite_autoindex_register_movements_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_register_movements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "register_movements" (
 id TEXT PRIMARY KEY NOT NULL, shift_id TEXT NOT NULL REFERENCES register_shifts(id),
 kind TEXT NOT NULL CHECK(kind IN ('IN','OUT','REFUND')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 9999999999), reason TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id), created_at_utc TEXT NOT NULL,
 operation_key TEXT NOT NULL UNIQUE, payload_hash TEXT NOT NULL,
 sale_id TEXT REFERENCES sales(id)
, return_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, supplier_payment_id TEXT REFERENCES account_payments(id) ON DELETE RESTRICT, customer_collection_id TEXT REFERENCES account_payments(id) ON DELETE RESTRICT) STRICT;
```

## register-shifts

Nombre SQL: `register_shifts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| terminal_id | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| opening_cash_cents | INTEGER | Sí | — | — |
| opened_by | TEXT | Sí | — | — |
| opened_at_utc | TEXT | Sí | — | — |
| closed_by | TEXT | No | — | — |
| closed_at_utc | TEXT | No | — | — |
| counted_cash_cents | INTEGER | No | — | — |
| expected_cash_cents | INTEGER | No | — | — |
| difference_cents | INTEGER | No | — | — |
| revision | INTEGER | Sí | 1 | — |
| open_key | TEXT | Sí | — | — |
| open_hash | TEXT | Sí | — | — |
| close_key | TEXT | No | — | — |
| close_hash | TEXT | No | — | — |
| review_revision | INTEGER | No | — | — |
| review_note | TEXT | No | — | — |
| review_actor_user_id | TEXT | No | — | — |
| review_actor_name | TEXT | No | — | — |
| reviewed_at_utc | TEXT | No | — | — |
| location_id | TEXT | No | — | — |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `review_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `closed_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `opened_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `shifts_date`: no único; columnas: opened_at_utc, id; completo. SQL: `CREATE INDEX shifts_date ON register_shifts(opened_at_utc,id)`
- `one_open_shift_per_terminal`: único; columnas: terminal_id; parcial. SQL: `CREATE UNIQUE INDEX one_open_shift_per_terminal ON register_shifts(terminal_id) WHERE status='OPEN'`
- `sqlite_autoindex_register_shifts_3`: único; columnas: close_key; completo.
- `sqlite_autoindex_register_shifts_2`: único; columnas: open_key; completo.
- `sqlite_autoindex_register_shifts_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE register_shifts (
 id TEXT PRIMARY KEY NOT NULL, terminal_id TEXT NOT NULL REFERENCES terminals(id),
 status TEXT NOT NULL CHECK(status IN ('OPEN','CLOSED')),
 opening_cash_cents INTEGER NOT NULL CHECK(opening_cash_cents BETWEEN 0 AND 9999999999),
 opened_by TEXT NOT NULL REFERENCES users(id), opened_at_utc TEXT NOT NULL,
 closed_by TEXT REFERENCES users(id), closed_at_utc TEXT,
 counted_cash_cents INTEGER, expected_cash_cents INTEGER, difference_cents INTEGER,
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 open_key TEXT NOT NULL UNIQUE, open_hash TEXT NOT NULL,
 close_key TEXT UNIQUE, close_hash TEXT, review_revision INTEGER, review_note TEXT, review_actor_user_id TEXT REFERENCES users(id), review_actor_name TEXT, reviewed_at_utc TEXT, location_id TEXT REFERENCES locations(id),
 CHECK((status='OPEN' AND closed_at_utc IS NULL) OR (status='CLOSED' AND closed_at_utc IS NOT NULL))
) STRICT;
```

## replenishment-events

Nombre SQL: `replenishment_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| operation_key | TEXT | Sí | — | 1 |
| order_id | TEXT | Sí | — | — |
| action | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| result_json | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `order_id` → `replenishment_orders.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_replenishment_events_1`: único; columnas: operation_key; completo.

**Definición efectiva**

```sql
CREATE TABLE replenishment_events (
  operation_key TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES replenishment_orders(id), action TEXT NOT NULL,
  payload_hash TEXT NOT NULL, result_json TEXT NOT NULL CHECK(json_valid(result_json)), actor_user_id TEXT NOT NULL REFERENCES users(id),
  created_at_utc TEXT NOT NULL
) STRICT;
```

## replenishment-order-lines

Nombre SQL: `replenishment_order_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| order_id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| product_revision | INTEGER | Sí | — | — |
| stock_revision | INTEGER | Sí | — | — |
| ordered_base | INTEGER | Sí | — | — |
| received_base | INTEGER | Sí | 0 | — |
| cancelled_base | INTEGER | Sí | 0 | — |
| estimated_cost_cents | INTEGER | No | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `order_id` → `replenishment_orders.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `replenishment_lines_product`: no único; columnas: product_id, order_id; completo. SQL: `CREATE INDEX replenishment_lines_product ON replenishment_order_lines(product_id,order_id)`
- `sqlite_autoindex_replenishment_order_lines_2`: único; columnas: order_id, product_id; completo.
- `sqlite_autoindex_replenishment_order_lines_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE replenishment_order_lines (
  id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES replenishment_orders(id), product_id TEXT NOT NULL REFERENCES products(id),
  name TEXT NOT NULL, unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')), product_revision INTEGER NOT NULL CHECK(product_revision>0), stock_revision INTEGER NOT NULL CHECK(stock_revision>=0),
  ordered_base INTEGER NOT NULL CHECK(ordered_base BETWEEN 1 AND 1000000000), received_base INTEGER NOT NULL DEFAULT 0 CHECK(received_base>=0),
  cancelled_base INTEGER NOT NULL DEFAULT 0 CHECK(cancelled_base>=0), estimated_cost_cents INTEGER CHECK(estimated_cost_cents BETWEEN 0 AND 9999999999),
  CHECK(received_base+cancelled_base<=ordered_base), UNIQUE(order_id,product_id)
) STRICT;
```

## replenishment-orders

Nombre SQL: `replenishment_orders`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| supplier_id | TEXT | Sí | — | — |
| location_id | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| expected_date | TEXT | No | — | — |
| revision | INTEGER | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `replenishment_orders_pending`: no único; columnas: location_id, status, expected_date; completo. SQL: `CREATE INDEX replenishment_orders_pending ON replenishment_orders(location_id,status,expected_date)`
- `sqlite_autoindex_replenishment_orders_2`: único; columnas: number; completo.
- `sqlite_autoindex_replenishment_orders_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "replenishment_orders" (
  id TEXT PRIMARY KEY, number INTEGER NOT NULL UNIQUE CHECK(number>0), supplier_id TEXT NOT NULL REFERENCES parties(id),
  location_id TEXT NOT NULL REFERENCES locations(id), status TEXT NOT NULL CHECK(status IN ('DRAFT','ORDERED','PARTIAL','RECEIVED','CANCELLED')),
  expected_date TEXT, revision INTEGER NOT NULL CHECK(revision>0), actor_user_id TEXT NOT NULL REFERENCES users(id), created_at_utc TEXT NOT NULL
) STRICT;
```

## replenishment-receipt-observations

Nombre SQL: `replenishment_receipt_observations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| line_id | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| unit_cost_cents | INTEGER | Sí | — | — |
| lot_code | TEXT | Sí | — | — |
| expires_on | TEXT | No | — | — |
| reason | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| created_by | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| state | TEXT | Sí | 'HELD' | — |
| resolution | TEXT | No | — | — |
| resolved_by | TEXT | No | — | — |
| resolved_at_utc | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |

**Relaciones**

- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `resolved_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `created_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `line_id` → `replenishment_order_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `replenishment_receipt_observations_line`: no único; columnas: line_id, state; completo. SQL: `CREATE INDEX replenishment_receipt_observations_line ON replenishment_receipt_observations(line_id,state)`
- `sqlite_autoindex_replenishment_receipt_observations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE replenishment_receipt_observations (
  id TEXT PRIMARY KEY,
  line_id TEXT NOT NULL REFERENCES replenishment_order_lines(id),
  quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
  unit_cost_cents INTEGER NOT NULL CHECK(unit_cost_cents>0),
  lot_code TEXT NOT NULL,
  expires_on TEXT,
  reason TEXT NOT NULL,
  business_date TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at_utc TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'HELD' CHECK(state IN ('HELD','ACCEPTED','REJECTED')),
  resolution TEXT,
  resolved_by TEXT REFERENCES users(id),
  resolved_at_utc TEXT,
  purchase_id TEXT REFERENCES purchases(id)
) STRICT;
```

## sale-events

Nombre SQL: `sale_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| operation_key | TEXT | No | — | — |
| payload_hash | TEXT | No | — | — |
| created_at_utc | TEXT | Sí | — | — |
| clock_warning | TEXT | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sale_events_clock`: no único; columnas: created_at_utc; completo. SQL: `CREATE INDEX sale_events_clock ON sale_events(created_at_utc)`
- `sqlite_autoindex_sale_events_3`: único; columnas: sale_id, kind; completo.
- `sqlite_autoindex_sale_events_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_sale_events_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "sale_events" (
 id TEXT PRIMARY KEY NOT NULL, sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
 kind TEXT NOT NULL CHECK(kind IN ('COMPLETED','VOIDED','CONFIRMED')), reason TEXT NOT NULL,
 operation_key TEXT UNIQUE, payload_hash TEXT, created_at_utc TEXT NOT NULL, clock_warning TEXT, actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, actor_name TEXT,
 CHECK(kind='CONFIRMED' OR (operation_key IS NOT NULL AND payload_hash IS NOT NULL)),
 UNIQUE(sale_id,kind)
) STRICT;
```

## sale-item-lots

Nombre SQL: `sale_item_lots`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sale_item_id | TEXT | Sí | — | 1 |
| lot_id | TEXT | Sí | — | 2 |
| quantity_base | INTEGER | Sí | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_sale_item_lots_1`: único; columnas: sale_item_id, lot_id; completo.

**Definición efectiva**

```sql
CREATE TABLE sale_item_lots (
  sale_item_id TEXT NOT NULL REFERENCES sale_items(id) ON DELETE RESTRICT,
  lot_id TEXT NOT NULL REFERENCES inventory_lots(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
  PRIMARY KEY(sale_item_id,lot_id)
) STRICT;
```

## sale-items

Nombre SQL: `sale_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| line_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| sku | TEXT | Sí | — | — |
| barcode | TEXT | No | — | — |
| name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| unit_price_cents | INTEGER | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| gross_cents | INTEGER | Sí | — | — |
| discount_cents | INTEGER | Sí | — | — |
| net_cents | INTEGER | Sí | — | — |
| cost_method | TEXT | No | — | — |
| cost_rate_micros_per_base | INTEGER | No | — | — |
| cost_cents | INTEGER | No | — | — |
| cost_effective_at_utc | TEXT | No | — | — |
| category_name | TEXT | No | — | — |
| promotion_discount_cents | INTEGER | Sí | 0 | — |
| manual_discount_cents | INTEGER | Sí | 0 | — |
| document_type | TEXT | Sí | 'SALE' | — |
| original_sale_item_id | TEXT | No | — | — |
| disposition | TEXT | No | — | — |
| commercial_line_id | TEXT | No | — | — |
| presentation_id | TEXT | No | — | — |
| presentation_revision | INTEGER | No | — | — |
| presentation_factor_base | INTEGER | No | — | — |
| presentation_count | INTEGER | No | — | — |
| presentation_price_cents | INTEGER | No | — | — |
| vat_rate_id | INTEGER | No | — | — |

**Relaciones**

- `document_type` → `sales.document_type`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `presentation_id` → `product_presentations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `commercial_line_id` → `commercial_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `original_sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sale_items_commercial_line`: no único; columnas: commercial_line_id; parcial. SQL: `CREATE INDEX sale_items_commercial_line ON sale_items(commercial_line_id) WHERE commercial_line_id IS NOT NULL`
- `sale_items_original`: no único; columnas: original_sale_item_id, sale_id; parcial. SQL: `CREATE INDEX sale_items_original ON sale_items(original_sale_item_id,sale_id) WHERE original_sale_item_id IS NOT NULL`
- `sale_items_product`: no único; columnas: product_id, sale_id; completo. SQL: `CREATE INDEX sale_items_product ON sale_items(product_id,sale_id)`
- `sqlite_autoindex_sale_items_4`: único; columnas: sale_id, position; completo.
- `sqlite_autoindex_sale_items_3`: único; columnas: sale_id, line_id; completo.
- `sqlite_autoindex_sale_items_2`: único; columnas: sale_id, original_sale_item_id; completo.
- `sqlite_autoindex_sale_items_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "sale_items" (
 id TEXT PRIMARY KEY NOT NULL, sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
 line_id TEXT NOT NULL, position INTEGER NOT NULL, product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
 sku TEXT NOT NULL, barcode TEXT, name TEXT NOT NULL, unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')),
 unit_price_cents INTEGER NOT NULL CHECK(unit_price_cents BETWEEN 1 AND 9999999999),
 quantity_base INTEGER NOT NULL CHECK(quantity_base BETWEEN 1 AND 1000000000),
 gross_cents INTEGER NOT NULL CHECK(gross_cents BETWEEN 0 AND 9999999999),
 discount_cents INTEGER NOT NULL CHECK(discount_cents BETWEEN 0 AND gross_cents),
 net_cents INTEGER NOT NULL CHECK(net_cents = gross_cents - discount_cents), cost_method TEXT CHECK(cost_method IS NULL OR cost_method IN ('WEIGHTED_AVERAGE','REFERENCE')), cost_rate_micros_per_base INTEGER CHECK(cost_rate_micros_per_base IS NULL OR cost_rate_micros_per_base>0), cost_cents INTEGER CHECK(cost_cents IS NULL OR cost_cents>=0), cost_effective_at_utc TEXT, category_name TEXT, promotion_discount_cents INTEGER NOT NULL DEFAULT 0 CHECK(promotion_discount_cents>=0), manual_discount_cents INTEGER NOT NULL DEFAULT 0 CHECK(manual_discount_cents>=0),
 document_type TEXT NOT NULL DEFAULT 'SALE' CHECK(document_type IN ('SALE','RETURN')),
 original_sale_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT,
 disposition TEXT CHECK(disposition IN ('RESTOCK','WASTE','NONE')), commercial_line_id TEXT REFERENCES commercial_lines(id), presentation_id TEXT REFERENCES product_presentations(id) ON DELETE RESTRICT, presentation_revision INTEGER CHECK(presentation_revision > 0), presentation_factor_base INTEGER CHECK(presentation_factor_base > 0), presentation_count INTEGER CHECK(presentation_count > 0), presentation_price_cents INTEGER CHECK(presentation_price_cents > 0), vat_rate_id INTEGER CHECK(vat_rate_id IN (3,4,5,6,8,9)),
 FOREIGN KEY(document_type,sale_id) REFERENCES sales(document_type,id) ON DELETE RESTRICT,
 CHECK((document_type='SALE' AND original_sale_item_id IS NULL AND disposition IS NULL) OR (document_type='RETURN' AND original_sale_item_id IS NOT NULL AND disposition IS NOT NULL)),
 UNIQUE(sale_id,original_sale_item_id),
 UNIQUE(sale_id,line_id), UNIQUE(sale_id,position)
) STRICT;
```

## sale-payments

Nombre SQL: `sale_payments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| method | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| tendered_cents | INTEGER | No | — | — |
| change_cents | INTEGER | Sí | — | — |
| direction | TEXT | Sí | 'PAYMENT' | — |
| register_shift_id | TEXT | No | — | — |
| register_movement_id | TEXT | No | — | — |

**Relaciones**

- `register_movement_id` → `register_movements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `register_shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `one_refund_per_return`: único; columnas: sale_id; parcial. SQL: `CREATE UNIQUE INDEX one_refund_per_return ON sale_payments(sale_id) WHERE direction='REFUND'`
- `sqlite_autoindex_sale_payments_2`: único; columnas: sale_id, position; completo.
- `sqlite_autoindex_sale_payments_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "sale_payments" (
 id TEXT PRIMARY KEY NOT NULL, sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
 position INTEGER NOT NULL, method TEXT NOT NULL CHECK(method IN ('CASH','DEBIT','CREDIT','TRANSFER','OTHER')),
 amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 0 AND 9999999999),
 tendered_cents INTEGER CHECK(tendered_cents BETWEEN amount_cents AND 9999999999),
 change_cents INTEGER NOT NULL CHECK(change_cents >= 0),
 direction TEXT NOT NULL DEFAULT 'PAYMENT' CHECK(direction IN ('PAYMENT','REFUND')),
 register_shift_id TEXT REFERENCES register_shifts(id) ON DELETE RESTRICT,
 register_movement_id TEXT REFERENCES register_movements(id) ON DELETE RESTRICT,
 CHECK(direction='REFUND' OR amount_cents>0),
 CHECK(method = 'CASH' OR (tendered_cents IS NULL AND change_cents = 0)),
 CHECK(change_cents = COALESCE(tendered_cents,amount_cents) - amount_cents), UNIQUE(sale_id,position)
) STRICT;
```

## sale-promotion-allocations

Nombre SQL: `sale_promotion_allocations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sale_promotion_id | TEXT | Sí | — | 1 |
| sale_item_id | TEXT | Sí | — | 2 |
| quantity_base | INTEGER | Sí | — | — |
| discount_cents | INTEGER | Sí | — | — |

**Relaciones**

- `sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_promotion_id` → `sale_promotions.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_sale_promotion_allocations_1`: único; columnas: sale_promotion_id, sale_item_id; completo.

**Definición efectiva**

```sql
CREATE TABLE sale_promotion_allocations (
  sale_promotion_id TEXT NOT NULL REFERENCES sale_promotions(id) ON DELETE RESTRICT,
  sale_item_id TEXT NOT NULL REFERENCES sale_items(id) ON DELETE RESTRICT,
  quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
  discount_cents INTEGER NOT NULL CHECK(discount_cents>0),
  PRIMARY KEY(sale_promotion_id,sale_item_id)
) STRICT;
```

## sale-promotions

Nombre SQL: `sale_promotions`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| promotion_id | TEXT | Sí | — | — |
| promotion_name | TEXT | Sí | — | — |
| promotion_revision | INTEGER | Sí | — | — |
| discount_cents | INTEGER | Sí | — | — |
| snapshot_json | TEXT | Sí | — | — |

**Relaciones**

- `promotion_id` → `promotions.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_sale_promotions_2`: único; columnas: sale_id, promotion_id, promotion_revision; completo.
- `sqlite_autoindex_sale_promotions_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE sale_promotions (
  id TEXT PRIMARY KEY NOT NULL,
  sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
  promotion_id TEXT NOT NULL REFERENCES promotions(id) ON DELETE RESTRICT,
  promotion_name TEXT NOT NULL,
  promotion_revision INTEGER NOT NULL,
  discount_cents INTEGER NOT NULL CHECK(discount_cents>0),
  snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json)),
  UNIQUE(sale_id,promotion_id,promotion_revision)
) STRICT;
```

## sale-receipts

Nombre SQL: `sale_receipts`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| sale_id | TEXT | Sí | — | — |
| sale_number | INTEGER | Sí | — | — |
| format | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| snapshot_json | TEXT | Sí | — | — |
| reprint_reason | TEXT | No | — | — |
| requested_by | TEXT | No | — | — |
| requested_by_name | TEXT | No | — | — |
| created_at_utc | TEXT | Sí | — | — |
| printed_at_utc | TEXT | No | — | — |

**Relaciones**

- `requested_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sale_receipts_status`: no único; columnas: status, created_at_utc; completo. SQL: `CREATE INDEX sale_receipts_status ON sale_receipts(status,created_at_utc)`
- `sale_receipts_sale`: no único; columnas: sale_id, created_at_utc; completo. SQL: `CREATE INDEX sale_receipts_sale ON sale_receipts(sale_id,created_at_utc)`
- `sqlite_autoindex_sale_receipts_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE sale_receipts (
  id TEXT PRIMARY KEY NOT NULL,
  sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
  sale_number INTEGER NOT NULL,
  format TEXT NOT NULL CHECK(format IN ('THERMAL_58','THERMAL_80','A4')),
  status TEXT NOT NULL CHECK(status IN ('PENDING','PRINTED')),
  snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json)),
  reprint_reason TEXT,
  requested_by TEXT REFERENCES users(id),
  requested_by_name TEXT,
  created_at_utc TEXT NOT NULL,
  printed_at_utc TEXT,
  CHECK((status='PENDING' AND printed_at_utc IS NULL) OR (status='PRINTED' AND printed_at_utc IS NOT NULL))
) STRICT;
```

## sales

Nombre SQL: `sales`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| checkout_key | TEXT | No | — | — |
| payload_hash | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| local_month | TEXT | Sí | — | — |
| subtotal_cents | INTEGER | No | — | — |
| discount_cents | INTEGER | No | — | — |
| total_cents | INTEGER | Sí | — | — |
| discount_json | TEXT | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |
| terminal_id | TEXT | No | — | — |
| register_shift_id | TEXT | No | — | — |
| promotions_json | TEXT | Sí | '[]' | — |
| customer_id | TEXT | No | — | — |
| customer_name | TEXT | No | — | — |
| on_account_cents | INTEGER | Sí | 0 | — |
| location_id | TEXT | No | — | — |
| debt_party_id | TEXT | No | — | — |
| debt_original_cents | INTEGER | No | — | — |
| debt_balance_cents | INTEGER | No | — | — |
| debt_status | TEXT | No | — | — |
| debt_created_at_utc | TEXT | No | — | — |
| debt_updated_at_utc | TEXT | No | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |
| document_type | TEXT | Sí | 'SALE' | — |
| original_sale_id | TEXT | No | — | — |
| operation_key | TEXT | No | — | — |
| input_json | TEXT | No | — | — |
| reason | TEXT | No | — | — |
| cost_cents | INTEGER | No | — | — |
| business_unit_id | TEXT | No | — | — |
| business_unit_name | TEXT | Sí | 'Unidad principal' | — |

**Relaciones**

- `business_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `original_sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `debt_party_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `customer_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `register_shift_id` → `register_shifts.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sales_fiscal_sources`: no único; columnas: business_unit_id, created_at_utc, id; parcial. SQL: `CREATE INDEX sales_fiscal_sources ON sales(business_unit_id, created_at_utc DESC, id DESC)
WHERE status IN ('CONFIRMED','COMPLETED') AND total_cents>0`
- `sales_unit_date`: no único; columnas: business_unit_id, business_date, number; completo. SQL: `CREATE INDEX sales_unit_date ON sales(business_unit_id,business_date,number DESC)`
- `sales_status_number`: no único; columnas: status, number; completo. SQL: `CREATE INDEX sales_status_number ON sales(status,number DESC)`
- `sales_status_business_date`: no único; columnas: status, business_date; completo. SQL: `CREATE INDEX sales_status_business_date ON sales(status,business_date)`
- `sales_shift`: no único; columnas: register_shift_id, status; completo. SQL: `CREATE INDEX sales_shift ON sales(register_shift_id,status)`
- `sales_original`: no único; columnas: original_sale_id, number; parcial. SQL: `CREATE INDEX sales_original ON sales(original_sale_id,number) WHERE document_type='RETURN'`
- `sales_month`: no único; columnas: local_month, status; completo. SQL: `CREATE INDEX sales_month ON sales(local_month,status)`
- `sales_location_date`: no único; columnas: location_id, business_date, status; completo. SQL: `CREATE INDEX sales_location_date ON sales(location_id,business_date,status)`
- `sales_debt_party`: no único; columnas: debt_party_id, debt_status, debt_created_at_utc, id; completo. SQL: `CREATE INDEX sales_debt_party ON sales(debt_party_id,debt_status,debt_created_at_utc,id)`
- `sales_debt_due`: no único; columnas: debt_status, due_on, id; completo. SQL: `CREATE INDEX sales_debt_due ON sales(debt_status,due_on,id)`
- `sales_date_number`: no único; columnas: business_date, number; completo. SQL: `CREATE INDEX sales_date_number ON sales(business_date,number DESC)`
- `sales_customer_date`: no único; columnas: customer_id, created_at_utc; parcial. SQL: `CREATE INDEX sales_customer_date ON sales(customer_id,created_at_utc DESC) WHERE customer_id IS NOT NULL`
- `sqlite_autoindex_sales_5`: único; columnas: document_type, id; completo.
- `sqlite_autoindex_sales_4`: único; columnas: document_type, number; completo.
- `sqlite_autoindex_sales_3`: único; columnas: operation_key; completo.
- `sqlite_autoindex_sales_2`: único; columnas: checkout_key; completo.
- `sqlite_autoindex_sales_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "sales" (
 id TEXT PRIMARY KEY NOT NULL, number INTEGER NOT NULL CHECK(number > 0),
 checkout_key TEXT UNIQUE, payload_hash TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('COMPLETED','VOIDED','CONFIRMED')),
 created_at_utc TEXT NOT NULL, business_date TEXT NOT NULL, local_month TEXT NOT NULL,
 subtotal_cents INTEGER CHECK(subtotal_cents BETWEEN 0 AND 9999999999),
 discount_cents INTEGER CHECK(discount_cents BETWEEN 0 AND subtotal_cents),
 total_cents INTEGER NOT NULL CHECK(total_cents BETWEEN 0 AND 9999999999 AND (total_cents = subtotal_cents - discount_cents)),
 discount_json TEXT CHECK(json_valid(discount_json))
, actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, actor_name TEXT, terminal_id TEXT REFERENCES terminals(id), register_shift_id TEXT REFERENCES register_shifts(id), promotions_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(promotions_json)), customer_id TEXT REFERENCES parties(id) ON DELETE RESTRICT, customer_name TEXT, on_account_cents INTEGER NOT NULL DEFAULT 0 CHECK(on_account_cents BETWEEN 0 AND total_cents), location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT, debt_party_id TEXT REFERENCES parties(id) ON DELETE RESTRICT, debt_original_cents INTEGER CHECK(debt_original_cents BETWEEN 1 AND 9999999999), debt_balance_cents INTEGER CHECK(debt_balance_cents BETWEEN 0 AND debt_original_cents), debt_status TEXT CHECK(debt_status IN ('OPEN','PAID','VOIDED')), debt_created_at_utc TEXT, debt_updated_at_utc TEXT, due_on TEXT, due_revision INTEGER NOT NULL DEFAULT 1,
document_type TEXT NOT NULL DEFAULT 'SALE' CHECK(document_type IN ('SALE','RETURN')),
 original_sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT,
 operation_key TEXT UNIQUE, input_json TEXT CHECK(input_json IS NULL OR json_valid(input_json)), reason TEXT,
 cost_cents INTEGER CHECK(cost_cents BETWEEN 0 AND 9999999999), business_unit_id TEXT REFERENCES business_units(id) ON DELETE RESTRICT, business_unit_name TEXT NOT NULL DEFAULT 'Unidad principal',
 UNIQUE(document_type,number), UNIQUE(document_type,id),
 CHECK((document_type='SALE' AND status IN ('COMPLETED','VOIDED') AND original_sale_id IS NULL AND checkout_key IS NOT NULL AND subtotal_cents IS NOT NULL AND discount_cents IS NOT NULL AND discount_json IS NOT NULL)
 OR (document_type='RETURN' AND status='CONFIRMED' AND original_sale_id IS NOT NULL AND operation_key IS NOT NULL AND input_json IS NOT NULL AND reason IS NOT NULL AND actor_user_id IS NOT NULL AND actor_name IS NOT NULL AND debt_status IS NULL))
) STRICT;
```

## saved-views

Nombre SQL: `saved_views`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| user_id | TEXT | Sí | — | — |
| module | TEXT | Sí | — | — |
| name | TEXT | Sí | — | — |
| filters_json | TEXT | Sí | — | — |
| dates | TEXT | Sí | — | — |
| filter_schema_version | INTEGER | Sí | 1 | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `user_id` → `users.id`; al actualizar: NO ACTION; al borrar: CASCADE.

**Índices**

- `saved_views_user`: no único; columnas: user_id, module, name, id; completo. SQL: `CREATE INDEX saved_views_user ON saved_views(user_id,module,name,id)`
- `sqlite_autoindex_saved_views_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE saved_views (
 id TEXT PRIMARY KEY NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 module TEXT NOT NULL,name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 60),
 filters_json TEXT NOT NULL CHECK(json_valid(filters_json)),dates TEXT NOT NULL CHECK(dates IN ('FIXED','WEEK','MONTH')),
 filter_schema_version INTEGER NOT NULL DEFAULT 1,revision INTEGER NOT NULL CHECK(revision>0),
 created_at_utc TEXT NOT NULL,updated_at_utc TEXT NOT NULL
) STRICT;
```

## schema-migrations

Nombre SQL: `schema_migrations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| version | INTEGER | No | — | 1 |
| applied_at | TEXT | Sí | — | — |
| checksum | TEXT | No | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

Sin índices adicionales.

**Definición efectiva**

```sql
CREATE TABLE schema_migrations (
    version INTEGER PRIMARY KEY,
    applied_at TEXT NOT NULL,
    checksum TEXT
  ) STRICT;
```

## stock-movements

Nombre SQL: `stock_movements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sequence | INTEGER | No | — | 1 |
| id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| delta_base | INTEGER | Sí | — | — |
| balance_after_base | INTEGER | Sí | — | — |
| kind | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| result_json | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| business_date | TEXT | Sí | — | — |
| sale_id | TEXT | No | — | — |
| sale_item_id | TEXT | No | — | — |
| actor_user_id | TEXT | No | — | — |
| actor_name | TEXT | No | — | — |
| purchase_id | TEXT | No | — | — |
| purchase_item_id | TEXT | No | — | — |
| return_id | TEXT | No | — | — |
| return_item_id | TEXT | No | — | — |
| location_id | TEXT | No | — | — |
| transfer_id | TEXT | No | — | — |
| transfer_item_id | TEXT | No | — | — |

**Relaciones**

- `transfer_item_id` → `stock_transfer_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_id` → `stock_transfers.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_item_id` → `sale_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `sale_id` → `sales.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `stock_sale_sequence`: no único; columnas: sale_id, sequence; completo. SQL: `CREATE INDEX stock_sale_sequence ON stock_movements(sale_id,sequence)`
- `stock_sale_item_kind`: único; columnas: sale_item_id, kind; parcial. SQL: `CREATE UNIQUE INDEX stock_sale_item_kind ON stock_movements(sale_item_id,kind) WHERE sale_item_id IS NOT NULL`
- `stock_return_sequence`: no único; columnas: return_id, sequence; completo. SQL: `CREATE INDEX stock_return_sequence ON stock_movements(return_id,sequence)`
- `stock_return_item_kind`: único; columnas: return_item_id, kind; parcial. SQL: `CREATE UNIQUE INDEX stock_return_item_kind ON stock_movements(return_item_id,kind)
  WHERE return_item_id IS NOT NULL`
- `stock_purchase_sequence`: no único; columnas: purchase_id, sequence; completo. SQL: `CREATE INDEX stock_purchase_sequence ON stock_movements(purchase_id,sequence)`
- `stock_purchase_item_kind`: único; columnas: purchase_item_id, kind; parcial. SQL: `CREATE UNIQUE INDEX stock_purchase_item_kind ON stock_movements(purchase_item_id,kind)
  WHERE purchase_item_id IS NOT NULL`
- `stock_movements_product_sequence`: no único; columnas: product_id, sequence; completo. SQL: `CREATE INDEX stock_movements_product_sequence ON stock_movements(product_id, sequence DESC)`
- `stock_movements_product_date`: no único; columnas: product_id, business_date, sequence; completo. SQL: `CREATE INDEX stock_movements_product_date ON stock_movements(product_id, business_date, sequence DESC)`
- `stock_movements_clock`: no único; columnas: created_at_utc; completo. SQL: `CREATE INDEX stock_movements_clock ON stock_movements(created_at_utc)`
- `sqlite_autoindex_stock_movements_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_stock_movements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "stock_movements" (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  delta_base INTEGER NOT NULL CHECK(delta_base BETWEEN -2000000000 AND 2000000000),
  balance_after_base INTEGER NOT NULL CHECK(balance_after_base BETWEEN -1000000000 AND 1000000000),
  kind TEXT NOT NULL CHECK(kind IN ('OPENING','RECEIPT','WASTE','ADJUSTMENT','SALE','VOID')),
  reason TEXT NOT NULL,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  result_json TEXT NOT NULL CHECK(json_valid(result_json)),
  created_at_utc TEXT NOT NULL,
  business_date TEXT NOT NULL, sale_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, sale_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT, actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT, actor_name TEXT, purchase_id TEXT REFERENCES purchases(id) ON DELETE RESTRICT, purchase_item_id TEXT REFERENCES purchase_items(id) ON DELETE RESTRICT, return_id TEXT REFERENCES sales(id) ON DELETE RESTRICT, return_item_id TEXT REFERENCES sale_items(id) ON DELETE RESTRICT, location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT, transfer_id TEXT REFERENCES stock_transfers(id) ON DELETE RESTRICT, transfer_item_id TEXT REFERENCES stock_transfer_items(id) ON DELETE RESTRICT,
  CHECK(delta_base != 0 OR kind IN ('OPENING','ADJUSTMENT')),
  CHECK(kind != 'RECEIPT' OR delta_base > 0),
  CHECK(kind != 'WASTE' OR delta_base < 0)
) STRICT;
```

## stock-reservations

Nombre SQL: `stock_reservations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| line_id | TEXT | Sí | — | — |
| location_id | TEXT | Sí | — | — |
| lot_id | TEXT | No | — | — |
| quantity_base | INTEGER | Sí | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `line_id` → `commercial_lines.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `stock_reservations_location_lot`: no único; columnas: location_id, lot_id; parcial. SQL: `CREATE INDEX stock_reservations_location_lot ON stock_reservations(location_id,lot_id) WHERE lot_id IS NOT NULL`
- `stock_reservations_line_location_lot`: único; columnas: line_id, location_id, lot_id; parcial. SQL: `CREATE UNIQUE INDEX stock_reservations_line_location_lot ON stock_reservations(line_id,location_id,lot_id) WHERE lot_id IS NOT NULL`
- `stock_reservations_line_location_unassigned`: único; columnas: line_id, location_id; parcial. SQL: `CREATE UNIQUE INDEX stock_reservations_line_location_unassigned ON stock_reservations(line_id,location_id) WHERE lot_id IS NULL`
- `stock_reservations_location_line`: no único; columnas: location_id, line_id; completo. SQL: `CREATE INDEX stock_reservations_location_line ON stock_reservations(location_id,line_id)`
- `sqlite_autoindex_stock_reservations_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_reservations (
 id TEXT PRIMARY KEY, line_id TEXT NOT NULL REFERENCES commercial_lines(id),
 location_id TEXT NOT NULL REFERENCES locations(id), lot_id TEXT REFERENCES inventory_lots(id), quantity_base INTEGER NOT NULL CHECK(quantity_base>0)
) STRICT;
```

## stock-transfer-events

Nombre SQL: `stock_transfer_events`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| sequence | INTEGER | No | — | 1 |
| id | TEXT | Sí | — | — |
| transfer_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| result_json | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| actor_name | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_id` → `stock_transfers.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `stock_transfer_events_transfer`: no único; columnas: transfer_id, sequence; completo. SQL: `CREATE INDEX stock_transfer_events_transfer ON stock_transfer_events(transfer_id,sequence)`
- `sqlite_autoindex_stock_transfer_events_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_stock_transfer_events_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_events (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  transfer_id TEXT NOT NULL REFERENCES stock_transfers(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK(kind IN ('DISPATCHED','RECEIVED','CANCELLED')),
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  result_json TEXT NOT NULL CHECK(json_valid(result_json)),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_name TEXT NOT NULL,
  created_at_utc TEXT NOT NULL
) STRICT;
```

## stock-transfer-item-lots

Nombre SQL: `stock_transfer_item_lots`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| transfer_item_id | TEXT | Sí | — | 1 |
| lot_id | TEXT | Sí | — | 2 |
| dispatched_base | INTEGER | Sí | — | — |
| received_base | INTEGER | No | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_item_id` → `stock_transfer_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `stock_transfer_item_lots_lot`: no único; columnas: lot_id, transfer_item_id; completo. SQL: `CREATE INDEX stock_transfer_item_lots_lot ON stock_transfer_item_lots(lot_id,transfer_item_id)`
- `sqlite_autoindex_stock_transfer_item_lots_1`: único; columnas: transfer_item_id, lot_id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_item_lots (
  transfer_item_id TEXT NOT NULL REFERENCES stock_transfer_items(id) ON DELETE RESTRICT,
  lot_id TEXT NOT NULL REFERENCES inventory_lots(id) ON DELETE RESTRICT,
  dispatched_base INTEGER NOT NULL CHECK(dispatched_base>0),
  received_base INTEGER CHECK(received_base IS NULL OR received_base>=0),
  PRIMARY KEY(transfer_item_id,lot_id)
) STRICT;
```

## stock-transfer-items

Nombre SQL: `stock_transfer_items`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| transfer_id | TEXT | Sí | — | — |
| product_id | TEXT | Sí | — | — |
| sku | TEXT | Sí | — | — |
| product_name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| dispatched_base | INTEGER | Sí | — | — |
| received_base | INTEGER | No | — | — |
| difference_base | INTEGER | No | — | — |
| cost_method | TEXT | No | — | — |
| cost_rate_micros_per_base | INTEGER | No | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `transfer_id` → `stock_transfers.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_stock_transfer_items_2`: único; columnas: transfer_id, product_id; completo.
- `sqlite_autoindex_stock_transfer_items_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_items (
  id TEXT PRIMARY KEY NOT NULL,
  transfer_id TEXT NOT NULL REFERENCES stock_transfers(id) ON DELETE RESTRICT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  sku TEXT NOT NULL,
  product_name TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')),
  dispatched_base INTEGER NOT NULL CHECK(dispatched_base>0),
  received_base INTEGER CHECK(received_base IS NULL OR received_base>=0),
  difference_base INTEGER CHECK(difference_base IS NULL OR difference_base>=0),
  cost_method TEXT,
  cost_rate_micros_per_base INTEGER,
  UNIQUE(transfer_id,product_id)
) STRICT;
```

## stock-transfer-request-lines

Nombre SQL: `stock_transfer_request_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| request_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | 2 |
| product_name | TEXT | Sí | — | — |
| unit | TEXT | Sí | — | — |
| requested_base | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `request_id` → `stock_transfer_requests.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_stock_transfer_request_lines_1`: único; columnas: request_id, product_id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_request_lines (
  request_id TEXT NOT NULL REFERENCES stock_transfer_requests(id),
  product_id TEXT NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')),
  requested_base INTEGER NOT NULL CHECK(requested_base>0),
  PRIMARY KEY(request_id,product_id)
) STRICT;
```

## stock-transfer-requests

Nombre SQL: `stock_transfer_requests`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| from_location_id | TEXT | Sí | — | — |
| to_location_id | TEXT | Sí | — | — |
| note | TEXT | Sí | — | — |
| created_by | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| closed_at_utc | TEXT | No | — | — |
| closed_by | TEXT | No | — | — |
| close_reason | TEXT | No | — | — |

**Relaciones**

- `closed_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `created_by` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `to_location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `from_location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `stock_transfer_requests_route`: no único; columnas: to_location_id, from_location_id, number; completo. SQL: `CREATE INDEX stock_transfer_requests_route ON stock_transfer_requests(to_location_id,from_location_id,number)`
- `sqlite_autoindex_stock_transfer_requests_3`: único; columnas: operation_key; completo.
- `sqlite_autoindex_stock_transfer_requests_2`: único; columnas: number; completo.
- `sqlite_autoindex_stock_transfer_requests_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfer_requests (
  id TEXT PRIMARY KEY,
  number INTEGER NOT NULL UNIQUE,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  from_location_id TEXT NOT NULL REFERENCES locations(id),
  to_location_id TEXT NOT NULL REFERENCES locations(id),
  note TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at_utc TEXT NOT NULL,
  closed_at_utc TEXT,
  closed_by TEXT REFERENCES users(id),
  close_reason TEXT,
  CHECK(from_location_id<>to_location_id)
) STRICT;
```

## stock-transfers

Nombre SQL: `stock_transfers`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| from_location_id | TEXT | Sí | — | — |
| to_location_id | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| note | TEXT | Sí | — | — |
| dispatched_by | TEXT | Sí | — | — |
| dispatched_by_name | TEXT | Sí | — | — |
| dispatched_at_utc | TEXT | Sí | — | — |
| received_by | TEXT | No | — | — |
| received_by_name | TEXT | No | — | — |
| received_at_utc | TEXT | No | — | — |
| cancelled_by | TEXT | No | — | — |
| cancelled_by_name | TEXT | No | — | — |
| cancelled_at_utc | TEXT | No | — | — |
| cancel_reason | TEXT | No | — | — |
| revision | INTEGER | Sí | — | — |
| request_id | TEXT | No | — | — |

**Relaciones**

- `request_id` → `stock_transfer_requests.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `cancelled_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `received_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `dispatched_by` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `to_location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `from_location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `stock_transfers_request`: no único; columnas: request_id, status; completo. SQL: `CREATE INDEX stock_transfers_request ON stock_transfers(request_id,status)`
- `stock_transfers_to_status`: no único; columnas: to_location_id, status; completo. SQL: `CREATE INDEX stock_transfers_to_status ON stock_transfers(to_location_id,status)`
- `stock_transfers_from_status`: no único; columnas: from_location_id, status; completo. SQL: `CREATE INDEX stock_transfers_from_status ON stock_transfers(from_location_id,status)`
- `stock_transfers_status_time`: no único; columnas: status, dispatched_at_utc, id; completo. SQL: `CREATE INDEX stock_transfers_status_time ON stock_transfers(status,dispatched_at_utc DESC,id)`
- `sqlite_autoindex_stock_transfers_2`: único; columnas: number; completo.
- `sqlite_autoindex_stock_transfers_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE stock_transfers (
  id TEXT PRIMARY KEY NOT NULL,
  number INTEGER NOT NULL UNIQUE CHECK(number>0),
  from_location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  to_location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK(status IN ('IN_TRANSIT','RECEIVED','CANCELLED')),
  note TEXT NOT NULL,
  dispatched_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  dispatched_by_name TEXT NOT NULL,
  dispatched_at_utc TEXT NOT NULL,
  received_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
  received_by_name TEXT,
  received_at_utc TEXT,
  cancelled_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
  cancelled_by_name TEXT,
  cancelled_at_utc TEXT,
  cancel_reason TEXT,
  revision INTEGER NOT NULL CHECK(revision>0), request_id TEXT REFERENCES stock_transfer_requests(id),
  CHECK(from_location_id<>to_location_id)
) STRICT;
```

## supplier-invoice-inventory-valuations

Nombre SQL: `supplier_invoice_inventory_valuations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| invoice_line_id | TEXT | Sí | — | 1 |
| product_id | TEXT | Sí | — | — |
| difference_cents | INTEGER | Sí | — | — |
| inventory_part_cents | INTEGER | Sí | — | — |
| period_part_cents | INTEGER | Sí | — | — |
| stock_quantity_base | INTEGER | Sí | — | — |
| stock_revision | INTEGER | Sí | — | — |
| confirmed_inventory_value_cents | INTEGER | Sí | — | — |
| resulting_rate_micros | INTEGER | No | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_line_id` → `supplier_invoice_lines.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_supplier_invoice_inventory_valuations_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_invoice_inventory_valuations_1`: único; columnas: invoice_line_id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_invoice_inventory_valuations (
 invoice_line_id TEXT PRIMARY KEY NOT NULL REFERENCES supplier_invoice_lines(id) ON DELETE RESTRICT,
 product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
 difference_cents INTEGER NOT NULL,
 inventory_part_cents INTEGER NOT NULL,
 period_part_cents INTEGER NOT NULL,
 stock_quantity_base INTEGER NOT NULL CHECK(stock_quantity_base>=0),
 stock_revision INTEGER NOT NULL CHECK(stock_revision>=0),
 confirmed_inventory_value_cents INTEGER NOT NULL CHECK(confirmed_inventory_value_cents>=0),
 resulting_rate_micros INTEGER,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 reason TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL
) STRICT;
```

## supplier-invoice-lines

Nombre SQL: `supplier_invoice_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| invoice_id | TEXT | Sí | — | — |
| position | INTEGER | Sí | — | — |
| product_id | TEXT | No | — | — |
| quantity_base | INTEGER | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |

**Relaciones**

- `product_id` → `products.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_supplier_invoice_lines_2`: único; columnas: invoice_id, position; completo.
- `sqlite_autoindex_supplier_invoice_lines_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_invoice_lines (
 id TEXT PRIMARY KEY NOT NULL,
 invoice_id TEXT NOT NULL REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 position INTEGER NOT NULL CHECK(position>=0),
 product_id TEXT REFERENCES products(id) ON DELETE RESTRICT,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>=0),
 UNIQUE(invoice_id,position)
) STRICT;
```

## supplier-invoice-period-adjustments

Nombre SQL: `supplier_invoice_period_adjustments`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| invoice_line_id | TEXT | Sí | — | 1 |
| business_date | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_line_id` → `supplier_invoice_inventory_valuations.invoice_line_id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_invoice_period_date`: no único; columnas: business_date, invoice_line_id; completo. SQL: `CREATE INDEX supplier_invoice_period_date ON supplier_invoice_period_adjustments(business_date,invoice_line_id)`
- `sqlite_autoindex_supplier_invoice_period_adjustments_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_invoice_period_adjustments_1`: único; columnas: invoice_line_id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_invoice_period_adjustments (
 invoice_line_id TEXT PRIMARY KEY NOT NULL REFERENCES supplier_invoice_inventory_valuations(invoice_line_id) ON DELETE RESTRICT,
 business_date TEXT NOT NULL,
 amount_cents INTEGER NOT NULL,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 reason TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL
) STRICT;
```

## supplier-invoices

Nombre SQL: `supplier_invoices`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| number | INTEGER | Sí | — | — |
| supplier_id | TEXT | Sí | — | — |
| external_type | TEXT | No | — | — |
| external_number | TEXT | No | — | — |
| business_date | TEXT | Sí | — | — |
| total_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |
| due_on | TEXT | No | — | — |
| due_revision | INTEGER | Sí | 1 | — |
| status | TEXT | Sí | — | — |
| legacy_purchase_id | TEXT | No | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `legacy_purchase_id` → `purchases.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_invoices_supplier_number`: no único; columnas: supplier_id, number; completo. SQL: `CREATE INDEX supplier_invoices_supplier_number ON supplier_invoices(supplier_id,number DESC)`
- `supplier_invoices_supplier_date`: no único; columnas: supplier_id, business_date, id; completo. SQL: `CREATE INDEX supplier_invoices_supplier_date ON supplier_invoices(supplier_id,business_date DESC,id)`
- `supplier_invoices_external`: único; columnas: supplier_id, external_type, external_number; parcial. SQL: `CREATE UNIQUE INDEX supplier_invoices_external ON supplier_invoices(supplier_id,external_type,external_number)
 WHERE external_type IS NOT NULL AND external_number IS NOT NULL`
- `sqlite_autoindex_supplier_invoices_4`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_invoices_3`: único; columnas: legacy_purchase_id; completo.
- `sqlite_autoindex_supplier_invoices_2`: único; columnas: number; completo.
- `sqlite_autoindex_supplier_invoices_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_invoices (
 id TEXT PRIMARY KEY NOT NULL,
 number INTEGER NOT NULL UNIQUE CHECK(number>0),
 supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
 external_type TEXT,
 external_number TEXT,
 business_date TEXT NOT NULL,
 total_cents INTEGER NOT NULL CHECK(total_cents BETWEEN 1 AND 9999999999),
 balance_cents INTEGER NOT NULL CHECK(balance_cents BETWEEN 0 AND total_cents),
 due_on TEXT,
 due_revision INTEGER NOT NULL DEFAULT 1 CHECK(due_revision>0),
 status TEXT NOT NULL CHECK(status IN ('POSTED','REVERSED')),
 legacy_purchase_id TEXT UNIQUE REFERENCES purchases(id) ON DELETE RESTRICT,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL,
 CHECK((external_type IS NULL) = (external_number IS NULL))
) STRICT;
```

## supplier-quotations

Nombre SQL: `supplier_quotations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| order_id | TEXT | Sí | — | 1 |
| supplier_id | TEXT | Sí | — | — |
| reference | TEXT | Sí | — | — |

**Relaciones**

- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `order_id` → `replenishment_orders.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_supplier_quotations_2`: único; columnas: supplier_id, reference; completo.
- `sqlite_autoindex_supplier_quotations_1`: único; columnas: order_id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_quotations (
      order_id TEXT PRIMARY KEY REFERENCES replenishment_orders(id),
      supplier_id TEXT NOT NULL REFERENCES parties(id),
      reference TEXT NOT NULL COLLATE NOCASE,
      UNIQUE(supplier_id, reference)
    ) STRICT;
```

## supplier-return-credit-applications

Nombre SQL: `supplier_return_credit_applications`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| credit_id | TEXT | Sí | — | — |
| invoice_id | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| operation_key | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| reversed_at_utc | TEXT | No | — | — |
| reversal_reason | TEXT | No | — | — |
| reversal_actor_user_id | TEXT | No | — | — |

**Relaciones**

- `reversal_actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `credit_id` → `supplier_return_credit_balances.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_return_credit_application_history`: no único; columnas: credit_id, created_at_utc, id; completo. SQL: `CREATE INDEX supplier_return_credit_application_history ON supplier_return_credit_applications(credit_id,created_at_utc DESC,id DESC)`
- `supplier_return_credit_application_invoice`: no único; columnas: invoice_id, credit_id; completo. SQL: `CREATE INDEX supplier_return_credit_application_invoice ON supplier_return_credit_applications(invoice_id,credit_id)`
- `sqlite_autoindex_supplier_return_credit_applications_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_return_credit_applications_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_return_credit_applications (
 id TEXT PRIMARY KEY NOT NULL, credit_id TEXT NOT NULL REFERENCES supplier_return_credit_balances(id) ON DELETE RESTRICT,
 invoice_id TEXT NOT NULL REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0), operation_key TEXT NOT NULL UNIQUE,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, created_at_utc TEXT NOT NULL,
 reversed_at_utc TEXT, reversal_reason TEXT CHECK(reversal_reason IS NULL OR length(reversal_reason) BETWEEN 3 AND 240),
 reversal_actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
 CHECK((reversed_at_utc IS NULL AND reversal_reason IS NULL AND reversal_actor_user_id IS NULL) OR
       (reversed_at_utc IS NOT NULL AND reversal_reason IS NOT NULL AND reversal_actor_user_id IS NOT NULL))
) STRICT;
```

## supplier-return-credit-balances

Nombre SQL: `supplier_return_credit_balances`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| supplier_id | TEXT | Sí | — | — |
| amount_cents | INTEGER | Sí | — | — |
| balance_cents | INTEGER | Sí | — | — |

**Relaciones**

- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `id` → `supplier_return_settlements.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_return_credit_supplier`: no único; columnas: supplier_id, balance_cents, id; completo. SQL: `CREATE INDEX supplier_return_credit_supplier ON supplier_return_credit_balances(supplier_id,balance_cents,id)`
- `sqlite_autoindex_supplier_return_credit_balances_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_return_credit_balances (
 id TEXT PRIMARY KEY NOT NULL REFERENCES supplier_return_settlements(id) ON DELETE RESTRICT,
 supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 balance_cents INTEGER NOT NULL CHECK(balance_cents>=0 AND balance_cents<=amount_cents)
) STRICT;
```

## supplier-return-lines

Nombre SQL: `supplier_return_lines`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| return_id | TEXT | Sí | — | — |
| purchase_item_id | TEXT | Sí | — | — |
| lot_id | TEXT | No | — | — |
| quantity_base | INTEGER | Sí | — | — |

**Relaciones**

- `lot_id` → `inventory_lots.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `purchase_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_id` → `supplier_returns.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_return_lines_purchase`: no único; columnas: purchase_item_id, return_id; completo. SQL: `CREATE INDEX supplier_return_lines_purchase ON supplier_return_lines(purchase_item_id,return_id)`
- `sqlite_autoindex_supplier_return_lines_2`: único; columnas: return_id, purchase_item_id, lot_id; completo.
- `sqlite_autoindex_supplier_return_lines_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_return_lines (
 id TEXT PRIMARY KEY NOT NULL,
 return_id TEXT NOT NULL REFERENCES supplier_returns(id) ON DELETE RESTRICT,
 purchase_item_id TEXT NOT NULL REFERENCES purchase_items(id) ON DELETE RESTRICT,
 lot_id TEXT REFERENCES inventory_lots(id) ON DELETE RESTRICT,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 UNIQUE(return_id,purchase_item_id,lot_id)
) STRICT;
```

## supplier-return-settlements

Nombre SQL: `supplier_return_settlements`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| return_line_id | TEXT | Sí | — | — |
| kind | TEXT | Sí | — | — |
| quantity_base | INTEGER | Sí | — | — |
| amount_cents | INTEGER | Sí | 0 | — |
| invoice_id | TEXT | No | — | — |
| replacement_item_id | TEXT | No | — | — |
| reason | TEXT | No | — | — |
| operation_key | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `replacement_item_id` → `purchase_items.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `invoice_id` → `supplier_invoices.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `return_line_id` → `supplier_return_lines.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_return_replacement_item`: único; columnas: replacement_item_id; parcial. SQL: `CREATE UNIQUE INDEX supplier_return_replacement_item ON supplier_return_settlements(replacement_item_id) WHERE replacement_item_id IS NOT NULL`
- `supplier_return_settlements_line`: no único; columnas: return_line_id; completo. SQL: `CREATE INDEX supplier_return_settlements_line ON supplier_return_settlements(return_line_id)`
- `sqlite_autoindex_supplier_return_settlements_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_return_settlements_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_return_settlements (
 id TEXT PRIMARY KEY NOT NULL,
 return_line_id TEXT NOT NULL REFERENCES supplier_return_lines(id) ON DELETE RESTRICT,
 kind TEXT NOT NULL CHECK(kind IN ('CREDIT','REPLACEMENT','REJECTED','LOSS','RETURNED')),
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
 amount_cents INTEGER NOT NULL DEFAULT 0 CHECK(amount_cents>=0),
 invoice_id TEXT REFERENCES supplier_invoices(id) ON DELETE RESTRICT,
 replacement_item_id TEXT REFERENCES purchase_items(id) ON DELETE RESTRICT,
 reason TEXT,
 operation_key TEXT NOT NULL UNIQUE,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL
) STRICT;
```

## supplier-returns

Nombre SQL: `supplier_returns`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| supplier_id | TEXT | Sí | — | — |
| status | TEXT | Sí | — | — |
| reason | TEXT | Sí | — | — |
| cancellation_reason | TEXT | No | — | — |
| location_id | TEXT | No | — | — |
| operation_key | TEXT | Sí | — | — |
| payload_hash | TEXT | Sí | — | — |
| actor_user_id | TEXT | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| revision | INTEGER | Sí | 1 | — |

**Relaciones**

- `actor_user_id` → `users.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `supplier_id` → `parties.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `supplier_returns_supplier_date`: no único; columnas: supplier_id, created_at_utc, id; completo. SQL: `CREATE INDEX supplier_returns_supplier_date ON supplier_returns(supplier_id,created_at_utc DESC,id DESC)`
- `supplier_returns_supplier_status`: no único; columnas: supplier_id, status, created_at_utc, id; completo. SQL: `CREATE INDEX supplier_returns_supplier_status ON supplier_returns(supplier_id,status,created_at_utc DESC,id)`
- `sqlite_autoindex_supplier_returns_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_supplier_returns_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE supplier_returns (
 id TEXT PRIMARY KEY NOT NULL,
 supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SENT','CLOSED','CANCELLED')),
 reason TEXT NOT NULL CHECK(length(reason) BETWEEN 3 AND 240),
 cancellation_reason TEXT CHECK(cancellation_reason IS NULL OR length(cancellation_reason) BETWEEN 3 AND 240),
 location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT,
 operation_key TEXT NOT NULL UNIQUE,
 payload_hash TEXT NOT NULL,
 actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at_utc TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)
) STRICT;
```

## terminal-locations

Nombre SQL: `terminal_locations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| terminal_id | TEXT | Sí | — | 1 |
| location_id | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: RESTRICT.
- `terminal_id` → `terminals.id`; al actualizar: NO ACTION; al borrar: CASCADE.

**Índices**

- `sqlite_autoindex_terminal_locations_1`: único; columnas: terminal_id; completo.

**Definición efectiva**

```sql
CREATE TABLE terminal_locations (
  terminal_id TEXT PRIMARY KEY NOT NULL REFERENCES terminals(id) ON DELETE CASCADE,
  location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  updated_at_utc TEXT NOT NULL
) STRICT;
```

## terminals

Nombre SQL: `terminals`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| name | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_terminals_2`: único; columnas: name; completo.
- `sqlite_autoindex_terminals_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE terminals (
 id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL UNIQUE, active INTEGER NOT NULL CHECK(active IN (0,1)),
 revision INTEGER NOT NULL CHECK(revision>0), created_at_utc TEXT NOT NULL, updated_at_utc TEXT NOT NULL
) STRICT;
```

## user-operating-locations

Nombre SQL: `user_operating_locations`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| user_id | TEXT | Sí | — | 1 |
| location_id | TEXT | Sí | — | 2 |

**Relaciones**

- `location_id` → `locations.id`; al actualizar: NO ACTION; al borrar: NO ACTION.
- `user_id` → `users.id`; al actualizar: NO ACTION; al borrar: NO ACTION.

**Índices**

- `sqlite_autoindex_user_operating_locations_1`: único; columnas: user_id, location_id; completo.

**Definición efectiva**

```sql
CREATE TABLE user_operating_locations (
  user_id TEXT NOT NULL REFERENCES users(id),
  location_id TEXT NOT NULL REFERENCES locations(id),
  PRIMARY KEY(user_id,location_id)
) STRICT;
```

## users

Nombre SQL: `users`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| username | TEXT | Sí | — | — |
| name | TEXT | Sí | — | — |
| role | TEXT | Sí | — | — |
| active | INTEGER | Sí | — | — |
| password_hash | TEXT | Sí | — | — |
| revision | INTEGER | Sí | — | — |
| created_at_utc | TEXT | Sí | — | — |
| updated_at_utc | TEXT | Sí | — | — |
| system_admin | INTEGER | Sí | 0 | — |
| start_module | TEXT | No | — | — |
| business_unit_id | TEXT | No | — | — |

**Relaciones**

- `business_unit_id` → `business_units.id`; al actualizar: NO ACTION; al borrar: RESTRICT.

**Índices**

- `sqlite_autoindex_users_2`: único; columnas: username; completo.
- `sqlite_autoindex_users_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE "users" (
 id TEXT PRIMARY KEY NOT NULL,
 username TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('SELLER','SUPERVISOR','OWNER','CONSULTANT')),
 active INTEGER NOT NULL CHECK(active IN (0,1)),
 password_hash TEXT NOT NULL,
 revision INTEGER NOT NULL CHECK(revision>0),
 created_at_utc TEXT NOT NULL,
 updated_at_utc TEXT NOT NULL,
 system_admin INTEGER NOT NULL DEFAULT 0 CHECK(system_admin IN (0,1)),
 start_module TEXT,
 business_unit_id TEXT REFERENCES business_units(id) ON DELETE RESTRICT,
 CHECK(system_admin=0 OR role='OWNER')
) STRICT;
```

## weekly-snapshots

Nombre SQL: `weekly_snapshots`.

| Columna | Tipo | NOT NULL | Predeterminado | PK |
|---|---|---|---|---|
| id | TEXT | Sí | — | 1 |
| week_start | TEXT | Sí | — | — |
| version | INTEGER | Sí | — | — |
| operation_key | TEXT | No | — | — |
| generated_at_utc | TEXT | Sí | — | — |
| body_json | TEXT | Sí | — | — |

**Relaciones**

Sin claves foráneas declaradas.

**Índices**

- `sqlite_autoindex_weekly_snapshots_3`: único; columnas: week_start, version; completo.
- `sqlite_autoindex_weekly_snapshots_2`: único; columnas: operation_key; completo.
- `sqlite_autoindex_weekly_snapshots_1`: único; columnas: id; completo.

**Definición efectiva**

```sql
CREATE TABLE weekly_snapshots (
 id TEXT PRIMARY KEY, week_start TEXT NOT NULL, version INTEGER NOT NULL,
 operation_key TEXT UNIQUE, generated_at_utc TEXT NOT NULL, body_json TEXT NOT NULL CHECK(json_valid(body_json)),
 UNIQUE(week_start,version)
) STRICT;
```

## Secuencia de migraciones

| Versión | Primera sentencia (orientación) |
|---|---|
| 1 | CREATE TABLE app_settings (       key TEXT PRIMARY KEY NOT NULL,       value TEXT NOT NULL     ) STRICT |
| 2 | ALTER TABLE app_settings RENAME COLUMN value TO value_json |
| 3 | CREATE TABLE inventory_balances (   product_id TEXT PRIMARY KEY NOT NULL REFERENCES products(id) ON DELETE RESTRICT,   quantity_base INTEGER NOT NULL  |
| 4 | CREATE TABLE sales (  id TEXT PRIMARY KEY NOT NULL, number INTEGER NOT NULL UNIQUE CHECK(number > 0),  checkout_key TEXT NOT NULL UNIQUE, payload_hash |
| 5 | CREATE TABLE users (  id TEXT PRIMARY KEY NOT NULL, username TEXT NOT NULL UNIQUE, name TEXT NOT NULL,  role TEXT NOT NULL CHECK(role IN ('SELLER','SU |
| 6 | CREATE TABLE terminals (  id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL UNIQUE, active INTEGER NOT NULL CHECK(active IN (0,1)),  revision INTEGER N |
| 7 | ALTER TABLE users ADD COLUMN system_admin INTEGER NOT NULL DEFAULT 0 CHECK(system_admin IN (0,1)) |
| 8 | CREATE TABLE product_categories (   id TEXT PRIMARY KEY NOT NULL,   name TEXT NOT NULL COLLATE NOCASE UNIQUE,   search_name TEXT NOT NULL,   active IN |
| 9 | ALTER TABLE products ADD COLUMN internal_barcode TEXT |
| 10 | CREATE TABLE printer_profiles (   id TEXT PRIMARY KEY NOT NULL,   terminal_id TEXT REFERENCES terminals(id),   name TEXT NOT NULL,   format TEXT NOT N |
| 11 | UPDATE business_settings SET business_name='El Perla', revision=revision+1,     updated_at_utc=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE business_nam |
| 12 | UPDATE business_settings SET business_name='Perla Negra', revision=revision+1,     updated_at_utc=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE business_ |
| 13 | ALTER TABLE business_settings ADD COLUMN features_revision INTEGER NOT NULL DEFAULT 1 CHECK(features_revision>0) |
| 14 | CREATE TABLE suppliers (   id TEXT PRIMARY KEY NOT NULL,   name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 140),   search_name TEXT NOT NULL,   ph |
| 15 | CREATE TABLE product_cost_states (   product_id TEXT PRIMARY KEY NOT NULL REFERENCES products(id) ON DELETE RESTRICT,   method TEXT NOT NULL CHECK(met |
| 16 | CREATE TABLE sale_returns (   id TEXT PRIMARY KEY NOT NULL,   number INTEGER NOT NULL UNIQUE CHECK(number>0),   sale_id TEXT NOT NULL REFERENCES sales |
| 17 | CREATE TABLE lot_product_settings (   product_id TEXT PRIMARY KEY NOT NULL REFERENCES products(id) ON DELETE RESTRICT,   enabled INTEGER NOT NULL CHEC |
| 18 | CREATE TABLE price_change_previews (   id TEXT PRIMARY KEY NOT NULL,   input_json TEXT NOT NULL CHECK(json_valid(input_json)),   result_json TEXT NOT  |
| 19 | CREATE TABLE notification_reads (   user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,   notification_key TEXT NOT NULL,   signature TEXT N |
| 20 | CREATE TABLE supplier_payables (   purchase_id TEXT PRIMARY KEY NOT NULL REFERENCES purchases(id) ON DELETE RESTRICT,   supplier_id TEXT NOT NULL REFE |
| 21 | CREATE TABLE customers (   id TEXT PRIMARY KEY NOT NULL,   name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 140),   search_name TEXT NOT NULL,   ph |
| 22 | CREATE TABLE locations (   id TEXT PRIMARY KEY NOT NULL,   name TEXT NOT NULL COLLATE NOCASE UNIQUE,   code TEXT NOT NULL COLLATE NOCASE UNIQUE,   act |
| 23 | CREATE INDEX stock_transfers_from_status ON stock_transfers(from_location_id,status) |
| 24 | CREATE TABLE saved_views (  id TEXT PRIMARY KEY NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,  module TEXT NOT NULL,name TEXT |
| 25 | CREATE TABLE replenishment_calendars (   location_id TEXT PRIMARY KEY REFERENCES locations(id), revision INTEGER NOT NULL CHECK(revision>0),   weekday |
| 26 | CREATE TABLE commercial_price_reviews (  id TEXT PRIMARY KEY, operation_key TEXT NOT NULL, product_id TEXT NOT NULL REFERENCES products(id),  price_ce |
| 27 | CREATE TABLE control_count_sessions (  id TEXT PRIMARY KEY NOT NULL, location_id TEXT NOT NULL REFERENCES locations(id), category_id TEXT,  revision I |
| 28 | ALTER TABLE customer_receivables ADD COLUMN due_on TEXT |
| 29 | CREATE TABLE weekly_snapshots (  id TEXT PRIMARY KEY, week_start TEXT NOT NULL, version INTEGER NOT NULL,  operation_key TEXT UNIQUE, generated_at_utc |
| 30 | CREATE INDEX commercial_events_product_version ON commercial_price_events(product_id,id DESC) |
| 31 | ALTER TABLE users ADD COLUMN start_module TEXT |
| 32 | ALTER TABLE products ADD COLUMN cost_method TEXT CHECK(cost_method IN ('WEIGHTED_AVERAGE','REFERENCE')) |
| 33 | PRAGMA legacy_alter_table=ON |
| 34 | PRAGMA legacy_alter_table=ON |
| 35 | PRAGMA legacy_alter_table=ON |
| 36 | INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES  ('DELIVERY_NOTES_SALES',0,strftime('%Y-%m-%dT%H:%M:%fZ','now')),  ('DELIVERY |
| 37 | INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('PREPARED_ORDERS',0,strftime('%Y-%m-%dT%H:%M:%fZ','now')) |
| 38 | CREATE TABLE business_units (  id TEXT PRIMARY KEY NOT NULL,  name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 100),  secondary INTEGER NOT NULL UN |
| 39 | CREATE TABLE expenses (   id TEXT PRIMARY KEY NOT NULL,   operation_key TEXT NOT NULL UNIQUE,   payload_hash TEXT NOT NULL,   business_date TEXT NOT N |
| 40 | ALTER TABLE business_features ADD COLUMN mode TEXT NOT NULL DEFAULT 'OFF' CHECK(mode IN ('ACTIVE','CLOSING','OFF')) |
| 41 | PRAGMA legacy_alter_table=ON |
| 42 | ALTER TABLE lot_movements ADD COLUMN location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT |
| 43 | ALTER TABLE account_payments ADD COLUMN refund_operation_key TEXT |
| 44 | ALTER TABLE expenses ADD COLUMN due_on TEXT |
| 45 | ALTER TABLE purchases ADD COLUMN receipt_only INTEGER NOT NULL DEFAULT 0 CHECK(receipt_only IN (0,1)) |
| 47 | ALTER TABLE import_batches ADD COLUMN opening_total_rows INTEGER   CHECK(opening_total_rows IS NULL OR (opening_total_rows > 0 AND rows_applied <= ope |
| 48 | PRAGMA legacy_alter_table=ON |
| 49 | CREATE TABLE commercial_documents (  id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('QUOTE','ORDER')),  status TEXT NOT NULL CHECK(status IN ( |
| 50 | ALTER TABLE account_payments ADD COLUMN is_advance INTEGER NOT NULL DEFAULT 0 CHECK(is_advance IN (0,1)) |
| 51 | CREATE TABLE supplier_returns (  id TEXT PRIMARY KEY NOT NULL,  supplier_id TEXT NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,  status TEXT NOT  |
| 52 | CREATE TABLE product_presentations (   id TEXT PRIMARY KEY NOT NULL,   product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,   name TEX |
| 53 | CREATE TABLE fund_accounts (   id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),   opening_d |
| 54 | CREATE TABLE commercial_plan (   id INTEGER PRIMARY KEY CHECK(id=1),   plan TEXT NOT NULL CHECK(plan IN ('LEGACY','NEGRA','NACAR','DORADA')),   revisi |
| 55 | ALTER TABLE locations ADD COLUMN kind TEXT NOT NULL DEFAULT 'STORE' CHECK(kind IN ('STORE','WAREHOUSE')) |
| 56 | CREATE TABLE replenishment_receipt_observations (   id TEXT PRIMARY KEY,   line_id TEXT NOT NULL REFERENCES replenishment_order_lines(id),   quantity_ |
| 57 | ALTER TABLE commercial_documents ADD COLUMN customer_reference TEXT |
| 58 | CREATE TABLE supplier_quotations (       order_id TEXT PRIMARY KEY REFERENCES replenishment_orders(id),       supplier_id TEXT NOT NULL REFERENCES par |
| 59 | CREATE TABLE fiscal_profiles(unit_id TEXT PRIMARY KEY REFERENCES business_units(id), config TEXT NOT NULL CHECK(json_valid(config))) STRICT |
| 60 | ALTER TABLE commercial_documents ADD COLUMN is_orc INTEGER NOT NULL DEFAULT 0 CHECK(is_orc IN(0,1)) |
| 61 | CREATE TABLE collection_numbers (   number INTEGER PRIMARY KEY,   payment_id TEXT NOT NULL UNIQUE REFERENCES account_payments(id) ON DELETE RESTRICT ) |
| 62 | ALTER TABLE commercial_documents ADD COLUMN selling_unit_id TEXT REFERENCES business_units(id) |
| 63 | ALTER TABLE products ADD COLUMN vat_rate_id INTEGER CHECK(vat_rate_id IN (3,4,5,6,8,9)) |
| 64 | CREATE INDEX sales_fiscal_sources ON sales(business_unit_id, created_at_utc DESC, id DESC) WHERE status IN ('CONFIRMED','COMPLETED') AND total_cents>0 |


---

<a id="referencia-api-permisos"></a>

# Referencia de rutas, permisos, filtros y contratos

Referencia generada desde el código del repositorio. Corte documental: 6 de diciembre de 2026. Esquema 64. No contiene datos del comercio.

## Interpretación

La tabla de permisos describe el conjunto base. El servicio también controla propiedad del registro, rol administrativo especial, revisión, estado de caja y módulos habilitados. Los adaptadores HTTP tienen operaciones internas que delegan en estos permisos: no se debe autorizar una URL solamente comparando su nombre con esta matriz.

## Matriz base de permisos

| Operación | Vendedor | Supervisor | Jefe | Administrador | Contador (consulta) |
|---|---|---|---|---|---|
| `audit.list` | — | Sí | Sí | Sí | — |
| `auth.changePassword` | Sí | Sí | Sí | Sí | Sí |
| `auth.logout` | Sí | Sí | Sí | Sí | Sí |
| `auth.status` | Sí | Sí | Sí | Sí | Sí |
| `auth.unlockUser` | — | — | Sí | Sí | — |
| `backup.create` | — | — | Sí | Sí | — |
| `backup.restore` | — | — | Sí | Sí | — |
| `businessUnits.rename` | — | — | Sí | Sí | — |
| `businessUnits.status` | Sí | Sí | Sí | Sí | — |
| `cash.close` | Sí | Sí | Sí | Sí | — |
| `cash.current` | Sí | Sí | Sí | Sí | — |
| `cash.movement` | Sí | Sí | Sí | Sí | — |
| `cash.open` | Sí | Sí | Sí | Sí | — |
| `checkout.cancelDraft` | Sí | Sí | Sí | Sí | — |
| `checkout.getDraft` | Sí | Sí | Sí | Sí | — |
| `checkout.saveDraft` | Sí | Sí | Sí | Sí | — |
| `commercialOrders.cancel` | — | Sí | Sí | Sí | — |
| `commercialOrders.confirm` | — | Sí | Sí | Sí | — |
| `commercialOrders.convert` | — | Sí | Sí | Sí | — |
| `commercialOrders.create` | — | Sí | Sí | Sí | — |
| `commercialOrders.deliver` | — | Sí | Sí | Sí | — |
| `commercialOrders.detail` | — | Sí | Sí | Sí | — |
| `commercialOrders.list` | — | Sí | Sí | Sí | — |
| `commercialOrders.locations` | — | Sí | Sí | Sí | — |
| `commercialOrders.reduceLine` | — | Sí | Sí | Sí | — |
| `commercialOrders.release` | — | Sí | Sí | Sí | — |
| `commercialOrders.reserve` | — | Sí | Sí | Sí | — |
| `commercialOrders.sources` | — | Sí | Sí | Sí | — |
| `commercialQuotes.accept` | — | Sí | Sí | Sí | — |
| `commercialQuotes.create` | — | Sí | Sí | Sí | — |
| `commercialQuotes.detail` | — | Sí | Sí | Sí | — |
| `commercialQuotes.list` | — | Sí | Sí | Sí | — |
| `commercialQuotes.newVersion` | — | Sí | Sí | Sí | — |
| `commercialQuotes.transition` | — | Sí | Sí | Sí | — |
| `control.execute` | — | Sí | Sí | Sí | — |
| `costs.get` | — | Sí | Sí | Sí | — |
| `costs.setReference` | — | Sí | Sí | Sí | — |
| `customerAccounts.collect` | — | Sí | Sí | Sí | — |
| `customerAccounts.detail` | — | Sí | Sí | Sí | Sí |
| `customerAccounts.register` | — | Sí | Sí | Sí | — |
| `customerAdvances.apply` | — | — | Sí | Sí | — |
| `customerAdvances.history` | — | — | Sí | Sí | — |
| `customerAdvances.list` | — | — | Sí | Sí | — |
| `customerAdvances.receive` | — | — | Sí | Sí | — |
| `customerAdvances.refund` | — | — | Sí | Sí | — |
| `customerAdvances.reverse` | — | — | Sí | Sí | — |
| `customerAdvances.summary` | — | — | Sí | Sí | — |
| `customers.get` | Sí | Sí | Sí | Sí | Sí |
| `customers.save` | Sí | Sí | Sí | Sí | — |
| `customers.search` | Sí | Sí | Sí | Sí | Sí |
| `customers.setActive` | — | Sí | Sí | Sí | — |
| `customers.setCredit` | — | — | Sí | Sí | — |
| `dashboard.compare` | — | — | Sí | Sí | Sí |
| `dashboard.monthly` | — | — | Sí | Sí | Sí |
| `deliveryNotes.cancel` | — | Sí | Sí | Sí | — |
| `deliveryNotes.create` | — | Sí | Sí | Sí | — |
| `deliveryNotes.deliver` | — | Sí | Sí | Sí | — |
| `deliveryNotes.detail` | — | Sí | Sí | Sí | — |
| `deliveryNotes.list` | — | Sí | Sí | Sí | — |
| `deliveryNotes.sources` | — | Sí | Sí | Sí | — |
| `expenses.categories` | — | — | Sí | Sí | Sí |
| `expenses.list` | — | — | Sí | Sí | Sí |
| `expenses.pay` | — | — | Sí | Sí | — |
| `expenses.payments` | — | — | Sí | Sí | Sí |
| `expenses.post` | — | — | Sí | Sí | — |
| `expenses.refundPayment` | — | — | Sí | Sí | — |
| `expenses.reverse` | — | — | Sí | Sí | — |
| `expenses.saveCategories` | — | — | Sí | Sí | — |
| `exports.products` | — | — | Sí | Sí | — |
| `exports.purchases` | — | — | Sí | Sí | Sí |
| `exports.sale-items` | — | — | Sí | Sí | Sí |
| `exports.sales` | — | — | Sí | Sí | Sí |
| `exports.shifts` | — | — | Sí | Sí | — |
| `exports.stock` | — | — | Sí | Sí | — |
| `funds.accounts` | — | — | Sí | Sí | — |
| `funds.charge` | — | — | Sí | Sí | — |
| `funds.depositFromCash` | — | — | Sí | Sí | — |
| `funds.linkPayment` | — | — | Sí | Sí | — |
| `funds.movements` | — | — | Sí | Sí | — |
| `funds.open` | — | — | Sí | Sí | — |
| `funds.paymentAccounts` | — | Sí | Sí | Sí | — |
| `funds.reconcile` | — | — | Sí | Sí | — |
| `funds.record` | — | — | Sí | Sí | — |
| `funds.refundCharge` | — | — | Sí | Sí | — |
| `funds.transfer` | — | — | Sí | Sí | — |
| `funds.unlinkedPayments` | — | — | Sí | Sí | — |
| `funds.unreconcile` | — | — | Sí | Sí | — |
| `installments.list` | — | — | Sí | Sí | — |
| `installments.schedule` | — | — | Sí | Sí | — |
| `locations.assignTerminal` | — | — | Sí | Sí | — |
| `locations.inventory` | — | Sí | Sí | Sí | — |
| `locations.list` | — | Sí | Sí | Sí | — |
| `locations.save` | — | — | Sí | Sí | — |
| `locations.summary` | — | — | Sí | Sí | — |
| `lots.enable` | — | Sí | Sí | Sí | — |
| `lots.reconcile` | — | Sí | Sí | Sí | — |
| `lots.setBlocked` | — | Sí | Sí | Sí | — |
| `lots.status` | — | Sí | Sí | Sí | — |
| `lots.trace` | — | Sí | Sí | Sí | — |
| `notifications.list` | — | Sí | Sí | Sí | — |
| `notifications.markRead` | — | Sí | Sí | Sí | — |
| `periodLocks.close` | — | — | Sí | Sí | — |
| `periodLocks.reopen` | — | — | Sí | Sí | — |
| `periodLocks.status` | — | — | Sí | Sí | — |
| `preparedOrders.byNumber` | Sí | Sí | Sí | Sí | — |
| `preparedOrders.cancel` | Sí | Sí | Sí | Sí | — |
| `preparedOrders.create` | Sí | Sí | Sí | Sí | — |
| `preparedOrders.list` | Sí | Sí | Sí | Sí | — |
| `presentations.list` | — | — | Sí | Sí | — |
| `presentations.save` | — | — | Sí | Sí | — |
| `priceLists.assign` | — | — | Sí | Sí | — |
| `priceLists.detail` | — | — | Sí | Sí | — |
| `priceLists.list` | — | — | Sí | Sí | — |
| `priceLists.save` | — | — | Sí | Sí | — |
| `pricing.confirm` | — | — | Sí | Sí | — |
| `pricing.preview` | — | — | Sí | Sí | — |
| `products.applyImport` | — | Sí | Sí | Sí | — |
| `products.createLabel` | — | Sí | Sí | Sí | — |
| `products.findByBarcode` | Sí | Sí | Sí | Sí | — |
| `products.get` | Sí | Sí | Sí | Sí | — |
| `products.labels` | — | Sí | Sí | Sí | — |
| `products.markLabelPrinted` | — | Sí | Sí | Sí | — |
| `products.previewImport` | — | Sí | Sí | Sí | — |
| `products.proposeInternalBarcode` | — | Sí | Sí | Sí | — |
| `products.save` | — | Sí | Sí | Sí | — |
| `products.saveBrand` | — | Sí | Sí | Sí | — |
| `products.saveCategory` | — | Sí | Sí | Sí | — |
| `products.search` | Sí | Sí | Sí | Sí | — |
| `products.setActive` | — | Sí | Sí | Sí | — |
| `products.taxonomy` | — | Sí | Sí | Sí | — |
| `promotions.get` | — | — | Sí | Sí | — |
| `promotions.list` | — | — | Sí | Sí | — |
| `promotions.save` | — | — | Sí | Sí | — |
| `purchases.cancelDraft` | — | Sí | Sí | Sí | — |
| `purchases.detail` | — | Sí | Sí | Sí | Sí |
| `purchases.findByReceiptKey` | — | Sí | Sí | Sí | — |
| `purchases.getDraft` | — | Sí | Sí | Sí | — |
| `purchases.lastCost` | — | Sí | Sí | Sí | — |
| `purchases.list` | — | Sí | Sí | Sí | Sí |
| `purchases.previewVoid` | — | Sí | Sí | Sí | — |
| `purchases.receive` | — | Sí | Sí | Sí | — |
| `purchases.saveDraft` | — | Sí | Sí | Sí | — |
| `purchases.void` | — | Sí | Sí | Sí | — |
| `receipts.create` | Sí | Sí | Sí | Sí | — |
| `receipts.list` | — | Sí | Sí | Sí | — |
| `receipts.markPrinted` | Sí | Sí | Sí | Sí | — |
| `sales.complete` | Sí | Sí | Sí | Sí | — |
| `sales.detail` | Sí | Sí | Sí | Sí | Sí |
| `sales.findByCheckoutKey` | Sí | Sí | Sí | Sí | — |
| `sales.list` | — | Sí | Sí | Sí | Sí |
| `sales.previewReturn` | — | Sí | Sí | Sí | — |
| `sales.previewVoid` | — | Sí | Sí | Sí | — |
| `sales.quote` | Sí | Sí | Sí | Sí | — |
| `sales.return` | — | Sí | Sí | Sí | — |
| `sales.returns` | — | Sí | Sí | Sí | — |
| `sales.void` | — | Sí | Sí | Sí | — |
| `settings.features.get` | Sí | Sí | Sí | Sí | Sí |
| `settings.features.preview` | — | — | Sí | Sí | — |
| `settings.features.save` | — | — | Sí | Sí | — |
| `settings.get` | Sí | Sí | Sí | Sí | — |
| `settings.save` | — | — | Sí | Sí | — |
| `shifts.details` | Sí | Sí | Sí | Sí | — |
| `shifts.list` | — | Sí | Sí | Sí | — |
| `stock.count` | — | Sí | Sí | Sí | — |
| `stock.get` | — | Sí | Sí | Sí | — |
| `stock.listLow` | — | Sí | Sí | Sí | — |
| `stock.movements` | — | Sí | Sí | Sí | — |
| `stock.opening` | — | Sí | Sí | Sí | — |
| `stock.operation` | — | Sí | Sí | Sí | — |
| `stock.record` | — | Sí | Sí | Sí | — |
| `stock.search` | — | Sí | Sí | Sí | — |
| `supplierAccounts.detail` | — | Sí | Sí | Sí | Sí |
| `supplierAccounts.pay` | — | Sí | Sí | Sí | — |
| `supplierAdvances.apply` | — | — | Sí | Sí | — |
| `supplierAdvances.history` | — | — | Sí | Sí | — |
| `supplierAdvances.list` | — | — | Sí | Sí | — |
| `supplierAdvances.receive` | — | — | Sí | Sí | — |
| `supplierAdvances.refund` | — | — | Sí | Sí | — |
| `supplierAdvances.reverse` | — | — | Sí | Sí | — |
| `supplierAdvances.summary` | — | — | Sí | Sí | — |
| `supplierInvoices.costReview` | — | — | Sí | Sí | — |
| `supplierInvoices.create` | — | — | Sí | Sí | — |
| `supplierInvoices.detail` | — | — | Sí | Sí | — |
| `supplierInvoices.inventoryGroup` | — | — | Sí | Sí | — |
| `supplierInvoices.inventoryValuation` | — | — | Sí | Sí | — |
| `supplierInvoices.list` | — | — | Sí | Sí | — |
| `supplierInvoices.match` | — | — | Sí | Sí | — |
| `supplierInvoices.pendingInventoryGroup` | — | — | Sí | Sí | — |
| `supplierInvoices.periodAdjustment` | — | — | Sí | Sí | — |
| `supplierInvoices.receive` | — | — | Sí | Sí | — |
| `supplierInvoices.reverse` | — | — | Sí | Sí | — |
| `supplierReturns.applyCreditBalance` | — | — | Sí | Sí | — |
| `supplierReturns.cancel` | — | — | Sí | Sí | — |
| `supplierReturns.create` | — | — | Sí | Sí | — |
| `supplierReturns.credit` | — | — | Sí | Sí | — |
| `supplierReturns.creditBalance` | — | — | Sí | Sí | — |
| `supplierReturns.creditHistory` | — | — | Sí | Sí | — |
| `supplierReturns.detail` | — | — | Sí | Sí | — |
| `supplierReturns.list` | — | — | Sí | Sí | — |
| `supplierReturns.locations` | — | — | Sí | Sí | — |
| `supplierReturns.nonfinancial` | — | — | Sí | Sí | — |
| `supplierReturns.replacement` | — | — | Sí | Sí | — |
| `supplierReturns.returnPhysical` | — | — | Sí | Sí | — |
| `supplierReturns.reverseCreditApplication` | — | — | Sí | Sí | — |
| `supplierReturns.send` | — | — | Sí | Sí | — |
| `suppliers.get` | — | Sí | Sí | Sí | Sí |
| `suppliers.save` | — | Sí | Sí | Sí | — |
| `suppliers.search` | — | Sí | Sí | Sí | Sí |
| `suppliers.setActive` | — | Sí | Sí | Sí | — |
| `terminals.active` | Sí | Sí | Sí | Sí | — |
| `terminals.list` | — | — | Sí | Sí | — |
| `terminals.save` | — | — | Sí | Sí | — |
| `transfers.cancel` | — | Sí | Sí | Sí | — |
| `transfers.closeRequest` | — | Sí | Sí | Sí | — |
| `transfers.detail` | — | Sí | Sí | Sí | — |
| `transfers.dispatch` | — | Sí | Sí | Sí | — |
| `transfers.list` | — | Sí | Sí | Sí | — |
| `transfers.receive` | — | Sí | Sí | Sí | — |
| `transfers.request` | — | Sí | Sí | Sí | — |
| `transfers.requests` | — | Sí | Sí | Sí | — |
| `users.list` | — | — | Sí | Sí | — |
| `users.save` | — | — | Sí | Sí | — |

## Rutas HTTP (246)

Fuente: [src/server/app.ts](../../src/server/app.ts). Incluye rutas literales y familias registradas mediante bucles. Los archivos estáticos se sirven por separado.

| Método | Ruta | Operación ejecutada |
|---|---|---|
| GET | `/api/v1/audit` | `audit.list` |
| POST | `/api/v1/auth/login` | `auth.login` |
| POST | `/api/v1/auth/logout` | `auth.logout` |
| POST | `/api/v1/auth/password` | `auth.changePassword` |
| GET | `/api/v1/auth/session` | `auth.status` |
| POST | `/api/v1/auth/terminal` | `auth.terminal` |
| POST | `/api/v1/auth/unlock-user` | `auth.unlockUser` |
| GET | `/api/v1/backups` | `backups.list` |
| POST | `/api/v1/backups` | `backups.create` |
| GET | `/api/v1/backups/:id/download` | `backups.download` |
| POST | `/api/v1/backups/:id/preview` | `backups.inspect` |
| POST | `/api/v1/backups/restore` | `backups.restore` |
| POST | `/api/v1/backups/upload` | `backups.upload` |
| GET | `/api/v1/barcodes/:barcode` | `products.findByBarcode` |
| GET | `/api/v1/business-units` | `businessUnits.status` |
| POST | `/api/v1/business-units/rename` | `businessUnits.rename` |
| POST | `/api/v1/cash/close` | `cash.close` |
| GET | `/api/v1/cash/current` | `cash.current` |
| GET | `/api/v1/cash/detail` | `shifts.details` |
| POST | `/api/v1/cash/movement` | `cash.movement` |
| POST | `/api/v1/cash/open` | `cash.open` |
| GET | `/api/v1/cash/shifts` | `shifts.list` |
| POST | `/api/v1/checkout/calculate-weight` | `checkout.calculateWeight` |
| POST | `/api/v1/checkout/cancel` | `checkout.cancelDraft` |
| GET | `/api/v1/checkout/draft` | `checkout.getDraft` |
| PUT | `/api/v1/checkout/draft` | `checkout.saveDraft` |
| GET | `/api/v1/commercial-orders` | `commercialOrders.list` |
| POST | `/api/v1/commercial-orders` | `commercialOrders.create` |
| GET | `/api/v1/commercial-orders/:id` | `commercialOrders.detail` |
| POST | `/api/v1/commercial-orders/cancel` | `commercialOrders.cancel` |
| POST | `/api/v1/commercial-orders/confirm` | `commercialOrders.confirm` |
| POST | `/api/v1/commercial-orders/convert` | `commercialOrders.convert` |
| POST | `/api/v1/commercial-orders/deliver` | `commercialOrders.deliver` |
| GET | `/api/v1/commercial-orders/locations` | `commercialOrders.locations` |
| POST | `/api/v1/commercial-orders/reduce-line` | `commercialOrders.reduceLine` |
| POST | `/api/v1/commercial-orders/release` | `commercialOrders.release` |
| POST | `/api/v1/commercial-orders/reserve` | `commercialOrders.reserve` |
| POST | `/api/v1/commercial-orders/sources` | `commercialOrders.sources` |
| GET | `/api/v1/commercial-quotes` | `commercialQuotes.list` |
| POST | `/api/v1/commercial-quotes` | `commercialQuotes.create` |
| GET | `/api/v1/commercial-quotes/:id` | `commercialQuotes.detail` |
| POST | `/api/v1/commercial-quotes/accept` | `commercialQuotes.accept` |
| POST | `/api/v1/commercial-quotes/new-version` | `commercialQuotes.newVersion` |
| POST | `/api/v1/commercial-quotes/transition` | `commercialQuotes.transition` |
| POST | `/api/v1/control` | `control.execute` |
| POST | `/api/v1/control/export` | `control.export` |
| POST | `/api/v1/control/export-preview` | `control.exportPreview` |
| POST | `/api/v1/customer-advances/apply` | `customerAdvances.apply` |
| POST | `/api/v1/customer-advances/history` | `customerAdvances.history` |
| POST | `/api/v1/customer-advances/list` | `customerAdvances.list` |
| POST | `/api/v1/customer-advances/receive` | `customerAdvances.receive` |
| POST | `/api/v1/customer-advances/refund` | `customerAdvances.refund` |
| POST | `/api/v1/customer-advances/reverse` | `customerAdvances.reverse` |
| POST | `/api/v1/customer-advances/summary` | `customerAdvances.summary` |
| POST | `/api/v1/customer-collections` | `customerAccounts.collect` |
| POST | `/api/v1/customer-collections/list` | `customerAccounts.register` |
| GET | `/api/v1/customers` | `customers.search` |
| POST | `/api/v1/customers` | `customers.save` |
| GET | `/api/v1/customers/:id` | `customers.get` |
| GET | `/api/v1/customers/:id/account` | `customerAccounts.detail` |
| POST | `/api/v1/customers/active` | `customers.setActive` |
| POST | `/api/v1/customers/credit` | `customers.setCredit` |
| GET | `/api/v1/dashboard/comparison` | `dashboard.compare` |
| GET | `/api/v1/dashboard/monthly` | `dashboard.monthly` |
| GET | `/api/v1/delivery-notes` | `deliveryNotes.list` |
| POST | `/api/v1/delivery-notes` | `deliveryNotes.create` |
| GET | `/api/v1/delivery-notes/:id` | `deliveryNotes.detail` |
| POST | `/api/v1/delivery-notes/cancel` | `deliveryNotes.cancel` |
| POST | `/api/v1/delivery-notes/deliver` | `deliveryNotes.deliver` |
| GET | `/api/v1/delivery-notes/sources` | `deliveryNotes.sources` |
| GET | `/api/v1/expenses` | `expenses.list` |
| POST | `/api/v1/expenses` | `expenses.post` |
| GET | `/api/v1/expenses/categories` | `expenses.categories` |
| PUT | `/api/v1/expenses/categories` | `expenses.saveCategories` |
| POST | `/api/v1/expenses/pay` | `expenses.pay` |
| GET | `/api/v1/expenses/payments` | `expenses.payments` |
| POST | `/api/v1/expenses/refund-payment` | `expenses.refundPayment` |
| POST | `/api/v1/expenses/reverse` | `expenses.reverse` |
| POST | `/api/v1/exports/excel` | `exports.excel` |
| POST | `/api/v1/exports/preview` | `exports.preview` |
| GET | `/api/v1/exports/products` | `exports.products` |
| GET | `/api/v1/exports/purchases` | `exports.purchases` |
| GET | `/api/v1/exports/sale-items` | `exports.sale-items` |
| GET | `/api/v1/exports/sales` | `exports.sales` |
| GET | `/api/v1/exports/shifts` | `exports.shifts` |
| GET | `/api/v1/exports/stock` | `exports.stock` |
| POST | `/api/v1/fiscal/configure` | `fiscal.configure` |
| POST | `/api/v1/fiscal/draft` | `fiscal.draft` |
| POST | `/api/v1/fiscal/issue` | `fiscal.issue` |
| POST | `/api/v1/fiscal/lines` | `fiscal.lines` |
| POST | `/api/v1/fiscal/pdf` | `fiscal.pdf` |
| POST | `/api/v1/fiscal/test` | `fiscal.test` |
| POST | `/api/v1/fiscal/view` | `fiscal.view` |
| POST | `/api/v1/funds/accounts/list` | `funds.accounts` |
| POST | `/api/v1/funds/charge` | `funds.charge` |
| POST | `/api/v1/funds/deposit-from-cash` | `funds.depositFromCash` |
| POST | `/api/v1/funds/link-payment` | `funds.linkPayment` |
| POST | `/api/v1/funds/movements/list` | `funds.movements` |
| POST | `/api/v1/funds/open` | `funds.open` |
| POST | `/api/v1/funds/payment-accounts` | `funds.paymentAccounts` |
| POST | `/api/v1/funds/reconcile` | `funds.reconcile` |
| POST | `/api/v1/funds/record` | `funds.record` |
| POST | `/api/v1/funds/refund-charge` | `funds.refundCharge` |
| POST | `/api/v1/funds/transfer` | `funds.transfer` |
| POST | `/api/v1/funds/unlinked-payments` | `funds.unlinkedPayments` |
| POST | `/api/v1/funds/unreconcile` | `funds.unreconcile` |
| GET | `/api/v1/health` | `internal.health` |
| POST | `/api/v1/import/xlsx/preview` | `internal.xlsxPrepared` |
| POST | `/api/v1/installments/list` | `installments.list` |
| POST | `/api/v1/installments/schedule` | `installments.schedule` |
| GET | `/api/v1/locations` | `locations.list` |
| POST | `/api/v1/locations` | `locations.save` |
| GET | `/api/v1/locations/inventory` | `locations.inventory` |
| GET | `/api/v1/locations/summary` | `locations.summary` |
| POST | `/api/v1/locations/terminal` | `locations.assignTerminal` |
| POST | `/api/v1/lots/:id/status` | `lots.setBlocked` |
| GET | `/api/v1/lots/:id/trace` | `lots.trace` |
| GET | `/api/v1/notifications` | `notifications.list` |
| POST | `/api/v1/notifications/read` | `notifications.markRead` |
| POST | `/api/v1/openings/import/commit` | `control.execute` |
| POST | `/api/v1/openings/import/preview` | `internal.openingCsv` |
| POST | `/api/v1/parties/import/commit` | `control.execute` |
| POST | `/api/v1/parties/import/preview` | `control.execute` |
| POST | `/api/v1/period-locks/close` | `periodLocks.close` |
| POST | `/api/v1/period-locks/reopen` | `periodLocks.reopen` |
| POST | `/api/v1/period-locks/status` | `periodLocks.status` |
| GET | `/api/v1/prepared-orders` | `preparedOrders.list` |
| POST | `/api/v1/prepared-orders` | `preparedOrders.create` |
| GET | `/api/v1/prepared-orders/by-number/:number` | `preparedOrders.byNumber` |
| POST | `/api/v1/prepared-orders/cancel` | `preparedOrders.cancel` |
| POST | `/api/v1/presentations/list` | `presentations.list` |
| POST | `/api/v1/presentations/save` | `presentations.save` |
| POST | `/api/v1/price-lists/assign` | `priceLists.assign` |
| POST | `/api/v1/price-lists/detail` | `priceLists.detail` |
| POST | `/api/v1/price-lists/list` | `priceLists.list` |
| POST | `/api/v1/price-lists/save` | `priceLists.save` |
| POST | `/api/v1/pricing/confirm` | `pricing.confirm` |
| POST | `/api/v1/pricing/preview` | `pricing.preview` |
| GET | `/api/v1/products` | `products.search` |
| POST | `/api/v1/products` | `products.save` |
| GET | `/api/v1/products/:id` | `products.get` |
| GET | `/api/v1/products/:id/cost` | `costs.get` |
| PUT | `/api/v1/products/:id/cost` | `costs.setReference` |
| GET | `/api/v1/products/:id/last-cost` | `purchases.lastCost` |
| GET | `/api/v1/products/:id/lots` | `lots.status` |
| POST | `/api/v1/products/:id/lots/enable` | `lots.enable` |
| POST | `/api/v1/products/:id/lots/reconcile` | `lots.reconcile` |
| POST | `/api/v1/products/active` | `products.setActive` |
| POST | `/api/v1/products/brands` | `products.saveBrand` |
| POST | `/api/v1/products/categories` | `products.saveCategory` |
| POST | `/api/v1/products/import/apply` | `products.applyImport` |
| POST | `/api/v1/products/import/preview` | `internal.importPreview` |
| POST | `/api/v1/products/internal-barcode` | `products.proposeInternalBarcode` |
| GET | `/api/v1/products/labels` | `products.labels` |
| POST | `/api/v1/products/labels` | `products.createLabel` |
| POST | `/api/v1/products/labels/printed` | `products.markLabelPrinted` |
| GET | `/api/v1/products/taxonomy` | `products.taxonomy` |
| GET | `/api/v1/promotions` | `promotions.list` |
| POST | `/api/v1/promotions` | `promotions.save` |
| GET | `/api/v1/promotions/:id` | `promotions.get` |
| GET | `/api/v1/purchases` | `purchases.list` |
| POST | `/api/v1/purchases` | `purchases.receive` |
| GET | `/api/v1/purchases/:id` | `purchases.detail` |
| GET | `/api/v1/purchases/:id/void-preview` | `purchases.previewVoid` |
| GET | `/api/v1/purchases/by-key/:key` | `purchases.findByReceiptKey` |
| GET | `/api/v1/purchases/draft` | `purchases.getDraft` |
| PUT | `/api/v1/purchases/draft` | `purchases.saveDraft` |
| POST | `/api/v1/purchases/draft/cancel` | `purchases.cancelDraft` |
| POST | `/api/v1/purchases/void` | `purchases.void` |
| GET | `/api/v1/receipts` | `receipts.list` |
| POST | `/api/v1/receipts` | `receipts.create` |
| POST | `/api/v1/receipts/printed` | `receipts.markPrinted` |
| GET | `/api/v1/sales` | `sales.list` |
| POST | `/api/v1/sales` | `sales.complete` |
| GET | `/api/v1/sales/:id` | `sales.detail` |
| GET | `/api/v1/sales/:id/return-preview` | `sales.previewReturn` |
| GET | `/api/v1/sales/:id/returns` | `sales.returns` |
| GET | `/api/v1/sales/:id/void-preview` | `sales.previewVoid` |
| GET | `/api/v1/sales/by-key/:key` | `sales.findByCheckoutKey` |
| POST | `/api/v1/sales/quote` | `sales.quote` |
| POST | `/api/v1/sales/returns` | `sales.return` |
| POST | `/api/v1/sales/void` | `sales.void` |
| GET | `/api/v1/settings` | `settings.get` |
| PUT | `/api/v1/settings` | `settings.save` |
| GET | `/api/v1/settings/features` | `settings.features.get` |
| PUT | `/api/v1/settings/features` | `settings.features.save` |
| POST | `/api/v1/settings/features/preview` | `settings.features.preview` |
| GET | `/api/v1/stock` | `stock.search` |
| GET | `/api/v1/stock/:id` | `stock.get` |
| GET | `/api/v1/stock/:id/movements` | `stock.movements` |
| POST | `/api/v1/stock/count` | `stock.count` |
| GET | `/api/v1/stock/low` | `stock.listLow` |
| POST | `/api/v1/stock/movement` | `stock.record` |
| POST | `/api/v1/stock/opening` | `stock.opening` |
| GET | `/api/v1/stock/operations/:key` | `stock.operation` |
| POST | `/api/v1/supplier-advances/apply` | `supplierAdvances.apply` |
| POST | `/api/v1/supplier-advances/history` | `supplierAdvances.history` |
| POST | `/api/v1/supplier-advances/list` | `supplierAdvances.list` |
| POST | `/api/v1/supplier-advances/receive` | `supplierAdvances.receive` |
| POST | `/api/v1/supplier-advances/refund` | `supplierAdvances.refund` |
| POST | `/api/v1/supplier-advances/reverse` | `supplierAdvances.reverse` |
| POST | `/api/v1/supplier-advances/summary` | `supplierAdvances.summary` |
| GET | `/api/v1/supplier-invoices` | `supplierInvoices.list` |
| POST | `/api/v1/supplier-invoices` | `supplierInvoices.create` |
| POST | `/api/v1/supplier-invoices/cost-review` | `supplierInvoices.costReview` |
| GET | `/api/v1/supplier-invoices/detail` | `supplierInvoices.detail` |
| POST | `/api/v1/supplier-invoices/inventory-group` | `supplierInvoices.inventoryGroup` |
| POST | `/api/v1/supplier-invoices/inventory-valuation` | `supplierInvoices.inventoryValuation` |
| POST | `/api/v1/supplier-invoices/match` | `supplierInvoices.match` |
| POST | `/api/v1/supplier-invoices/pending-inventory-group` | `supplierInvoices.pendingInventoryGroup` |
| POST | `/api/v1/supplier-invoices/period-adjustment` | `supplierInvoices.periodAdjustment` |
| POST | `/api/v1/supplier-invoices/receive` | `supplierInvoices.receive` |
| POST | `/api/v1/supplier-invoices/reverse` | `supplierInvoices.reverse` |
| POST | `/api/v1/supplier-payments` | `supplierAccounts.pay` |
| GET | `/api/v1/supplier-returns` | `supplierReturns.list` |
| POST | `/api/v1/supplier-returns` | `supplierReturns.create` |
| POST | `/api/v1/supplier-returns/apply-credit-balance` | `supplierReturns.applyCreditBalance` |
| POST | `/api/v1/supplier-returns/cancel` | `supplierReturns.cancel` |
| POST | `/api/v1/supplier-returns/credit` | `supplierReturns.credit` |
| POST | `/api/v1/supplier-returns/credit-balance` | `supplierReturns.creditBalance` |
| GET | `/api/v1/supplier-returns/credit-history` | `supplierReturns.creditHistory` |
| GET | `/api/v1/supplier-returns/detail` | `supplierReturns.detail` |
| GET | `/api/v1/supplier-returns/locations` | `supplierReturns.locations` |
| POST | `/api/v1/supplier-returns/nonfinancial` | `supplierReturns.nonfinancial` |
| POST | `/api/v1/supplier-returns/replacement` | `supplierReturns.replacement` |
| POST | `/api/v1/supplier-returns/return-physical` | `supplierReturns.returnPhysical` |
| POST | `/api/v1/supplier-returns/reverse-credit-application` | `supplierReturns.reverseCreditApplication` |
| POST | `/api/v1/supplier-returns/send` | `supplierReturns.send` |
| GET | `/api/v1/suppliers` | `suppliers.search` |
| POST | `/api/v1/suppliers` | `suppliers.save` |
| GET | `/api/v1/suppliers/:id` | `suppliers.get` |
| GET | `/api/v1/suppliers/:id/account` | `supplierAccounts.detail` |
| POST | `/api/v1/suppliers/active` | `suppliers.setActive` |
| GET | `/api/v1/terminals` | `terminals.list` |
| POST | `/api/v1/terminals` | `terminals.save` |
| GET | `/api/v1/terminals/active` | `terminals.active` |
| GET | `/api/v1/transfers` | `transfers.list` |
| POST | `/api/v1/transfers` | `transfers.dispatch` |
| GET | `/api/v1/transfers/:id` | `transfers.detail` |
| POST | `/api/v1/transfers/cancel` | `transfers.cancel` |
| POST | `/api/v1/transfers/receive` | `transfers.receive` |
| GET | `/api/v1/transfers/requests` | `transfers.requests` |
| POST | `/api/v1/transfers/requests` | `transfers.request` |
| POST | `/api/v1/transfers/requests/close` | `transfers.closeRequest` |
| GET | `/api/v1/users` | `users.list` |
| POST | `/api/v1/users` | `users.save` |

## Exportación XLSX: datasets y filtros

Dentro de un filtro múltiple se aplica OR; entre filtros, AND. No se admite combinar simultáneamente la variante simple y múltiple de una misma clave.

| Dataset | Título | Filtros simples admitidos | Variantes múltiples |
|---|---|---|---|
| `users` | Usuarios | `query`, `status`, `role` | `statuses`, `roles` |
| `products` | Productos | `query`, `status`, `categoryId`, `brandId` | `statuses`, `categoryIds`, `brandIds` |
| `stock` | Stock | `query`, `filter`, `categoryId`, `brandId`, `includeInactive` | `stockFilters`, `categoryIds`, `brandIds` |
| `customers` | Clientes | `query`, `activeOnly` | `statuses` |
| `suppliers` | Proveedores | `query`, `status` | `statuses` |
| `promotions` | Promociones | `query`, `view` | `views` |
| `sales` | Ventas | `fromDate`, `toDate`, `status`, `businessUnitId` | `statuses` |
| `purchases` | Compras | `fromDate`, `toDate`, `status` | `statuses` |
| `shifts` | Turnos | `fromDate`, `toDate`, `status`, `terminalId` | `statuses`, `terminalIds` |
| `audit` | Actividad | `fromDate`, `toDate`, `operation` | `operations` |
| `inventory` | Existencias por ubicación | `locationId`, `query` | `locationIds` |
| `transfers` | Traslados | `status` | `statuses` |
| `dashboard` | Resumen mensual | `month` | — |
| `payments` | Medios de pago | `month` | — |
| `ranking` | Productos más vendidos | `month`, `rank`, `topCount` | — |
| `lowStock` | Reposición | `month` | — |
| `profitability` | Margen bruto | `month` | — |
| `locations` | Ubicaciones | `month` | — |
| `comparison` | Comparación | `preset`, `from`, `to` | — |
| `customerAccount` | Cuenta del cliente | `customerId` | — |
| `supplierAccount` | Cuenta del proveedor | `supplierId` | — |
| `supplierReturnPending` | Recuperos pendientes de proveedor | `supplierId` | — |
| `movements` | Movimientos de stock | `productId`, `fromDate`, `toDate` | — |
| `lotTrace` | Trazabilidad de lote | `lotId`, `fromDate`, `toDate`, `locationId` | `locationIds` |
| `fundMovements` | Movimientos de fondos | `accountId` | — |
| `saleDetail` | Detalle de venta | `saleId` | — |
| `purchaseDetail` | Detalle de compra | `purchaseId` | — |

## Subacciones de Control

`POST /api/v1/control` recibe `{ area, action, input }`. La exportación usa `/api/v1/control/export` con las acciones de exportación admitidas. Inventario de nombres comparados explícitamente en cada servicio; sus esquemas y puertas de autorización permanecen en el archivo enlazado.

| Área | Acciones declaradas | Servicio |
|---|---|---|
| `workspace` | `applyView`, `deleteView`, `home`, `preference`, `savePreference`, `saveView`, `views` | [src/worker/control/workspace.ts](../../src/worker/control/workspace.ts) |
| `replenishment` | `calendar`, `cancel`, `confirm`, `create`, `detail`, `export`, `list`, `locations`, `observed`, `receive`, `reschedule`, `resolveObservation`, `saveCalendar`, `saveProductRule`, `suggest`, `suppliers` | [src/worker/control/replenishment.ts](../../src/worker/control/replenishment.ts) |
| `commercial` | `activity`, `export`, `exportActivity`, `exportWeekly`, `options`, `prices`, `review`, `rotation`, `settings`, `weekly.ensure`, `weekly.get`, `weekly.recalculate`, `weekly.versions` | [src/worker/control/commercial.ts](../../src/worker/control/commercial.ts) |
| `operations` | `agenda`, `agendaDate`, `agendaHistory`, `agendaSettlement`, `cashDifferences`, `cashReview`, `countApply`, `countGet`, `countLine`, `countSessions`, `countStart`, `expiries`, `export`, `metadata` | [src/worker/control/operations.ts](../../src/worker/control/operations.ts) |

## Contratos compartidos y esquemas Zod

Los nombres siguientes son exportaciones del código; la definición exacta enlazada conserva campos, restricciones y tipos compuestos. Las validaciones adicionales de servicio no se reducen a estos esquemas.

### src/shared/advances.ts

[src/shared/advances.ts](../../src/shared/advances.ts)

`AdvanceReceiveSchema`, `AdvanceApplySchema`, `AdvanceReversalSchema`, `AdvanceRefundSchema`.

### src/shared/auth.ts

[src/shared/auth.ts](../../src/shared/auth.ts)

`RoleSchema`, `Role`, `PasswordSchema`, `AdminPasswordSchema`, `BootstrapSchema`, `LoginSchema`, `UserSaveSchema`, `ChangePasswordSchema`, `UnlockUserSchema`, `BootstrapInput`, `LoginInput`, `UserSaveInput`, `ChangePasswordInput`, `UnlockUserInput`, `User`, `AuthStatus`, `UserSchema`.

### src/shared/business-units.ts

[src/shared/business-units.ts](../../src/shared/business-units.ts)

`PRIMARY_UNIT_ID`, `SECONDARY_UNIT_ID`, `BusinessUnit`, `BusinessUnitStatus`, `BusinessUnitRenameSchema`, `BusinessUnitRename`.

### src/shared/catalog.ts

[src/shared/catalog.ts](../../src/shared/catalog.ts)

`IdSchema`, `ProductInputSchema`, `ProductSaveSchema`, `ProductInput`, `ProductSaveInput`, `Product`, `LabelStatusSchema`, `ProductLabel`, `ProductLabelPage`, `ProductLabelListSchema`, `ProductLabelCreateSchema`, `ProductLabelPrintSchema`, `TaxonomyItemSchema`, `TaxonomyItem`, `ProductTaxonomy`, `TaxonomySaveSchema`, `TaxonomySaveInput`, `ProductSearchSchema`, `ProductSearchInput`, `SetActiveSchema`, `SetActiveInput`, `ProductPage`, `ImportPreview`, `ApplyImportSchema`, `ApplyImportInput`, `ImportResult`, `DraftBodySchema`, `SaveDraftSchema`, `SaveDraftInput`, `DraftRecord`.

### src/shared/commercial-control.ts

[src/shared/commercial-control.ts](../../src/shared/commercial-control.ts)

`CommercialFilterSchema`, `CommercialFilter`, `PriceReviewSchema`, `CommercialSettingsSchema`, `WeekRequestSchema`, `WeekRecalculateSchema`, `CommercialItem`, `CommercialPage`, `WeeklySummary`, `ControlSheet`, `ControlExport`.

### src/shared/commercial-orders.ts

[src/shared/commercial-orders.ts](../../src/shared/commercial-orders.ts)

`CommercialLineSchema`, `CommercialQuoteSchema`, `CommercialOrderSchema`, `CommercialListSchema`, `CommercialDocumentRevisionSchema`, `CommercialDeliverySchema`.

### src/shared/contracts.ts

[src/shared/contracts.ts](../../src/shared/contracts.ts)

`SystemStatusSchema`, `SystemStatus`, `AppErrorSchema`, `Result`, `SystemHealthResultSchema`, `BochaApi`, `IPC`.

### src/shared/control.ts

[src/shared/control.ts](../../src/shared/control.ts)

`ControlRequestSchema`, `ControlRequest`, `ControlExportRequestSchema`, `SavedViewModule`, `SavedViewSchema`, `SavedView`, `ControlPending`, `ControlHome`.

### src/shared/costs.ts

[src/shared/costs.ts](../../src/shared/costs.ts)

`CostReferenceSchema`, `CostReferenceInput`, `ProductCost`.

### src/shared/customers.ts

[src/shared/customers.ts](../../src/shared/customers.ts)

`CustomerSaveSchema`, `CustomerSearchSchema`, `CustomerCreditSchema`, `CustomerSetActiveSchema`, `CustomerCollectionMethodSchema`, `CustomerCollectionInputSchema`, `CustomerSaveInput`, `CustomerCollectionInput`, `Customer`, `CustomerPage`, `CustomerCollection`, `CustomerAccount`, `CollectionRow`.

### src/shared/delivery-notes.ts

[src/shared/delivery-notes.ts](../../src/shared/delivery-notes.ts)

`DeliveryNoteKindSchema`, `DeliveryNoteKind`, `deliveryNoteFeatures`, `deliveryNoteLabels`, `DeliveryNoteCreateSchema`, `DeliveryNoteListSchema`, `DeliveryNoteSourcesSchema`, `DeliveryNoteIdSchema`, `DeliveryNoteActionSchema`, `DeliveryNoteCreate`, `DeliveryNoteAction`, `DeliveryNoteSource`, `DeliveryNoteSnapshot`, `RelatedDocument`, `DeliveryNote`, `DeliveryNotePage`.

### src/shared/errors.ts

[src/shared/errors.ts](../../src/shared/errors.ts)

`AppError`, `DomainError`, `normalizeError`, `failure`.

### src/shared/excel.ts

[src/shared/excel.ts](../../src/shared/excel.ts)

`excelTitles`, `ExcelDataset`, `excelFilterKeys`, `excelMultipleKeys`, `ExcelFiltersSchema`, `ExcelFilters`, `excelTitle`, `ExcelSelectionSchema`, `ExcelPageSchema`, `ExcelPreview`, `ExcelRequestSchema`, `ExcelPreviewRequestSchema`.

### src/shared/expenses.ts

[src/shared/expenses.ts](../../src/shared/expenses.ts)

`ExpenseCategoriesSaveSchema`, `ExpensePostSchema`, `ExpenseReverseSchema`, `ExpensePaymentRefundSchema`, `ExpenseListSchema`, `ExpensePaySchema`, `ExpensePost`, `ExpenseReverse`, `ExpensePay`, `Expense`.

### src/shared/features.ts

[src/shared/features.ts](../../src/shared/features.ts)

`FeatureKeySchema`, `FeatureKey`, `FeatureStateSchema`, `FeatureState`, `FeatureFlagsSchema`, `FeatureFlags`, `FeatureStatusSchema`, `FeatureStatus`, `FeatureSelectionSchema`, `FeatureSelection`, `FeatureChangeInputSchema`, `FeatureChangeInput`.

### src/shared/fiscal.ts

[src/shared/fiscal.ts](../../src/shared/fiscal.ts)

`validCuit`, `profileSchema`, `Profile`, `receiverSchema`, `Receiver`, `SourceLine`, `Source`, `Invoice`, `FiscalRow`, `FiscalView`.

### src/shared/frontend-operations.ts

[src/shared/frontend-operations.ts](../../src/shared/frontend-operations.ts)

`Terminal`, `RegisterShift`, `RegisterMovement`, `ShiftDetail`, `AuditEvent`, `OperationPage`.

### src/shared/funds.ts

[src/shared/funds.ts](../../src/shared/funds.ts)

`FundLinkPaymentSchema`, `FundDepositSchema`, `FundOpenSchema`, `FundTransferSchema`, `FundManualSchema`, `FundChargeSchema`, `FundChargeRefundSchema`, `FundCursorSchema`, `FundMovementListSchema`, `FundReconcileSchema`, `FundUnreconcileSchema`, `PeriodCloseSchema`, `PeriodReopenSchema`.

### src/shared/location-reports.ts

[src/shared/location-reports.ts](../../src/shared/location-reports.ts)

`LocationSummaryRequestSchema`, `LocationSummaryRequest`, `LocationPerformance`, `LocationSummaryItem`, `LocationSummary`.

### src/shared/locations.ts

[src/shared/locations.ts](../../src/shared/locations.ts)

`LocationKindSchema`, `LocationKind`, `LocationSaveSchema`, `LocationInventorySchema`, `LocationInventory`, `TerminalLocationSchema`, `TransferDispatchSchema`, `TransferRequestSchema`, `TransferRequestCloseSchema`, `StockTransferRequest`, `TransferReceiveSchema`, `TransferCancelSchema`, `TransferListSchema`, `LocationSaveInput`, `TransferDispatchInput`, `TransferReceiveInput`, `TransferCancelInput`, `Location`, `TransferItem`, `StockTransfer`.

### src/shared/lots.ts

[src/shared/lots.ts](../../src/shared/lots.ts)

`LotTraceInput`, `LotTraceEntry`, `LotReconcileSchema`, `LotSetBlockedSchema`, `InventoryLot`, `LotProductStatus`, `LotReconcileInput`, `LotSetBlockedInput`.

### src/shared/notifications.ts

[src/shared/notifications.ts](../../src/shared/notifications.ts)

`NotificationDestinationSchema`, `NotificationMarkReadSchema`, `NotificationMarkRead`, `BusinessNotification`, `NotificationInbox`.

### src/shared/operational-control.ts

[src/shared/operational-control.ts](../../src/shared/operational-control.ts)

`ControlPageSchema`, `CountLot`, `CountLine`, `CountSession`, `ControlPage`, `AgendaRow`, `CashDifference`, `ExpiryRow`, `ControlMetadata`.

### src/shared/operations.ts

[src/shared/operations.ts](../../src/shared/operations.ts)

`OperationSchemas`, `OperationName`.

### src/shared/order-sources.ts

[src/shared/order-sources.ts](../../src/shared/order-sources.ts)

`OrderSource`, `Source`, `SetOrderSources`, `StockPlan`, `InternalNote`.

### src/shared/payment-terms.ts

[src/shared/payment-terms.ts](../../src/shared/payment-terms.ts)

`InstallmentScheduleSchema`, `InstallmentScheduleInput`, `ObligationInstallmentsSchema`, `ObligationInstallmentsInput`, `InstallmentScheduleCommandSchema`.

### src/shared/prepared-orders.ts

[src/shared/prepared-orders.ts](../../src/shared/prepared-orders.ts)

`PreparedOrderCreateSchema`, `PreparedOrderListSchema`, `PreparedOrderNumberSchema`, `PreparedOrderCancelSchema`, `PreparedOrder`, `PreparedOrderCreate`, `PreparedOrderList`, `PreparedOrderCancel`.

### src/shared/presentations.ts

[src/shared/presentations.ts](../../src/shared/presentations.ts)

`PresentationSaveSchema`, `PresentationSaveInput`.

### src/shared/price-lists.ts

[src/shared/price-lists.ts](../../src/shared/price-lists.ts)

`PriceListSaveSchema`, `PriceListItemSchema`, `PriceListPatchSchema`, `PriceListDocumentSaveSchema`.

### src/shared/pricing.ts

[src/shared/pricing.ts](../../src/shared/pricing.ts)

`PriceChangeSchema`, `PricePreviewSchema`, `PriceConfirmSchema`, `PricePreviewInput`, `PriceConfirmInput`, `PricePreview`, `PriceChangeBatch`.

### src/shared/promotions.ts

[src/shared/promotions.ts](../../src/shared/promotions.ts)

`PromotionSaveSchema`, `PromotionSaveInput`, `Promotion`.

### src/shared/purchases.ts

[src/shared/purchases.ts](../../src/shared/purchases.ts)

`SupplierSaveSchema`, `SupplierSetActiveSchema`, `SupplierSearchSchema`, `PurchaseDraftLineSchema`, `PurchaseDraftBodySchema`, `PurchaseDraftSaveSchema`, `PurchaseReceiveSchema`, `PurchaseSearchSchema`, `PurchaseVoidSchema`, `SupplierSaveInput`, `SupplierSetActiveInput`, `SupplierSearchInput`, `PurchaseDraftBody`, `PurchaseDraftSaveInput`, `PurchaseReceiveInput`, `PurchaseSearchInput`, `PurchaseVoidInput`, `Supplier`, `SupplierPage`, `PurchaseDraftRecord`, `PurchaseItem`, `PurchaseEvent`, `PurchaseDetail`, `PurchaseSummary`, `PurchasePage`, `PurchaseVoidPreview`.

### src/shared/receipts.ts

[src/shared/receipts.ts](../../src/shared/receipts.ts)

`ReceiptFormatSchema`, `ReceiptStatusSchema`, `ReceiptCreateSchema`, `ReceiptListSchema`, `ReceiptMarkPrintedSchema`, `ReceiptCreateInput`, `ReceiptSnapshot`, `SaleReceipt`, `ReceiptPage`.

### src/shared/replenishment.ts

[src/shared/replenishment.ts](../../src/shared/replenishment.ts)

`SuggestionQuerySchema`, `OrderCreateSchema`, `OrderChangeSchema`, `OrderConfirmSchema`, `OrderCancelSchema`, `OrderRescheduleSchema`, `OrderReceiveSchema`, `OrderResolveObservationSchema`, `OrderListSchema`, `CalendarSchema`, `ProductRuleSchema`, `ReplenishmentLine`, `ReceiptObservation`, `ReplenishmentOrder`, `Suggestion`, `SuggestionPage`, `ReplenishmentCalendar`.

### src/shared/reports.ts

[src/shared/reports.ts](../../src/shared/reports.ts)

`MonthSchema`, `MonthlyRequestSchema`, `ComparisonRequestSchema`, `ComparisonRequest`, `ReportTotals`, `RankedProduct`, `ProfitabilityBreakdown`, `MonthlyReport`, `PeriodComparison`.

### src/shared/requests.ts

[src/shared/requests.ts](../../src/shared/requests.ts)

`RequestSchemas`, `Operation`, `validateRequest`, `isTrustedSender`.

### src/shared/returns.ts

[src/shared/returns.ts](../../src/shared/returns.ts)

`ReturnItemSchema`, `ReturnConfirmSchema`, `ReturnConfirmInput`, `ReturnPreview`, `SaleReturnDetail`.

### src/shared/sales.ts

[src/shared/sales.ts](../../src/shared/sales.ts)

`PaymentSchema`, `PaymentInput`, `CheckoutSchema`, `CheckoutInput`, `SaleQuoteSchema`, `SaleQuote`, `VoidSchema`, `VoidInput`, `SalesSearchSchema`, `SalesSearchInput`, `SaleSummary`, `SaleDetail`, `SalePage`, `VoidPreview`.

### src/shared/stock.ts

[src/shared/stock.ts](../../src/shared/stock.ts)

`StockFilterSchema`, `StockState`, `StockCountSchema`, `StockRecordSchema`, `StockSearchSchema`, `StockMovementsSchema`, `StockCountInput`, `StockRecordInput`, `StockSearchInput`, `StockMovementsInput`, `StockBalance`, `StockMovement`, `StockPage`, `MovementPage`.

### src/shared/supplier-accounts.ts

[src/shared/supplier-accounts.ts](../../src/shared/supplier-accounts.ts)

`SupplierPaymentMethodSchema`, `SupplierPaymentInputSchema`, `SupplierPaymentMethod`, `SupplierPaymentInput`, `SupplierPayable`, `SupplierPayment`, `SupplierCredit`, `SupplierAccount`.

### src/shared/supplier-invoices.ts

[src/shared/supplier-invoices.ts](../../src/shared/supplier-invoices.ts)

`LinkedSupplierReceiptSchema`, `SupplierInvoicePeriodAdjustmentSchema`, `SupplierInvoiceInventoryGroupSchema`, `SupplierInvoiceInventoryValuationSchema`, `SupplierInvoiceCostReviewSchema`, `SupplierInvoiceCreateSchema`, `SupplierInvoiceCreate`, `SupplierInvoiceMatchSchema`, `SupplierInvoiceMatch`.

### src/shared/supplier-returns.ts

[src/shared/supplier-returns.ts](../../src/shared/supplier-returns.ts)

`SupplierReturnDraftSchema`, `SupplierReturnCancelSchema`, `SupplierReturnSendSchema`, `SupplierReturnNonfinancialSchema`, `SupplierReturnPhysicalSchema`, `SupplierReturnCreditSchema`, `SupplierReturnReplacementSchema`, `SupplierReturnListSchema`, `SupplierReturnDetailSchema`, `SupplierReturnCreditBalanceSchema`, `SupplierReturnCreditApplySchema`, `SupplierReturnCreditReverseSchema`, `SupplierReturnCreditHistorySchema`.

### src/shared/vat.ts

[src/shared/vat.ts](../../src/shared/vat.ts)

`rates`, `vatOptions`, `vatLabel`, `withVat`, `splitVat`, `groupedVat`.

### src/shared/web.ts

[src/shared/web.ts](../../src/shared/web.ts)

`SelectTerminalSchema`, `WeightCalculatorSchema`, `BackupIdSchema`, `RestoreBackupSchema`, `WebSession`, `WebLogin`, `WebSaleDetail`.


---

<a id="referencia-inventario"></a>

# Inventario de código, dependencias, comandos y pruebas

Referencia generada desde el código del repositorio. Corte documental: 6 de diciembre de 2026. Esquema 64. No contiene datos del comercio.

## Identificación

Paquete: `perla-negra-pos`. Producto: Perla Negra POS. Versión: 0.1.0. Node: `>=24 <25`. npm: `>=11 <12`.

## Comandos declarados

| Script npm | Comando |
|---|---|
| `setup` | `npm ci --ignore-scripts && npm run postinstall` |
| `postinstall` | `node scripts/install-native.mjs` |
| `dev` | `electron-vite dev` |
| `dev:web` | `vite --config vite.web.config.ts` |
| `build` | `npm run typecheck && electron-vite build` |
| `build:web` | `vite build --config vite.web.config.ts` |
| `start` | `electron-vite preview` |
| `typecheck` | `tsc --noEmit` |
| `lint` | `eslint . --max-warnings=0` |
| `format` | `prettier --write src tests *.ts *.json *.yaml *.yml scripts/*.{mjs,ts} .github/workflows/*.yml` |
| `format:check` | `prettier --check src tests *.ts *.json *.yaml *.yml scripts/*.{mjs,ts} .github/workflows/*.yml` |
| `test` | `node scripts/build-api.mjs && node scripts/run-tests.mjs` |
| `test:watch` | `node scripts/run-tests.mjs --watch` |
| `benchmark:queries` | `node scripts/benchmark-queries.mjs` |
| `test:e2e` | `npm run build && playwright test` |
| `test:packaged` | `node scripts/run-packaged-tests.mjs` |
| `check` | `npm run typecheck && npm run lint && npm test && npm run build && npm run build:web && npm run build:api` |
| `native:check` | `node scripts/install-native.mjs` |
| `pack:win` | `npm run build && electron-builder --win --x64 --dir` |
| `dist:win` | `npm run build && electron-builder --win nsis --x64` |
| `docker:up` | `docker compose up --build -d --wait perla` |
| `docker:down` | `docker compose stop perla` |
| `docker:check` | `docker compose --profile tools run --rm check` |
| `build:api` | `node scripts/build-api.mjs` |
| `start:api` | `node dist/api/index.cjs` |
| `demo:market:seed` | `node scripts/seed-market-history.mjs` |
| `demo:market:start` | `node scripts/start-five-month-demo.mjs` |
| `admin:api` | `node dist/api/cli.cjs` |
| `test:web` | `npm run build:web && npm run build:api && playwright test --config playwright.web.config.ts` |

## dependencies

| Dependencia | Versión declarada |
|---|---|
| @fastify/cookie | `11.1.2` |
| @fastify/helmet | `13.1.1` |
| @fastify/rate-limit | `11.2.0` |
| @fontsource/cinzel | `5.2.8` |
| @fontsource/manrope | `5.2.8` |
| @tanstack/react-query | `5.103.1` |
| @xmldom/xmldom | `0.9.12` |
| better-sqlite3 | `13.0.3` |
| csv-parse | `7.0.2` |
| exceljs | `4.4.0` |
| fastify | `5.12.7` |
| node-forge | `1.4.4` |
| pdf-lib | `1.17.1` |
| qrcode | `1.5.4` |
| react | `19.3.0` |
| react-dom | `19.3.0` |
| zod | `4.6.5` |
| zustand | `5.0.15` |

## devDependencies

| Dependencia | Versión declarada |
|---|---|
| @eslint/js | `10.0.1` |
| @playwright/test | `1.63.0` |
| @swc/core | `1.16.2` |
| @types/better-sqlite3 | `9.6.0` |
| @types/node | `24.13.5` |
| @types/node-forge | `1.3.14` |
| @types/qrcode | `1.5.5` |
| @types/react | `19.3.0` |
| @types/react-dom | `19.3.0` |
| @vitejs/plugin-react | `5.2.0` |
| electron | `44.4.1` |
| electron-builder | `26.15.3` |
| electron-vite | `5.0.0` |
| esbuild | `0.28.2` |
| eslint | `10.10.0` |
| eslint-plugin-react-hooks | `7.1.1` |
| globals | `17.12.0` |
| prettier | `3.9.7` |
| tsx | `4.23.13` |
| typescript | `6.0.3` |
| typescript-eslint | `8.70.0` |
| vite | `7.3.6` |
| vitest | `4.1.11` |

## overrides

| Dependencia | Versión declarada |
|---|---|
| exceljs | `{"uuid":"11.1.1"}` |

## Archivos de implementación (413)

Inventario de TS, TSX, CSS, SQL y HTML. Se excluyen artefactos compilados, imágenes y tipografías.

- [src/domain/advances.ts](../../src/domain/advances.ts) — 29 líneas.
- [src/domain/barcode.ts](../../src/domain/barcode.ts) — 22 líneas.
- [src/domain/commercial-reservations.ts](../../src/domain/commercial-reservations.ts) — 13 líneas.
- [src/domain/consultant-policy.ts](../../src/domain/consultant-policy.ts) — 30 líneas.
- [src/domain/costs.ts](../../src/domain/costs.ts) — 74 líneas.
- [src/domain/features.ts](../../src/domain/features.ts) — 250 líneas.
- [src/domain/inventory.ts](../../src/domain/inventory.ts) — 44 líneas.
- [src/domain/payment.ts](../../src/domain/payment.ts) — 28 líneas.
- [src/domain/permissions.ts](../../src/domain/permissions.ts) — 254 líneas.
- [src/domain/promotions.ts](../../src/domain/promotions.ts) — 214 líneas.
- [src/domain/purchases.ts](../../src/domain/purchases.ts) — 21 líneas.
- [src/domain/ranking.ts](../../src/domain/ranking.ts) — 17 líneas.
- [src/domain/returns.ts](../../src/domain/returns.ts) — 34 líneas.
- [src/domain/sale.ts](../../src/domain/sale.ts) — 59 líneas.
- [src/domain/scan-queue.ts](../../src/domain/scan-queue.ts) — 32 líneas.
- [src/domain/supplier-accounts.ts](../../src/domain/supplier-accounts.ts) — 35 líneas.
- [src/domain/supplier-invoice-matching.ts](../../src/domain/supplier-invoice-matching.ts) — 77 líneas.
- [src/domain/supplier-return-recovery.ts](../../src/domain/supplier-return-recovery.ts) — 17 líneas.
- [src/domain/values.ts](../../src/domain/values.ts) — 53 líneas.
- [src/domain/weight.ts](../../src/domain/weight.ts) — 13 líneas.
- [src/domain/wholesale-rules.ts](../../src/domain/wholesale-rules.ts) — 135 líneas.
- [src/main/bootstrap.ts](../../src/main/bootstrap.ts) — 78 líneas.
- [src/main/ipc.ts](../../src/main/ipc.ts) — 71 líneas.
- [src/main/preload.ts](../../src/main/preload.ts) — 173 líneas.
- [src/main/worker-client.ts](../../src/main/worker-client.ts) — 253 líneas.
- [src/renderer/App.tsx](../../src/renderer/App.tsx) — 1066 líneas.
- [src/renderer/api.ts](../../src/renderer/api.ts) — 16 líneas.
- [src/renderer/components/ControlExportHost.tsx](../../src/renderer/components/ControlExportHost.tsx) — 115 líneas.
- [src/renderer/components/Dialog.tsx](../../src/renderer/components/Dialog.tsx) — 69 líneas.
- [src/renderer/components/EntityActivity.tsx](../../src/renderer/components/EntityActivity.tsx) — 26 líneas.
- [src/renderer/components/EntityPicker.tsx](../../src/renderer/components/EntityPicker.tsx) — 348 líneas.
- [src/renderer/components/ExportButton.tsx](../../src/renderer/components/ExportButton.tsx) — 678 líneas.
- [src/renderer/components/ExportRowPicker.tsx](../../src/renderer/components/ExportRowPicker.tsx) — 203 líneas.
- [src/renderer/components/Icon.tsx](../../src/renderer/components/Icon.tsx) — 97 líneas.
- [src/renderer/components/PageHeader.tsx](../../src/renderer/components/PageHeader.tsx) — 50 líneas.
- [src/renderer/components/PerlaBrand.tsx](../../src/renderer/components/PerlaBrand.tsx) — 33 líneas.
- [src/renderer/components/PerlaLoading.tsx](../../src/renderer/components/PerlaLoading.tsx) — 27 líneas.
- [src/renderer/components/PerlaNegraLogo.tsx](../../src/renderer/components/PerlaNegraLogo.tsx) — 8 líneas.
- [src/renderer/components/ReasonDialog.tsx](../../src/renderer/components/ReasonDialog.tsx) — 88 líneas.
- [src/renderer/components/SavedViews.tsx](../../src/renderer/components/SavedViews.tsx) — 174 líneas.
- [src/renderer/components/SidebarEntry.tsx](../../src/renderer/components/SidebarEntry.tsx) — 101 líneas.
- [src/renderer/components/SidebarGroup.tsx](../../src/renderer/components/SidebarGroup.tsx) — 69 líneas.
- [src/renderer/components/catalogPicker.ts](../../src/renderer/components/catalogPicker.ts) — 28 líneas.
- [src/renderer/components/picker.css](../../src/renderer/components/picker.css) — 121 líneas.
- [src/renderer/components/sidebar-entry.css](../../src/renderer/components/sidebar-entry.css) — 64 líneas.
- [src/renderer/components/useRememberedState.ts](../../src/renderer/components/useRememberedState.ts) — 51 líneas.
- [src/renderer/development-crypto.ts](../../src/renderer/development-crypto.ts) — 12 líneas.
- [src/renderer/document-navigation.ts](../../src/renderer/document-navigation.ts) — 146 líneas.
- [src/renderer/env.d.ts](../../src/renderer/env.d.ts) — 7 líneas.
- [src/renderer/features/accounts/AdvancesPanel.tsx](../../src/renderer/features/accounts/AdvancesPanel.tsx) — 359 líneas.
- [src/renderer/features/accounts/CollectionsPage.tsx](../../src/renderer/features/accounts/CollectionsPage.tsx) — 472 líneas.
- [src/renderer/features/accounts/OpeningCreditsPanel.tsx](../../src/renderer/features/accounts/OpeningCreditsPanel.tsx) — 205 líneas.
- [src/renderer/features/accounts/collections.css](../../src/renderer/features/accounts/collections.css) — 61 líneas.
- [src/renderer/features/audit/AuditPage.tsx](../../src/renderer/features/audit/AuditPage.tsx) — 191 líneas.
- [src/renderer/features/audit/operation-labels.ts](../../src/renderer/features/audit/operation-labels.ts) — 76 líneas.
- [src/renderer/features/auth/ChangePassword.tsx](../../src/renderer/features/auth/ChangePassword.tsx) — 80 líneas.
- [src/renderer/features/auth/ConsultantReadOnly.tsx](../../src/renderer/features/auth/ConsultantReadOnly.tsx) — 173 líneas.
- [src/renderer/features/auth/Login.tsx](../../src/renderer/features/auth/Login.tsx) — 156 líneas.
- [src/renderer/features/auth/UserList.tsx](../../src/renderer/features/auth/UserList.tsx) — 448 líneas.
- [src/renderer/features/backups/BackupsPage.tsx](../../src/renderer/features/backups/BackupsPage.tsx) — 294 líneas.
- [src/renderer/features/checkout/Checkout.tsx](../../src/renderer/features/checkout/Checkout.tsx) — 815 líneas.
- [src/renderer/features/checkout/DiscountDialog.tsx](../../src/renderer/features/checkout/DiscountDialog.tsx) — 95 líneas.
- [src/renderer/features/checkout/InlineQuantity.tsx](../../src/renderer/features/checkout/InlineQuantity.tsx) — 118 líneas.
- [src/renderer/features/checkout/PaymentDialog.tsx](../../src/renderer/features/checkout/PaymentDialog.tsx) — 592 líneas.
- [src/renderer/features/checkout/ProductSearch.tsx](../../src/renderer/features/checkout/ProductSearch.tsx) — 135 líneas.
- [src/renderer/features/checkout/WeightDialog.tsx](../../src/renderer/features/checkout/WeightDialog.tsx) — 106 líneas.
- [src/renderer/features/checkout/controller.ts](../../src/renderer/features/checkout/controller.ts) — 601 líneas.
- [src/renderer/features/checkout/draft-writer.ts](../../src/renderer/features/checkout/draft-writer.ts) — 85 líneas.
- [src/renderer/features/checkout/quick-checkout.css](../../src/renderer/features/checkout/quick-checkout.css) — 97 líneas.
- [src/renderer/features/checkout/quick-payment.ts](../../src/renderer/features/checkout/quick-payment.ts) — 15 líneas.
- [src/renderer/features/checkout/scanner-focus.ts](../../src/renderer/features/checkout/scanner-focus.ts) — 12 líneas.
- [src/renderer/features/commercial-orders/AllocateDocument.tsx](../../src/renderer/features/commercial-orders/AllocateDocument.tsx) — 119 líneas.
- [src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx) — 1041 líneas.
- [src/renderer/features/commercial-orders/DispatchOrder.tsx](../../src/renderer/features/commercial-orders/DispatchOrder.tsx) — 271 líneas.
- [src/renderer/features/commercial-orders/DocumentDraft.tsx](../../src/renderer/features/commercial-orders/DocumentDraft.tsx) — 144 líneas.
- [src/renderer/features/commercial-orders/OrderLineActions.tsx](../../src/renderer/features/commercial-orders/OrderLineActions.tsx) — 172 líneas.
- [src/renderer/features/commercial-orders/StockOrigin.tsx](../../src/renderer/features/commercial-orders/StockOrigin.tsx) — 215 líneas.
- [src/renderer/features/commercial-orders/commercial-editor.css](../../src/renderer/features/commercial-orders/commercial-editor.css) — 246 líneas.
- [src/renderer/features/commercial-orders/dispatch.css](../../src/renderer/features/commercial-orders/dispatch.css) — 159 líneas.
- [src/renderer/features/commercial-orders/document-draft.css](../../src/renderer/features/commercial-orders/document-draft.css) — 61 líneas.
- [src/renderer/features/commercial-orders/stock-origin.css](../../src/renderer/features/commercial-orders/stock-origin.css) — 55 líneas.
- [src/renderer/features/control/AgendaPanel.tsx](../../src/renderer/features/control/AgendaPanel.tsx) — 502 líneas.
- [src/renderer/features/control/CommercialPanel.tsx](../../src/renderer/features/control/CommercialPanel.tsx) — 473 líneas.
- [src/renderer/features/control/ControlHome.tsx](../../src/renderer/features/control/ControlHome.tsx) — 254 líneas.
- [src/renderer/features/control/InstallmentsDialog.tsx](../../src/renderer/features/control/InstallmentsDialog.tsx) — 113 líneas.
- [src/renderer/features/control/OperationsPanel.tsx](../../src/renderer/features/control/OperationsPanel.tsx) — 921 líneas.
- [src/renderer/features/control/ReplenishmentPanel.tsx](../../src/renderer/features/control/ReplenishmentPanel.tsx) — 1298 líneas.
- [src/renderer/features/control/StructuredActivityPanel.tsx](../../src/renderer/features/control/StructuredActivityPanel.tsx) — 283 líneas.
- [src/renderer/features/control/WeeklyPanel.tsx](../../src/renderer/features/control/WeeklyPanel.tsx) — 276 líneas.
- [src/renderer/features/control/client.ts](../../src/renderer/features/control/client.ts) — 38 líneas.
- [src/renderer/features/control/home-menu.css](../../src/renderer/features/control/home-menu.css) — 229 líneas.
- [src/renderer/features/control/home-priorities.ts](../../src/renderer/features/control/home-priorities.ts) — 11 líneas.
- [src/renderer/features/customers/CustomerPage.tsx](../../src/renderer/features/customers/CustomerPage.tsx) — 535 líneas.
- [src/renderer/features/dashboard/AnimatedValue.tsx](../../src/renderer/features/dashboard/AnimatedValue.tsx) — 35 líneas.
- [src/renderer/features/dashboard/DailySalesChart.tsx](../../src/renderer/features/dashboard/DailySalesChart.tsx) — 300 líneas.
- [src/renderer/features/dashboard/DashboardPage.tsx](../../src/renderer/features/dashboard/DashboardPage.tsx) — 466 líneas.
- [src/renderer/features/dashboard/LocationSummary.tsx](../../src/renderer/features/dashboard/LocationSummary.tsx) — 188 líneas.
- [src/renderer/features/dashboard/LowStock.tsx](../../src/renderer/features/dashboard/LowStock.tsx) — 79 líneas.
- [src/renderer/features/dashboard/Management.tsx](../../src/renderer/features/dashboard/Management.tsx) — 179 líneas.
- [src/renderer/features/dashboard/MonthlyReportPrint.tsx](../../src/renderer/features/dashboard/MonthlyReportPrint.tsx) — 242 líneas.
- [src/renderer/features/dashboard/PaymentBreakdown.tsx](../../src/renderer/features/dashboard/PaymentBreakdown.tsx) — 73 líneas.
- [src/renderer/features/dashboard/PeriodComparison.tsx](../../src/renderer/features/dashboard/PeriodComparison.tsx) — 178 líneas.
- [src/renderer/features/dashboard/ProductShareChart.tsx](../../src/renderer/features/dashboard/ProductShareChart.tsx) — 100 líneas.
- [src/renderer/features/dashboard/RankingLimitSelect.tsx](../../src/renderer/features/dashboard/RankingLimitSelect.tsx) — 28 líneas.
- [src/renderer/features/dashboard/TopCategories.tsx](../../src/renderer/features/dashboard/TopCategories.tsx) — 100 líneas.
- [src/renderer/features/dashboard/TopProducts.tsx](../../src/renderer/features/dashboard/TopProducts.tsx) — 131 líneas.
- [src/renderer/features/dashboard/chart-data.ts](../../src/renderer/features/dashboard/chart-data.ts) — 68 líneas.
- [src/renderer/features/delivery-notes/DeliveryNotesPage.tsx](../../src/renderer/features/delivery-notes/DeliveryNotesPage.tsx) — 923 líneas.
- [src/renderer/features/delivery-notes/delivery-notes.css](../../src/renderer/features/delivery-notes/delivery-notes.css) — 410 líneas.
- [src/renderer/features/documents/DocumentHeader.tsx](../../src/renderer/features/documents/DocumentHeader.tsx) — 27 líneas.
- [src/renderer/features/documents/DocumentLines.tsx](../../src/renderer/features/documents/DocumentLines.tsx) — 105 líneas.
- [src/renderer/features/documents/QuickFilters.tsx](../../src/renderer/features/documents/QuickFilters.tsx) — 21 líneas.
- [src/renderer/features/documents/document-lines.css](../../src/renderer/features/documents/document-lines.css) — 247 líneas.
- [src/renderer/features/documents/document-register.css](../../src/renderer/features/documents/document-register.css) — 223 líneas.
- [src/renderer/features/documents/quick-filters.css](../../src/renderer/features/documents/quick-filters.css) — 33 líneas.
- [src/renderer/features/expenses/ExpenseRegister.tsx](../../src/renderer/features/expenses/ExpenseRegister.tsx) — 32 líneas.
- [src/renderer/features/expenses/ExpensesPanel.tsx](../../src/renderer/features/expenses/ExpensesPanel.tsx) — 694 líneas.
- [src/renderer/features/fiscal/FiscalPanel.tsx](../../src/renderer/features/fiscal/FiscalPanel.tsx) — 824 líneas.
- [src/renderer/features/fiscal/fiscal.css](../../src/renderer/features/fiscal/fiscal.css) — 57 líneas.
- [src/renderer/features/fiscal/vat-summary.css](../../src/renderer/features/fiscal/vat-summary.css) — 17 líneas.
- [src/renderer/features/funds/FundsHistory.tsx](../../src/renderer/features/funds/FundsHistory.tsx) — 145 líneas.
- [src/renderer/features/funds/FundsPanel.tsx](../../src/renderer/features/funds/FundsPanel.tsx) — 474 líneas.
- [src/renderer/features/funds/FundsWorkspace.tsx](../../src/renderer/features/funds/FundsWorkspace.tsx) — 39 líneas.
- [src/renderer/features/funds/PaymentAccountSelector.tsx](../../src/renderer/features/funds/PaymentAccountSelector.tsx) — 77 líneas.
- [src/renderer/features/funds/PeriodLockPanel.tsx](../../src/renderer/features/funds/PeriodLockPanel.tsx) — 88 líneas.
- [src/renderer/features/help/HelpPage.tsx](../../src/renderer/features/help/HelpPage.tsx) — 83 líneas.
- [src/renderer/features/help/help.css](../../src/renderer/features/help/help.css) — 19 líneas.
- [src/renderer/features/help/search.ts](../../src/renderer/features/help/search.ts) — 24 líneas.
- [src/renderer/features/help/topics.ts](../../src/renderer/features/help/topics.ts) — 673 líneas.
- [src/renderer/features/history/ReturnDialog.tsx](../../src/renderer/features/history/ReturnDialog.tsx) — 217 líneas.
- [src/renderer/features/history/SaleDetail.tsx](../../src/renderer/features/history/SaleDetail.tsx) — 390 líneas.
- [src/renderer/features/history/SalesList.tsx](../../src/renderer/features/history/SalesList.tsx) — 243 líneas.
- [src/renderer/features/locations/LocationsPage.tsx](../../src/renderer/features/locations/LocationsPage.tsx) — 1170 líneas.
- [src/renderer/features/locations/transfer-validation.ts](../../src/renderer/features/locations/transfer-validation.ts) — 5 líneas.
- [src/renderer/features/notifications/NotificationBell.tsx](../../src/renderer/features/notifications/NotificationBell.tsx) — 148 líneas.
- [src/renderer/features/order-workflow.css](../../src/renderer/features/order-workflow.css) — 191 líneas.
- [src/renderer/features/prepared-orders/PreparedOrderCash.tsx](../../src/renderer/features/prepared-orders/PreparedOrderCash.tsx) — 251 líneas.
- [src/renderer/features/prepared-orders/PreparedOrdersPage.tsx](../../src/renderer/features/prepared-orders/PreparedOrdersPage.tsx) — 453 líneas.
- [src/renderer/features/prepared-orders/order-estimate.ts](../../src/renderer/features/prepared-orders/order-estimate.ts) — 22 líneas.
- [src/renderer/features/products/ImportPreview.tsx](../../src/renderer/features/products/ImportPreview.tsx) — 180 líneas.
- [src/renderer/features/products/PresentationsManager.tsx](../../src/renderer/features/products/PresentationsManager.tsx) — 35 líneas.
- [src/renderer/features/products/PriceBulkDialog.tsx](../../src/renderer/features/products/PriceBulkDialog.tsx) — 80 líneas.
- [src/renderer/features/products/PriceListsManager.tsx](../../src/renderer/features/products/PriceListsManager.tsx) — 486 líneas.
- [src/renderer/features/products/ProductForm.tsx](../../src/renderer/features/products/ProductForm.tsx) — 387 líneas.
- [src/renderer/features/products/ProductList.tsx](../../src/renderer/features/products/ProductList.tsx) — 653 líneas.
- [src/renderer/features/products/ProductVat.tsx](../../src/renderer/features/products/ProductVat.tsx) — 88 líneas.
- [src/renderer/features/products/TaxonomyManager.tsx](../../src/renderer/features/products/TaxonomyManager.tsx) — 219 líneas.
- [src/renderer/features/products/price-list-editor.ts](../../src/renderer/features/products/price-list-editor.ts) — 35 líneas.
- [src/renderer/features/products/product-selection.ts](../../src/renderer/features/products/product-selection.ts) — 22 líneas.
- [src/renderer/features/products/product-vat.css](../../src/renderer/features/products/product-vat.css) — 44 líneas.
- [src/renderer/features/promotions/PromotionForm.tsx](../../src/renderer/features/promotions/PromotionForm.tsx) — 565 líneas.
- [src/renderer/features/promotions/PromotionPage.tsx](../../src/renderer/features/promotions/PromotionPage.tsx) — 239 líneas.
- [src/renderer/features/purchases/PurchaseDetail.tsx](../../src/renderer/features/purchases/PurchaseDetail.tsx) — 183 líneas.
- [src/renderer/features/purchases/PurchaseDraft.tsx](../../src/renderer/features/purchases/PurchaseDraft.tsx) — 693 líneas.
- [src/renderer/features/purchases/PurchaseHistory.tsx](../../src/renderer/features/purchases/PurchaseHistory.tsx) — 108 líneas.
- [src/renderer/features/purchases/PurchaseWorkspace.tsx](../../src/renderer/features/purchases/PurchaseWorkspace.tsx) — 146 líneas.
- [src/renderer/features/purchases/SupplierAccountDialog.tsx](../../src/renderer/features/purchases/SupplierAccountDialog.tsx) — 511 líneas.
- [src/renderer/features/purchases/SupplierForm.tsx](../../src/renderer/features/purchases/SupplierForm.tsx) — 99 líneas.
- [src/renderer/features/purchases/SupplierInvoicesPanel.tsx](../../src/renderer/features/purchases/SupplierInvoicesPanel.tsx) — 675 líneas.
- [src/renderer/features/purchases/SupplierList.tsx](../../src/renderer/features/purchases/SupplierList.tsx) — 151 líneas.
- [src/renderer/features/purchases/SupplierQuotations.tsx](../../src/renderer/features/purchases/SupplierQuotations.tsx) — 305 líneas.
- [src/renderer/features/purchases/SupplierReturnCreditsPanel.tsx](../../src/renderer/features/purchases/SupplierReturnCreditsPanel.tsx) — 202 líneas.
- [src/renderer/features/purchases/SupplierReturnsPanel.tsx](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx) — 527 líneas.
- [src/renderer/features/purchases/controller.ts](../../src/renderer/features/purchases/controller.ts) — 53 líneas.
- [src/renderer/features/purchases/draft-writer.ts](../../src/renderer/features/purchases/draft-writer.ts) — 87 líneas.
- [src/renderer/features/purchases/pending.ts](../../src/renderer/features/purchases/pending.ts) — 39 líneas.
- [src/renderer/features/purchases/supplier-return-selection.ts](../../src/renderer/features/purchases/supplier-return-selection.ts) — 22 líneas.
- [src/renderer/features/receipts/ReceiptPrint.tsx](../../src/renderer/features/receipts/ReceiptPrint.tsx) — 111 líneas.
- [src/renderer/features/receipts/ReceiptQueue.tsx](../../src/renderer/features/receipts/ReceiptQueue.tsx) — 70 líneas.
- [src/renderer/features/register/RegisterGate.tsx](../../src/renderer/features/register/RegisterGate.tsx) — 445 líneas.
- [src/renderer/features/register/ShiftHistory.tsx](../../src/renderer/features/register/ShiftHistory.tsx) — 327 líneas.
- [src/renderer/features/settings/BusinessUnitsPanel.tsx](../../src/renderer/features/settings/BusinessUnitsPanel.tsx) — 103 líneas.
- [src/renderer/features/settings/FeaturesPanel.tsx](../../src/renderer/features/settings/FeaturesPanel.tsx) — 568 líneas.
- [src/renderer/features/settings/OpeningImport.tsx](../../src/renderer/features/settings/OpeningImport.tsx) — 259 líneas.
- [src/renderer/features/settings/PartyImport.tsx](../../src/renderer/features/settings/PartyImport.tsx) — 228 líneas.
- [src/renderer/features/settings/ScannerTest.tsx](../../src/renderer/features/settings/ScannerTest.tsx) — 120 líneas.
- [src/renderer/features/settings/SettingsPage.tsx](../../src/renderer/features/settings/SettingsPage.tsx) — 586 líneas.
- [src/renderer/features/settings/business-units.css](../../src/renderer/features/settings/business-units.css) — 50 líneas.
- [src/renderer/features/settings/feature-draft.ts](../../src/renderer/features/settings/feature-draft.ts) — 52 líneas.
- [src/renderer/features/settings/feature-groups.ts](../../src/renderer/features/settings/feature-groups.ts) — 44 líneas.
- [src/renderer/features/settings/feature-locations.ts](../../src/renderer/features/settings/feature-locations.ts) — 65 líneas.
- [src/renderer/features/stock/LotLabel.tsx](../../src/renderer/features/stock/LotLabel.tsx) — 33 líneas.
- [src/renderer/features/stock/LotManager.tsx](../../src/renderer/features/stock/LotManager.tsx) — 201 líneas.
- [src/renderer/features/stock/LotTracePanel.tsx](../../src/renderer/features/stock/LotTracePanel.tsx) — 143 líneas.
- [src/renderer/features/stock/MovementForm.tsx](../../src/renderer/features/stock/MovementForm.tsx) — 225 líneas.
- [src/renderer/features/stock/MovementHistory.tsx](../../src/renderer/features/stock/MovementHistory.tsx) — 145 líneas.
- [src/renderer/features/stock/PendingMovement.tsx](../../src/renderer/features/stock/PendingMovement.tsx) — 97 líneas.
- [src/renderer/features/stock/StockList.tsx](../../src/renderer/features/stock/StockList.tsx) — 379 líneas.
- [src/renderer/features/stock/lot-links.ts](../../src/renderer/features/stock/lot-links.ts) — 19 líneas.
- [src/renderer/features/stock/pending.ts](../../src/renderer/features/stock/pending.ts) — 49 líneas.
- [src/renderer/index.html](../../src/renderer/index.html) — 40 líneas.
- [src/renderer/main.tsx](../../src/renderer/main.tsx) — 33 líneas.
- [src/renderer/navigation-policy.ts](../../src/renderer/navigation-policy.ts) — 23 líneas.
- [src/renderer/navigation.ts](../../src/renderer/navigation.ts) — 127 líneas.
- [src/renderer/styles/admin.css](../../src/renderer/styles/admin.css) — 92 líneas.
- [src/renderer/styles/commerce.css](../../src/renderer/styles/commerce.css) — 258 líneas.
- [src/renderer/styles/controls.css](../../src/renderer/styles/controls.css) — 356 líneas.
- [src/renderer/styles/home.css](../../src/renderer/styles/home.css) — 442 líneas.
- [src/renderer/styles/loading.css](../../src/renderer/styles/loading.css) — 142 líneas.
- [src/renderer/styles/merchandise.css](../../src/renderer/styles/merchandise.css) — 315 líneas.
- [src/renderer/styles/operational.css](../../src/renderer/styles/operational.css) — 1663 líneas.
- [src/renderer/styles/perla.css](../../src/renderer/styles/perla.css) — 3973 líneas.
- [src/renderer/styles/pulse.css](../../src/renderer/styles/pulse.css) — 1348 líneas.
- [src/renderer/styles/results.css](../../src/renderer/styles/results.css) — 867 líneas.
- [src/renderer/styles/tokens.css](../../src/renderer/styles/tokens.css) — 3099 líneas.
- [src/renderer/styles/typography.css](../../src/renderer/styles/typography.css) — 62 líneas.
- [src/renderer/validation-config.ts](../../src/renderer/validation-config.ts) — 5 líneas.
- [src/renderer/web-client.ts](../../src/renderer/web-client.ts) — 368 líneas.
- [src/server/app.ts](../../src/server/app.ts) — 909 líneas.
- [src/server/backups/service.ts](../../src/server/backups/service.ts) — 722 líneas.
- [src/server/cli.ts](../../src/server/cli.ts) — 195 líneas.
- [src/server/config.ts](../../src/server/config.ts) — 98 líneas.
- [src/server/control-export.ts](../../src/server/control-export.ts) — 68 líneas.
- [src/server/excel-brand.ts](../../src/server/excel-brand.ts) — 110 líneas.
- [src/server/excel-stream-writer.ts](../../src/server/excel-stream-writer.ts) — 74 líneas.
- [src/server/excel.ts](../../src/server/excel.ts) — 1408 líneas.
- [src/server/export-selection.ts](../../src/server/export-selection.ts) — 116 líneas.
- [src/server/fiscal/arca.ts](../../src/server/fiscal/arca.ts) — 287 líneas.
- [src/server/fiscal/pdf.ts](../../src/server/fiscal/pdf.ts) — 165 líneas.
- [src/server/fiscal/service.ts](../../src/server/fiscal/service.ts) — 281 líneas.
- [src/server/frontend.ts](../../src/server/frontend.ts) — 34 líneas.
- [src/server/index.ts](../../src/server/index.ts) — 44 líneas.
- [src/server/lease.ts](../../src/server/lease.ts) — 25 líneas.
- [src/server/opening-preview-worker.ts](../../src/server/opening-preview-worker.ts) — 10 líneas.
- [src/server/opening-preview.ts](../../src/server/opening-preview.ts) — 40 líneas.
- [src/server/product-export-snapshot.ts](../../src/server/product-export-snapshot.ts) — 52 líneas.
- [src/server/product-export-worker.ts](../../src/server/product-export-worker.ts) — 132 líneas.
- [src/server/product-export.ts](../../src/server/product-export.ts) — 105 líneas.
- [src/server/rpc.ts](../../src/server/rpc.ts) — 107 líneas.
- [src/server/runtime.ts](../../src/server/runtime.ts) — 692 líneas.
- [src/server/sales-export-snapshot.ts](../../src/server/sales-export-snapshot.ts) — 68 líneas.
- [src/server/worker.ts](../../src/server/worker.ts) — 76 líneas.
- [src/server/xlsx-import.ts](../../src/server/xlsx-import.ts) — 33 líneas.
- [src/shared/advances.ts](../../src/shared/advances.ts) — 49 líneas.
- [src/shared/auth.ts](../../src/shared/auth.ts) — 91 líneas.
- [src/shared/business-units.ts](../../src/shared/business-units.ts) — 22 líneas.
- [src/shared/catalog.ts](../../src/shared/catalog.ts) — 184 líneas.
- [src/shared/commercial-control.ts](../../src/shared/commercial-control.ts) — 100 líneas.
- [src/shared/commercial-orders.ts](../../src/shared/commercial-orders.ts) — 50 líneas.
- [src/shared/contracts.ts](../../src/shared/contracts.ts) — 350 líneas.
- [src/shared/control.ts](../../src/shared/control.ts) — 98 líneas.
- [src/shared/costs.ts](../../src/shared/costs.ts) — 22 líneas.
- [src/shared/customers.ts](../../src/shared/customers.ts) — 141 líneas.
- [src/shared/delivery-notes.ts](../../src/shared/delivery-notes.ts) — 107 líneas.
- [src/shared/errors.ts](../../src/shared/errors.ts) — 66 líneas.
- [src/shared/excel.ts](../../src/shared/excel.ts) — 218 líneas.
- [src/shared/expenses.ts](../../src/shared/expenses.ts) — 95 líneas.
- [src/shared/features.ts](../../src/shared/features.ts) — 148 líneas.
- [src/shared/fiscal.ts](../../src/shared/fiscal.ts) — 85 líneas.
- [src/shared/frontend-operations.ts](../../src/shared/frontend-operations.ts) — 45 líneas.
- [src/shared/funds.ts](../../src/shared/funds.ts) — 76 líneas.
- [src/shared/location-reports.ts](../../src/shared/location-reports.ts) — 48 líneas.
- [src/shared/locations.ts](../../src/shared/locations.ts) — 163 líneas.
- [src/shared/lots.ts](../../src/shared/lots.ts) — 68 líneas.
- [src/shared/notifications.ts](../../src/shared/notifications.ts) — 26 líneas.
- [src/shared/operational-control.ts](../../src/shared/operational-control.ts) — 90 líneas.
- [src/shared/operations.ts](../../src/shared/operations.ts) — 81 líneas.
- [src/shared/order-sources.ts](../../src/shared/order-sources.ts) — 35 líneas.
- [src/shared/payment-terms.ts](../../src/shared/payment-terms.ts) — 25 líneas.
- [src/shared/prepared-orders.ts](../../src/shared/prepared-orders.ts) — 57 líneas.
- [src/shared/presentations.ts](../../src/shared/presentations.ts) — 25 líneas.
- [src/shared/price-lists.ts](../../src/shared/price-lists.ts) — 75 líneas.
- [src/shared/pricing.ts](../../src/shared/pricing.ts) — 29 líneas.
- [src/shared/promotions.ts](../../src/shared/promotions.ts) — 107 líneas.
- [src/shared/purchases.ts](../../src/shared/purchases.ts) — 251 líneas.
- [src/shared/receipts.ts](../../src/shared/receipts.ts) — 32 líneas.
- [src/shared/replenishment.ts](../../src/shared/replenishment.ts) — 190 líneas.
- [src/shared/reports.ts](../../src/shared/reports.ts) — 104 líneas.
- [src/shared/requests.ts](../../src/shared/requests.ts) — 478 líneas.
- [src/shared/returns.ts](../../src/shared/returns.ts) — 73 líneas.
- [src/shared/sales.ts](../../src/shared/sales.ts) — 129 líneas.
- [src/shared/stock.ts](../../src/shared/stock.ts) — 96 líneas.
- [src/shared/supplier-accounts.ts](../../src/shared/supplier-accounts.ts) — 117 líneas.
- [src/shared/supplier-invoices.ts](../../src/shared/supplier-invoices.ts) — 105 líneas.
- [src/shared/supplier-returns.ts](../../src/shared/supplier-returns.ts) — 97 líneas.
- [src/shared/vat.ts](../../src/shared/vat.ts) — 27 líneas.
- [src/shared/web.ts](../../src/shared/web.ts) — 27 líneas.
- [src/worker/accounts/advances.ts](../../src/worker/accounts/advances.ts) — 431 líneas.
- [src/worker/accounts/installments.ts](../../src/worker/accounts/installments.ts) — 486 líneas.
- [src/worker/accounts/period-locks.ts](../../src/worker/accounts/period-locks.ts) — 99 líneas.
- [src/worker/application.ts](../../src/worker/application.ts) — 1408 líneas.
- [src/worker/auth/audit.ts](../../src/worker/auth/audit.ts) — 15 líneas.
- [src/worker/auth/password.ts](../../src/worker/auth/password.ts) — 21 líneas.
- [src/worker/auth/service.ts](../../src/worker/auth/service.ts) — 376 líneas.
- [src/worker/business-units/service.ts](../../src/worker/business-units/service.ts) — 77 líneas.
- [src/worker/commercial-orders/delivery.ts](../../src/worker/commercial-orders/delivery.ts) — 243 líneas.
- [src/worker/commercial-orders/queries.ts](../../src/worker/commercial-orders/queries.ts) — 133 líneas.
- [src/worker/commercial-orders/reservations.ts](../../src/worker/commercial-orders/reservations.ts) — 257 líneas.
- [src/worker/commercial-orders/service.ts](../../src/worker/commercial-orders/service.ts) — 517 líneas.
- [src/worker/commercial-orders/sources.ts](../../src/worker/commercial-orders/sources.ts) — 144 líneas.
- [src/worker/commercial-orders/trace.ts](../../src/worker/commercial-orders/trace.ts) — 9 líneas.
- [src/worker/control/commercial.ts](../../src/worker/control/commercial.ts) — 826 líneas.
- [src/worker/control/operations.ts](../../src/worker/control/operations.ts) — 965 líneas.
- [src/worker/control/replenishment.ts](../../src/worker/control/replenishment.ts) — 935 líneas.
- [src/worker/control/service.ts](../../src/worker/control/service.ts) — 281 líneas.
- [src/worker/control/workspace.ts](../../src/worker/control/workspace.ts) — 339 líneas.
- [src/worker/costs/service.ts](../../src/worker/costs/service.ts) — 332 líneas.
- [src/worker/customers/service.ts](../../src/worker/customers/service.ts) — 708 líneas.
- [src/worker/db/connection.ts](../../src/worker/db/connection.ts) — 58 líneas.
- [src/worker/db/migrations.ts](../../src/worker/db/migrations.ts) — 233 líneas.
- [src/worker/db/migrations/002_products.sql](../../src/worker/db/migrations/002_products.sql) — 42 líneas.
- [src/worker/db/migrations/003_inventory.sql](../../src/worker/db/migrations/003_inventory.sql) — 25 líneas.
- [src/worker/db/migrations/004_sales.sql](../../src/worker/db/migrations/004_sales.sql) — 47 líneas.
- [src/worker/db/migrations/005_users.sql](../../src/worker/db/migrations/005_users.sql) — 22 líneas.
- [src/worker/db/migrations/006_web_operations.sql](../../src/worker/db/migrations/006_web_operations.sql) — 42 líneas.
- [src/worker/db/migrations/007_system_admin.sql](../../src/worker/db/migrations/007_system_admin.sql) — 2 líneas.
- [src/worker/db/migrations/008_product_taxonomy.sql](../../src/worker/db/migrations/008_product_taxonomy.sql) — 37 líneas.
- [src/worker/db/migrations/009_product_identification.sql](../../src/worker/db/migrations/009_product_identification.sql) — 39 líneas.
- [src/worker/db/migrations/010_receipts.sql](../../src/worker/db/migrations/010_receipts.sql) — 32 líneas.
- [src/worker/db/migrations/011_perla_brand.sql](../../src/worker/db/migrations/011_perla_brand.sql) — 6 líneas.
- [src/worker/db/migrations/012_perla_negra_brand.sql](../../src/worker/db/migrations/012_perla_negra_brand.sql) — 6 líneas.
- [src/worker/db/migrations/013_business_features.sql](../../src/worker/db/migrations/013_business_features.sql) — 14 líneas.
- [src/worker/db/migrations/014_suppliers_purchases.sql](../../src/worker/db/migrations/014_suppliers_purchases.sql) — 88 líneas.
- [src/worker/db/migrations/015_costs_profitability.sql](../../src/worker/db/migrations/015_costs_profitability.sql) — 43 líneas.
- [src/worker/db/migrations/016_sale_returns.sql](../../src/worker/db/migrations/016_sale_returns.sql) — 68 líneas.
- [src/worker/db/migrations/017_inventory_lots.sql](../../src/worker/db/migrations/017_inventory_lots.sql) — 68 líneas.
- [src/worker/db/migrations/018_prices_promotions.sql](../../src/worker/db/migrations/018_prices_promotions.sql) — 71 líneas.
- [src/worker/db/migrations/019_notifications_comparisons.sql](../../src/worker/db/migrations/019_notifications_comparisons.sql) — 12 líneas.
- [src/worker/db/migrations/020_supplier_accounts.sql](../../src/worker/db/migrations/020_supplier_accounts.sql) — 58 líneas.
- [src/worker/db/migrations/021_customers_credit.sql](../../src/worker/db/migrations/021_customers_credit.sql) — 73 líneas.
- [src/worker/db/migrations/022_locations_transfers.sql](../../src/worker/db/migrations/022_locations_transfers.sql) — 119 líneas.
- [src/worker/db/migrations/023_location_scale.sql](../../src/worker/db/migrations/023_location_scale.sql) — 4 líneas.
- [src/worker/db/migrations/024_control_workspace.sql](../../src/worker/db/migrations/024_control_workspace.sql) — 11 líneas.
- [src/worker/db/migrations/025_control_orders.sql](../../src/worker/db/migrations/025_control_orders.sql) — 32 líneas.
- [src/worker/db/migrations/026_control_commercial.sql](../../src/worker/db/migrations/026_control_commercial.sql) — 23 líneas.
- [src/worker/db/migrations/027_control_counts.sql](../../src/worker/db/migrations/027_control_counts.sql) — 25 líneas.
- [src/worker/db/migrations/028_control_agenda.sql](../../src/worker/db/migrations/028_control_agenda.sql) — 13 líneas.
- [src/worker/db/migrations/029_control_weekly.sql](../../src/worker/db/migrations/029_control_weekly.sql) — 16 líneas.
- [src/worker/db/migrations/030_query_indexes.sql](../../src/worker/db/migrations/030_query_indexes.sql) — 9 líneas.
- [src/worker/db/migrations/031_schema_cleanup.sql](../../src/worker/db/migrations/031_schema_cleanup.sql) — 20 líneas.
- [src/worker/db/migrations/032_entity_attributes.sql](../../src/worker/db/migrations/032_entity_attributes.sql) — 143 líneas.
- [src/worker/db/migrations/033_sales_documents.sql](../../src/worker/db/migrations/033_sales_documents.sql) — 307 líneas.
- [src/worker/db/migrations/034_parties_accounts.sql](../../src/worker/db/migrations/034_parties_accounts.sql) — 260 líneas.
- [src/worker/db/migrations/035_shared_records.sql](../../src/worker/db/migrations/035_shared_records.sql) — 190 líneas.
- [src/worker/db/migrations/036_delivery_notes.sql](../../src/worker/db/migrations/036_delivery_notes.sql) — 70 líneas.
- [src/worker/db/migrations/037_prepared_orders.sql](../../src/worker/db/migrations/037_prepared_orders.sql) — 46 líneas.
- [src/worker/db/migrations/038_business_units.sql](../../src/worker/db/migrations/038_business_units.sql) — 25 líneas.
- [src/worker/db/migrations/039_expenses.sql](../../src/worker/db/migrations/039_expenses.sql) — 23 líneas.
- [src/worker/db/migrations/040_feature_modes.sql](../../src/worker/db/migrations/040_feature_modes.sql) — 3 líneas.
- [src/worker/db/migrations/041_expense_payments.sql](../../src/worker/db/migrations/041_expense_payments.sql) — 52 líneas.
- [src/worker/db/migrations/042_lot_trace.sql](../../src/worker/db/migrations/042_lot_trace.sql) — 5 líneas.
- [src/worker/db/migrations/043_expense_refunds.sql](../../src/worker/db/migrations/043_expense_refunds.sql) — 9 líneas.
- [src/worker/db/migrations/044_expense_due_dates.sql](../../src/worker/db/migrations/044_expense_due_dates.sql) — 4 líneas.
- [src/worker/db/migrations/045_supplier_invoices.sql](../../src/worker/db/migrations/045_supplier_invoices.sql) — 176 líneas.
- [src/worker/db/migrations/047_opening_balances.sql](../../src/worker/db/migrations/047_opening_balances.sql) — 95 líneas.
- [src/worker/db/migrations/048_consultant_role.sql](../../src/worker/db/migrations/048_consultant_role.sql) — 23 líneas.
- [src/worker/db/migrations/049_commercial_documents_draft.sql](../../src/worker/db/migrations/049_commercial_documents_draft.sql) — 29 líneas.
- [src/worker/db/migrations/050_advances_draft.sql](../../src/worker/db/migrations/050_advances_draft.sql) — 80 líneas.
- [src/worker/db/migrations/051_supplier_returns_draft.sql](../../src/worker/db/migrations/051_supplier_returns_draft.sql) — 84 líneas.
- [src/worker/db/migrations/052_wholesale_draft.sql](../../src/worker/db/migrations/052_wholesale_draft.sql) — 134 líneas.
- [src/worker/db/migrations/053_funds_draft.sql](../../src/worker/db/migrations/053_funds_draft.sql) — 28 líneas.
- [src/worker/db/migrations/054_commercial_plans_draft.sql](../../src/worker/db/migrations/054_commercial_plans_draft.sql) — 10 líneas.
- [src/worker/db/migrations/055_branch_supply.sql](../../src/worker/db/migrations/055_branch_supply.sql) — 61 líneas.
- [src/worker/db/migrations/056_purchase_observations.sql](../../src/worker/db/migrations/056_purchase_observations.sql) — 22 líneas.
- [src/worker/db/migrations/059_fiscal.sql](../../src/worker/db/migrations/059_fiscal.sql) — 10 líneas.
- [src/worker/db/migrations/060_commercial_chain.sql](../../src/worker/db/migrations/060_commercial_chain.sql) — 33 líneas.
- [src/worker/db/migrations/061_collection_numbers.sql](../../src/worker/db/migrations/061_collection_numbers.sql) — 12 líneas.
- [src/worker/db/migrations/062_order_sources.sql](../../src/worker/db/migrations/062_order_sources.sql) — 24 líneas.
- [src/worker/db/migrations/063_product_vat.sql](../../src/worker/db/migrations/063_product_vat.sql) — 11 líneas.
- [src/worker/db/migrations/064_document_lists.sql](../../src/worker/db/migrations/064_document_lists.sql) — 6 líneas.
- [src/worker/delivery-notes/service.ts](../../src/worker/delivery-notes/service.ts) — 467 líneas.
- [src/worker/drafts.ts](../../src/worker/drafts.ts) — 62 líneas.
- [src/worker/expenses/service.ts](../../src/worker/expenses/service.ts) — 466 líneas.
- [src/worker/features/service.ts](../../src/worker/features/service.ts) — 1167 líneas.
- [src/worker/funds/link-account-payment.ts](../../src/worker/funds/link-account-payment.ts) — 36 líneas.
- [src/worker/funds/link-sale-payment.ts](../../src/worker/funds/link-sale-payment.ts) — 102 líneas.
- [src/worker/funds/service.ts](../../src/worker/funds/service.ts) — 742 líneas.
- [src/worker/imports/fair-scheduler.ts](../../src/worker/imports/fair-scheduler.ts) — 30 líneas.
- [src/worker/imports/opening-accounts.ts](../../src/worker/imports/opening-accounts.ts) — 457 líneas.
- [src/worker/imports/opening-adaptive-chunks.ts](../../src/worker/imports/opening-adaptive-chunks.ts) — 14 líneas.
- [src/worker/imports/opening-chunk-size.ts](../../src/worker/imports/opening-chunk-size.ts) — 7 líneas.
- [src/worker/imports/opening-previews.ts](../../src/worker/imports/opening-previews.ts) — 102 líneas.
- [src/worker/imports/openings.ts](../../src/worker/imports/openings.ts) — 157 líneas.
- [src/worker/imports/parties-import.ts](../../src/worker/imports/parties-import.ts) — 128 líneas.
- [src/worker/imports/parties-preview.ts](../../src/worker/imports/parties-preview.ts) — 66 líneas.
- [src/worker/imports/parties-previews.ts](../../src/worker/imports/parties-previews.ts) — 67 líneas.
- [src/worker/imports/preview.ts](../../src/worker/imports/preview.ts) — 110 líneas.
- [src/worker/imports/session-fair-scheduler.ts](../../src/worker/imports/session-fair-scheduler.ts) — 58 líneas.
- [src/worker/index.ts](../../src/worker/index.ts) — 60 líneas.
- [src/worker/locations/service.ts](../../src/worker/locations/service.ts) — 855 líneas.
- [src/worker/lots/service.ts](../../src/worker/lots/service.ts) — 706 líneas.
- [src/worker/lots/trace.ts](../../src/worker/lots/trace.ts) — 68 líneas.
- [src/worker/notifications/service.ts](../../src/worker/notifications/service.ts) — 149 líneas.
- [src/worker/operations/cash.ts](../../src/worker/operations/cash.ts) — 393 líneas.
- [src/worker/operations/export.ts](../../src/worker/operations/export.ts) — 59 líneas.
- [src/worker/operations/service.ts](../../src/worker/operations/service.ts) — 236 líneas.
- [src/worker/plans/service.ts](../../src/worker/plans/service.ts) — 131 líneas.
- [src/worker/prepared-orders/service.ts](../../src/worker/prepared-orders/service.ts) — 292 líneas.
- [src/worker/pricing/price-lists.ts](../../src/worker/pricing/price-lists.ts) — 276 líneas.
- [src/worker/pricing/service.ts](../../src/worker/pricing/service.ts) — 81 líneas.
- [src/worker/products/import.ts](../../src/worker/products/import.ts) — 339 líneas.
- [src/worker/products/presentation-snapshot.ts](../../src/worker/products/presentation-snapshot.ts) — 60 líneas.
- [src/worker/products/presentations.ts](../../src/worker/products/presentations.ts) — 111 líneas.
- [src/worker/products/repository.ts](../../src/worker/products/repository.ts) — 590 líneas.
- [src/worker/promotions/service.ts](../../src/worker/promotions/service.ts) — 237 líneas.
- [src/worker/purchases/hash.ts](../../src/worker/purchases/hash.ts) — 17 líneas.
- [src/worker/purchases/repository.ts](../../src/worker/purchases/repository.ts) — 181 líneas.
- [src/worker/purchases/service.ts](../../src/worker/purchases/service.ts) — 720 líneas.
- [src/worker/receipts/service.ts](../../src/worker/receipts/service.ts) — 110 líneas.
- [src/worker/reports/month.ts](../../src/worker/reports/month.ts) — 25 líneas.
- [src/worker/reports/period.ts](../../src/worker/reports/period.ts) — 45 líneas.
- [src/worker/reports/queries.ts](../../src/worker/reports/queries.ts) — 382 líneas.
- [src/worker/returns/service.ts](../../src/worker/returns/service.ts) — 369 líneas.
- [src/worker/sales/service.ts](../../src/worker/sales/service.ts) — 928 líneas.
- [src/worker/stock/repository.ts](../../src/worker/stock/repository.ts) — 138 líneas.
- [src/worker/stock/service.ts](../../src/worker/stock/service.ts) — 400 líneas.
- [src/worker/supplier-accounts/service-v45-draft.ts](../../src/worker/supplier-accounts/service-v45-draft.ts) — 462 líneas.
- [src/worker/supplier-accounts/service.ts](../../src/worker/supplier-accounts/service.ts) — 318 líneas.
- [src/worker/supplier-invoices/linked-receipt.ts](../../src/worker/supplier-invoices/linked-receipt.ts) — 75 líneas.
- [src/worker/supplier-invoices/matching.ts](../../src/worker/supplier-invoices/matching.ts) — 76 líneas.
- [src/worker/supplier-invoices/pending-adjustments.ts](../../src/worker/supplier-invoices/pending-adjustments.ts) — 28 líneas.
- [src/worker/supplier-invoices/service.ts](../../src/worker/supplier-invoices/service.ts) — 1091 líneas.
- [src/worker/supplier-returns/service.ts](../../src/worker/supplier-returns/service.ts) — 1258 líneas.

## Archivos de pruebas (231)

Los títulos son declaraciones estáticas encontradas en el código. No representan un conteo de casos ejecutados: existen parametrizaciones, bucles y selecciones por proyecto. Este inventario no certifica aprobación de pruebas en la fecha de documentación.

### tests/e2e/desktop-startup.spec.ts

[tests/e2e/desktop-startup.spec.ts](../../tests/e2e/desktop-startup.spec.ts)

- abre el escritorio con SQLite en worker y renderer aislado

### tests/e2e/monthly-dashboard.spec.ts

[tests/e2e/monthly-dashboard.spec.ts](../../tests/e2e/monthly-dashboard.spec.ts)

- jefe consulta neto y pagos aplicados; supervisor y vendedor no pueden consultarlos

### tests/e2e/product-search.spec.ts

[tests/e2e/product-search.spec.ts](../../tests/e2e/product-search.spec.ts)

- crear, editar, buscar y desactivar con datos persistidos y teclado
- elegir CSV, revisar errores y aplicar una carga sin duplicarla

### tests/e2e/sales-backend.spec.ts

[tests/e2e/sales-backend.spec.ts](../../tests/e2e/sales-backend.spec.ts)

- backend IPC confirma, recupera tras reiniciar y anula una venta offline

### tests/e2e/sales-history.spec.ts

[tests/e2e/sales-history.spec.ts](../../tests/e2e/sales-history.spec.ts)

- Caja con scanner, peso, descuento y mixto conecta Histórico y stock

### tests/e2e/stock-count.spec.ts

[tests/e2e/stock-count.spec.ts](../../tests/e2e/stock-count.spec.ts)

- recupera un ingreso guardado sin confirmación después de reiniciar y no lo repite
- contar, ingresar, registrar merma y revisar movimientos desde Stock

### tests/e2e/users-roles.spec.ts

[tests/e2e/users-roles.spec.ts](../../tests/e2e/users-roles.spec.ts)

- jefe crea perfiles, vendedor sólo ve Caja y supervisor gestiona sin dashboard

### tests/integration/advances-draft.test.ts

[tests/integration/advances-draft.test.ts](../../tests/integration/advances-draft.test.ts)

- anticipo y reintegro por transferencia afectan fondos una sola vez
- el cierre bloquea anticipos y reintegros retroactivos sin romper reintentos
- paginación de reintegros no pierde registros con fechas iguales
- las operaciones de anticipos respetan la dirección y el módulo desactivado
- recibe un anticipo sin crear venta; reintentos no duplican y no cruza terceros
- efectivo requiere caja abierta y reintento registra un único movimiento
- aplica y revierte sin mover caja ni duplicar saldo
- anticipo a proveedor no se cruza con cliente y protege factura aplicada
- dos conexiones no pueden aplicar el mismo saldo simultáneamente
- la API de anticipos desactivada rechaza el acceso directo
- lista anticipos por dirección con cursor estable aun con fechas iguales
- impide apagar señas con dinero pendiente y muestra el motivo en vista previa

### tests/integration/advances-http-draft.test.ts

[tests/integration/advances-http-draft.test.ts](../../tests/integration/advances-http-draft.test.ts)

- HTTP protege anticipos y separa clientes de proveedores

### tests/integration/auth-roles.test.ts

[tests/integration/auth-roles.test.ts](../../tests/integration/auth-roles.test.ts)

- actualiza esquema 4 conservando stock y adopta borrador legacy para el primer jefe
- sesión vencida se rechaza y un fallo de auditoría revierte el cambio durable
- registro de intentos lleno falla cerrado y una cuenta inactiva no ingresa
- bootstrap único, hashes privados, login genérico, bloqueo y logout
- el bloqueo de login aumenta dentro de una ventana de quince minutos
- el jefe puede destrabar un acceso, pero no conceder el perfil administrador
- jefe administra, supervisor sin dashboard/usuarios, vendedor sólo circuito de venta
- revoca sesiones al cambiar rol o contraseña y protege el último jefe
- borradores separados, cancelar exige revisión y ventas conservan actor sin doble auditoría

### tests/integration/business-features.test.ts

[tests/integration/business-features.test.ts](../../tests/integration/business-features.test.ts)

- la vista previa informa pendientes al finalizar el cierre de facturas
- una función de anticipos ya activa no impide cambiar otras funciones
- reservas y entregas no pueden utilizarse ni activarse por separado sin sus dependencias
- reservas y entregas se autorizan independientemente en el servidor
- activa todos los bloques registrados desde configuración
- no habilita presupuestos ni pedidos sin el esquema comercial registrado
- API de presupuesto no se puede usar mientras la función está apagada
- vista previa rechaza una selección contradictoria de modo y activación
- guardar rechaza modo contradictorio de devoluciones sin modificar configuración
- la vista previa detecta dependencias al pedir activar anticipos mediante modo
- la vista previa conserva el cierre de anticipos al repetir enabled false
- la vista previa conserva el cierre de devoluciones al repetir enabled false
- la vista previa conserva el cierre de reposición al repetir enabled false
- no se puede apagar Lotes mientras un producto tiene control habilitado
- la vista previa advierte dependencias de una función en cierre
- reposicion en cierre bloquea nuevas sugerencias y permite consultar pendientes
- vista previa informa dependencias sin modificar la configuración
- guardar una función sin fila persistida crea su configuración
- editar unidad conserva el costo ante conflicto y respeta cierre
- devoluciones a proveedor no se pueden activar sin migración registrada
- la importación ampliada permanece apagada sin migración registrada
- no permite apagar importación con saldos de apertura pendientes
- el jefe cambia tablero y comprobantes juntos con la revisión vigente
- el tablero apagado rechaza el acceso directo y Caja puede seguir cerrando ventas
- un cambio con revisión vencida no altera ninguna función
- Costos apagado oculta mantenimiento y al activarlo conserva la referencia
- Compras apagado bloquea nuevas recepciones y conserva el histórico para el jefe
- Cuenta de proveedores requiere Compras y no oculta saldos pendientes
- Ubicaciones requiere Stock y no se apaga con mercadería en tránsito

### tests/integration/business-units.test.ts

[tests/integration/business-units.test.ts](../../tests/integration/business-units.test.ts)

- apagado usa principal; activado atribuye por usuario y comparte stock sin ocultar ventas
- orden de Y cobrada por X conserva unidad y devolución hereda origen
- solo responsables asignan unidades y cambiar asignación invalida sesiones
- migra una base v37 con ventas existentes y conserva importes e integridad

### tests/integration/catalog-identification.test.ts

[tests/integration/catalog-identification.test.ts](../../tests/integration/catalog-identification.test.ts)

- identificación interna del catálogo
- genera un código interno único y una etiqueta pendiente al crear un producto sin código de fábrica

### tests/integration/catalog-import.test.ts

[tests/integration/catalog-import.test.ts](../../tests/integration/catalog-import.test.ts)

- catálogo e importación atómica
- migra categorías existentes y conserva categoría y marca al buscar productos
- encuentra códigos Unicode con tildes y mayúsculas
- guarda, busca sin tildes, mantiene ceros y rechaza edición vieja/duplicados
- muestra fila inválida 1500 y no aplica nada; repetir un hash válido no duplica
- exige confirmar precios, detecta cambios desde preview y revierte todo el lote
- pagina sin repetir filas y bloquea cambios de unidad con uso histórico
- conserva el último borrador y evita sobrescribir una revisión más nueva
- filtra los productos por kilo antes de paginar y ata el cursor al filtro

### tests/integration/category-sales.test.ts

[tests/integration/category-sales.test.ts](../../tests/integration/category-sales.test.ts)

- concilia categorías históricas, sin clasificación y devoluciones sin depender de costos

### tests/integration/checkout-hot-path.test.ts

[tests/integration/checkout-hot-path.test.ts](../../tests/integration/checkout-hot-path.test.ts)

- mantiene rápido el camino crítico de caja con búsqueda de código y confirmación local
- mantiene Caja independiente cuando Compras se activa o se pausa

### tests/integration/commercial-delivery-benchmark.test.ts

[tests/integration/commercial-delivery-benchmark.test.ts](../../tests/integration/commercial-delivery-benchmark.test.ts)

- entrega de 50 líneas: medición aislada y reconciliación

### tests/integration/commercial-http-draft.test.ts

[tests/integration/commercial-http-draft.test.ts](../../tests/integration/commercial-http-draft.test.ts)

- entregas concurrentes con stock finito y consultas simultáneas no sobrevenden
- presupuestos HTTP exige sesión y función habilitada, y permite listar en esquema temporal

### tests/integration/commercial-normal-lifecycle.test.ts

[tests/integration/commercial-normal-lifecycle.test.ts](../../tests/integration/commercial-normal-lifecycle.test.ts)

Ver casos y parametrizaciones en el archivo enlazado.

### tests/integration/commercial-orders-draft.test.ts

[tests/integration/commercial-orders-draft.test.ts](../../tests/integration/commercial-orders-draft.test.ts)

- un usuario inactivo no puede crear documentos comerciales
- reducir un pedido confirmado exige liberar reservas y audita el motivo
- no apaga pedidos cuando hay pedidos abiertos o reservas pendientes
- el remito rechaza la aplicación de señas y conserva el anticipo
- despacho comercial exige banderas y habilita creación y conversión con esquema de prueba
- la entrega no puede aplicar una seña cuando la función está apagada
- listado comercial pagina documentos sin repetir ni perder registros
- entrega parcial consume el lote reservado aun cuando otro vence antes
- entrega parcial a cuenta respeta límite del cliente y crea deuda una vez
- presupuesto aceptado se convierte una sola vez y conserva precios históricos
- pedido directo conserva líneas y no genera venta ni stock al confirmarse
- entrega parcial usa precio acordado y crea venta y remito atómicamente
- presupuesto vencido no se acepta y no crea pedido
- un presupuesto aceptado que venció no se convierte en un pedido nuevo
- rechaza reintentos con carga distinta y no guarda líneas parciales
- presupuesto enviado puede rechazarse y no convertirse
- adjudica por renglón y reparte la ORC sin duplicar saldos al reintentar o cancelar

### tests/integration/commercial-plans.test.ts

[tests/integration/commercial-plans.test.ts](../../tests/integration/commercial-plans.test.ts)

- instalaciones existentes conservan acceso y un descenso no apaga funciones
- el plan valida la activación y rechaza operaciones aunque se modifique el flag directamente
- un administrador inactivo no puede revisar ni cambiar funciones
- un vendedor no puede activar ni revisar cambios de agregados

### tests/integration/commercial-reservations-draft.test.ts

[tests/integration/commercial-reservations-draft.test.ts](../../tests/integration/commercial-reservations-draft.test.ts)

- dos pedidos no pueden reservar más que el stock disponible

### tests/integration/consultant-http-draft.test.ts

[tests/integration/consultant-http-draft.test.ts](../../tests/integration/consultant-http-draft.test.ts)

- contador puede consultar y no modificar por HTTP; revocación invalida sesión

### tests/integration/consultant-migration-draft.test.ts

[tests/integration/consultant-migration-draft.test.ts](../../tests/integration/consultant-migration-draft.test.ts)

- borrador de rol de consulta conserva usuarios y referencias sin elevar privilegios
- perfil consulta sólo accede a lectura y revocarlo invalida la sesión

### tests/integration/control-api.test.ts

[tests/integration/control-api.test.ts](../../tests/integration/control-api.test.ts)

- control web exige perfil, exportar no ejecuta mutaciones y XLSX conserva filtros

### tests/integration/control-commercial.test.ts

[tests/integration/control-commercial.test.ts](../../tests/integration/control-commercial.test.ts)

- control comercial
- el resumen de Inicio conserva prioridades y permisos de la revisión completa
- prioriza 50 unidades antiguas y descuenta una devolución total del último movimiento
- filtra producto exacto en consulta y exportación
- invalida revisión cuando precio cambió y volvió al valor anterior
- recupera semanas pendientes después de una interrupción sin duplicarlas
- muestra historial anterior sin inventar cambios estructurados
- audita antes y después sin secretos y conserva eventos inmutables
- exporta rotación con función costos desactivada sin exponer márgenes
- registra solo cambios efectivos de precio, no ediciones de nombre
- usa margen sobre venta, revisa sin cambiar precio y reabre ante costo nuevo
- rechaza permisos y funciones deshabilitadas
- no etiqueta productos nuevos y no inventa costo faltante
- snapshot idempotente conserva versiones y concilia una semana entre meses

### tests/integration/control-operations.test.ts

[tests/integration/control-operations.test.ts](../../tests/integration/control-operations.test.ts)

- conteo guiado respeta cierre de período sin impedir reintentos confirmados
- recupera borrador, distingue vacío de cero, rechaza stock cambiado y aplica una sola vez
- vendedor no accede a conteos, caja ni agenda
- fecha nullable no inventa vencimiento; cobro se imputa a obligación elegida y detecta saldo cambiado
- conteo por lotes conserva ledger y cantidades de ubicación en un ajuste idempotente
- caja conserva faltantes/sobrantes al revisar y supervisor no obtiene agregados ni revisa

### tests/integration/control-replenishment.test.ts

[tests/integration/control-replenishment.test.ts](../../tests/integration/control-replenishment.test.ts)

- reposición y pedidos
- lista y exporta pedidos paginados con el mismo detalle y orden de líneas
- recepción de reposición registra deuda una sola vez después de migrar facturas
- cierre impide pedidos nuevos, permite cancelar pendientes y no apaga hasta resolverlos
- recibe stock y lotes en el destino y revierte todo cuando falta el lote obligatorio
- pagina y exporta los mismos filtros con 4000 artículos
- excluye lotes bloqueados/vencidos y revalida ventas concurrentes al confirmar
- reconfirma la fecha de pedidos retrasados sin duplicar el compromiso
- redondea por unidad de compra y conserva aislada la existencia del depósito
- descuenta solo confirmado dentro del horizonte y recibe parcialmente una sola compra/deuda
- rechaza permisos, datos extra, revisiones viejas y conserva compromisos con módulo oculto
- la recepción separa faltante, mercadería aceptada y lote observado hasta resolverlo

### tests/integration/control-workspace.test.ts

[tests/integration/control-workspace.test.ts](../../tests/integration/control-workspace.test.ts)

- Inicio no consulta órdenes para caja cuando el agregado está desactivado
- vistas privadas validan filtros, revisión y dueño; supervisor no recibe datos financieros

### tests/integration/costs.test.ts

[tests/integration/costs.test.ts](../../tests/integration/costs.test.ts)

- costos vigentes
- costo manual respeta cierre administrativo y conserva estado al fallar
- guarda una referencia manual con historial y revisión optimista
- actualiza el promedio y puede restaurar el costo anterior
- una compra actualiza el promedio y cada venta congela su costo

### tests/integration/customer-accounts.test.ts

[tests/integration/customer-accounts.test.ts](../../tests/integration/customer-accounts.test.ts)

- clientes y cuenta corriente
- con fondos activo el cobro por transferencia se registra atómicamente en la cuenta elegida
- cobrar una venta con cuotas distribuye el pago FIFO sin duplicar deuda
- búsqueda permite recorrer nombres repetidos sin perder clientes
- caja permite al vendedor crear un cliente, pero no editarlo ni habilitar crédito
- vende a cuenta, controla el límite y aplica cobros parciales sin duplicar ventas
- el cobro en efectivo entra una sola vez a la caja
- una devolución cancela primero la deuda y reintegra sólo lo ya cobrado

### tests/integration/database.test.ts

[tests/integration/database.test.ts](../../tests/integration/database.test.ts)

- SQLite local
- recupera una inicialización interrumpida en archivo vacío y rechaza bases ajenas
- respalda y verifica la base anterior antes de migrar
- aplica una migración una sola vez y conserva datos al reabrir
- revierte una transacción completa ante un error

### tests/integration/delivery-notes.test.ts

[tests/integration/delivery-notes.test.ts](../../tests/integration/delivery-notes.test.ts)

- remitos modulares
- instala el esquema actual con remitos apagados, sin alterar el catálogo
- rechaza emitir apagado aun para el jefe, y habilita cada tipo de forma independiente
- valida dependencias en el servidor y rechaza revisiones de configuración vencidas
- conserva instantáneas y exige consultar el remito ya emitido en vez de duplicarlo
- permite desactivar con remitos emitidos y al jefe concluirlos; supervisor y vendedor no evaden el switch
- reemplaza un documento anulado conservando el historial y el vínculo al anterior
- controla revisión, estado terminal y claves de confirmación
- refleja la anulación posterior del origen y conserva el documento emitido
- sigue la recepción del traslado desde su origen sin permitir una segunda recepción desde remitos
- filtra y pagina sin aceptar filtros SQL, y retira orígenes ya documentados
- incluye remitos y estado en backups verificados
- API HTTP exige sesión y CSRF, valida filtros y aplica el switch aunque se invoque directamente

### tests/integration/draft-chain-http.test.ts

[tests/integration/draft-chain-http.test.ts](../../tests/integration/draft-chain-http.test.ts)

- HTTP real protege funciones, roles y cierre con migraciones encadenadas

### tests/integration/draft-migration-chain.test.ts

[tests/integration/draft-migration-chain.test.ts](../../tests/integration/draft-migration-chain.test.ts)

- contención entre conexiones revierte cierre y fondos sin escrituras parciales
- compra, devolución y entrega reservada comparten stock con todos los módulos
- las migraciones propuestas se aplican juntas sin violar integridad
- factura, cuotas, anticipo y cierre concilian con todas las migraciones borrador

### tests/integration/excel-exports.test.ts

[tests/integration/excel-exports.test.ts](../../tests/integration/excel-exports.test.ts)

- Excel de resultados incluye gastos y resultado estimado cuando hay gastos
- Excel incluye todas las páginas filtradas, importes numéricos y códigos como texto

### tests/integration/excel-stream-writer.test.ts

[tests/integration/excel-stream-writer.test.ts](../../tests/integration/excel-stream-writer.test.ts)

- escribe filas incrementalmente con tipos numéricos y códigos de texto
- si falla la lectura de filas no conserva un archivo parcial
- no sobrescribe ni elimina un archivo existente

### tests/integration/expenses.test.ts

[tests/integration/expenses.test.ts](../../tests/integration/expenses.test.ts)

- reintegro de pago histórico se registra en período abierto y conserva el gasto reconocido
- categorías configurables conservan nombre histórico y revisión
- no se permite registrar un gasto nuevo con una categoría archivada
- no se permiten categorías con nombres equivalentes que anulen el archivo
- las categorías existentes se archivan en lugar de eliminar su clave estable
- el reintegro real revierte un pago sin borrar su historia ni duplicar efectos
- gasto pendiente figura en agenda y disminuye tras pago parcial
- registrar y pagar gasto es atómico e idempotente
- reconoce gastos una vez y revierte sin borrar historia
- permite pagos sin contraparte asignados a un gasto, preservando integridad
- paga parcialmente sin duplicar pagos y conserva el gasto en el período
- la migración de pagos conserva cobros y pagos anteriores con sus referencias
- la operación requiere habilitación y registra un pago parcial por el canal autorizado
- el jefe puede consultar y corregir gastos históricos con el módulo apagado sin crear gastos nuevos
- pago en efectivo requiere caja abierta y registra un único movimiento
- historial de pagos pagina sin omitir pagos con igual fecha de creación

### tests/integration/fiscal-connector.test.ts

[tests/integration/fiscal-connector.test.ts](../../tests/integration/fiscal-connector.test.ts)

- informa el certificado faltante, firma el ticket y reutiliza la sesión WSAA

### tests/integration/fiscal.test.ts

[tests/integration/fiscal.test.ts](../../tests/integration/fiscal.test.ts)

- recupera un CAE después de perder la respuesta y vincula la nota de crédito sin duplicar emisión

### tests/integration/fund-payment-link-draft.test.ts

[tests/integration/fund-payment-link-draft.test.ts](../../tests/integration/fund-payment-link-draft.test.ts)

- vincular cobro ordinario a cuenta es idempotente y no duplica el saldo
- el listado de pagos sin vincular pagina por fecha e identificador sin perder empates

### tests/integration/funds-draft.test.ts

[tests/integration/funds-draft.test.ts](../../tests/integration/funds-draft.test.ts)

- la consulta reutilizada del cierre observa cambios durante la transacción
- el registro físico central rechaza fechas cerradas antes de modificar saldos
- cuentas históricas de fondos apagados sólo se consultan por roles autorizados
- venta no efectiva se registra una vez en fondos
- anular pago mixto revierte ambas cuentas o ninguna ante saldo insuficiente
- cierre bloquea movimientos retroactivos pero conserva reintentos y saldos
- un cierre permanece vigente al desactivar la función y conserva el saldo de fondos
- cargo bancario registra un gasto y movimiento de fondos, con reintentos atómicos
- traspaso de caja a fondos es atómico, enlazado y no duplica efectivo
- depósito por dispatcher exige terminal confiable e impide enviar caja arbitraria
- cierre de caja respeta el período y conserva reintentos confirmados
- operaciones de fondos y cierres exigen función activa y permiso
- cargo bancario por dispatcher exige fondos y gastos y no duplica al reintentar
- cierre impide movimientos de caja nuevos pero permite reintentos confirmados
- traspasos son atómicos, idempotentes y no crean ventas ni gastos
- movimientos manuales son idempotentes y no permiten saldo negativo ni fechas cerradas
- la consulta de cuentas pagina sin perder nombres iguales
- cierre impide recibir o anular compras en período cerrado sin romper reintentos
- cierre impide registrar, pagar o revertir gastos de un período cerrado
- cierre impide registrar movimientos físicos incluso si el módulo de períodos no está activo
- cierre impide crear y anular ventas cerradas pero permite recuperar reintentos
- cierre bloquea cobros y pagos retroactivos antes de afectar cuentas
- cierre exige revisión y reapertura auditada, sin depender de la función activada
- sólo el dueño activo puede reabrir y fallos de permiso no cambian el cierre

### tests/integration/funds-excel-draft.test.ts

[tests/integration/funds-excel-draft.test.ts](../../tests/integration/funds-excel-draft.test.ts)

- exportar movimientos de fondos respeta permisos y conserva todas las páginas

### tests/integration/installments-agenda-benchmark.test.ts

[tests/integration/installments-agenda-benchmark.test.ts](../../tests/integration/installments-agenda-benchmark.test.ts)

- agenda con cuotas conserva totales y mide consulta sobre 15.000 cuotas

### tests/integration/installments-draft.test.ts

[tests/integration/installments-draft.test.ts](../../tests/integration/installments-draft.test.ts)

- programar cuotas conserva suma exacta y rechaza un cronograma duplicado

### tests/integration/installments-http-draft.test.ts

[tests/integration/installments-http-draft.test.ts](../../tests/integration/installments-http-draft.test.ts)

- HTTP protege programación de cuotas, respeta idempotencia y agenda desglosada

### tests/integration/installments-payments-draft.test.ts

[tests/integration/installments-payments-draft.test.ts](../../tests/integration/installments-payments-draft.test.ts)

- reintegro de pago de gasto restaura cuotas sin duplicar caja
- pago de factura imputa cuotas sin duplicar saldo ni reintentos

### tests/integration/local-multiuser.test.ts

[tests/integration/local-multiuser.test.ts](../../tests/integration/local-multiuser.test.ts)

- 01 Sesiones distintas en ambos servidores
- 02 CSRF de otra sesión
- 03 Cantidad negativa sin escrituras
- 04 COT conserva presentación, precio y condiciones
- 05 Adjudicación parcial COT a ORC y PED
- 06 ORC repetida del mismo cliente
- 07 Reserva sin salida física
- 08 Dos REM parciales completan un PED
- 09 REM genera deuda sin cobrar
- 10 Rechazo de pago en despacho y reversión íntegra
- 11 Cobranza parcial y cancelación del saldo
- 12 Exceso de entrega sin descontar stock
- 13 Ocho altas simultáneas sin pérdidas
- 14 Misma revisión de PED en ocho sesiones
- 15 Últimas tres unidades disputadas por ocho pedidos
- 16 Reenvíos simultáneos del mismo REM
- 17 Ocho cobros distintos sobre la misma deuda
- 18 Mismo cobro reenviado a ambos servidores
- 19 Lecturas y escrituras entrelazadas · 160 solicitudes
- 20 Integridad final, claves externas y conciliación por local

### tests/integration/location-consolidation.test.ts

[tests/integration/location-consolidation.test.ts](../../tests/integration/location-consolidation.test.ts)

- consolidación por ubicación
- suma exactamente las ventas y mantiene cada stock aislado
- el supervisor no puede consultar el consolidado

### tests/integration/location-performance.test.ts

[tests/integration/location-performance.test.ts](../../tests/integration/location-performance.test.ts)

- resume cinco ubicaciones con 4.000 productos sin recorrer por fila desde la aplicación

### tests/integration/location-web-isolation.test.ts

[tests/integration/location-web-isolation.test.ts](../../tests/integration/location-web-isolation.test.ts)

- la web ignora una ubicación manipulada y usa la asignada a la terminal

### tests/integration/locations-transfers.test.ts

[tests/integration/locations-transfers.test.ts](../../tests/integration/locations-transfers.test.ts)

- ubicaciones y traslados
- un cierre impide despachar, recibir o cancelar, pero conserva reintentos previos
- consulta existencias por origen sin mezclar depósitos y busca por nombre o código
- conserva saldos y terminales al actualizar una base anterior
- migra el stock existente a una ubicación principal
- despacha y recibe con diferencia sin duplicar stock al reintentar
- cancelar un traslado repone el origen una sola vez
- los lotes conservan su identidad y registran la diferencia durante el traslado
- cuatro kioscos y dos depósitos conservan el saldo y los permisos de un pedido parcial

### tests/integration/lots.test.ts

[tests/integration/lots.test.ts](../../tests/integration/lots.test.ts)

- lotes FEFO
- impide reconciliar lotes en un período cerrado y conserva reintentos
- consulta una página de trazabilidad entre mil movimientos sintéticos sin escanear otros lotes
- recibe y revierte una línea distribuida en dos lotes sin duplicar stock
- repone el lote original al anular una venta completa
- revierte una recepción por lote sólo si no tuvo movimientos posteriores
- conecta venta y devolución con el lote histórico sin cambiar Caja cuando no aplica
- exige distribuir el stock existente antes de habilitar operaciones por lote
- asigna primero el vencimiento más próximo y deja sin fecha para el final
- no vende vencidos o bloqueados y no deja un movimiento parcial

### tests/integration/migrations.test.ts

[tests/integration/migrations.test.ts](../../tests/integration/migrations.test.ts)

- migraciones trazables
- crea compras y proveedores desactivados por defecto con vínculos de stock
- actualiza los nombres anteriores sin reemplazar nombres personalizados ni repetir la revisión
- acepta checksum legacy CRLF y lo normaliza para mover la base entre Windows y Linux
- conserva configuración legacy al actualizar y revierte un lote fallido
- actualiza v5 conservando catálogo y usuarios; invalida sesiones previas
- bloquea una base futura o un checksum alterado sin mutaciones

### tests/integration/monthly-performance.test.ts

[tests/integration/monthly-performance.test.ts](../../tests/integration/monthly-performance.test.ts)

- concilia reporte SQL con 2000 productos y 100000 ventas en DB temporal

### tests/integration/monthly-reconciliation.test.ts

[tests/integration/monthly-reconciliation.test.ts](../../tests/integration/monthly-reconciliation.test.ts)

- ranking conserva el último nombre histórico con caracteres especiales y ventas del mismo día
- concilia descuentos, aplicado sin vuelto, KG separado y anulaciones del mes original
- ubica devoluciones entre meses en el período del movimiento y conserva costos históricos
- conserva actividad de pago y cobertura cuando venta y devolución se compensan a cero
- incluye ventas a cuenta en vendido y excluye sus cobros posteriores del pago de ventas

### tests/integration/normal-funds-advances.test.ts

[tests/integration/normal-funds-advances.test.ts](../../tests/integration/normal-funds-advances.test.ts)

- activación normal: anticipos y fondos concilian reintentos y respetan cierre
- activación normal: devolución descuenta stock una vez y bloquea apagado con recupero

### tests/integration/normal-module-activation.test.ts

[tests/integration/normal-module-activation.test.ts](../../tests/integration/normal-module-activation.test.ts)

- instalación normal activa bloques y permite operaciones por Application sin configurar SQL

### tests/integration/notifications-comparisons.test.ts

[tests/integration/notifications-comparisons.test.ts](../../tests/integration/notifications-comparisons.test.ts)

- los avisos respetan función, rol y vuelven a pendientes si cambia la condición
- el comparativo usa períodos iguales y centavos netos

### tests/integration/onboarding-openings.test.ts

[tests/integration/onboarding-openings.test.ts](../../tests/integration/onboarding-openings.test.ts)

- la vista preparada externamente conserva propiedad y no comparte referencias
- la publicación de una vista aislada vuelve a comprobar usuario y función
- aperturas grandes avanzan por lotes y se reanudan sin duplicar
- micro-lotes adaptativos reanudan con progreso exacto y no duplican al reintentar
- la preparación conserva una copia inmutable de los datos confirmados
- un fallo posterior conserva los lotes confirmados y permite reanudar sin duplicar
- cobrar apertura transfiere a fondos una sola vez
- el cierre impide importar aperturas retroactivas sin impedir reintentos confirmados
- vista de importación desde control conserva sesión y confirma una sola vez
- cuenta proveedor incluye apertura y aplica pago parcial sin compra ficticia
- rechaza dos identificadores externos vinculados al mismo tercero y dirección
- continuación compacta exige configuración previamente confirmada y mismo usuario
- exige un vínculo explícito incluso si el identificador coincide con una propiedad heredada
- cuenta de cliente incluye apertura y cobra parcialmente sin crear venta
- crédito inicial de cliente cancela venta y su reversión repone la deuda sin cobrar
- aplica crédito de proveedor a factura y permite revertir sin crear movimiento de dinero
- apertura repetida no duplica saldo ni crea ventas y falla atómicamente con tercero inválido
- vista previa pertenece a su usuario y exige su token y filas validadas
- el mismo archivo no puede aplicarse de nuevo con otra asignación de columnas
- un nuevo mapeo no se acepta aunque produzca los mismos valores
- la validación masiva no consulta individualmente al mismo tercero por cada fila
- los saldos de apertura distinguen deuda y crédito de cliente y proveedor
- aplica un cobro parcial a una apertura una sola vez y rechaza el exceso
- pago de apertura en efectivo sin caja abierta revierte la transacción completa
- permite pactar vencimiento con revisión y conserva auditoría
- las aperturas y sus imputaciones son compatibles con el esquema de facturas propuesto
- la agenda preparada muestra y actualiza apertura sin confundirla con una venta
- un cobro de apertura en efectivo mueve caja sólo una vez
- aplica saldo a favor de apertura a deuda inicial sin crear un pago ni duplicar aplicación
- no compensa crédito de proveedor con deuda de cliente ni cruza terceros

### tests/integration/onboarding-parties-http.test.ts

[tests/integration/onboarding-parties-http.test.ts](../../tests/integration/onboarding-parties-http.test.ts)

- importación de terceros exige sesión y módulo y no duplica ante reintentos

### tests/integration/onboarding-parties.test.ts

[tests/integration/onboarding-parties.test.ts](../../tests/integration/onboarding-parties.test.ts)

- importa tercero con dos roles una vez y rechaza reintento modificado
- una vinculación inválida revierte el lote completo
- no vincula dos identificadores distintos al mismo tercero sin conciliación explícita
- confirmación usa vista previa propia y rechaza errores antes de escribir
- control requiere módulo activo y dueño para importar terceros

### tests/integration/opening-account-export.test.ts

[tests/integration/opening-account-export.test.ts](../../tests/integration/opening-account-export.test.ts)

- Excel de proveedor distingue saldo a favor por devoluciones
- Excel de cuenta muestra anticipos y reintegros sin duplicar cobros
- Excel conserva reintegros reales del anticipo

### tests/integration/opening-adaptive-benchmark.test.ts

[tests/integration/opening-adaptive-benchmark.test.ts](../../tests/integration/opening-adaptive-benchmark.test.ts)

Ver casos y parametrizaciones en el archivo enlazado.

### tests/integration/pending-migration-upgrade.test.ts

[tests/integration/pending-migration-upgrade.test.ts](../../tests/integration/pending-migration-upgrade.test.ts)

- actualización de las migraciones pendientes
- aplica la cadena a una base existente, verifica integridad y admite repetirla

### tests/integration/prepared-orders.test.ts

[tests/integration/prepared-orders.test.ts](../../tests/integration/prepared-orders.test.ts)

- órdenes se habilita con remitos internos apagados y preparar no cobra ni mueve stock
- caja confirma venta, pago y orden en la misma transacción y el reintento no cobra dos veces
- revierte también venta, pago y stock si falla la actualización final de la orden
- apagar preparación conserva la consulta y el cobro de las órdenes pendientes
- rechaza cambios de contenido, cobrar sin vínculo y venta a cuenta
- un error de pago o falta de stock conserva la orden pendiente sin escrituras parciales
- cancelar no cobra y una orden cancelada nunca se puede pagar
- no cambia silenciosamente el precio de una orden ya preparada
- preparar es idempotente, los documentos son inmutables y no se reutiliza una orden cobrada
- cobrar una orden conserva el borrador de caja y rechaza un depósito distinto

### tests/integration/presentation-snapshot-draft.test.ts

[tests/integration/presentation-snapshot-draft.test.ts](../../tests/integration/presentation-snapshot-draft.test.ts)

- instantánea histórica de venta conserva factor tras editar presentación

### tests/integration/presentations-draft.test.ts

[tests/integration/presentations-draft.test.ts](../../tests/integration/presentations-draft.test.ts)

- presentación mantiene revisión y no permite colisiones de códigos

### tests/integration/price-list-scale-draft.test.ts

[tests/integration/price-list-scale-draft.test.ts](../../tests/integration/price-list-scale-draft.test.ts)

- una lista de 10.000 artículos se pagina y modifica sin alterar páginas ajenas

### tests/integration/price-list-write-draft.test.ts

[tests/integration/price-list-write-draft.test.ts](../../tests/integration/price-list-write-draft.test.ts)

- operaciones de listas exigen módulo activo y conservan revisión
- editar una página conserva los artículos que no se cargaron y rechaza revisión vencida
- lista de precios se guarda con revisión y auditoría sin perder historial ante conflicto
- cotización y venta resuelven el precio vigente de la lista del cliente
- lista predeterminada del cliente se controla por revisión y se desactiva por vigencia
- promoción sólo acumula cuando la lista del cliente lo permite
- un responsable inactivo no puede consultar ni modificar listas

### tests/integration/price-lists-draft.test.ts

[tests/integration/price-lists-draft.test.ts](../../tests/integration/price-lists-draft.test.ts)

- precios se consultan por lote y respetan vigencia de lista

### tests/integration/pricing.test.ts

[tests/integration/pricing.test.ts](../../tests/integration/pricing.test.ts)

- actualización masiva de precios
- previsualiza, confirma todo el lote y reintenta sin duplicar
- rechaza el lote completo si un producto cambió después del preview

### tests/integration/product-export-snapshot.test.ts

[tests/integration/product-export-snapshot.test.ts](../../tests/integration/product-export-snapshot.test.ts)

- selección fija conserva datos y libera snapshot antes de generar el libro
- selección máxima captura 5.000 productos y mantiene el orden

### tests/integration/product-stream-export.test.ts

[tests/integration/product-stream-export.test.ts](../../tests/integration/product-stream-export.test.ts)

- exportación aislada mantiene selección, códigos y autorización por sesión
- cancelar una exportación detiene el worker sin esperar el timeout
- restauración no comienza mientras una exportación lee la base
- snapshot lector retiene WAL hasta terminar, luego permite checkpoint
- buscar productos para Caja sigue disponible durante una exportación de 1.000 seleccionados

### tests/integration/product-vat-migration.test.ts

[tests/integration/product-vat-migration.test.ts](../../tests/integration/product-vat-migration.test.ts)

- actualizar desde 62 conserva el precio, distingue IVA pendiente y respeta ediciones anteriores

### tests/integration/production-chain-account-backup.test.ts

[tests/integration/production-chain-account-backup.test.ts](../../tests/integration/production-chain-account-backup.test.ts)

- respaldo de cadena registrada conserva cuenta y permite seguir pagando tras restaurar

### tests/integration/promotions-performance.test.ts

[tests/integration/promotions-performance.test.ts](../../tests/integration/promotions-performance.test.ts)

- cotiza sobre 4.000 productos y 100 promociones sin recorrer el catálogo completo

### tests/integration/promotions.test.ts

[tests/integration/promotions.test.ts](../../tests/integration/promotions.test.ts)

- aplica y congela una promoción activa al confirmar la venta

### tests/integration/purchase-presentation-draft.test.ts

[tests/integration/purchase-presentation-draft.test.ts](../../tests/integration/purchase-presentation-draft.test.ts)

- recepción de cajas registra unidades, costo exacto e instantánea y rechaza función apagada

### tests/integration/purchases-api.test.ts

[tests/integration/purchases-api.test.ts](../../tests/integration/purchases-api.test.ts)

- API web expone proveedores y recepción sólo con función y rol autorizados

### tests/integration/purchases-performance.test.ts

[tests/integration/purchases-performance.test.ts](../../tests/integration/purchases-performance.test.ts)

- pagina compras grandes y busca en un catálogo de 4.000 productos sin cargar todo

### tests/integration/purchases.test.ts

[tests/integration/purchases.test.ts](../../tests/integration/purchases.test.ts)

- proveedores y compras
- guarda, recupera y cancela un borrador propio con revisión optimista
- crea, busca, edita y desactiva proveedores con revisión optimista
- confirma costos y snapshots una sola vez cuando Stock está apagado
- aumenta stock preparado dentro de la misma confirmación
- lista snapshots y anula una recepción segura una sola vez
- bloquea la anulación automática si hubo una salida posterior

### tests/integration/query-indexes.test.ts

[tests/integration/query-indexes.test.ts](../../tests/integration/query-indexes.test.ts)

- índices de consultas
- actualiza v29 a v30 sin cambiar artículos, usuarios, historial ni revisiones comerciales
- resuelve historial y fechas mediante índices sin recorrer las tablas completas

### tests/integration/ranking-export.test.ts

[tests/integration/ranking-export.test.ts](../../tests/integration/ranking-export.test.ts)

- exporta y previsualiza exactamente el Top elegido de productos o categorías

### tests/integration/receipts.test.ts

[tests/integration/receipts.test.ts](../../tests/integration/receipts.test.ts)

- comprobantes no fiscales
- crea una emisión pendiente con una instantánea inmutable de la venta

### tests/integration/reports-payment-export.test.ts

[tests/integration/reports-payment-export.test.ts](../../tests/integration/reports-payment-export.test.ts)

- Excel calcula participación sobre pagos y deja porcentajes vacíos con reembolsos negativos

### tests/integration/returns.test.ts

[tests/integration/returns.test.ts](../../tests/integration/returns.test.ts)

- devoluciones parciales
- conserva los centavos al devolver por partes una venta con descuento
- prorratea, repone stock y conserva idempotencia sin exceder lo vendido
- revierte la operación completa si falla después de tocar stock

### tests/integration/rpc-session-fairness.test.ts

[tests/integration/rpc-session-fairness.test.ts](../../tests/integration/rpc-session-fairness.test.ts)

- una sesión no ocupa toda la cola y otras sesiones conservan acceso

### tests/integration/sale-atomicity.test.ts

[tests/integration/sale-atomicity.test.ts](../../tests/integration/sale-atomicity.test.ts)

- guarda snapshots, stock, vuelto y borrador juntos; 100 reintentos no duplican
- confirma una venta rápida sin esperar el autosave del borrador y lo elimina en la misma transacción
- fallo después de descontar stock revierte toda la venta y conserva el borrador
- anula por movimientos originales aunque cambie tracking y sólo repone una vez
- revalida precio, borrador y stock; advierte conteo posterior antes de anular

### tests/integration/sale-presentation-draft.test.ts

[tests/integration/sale-presentation-draft.test.ts](../../tests/integration/sale-presentation-draft.test.ts)

- combo con paquetes exige habilitación expresa y mantiene cantidades base
- precio por cantidad usa umbral y precio explícitos por paquete
- 3x2 de presentaciones requiere elección expresa y cuenta paquetes separados
- venta por presentación captura cantidad, precio y factor sin permitir función apagada
- una promoción porcentual aplica al precio de presentación y conserva unidades base
- una presentación por peso sin precio propio redondea cada paquete de forma exacta

### tests/integration/sales-edge-cases.test.ts

[tests/integration/sales-edge-cases.test.ts](../../tests/integration/sales-edge-cases.test.ts)

- venta y ledger comparten fecha al cruzar medianoche; registra retroceso observable del reloj
- stock desconocido sigue desconocido y una venta bonificada no necesita pagos
- rechaza cambios de precio y productos inactivos sin perder el borrador
- suma porciones del mismo producto y exige motivo para stock negativo
- anulación fallida revierte reposición y estado; motivo distinto con misma key se rechaza
- pagina el histórico sin repetir y vincula cursor con filtros

### tests/integration/sales-export-snapshot.test.ts

[tests/integration/sales-export-snapshot.test.ts](../../tests/integration/sales-export-snapshot.test.ts)

- el snapshot de ventas respeta fecha, estado y orden, sin incluir devoluciones

### tests/integration/schema-cleanup.test.ts

[tests/integration/schema-cleanup.test.ts](../../tests/integration/schema-cleanup.test.ts)

- migra v30 con respaldo y conserva preferencias, usuarios, sesiones y perfiles históricos
- un conflicto al archivar revierte toda la limpieza sin perder las tablas originales

### tests/integration/schema-simplification.test.ts

[tests/integration/schema-simplification.test.ts](../../tests/integration/schema-simplification.test.ts)

- simplificación desde v31 poblada
- conserva todas las columnas legacy de atributos, deudas, devoluciones, pagos e IDs
- alcanza el contrato final de 60 tablas (requiere la migración 35)
- no deja FK a vistas, tablas retiradas o nombres temporales y mantiene tablas STRICT
- atomicidad, colisiones y reintentos
- detecta una FK pendiente antes de commit, revierte v32 y restaura FK ON tras fallar
- rechaza reconstrucción dentro de una transacción ajena sin desactivar FK
- reglas que las tablas consolidadas deben seguir protegiendo
- conserva exclusión de destinos y FK compuesta de tipo de línea
- otra sesión no reescribe el actor de un evento histórico de devolución
- v35: ámbitos, historia y referencias de precios
- conserva IDs coincidentes entre tipos de auditoría, borradores y resultados
- preserva auditorías inmutables y FK reales de vencimientos
- revierte el lote completo si un vencimiento legacy apunta a un documento inexistente
- borrar un preview conserva todas las aplicaciones y sus artículos
- referencias históricas después de consolidar
- una venta nueva tampoco puede insertar deuda de un proveedor
- una compra nueva tampoco puede insertar deuda de un cliente
- vistas y acceso por índices

### tests/integration/simulation-activation.local.test.ts

[tests/integration/simulation-activation.local.test.ts](../../tests/integration/simulation-activation.local.test.ts)

Ver casos y parametrizaciones en el archivo enlazado.

### tests/integration/stock-ledger.test.ts

[tests/integration/stock-ledger.test.ts](../../tests/integration/stock-ledger.test.ts)

- agrega inventario al catálogo v2 sin inventar existencias ni alterar productos
- registra apertura, recepción, merma y conteo con saldo conciliado e idempotencia
- exige confirmación explícita para negativo y revierte saldo si falla el movimiento
- conserva historial al desactivar tracking y exige un nuevo conteo al reactivarlo
- importa conteo real en la misma transacción y no lo repite ni reemplaza uno existente
- pagina movimientos con igual timestamp y filtra por fecha comercial argentina
- muestra reposición de 2.000 productos y mantiene desconocidos por separado

### tests/integration/supplier-account-upgrade-http.test.ts

[tests/integration/supplier-account-upgrade-http.test.ts](../../tests/integration/supplier-account-upgrade-http.test.ts)

- cuenta de proveedor conserva respuesta HTTP y admite pago luego de migrar factura

### tests/integration/supplier-accounts.test.ts

[tests/integration/supplier-accounts.test.ts](../../tests/integration/supplier-accounts.test.ts)

- cuenta de proveedores
- pago por transferencia con fondos activo se vincula atómicamente y rechaza saldo insuficiente
- crea deuda y aplica pagos parciales FIFO de forma idempotente
- vincula efectivo una sola vez y una anulación pagada deja crédito

### tests/integration/supplier-invoice-create.test.ts

[tests/integration/supplier-invoice-create.test.ts](../../tests/integration/supplier-invoice-create.test.ts)

- operaciones de facturas rechazan usuarios sin permisos incluso al llamar el servicio directamente
- anular factura sin pagos cancela sus cuotas sin borrar historia
- el cierre impide facturas retroactivas y anular documentos cerrados, sin impedir reintentos
- factura sin recepción crea deuda propia sin stock y se puede reintentar
- la API de facturas requiere activación explícita y esquema compatible
- el despacho de cuentas reconoce una factura sin recepción luego de migrar
- la factura guarda líneas económicas y rechaza totales incoherentes sin dejar deuda

### tests/integration/supplier-invoice-http-draft.test.ts

[tests/integration/supplier-invoice-http-draft.test.ts](../../tests/integration/supplier-invoice-http-draft.test.ts)

- facturas exige sesión, función habilitada y admite alta idempotente por HTTP

### tests/integration/supplier-invoice-linked-http.test.ts

[tests/integration/supplier-invoice-linked-http.test.ts](../../tests/integration/supplier-invoice-linked-http.test.ts)

- HTTP concilia una recepción en cierre de forma atómica e idempotente

### tests/integration/supplier-invoice-matching.test.ts

[tests/integration/supplier-invoice-matching.test.ts](../../tests/integration/supplier-invoice-matching.test.ts)

- valora atómicamente dos diferencias pendientes del mismo producto
- conciliaciones parciales se validan atómicamente sin afectar stock
- factura previa a recepción se concilia después sin duplicar deuda ni stock

### tests/integration/supplier-invoice-migration-draft.test.ts

[tests/integration/supplier-invoice-migration-draft.test.ts](../../tests/integration/supplier-invoice-migration-draft.test.ts)

- respaldo anterior a facturas restaura deuda y pagos en otra base
- migración de facturas interrumpida revierte esquema y vuelve a aplicarse sin pérdida
- borrador de migración preserva importe y saldo de compra parcialmente pagada
- migración borrador conserva aplicaciones y reintegros de gastos

### tests/integration/supplier-invoice-receipt-linked.test.ts

[tests/integration/supplier-invoice-receipt-linked.test.ts](../../tests/integration/supplier-invoice-receipt-linked.test.ts)

- recepción vinculada confirma stock y conciliación juntos y permite reintento idéntico

### tests/integration/supplier-invoice-restore-v45.test.ts

[tests/integration/supplier-invoice-restore-v45.test.ts](../../tests/integration/supplier-invoice-restore-v45.test.ts)

- respaldo cifrado y restore validan esquema 45 y sus importes en entorno aislado

### tests/integration/supplier-return-restore-draft.test.ts

[tests/integration/supplier-return-restore-draft.test.ts](../../tests/integration/supplier-return-restore-draft.test.ts)

- migración 51 y respaldo cifrado conservan devolución y sus referencias

### tests/integration/supplier-returns-disable.test.ts

[tests/integration/supplier-returns-disable.test.ts](../../tests/integration/supplier-returns-disable.test.ts)

- no oculta recuperos de proveedor pendientes al desactivar

### tests/integration/supplier-returns-draft.test.ts

[tests/integration/supplier-returns-draft.test.ts](../../tests/integration/supplier-returns-draft.test.ts)

- borrador de devolución valida origen y reintentos sin modificar stock
- operaciones de devolución exigen función y rol aun con esquema disponible
- un lote bloqueado recibido puede devolverse sin perder trazabilidad

### tests/integration/supplier-returns-http-concurrency.test.ts

[tests/integration/supplier-returns-http-concurrency.test.ts](../../tests/integration/supplier-returns-http-concurrency.test.ts)

- envíos HTTP simultáneos no devuelven dos veces la misma mercadería

### tests/integration/web-api.test.ts

[tests/integration/web-api.test.ts](../../tests/integration/web-api.test.ts)

- producción entrega cookie __Host privada y segura, CSP estricta y protección de framing
- HTTP conserva la CSP sin forzar HTTPS para los recursos locales
- filtros web de clientes, traslados y resumen por ubicación admiten parámetros válidos y rechazan extras
- cookies privadas, CSRF/origin y deny-default; bootstrap y rutas internas no públicos
- roles web: vendedor solo caja; supervisor gestiona stock; jefe crea usuarios
- distintas cuentas comparten red y un proxy no confiado no controla la IP
- limita intentos de una misma cuenta y conserva cabeceras de seguridad
- administrador del sistema conserva acceso a copias y administración web
- solo jefe o administrador cambia funciones y el estado se expone a usuarios autenticados

### tests/integration/web-backup.test.ts

[tests/integration/web-backup.test.ts](../../tests/integration/web-backup.test.ts)

- lists and verifies backups from an earlier supported schema
- rechecks cached backup listings when ciphertext is changed
- rejects authenticated checksum mismatches and bounded decompression bombs
- exports authenticated ciphertext and restores a verified online snapshot, revoking sessions
- rejects a backup encrypted with another key and a missing or future application schema
- rejects tampering, foreign keys, oversized imports and arbitrary paths
- invalidates preview after writes, expiry and ciphertext replacement
- blocks all nonempty carts and rolls back a failed reopen
- recovers an interrupted atomic swap to the prior database
- cleans abandoned plaintext recovery files before opening the database
- schedules once per local Saturday across calls, concurrent checks, restarts and weeks
- uses the configured timezone and does not catch up on weekdays
- does not create, enumerate or delete backups when automatic backups are disabled
- retains two weekly copies by default and prunes only this scheduler copies with configurable retention
- recovers corrupt and missing databases offline and preserves the corrupt original
- rolls back an interrupted offline recovery without validating the corrupt original

### tests/integration/web-cli.test.ts

[tests/integration/web-cli.test.ts](../../tests/integration/web-cli.test.ts)

- CLI privada consulta y asigna un plan con revisión y conserva restricciones
- CLI privada rechaza alta incompleta sin crear una cuenta con el nombre de una opción
- CLI privada crea un único administrador con contraseña reforzada
- la recuperación privada del jefe elimina sus intentos bloqueados

### tests/integration/web-concurrency-qa.test.ts

[tests/integration/web-concurrency-qa.test.ts](../../tests/integration/web-concurrency-qa.test.ts)

- HTTP concurrente: dos ventas distintas de la última unidad guardan solo una y un ingreso
- HTTP concurrente: editar el mismo producto con una revisión no sobreescribe la primera edición
- HTTP concurrente: dos guardados de borrador con revisión cero conservan un único carrito
- HTTP concurrente: dos devoluciones diferentes de la misma unidad reintegran una sola vez
- HTTP concurrente: un código de barras no puede identificar dos productos nuevos

### tests/integration/web-flow.test.ts

[tests/integration/web-flow.test.ts](../../tests/integration/web-flow.test.ts)

- worker real: caja, kilos, venta concurrente idempotente, arqueo y restauración web
- sesiones web refrescan actividad, vencen inactivas y revocan otro ingreso

### tests/integration/web-lease.test.ts

[tests/integration/web-lease.test.ts](../../tests/integration/web-lease.test.ts)

- exclusión real entre servicio y administración/recuperación; libera al cerrar

### tests/integration/web-operations.test.ts

[tests/integration/web-operations.test.ts](../../tests/integration/web-operations.test.ts)

- shift filters use Argentine days and preserve shortage, surplus and pending closure
- product export is alphabetical, paginated and uses readable Argentine prices
- settings revision, terminal ownership, cash replay and immutable closure
- seller owns shifts, audit failure rolls back, drafts prevent close, exports neutralize formulas
- mixed cash reconciles applied amount, refund in next shift leaves closure intact
- CSV exports are bounded, exclude credentials and neutralize spreadsheet formulas
- exports sale detail and closed shifts with the business values needed for reconciliation
- movement exact retry survives close, changed payload and reused cross-operation key reject
- audit keyset pagination has no duplicates and cursor cannot change filters

### tests/integration/web-resilience.test.ts

[tests/integration/web-resilience.test.ts](../../tests/integration/web-resilience.test.ts)

- un fallo inesperado devuelve 500 sin filtrar detalles internos
- JSON inválido y tipo de contenido no admitido conservan errores de cliente
- un worker que termina sin anunciar disponibilidad rechaza el arranque

### tests/integration/wholesale-schema-draft.test.ts

[tests/integration/wholesale-schema-draft.test.ts](../../tests/integration/wholesale-schema-draft.test.ts)

- borrador de presentaciones protege códigos y pertenencia de productos

### tests/integration/worker-client.test.ts

[tests/integration/worker-client.test.ts](../../tests/integration/worker-client.test.ts)

- token permanece en main y un error de contraseña no destruye la sesión
- agrupa reconexiones concurrentes en un único worker y rechaza operaciones durante el cambio

### tests/unit/admin-presentation.test.ts

[tests/unit/admin-presentation.test.ts](../../tests/unit/admin-presentation.test.ts)

- Inicio muestra únicamente los accesos autorizados del menú, sin métricas

### tests/unit/advances.test.ts

[tests/unit/advances.test.ts](../../tests/unit/advances.test.ts)

- anticipos
- calcula saldo y aplica parcialmente sin exceder deuda
- rechaza saldo negativo, montos no enteros o aplicaciones excesivas
- anticipo efectivo requiere caja y los comandos no aceptan campos ajenos

### tests/unit/barcode.test.ts

[tests/unit/barcode.test.ts](../../tests/unit/barcode.test.ts)

- códigos internos
- genera un EAN-13 interno con prefijo 200 y dígito verificador válido
- rechaza un EAN-13 cuyo dígito verificador fue alterado

### tests/unit/checkout-controller.test.ts

[tests/unit/checkout-controller.test.ts](../../tests/unit/checkout-controller.test.ts)

- recotiza al seleccionar y quitar el cliente
- deshace una eliminación sin duplicar y descarta deshacer al cambiar el carrito
- rechaza cambio de unidad al actualizar un carrito por peso
- consulta un cobro sin acuse antes de habilitar otra venta
- bloquea captura y consultas superpuestas al recuperar un cobro pendiente
- reutiliza el producto escaneado y confirma un cobro rápido sin esperar un borrador pendiente
- vuelve a guardar el carrito si un cobro rápido es rechazado

### tests/unit/checkout-scanner-focus.test.ts

[tests/unit/checkout-scanner-focus.test.ts](../../tests/unit/checkout-scanner-focus.test.ts)

- does not capture scanner focus or shortcuts while any dialog is open
- preserves form edits and permits scanner input and non-editing surfaces

### tests/unit/commerce-presentation.test.ts

[tests/unit/commerce-presentation.test.ts](../../tests/unit/commerce-presentation.test.ts)

- explica que el saldo positivo de un proveedor está por pagar
- identifica la deuda del cliente como un importe por cobrar
- ofrece un único control del tipo de compromiso y conserva los totales completos del filtro
- muestra conteos una sola vez y expresa alcance y vigencia de la promoción
- abre el histórico con el día de Resultados y explica el alcance de devoluciones
- muestra el crédito del proveedor sin compensarlo contra el saldo por pagar

### tests/unit/commercial-reservations.test.ts

[tests/unit/commercial-reservations.test.ts](../../tests/unit/commercial-reservations.test.ts)

- disponible excluye cantidades ya reservadas
- faltantes existentes no crean disponibilidad negativa

### tests/unit/consultant-policy.test.ts

[tests/unit/consultant-policy.test.ts](../../tests/unit/consultant-policy.test.ts)

- consulta del contador usa lista cerrada y excluye mutaciones y respaldos

### tests/unit/costs.test.ts

[tests/unit/costs.test.ts](../../tests/unit/costs.test.ts)

- cost math
- converts unit and kilogram prices to microcents per base unit
- rounds a weighted average to the closest microcent with ties upwards
- starts from received stock when previous stock is zero or negative
- rounds line costs in cents without floating point
- reports coverage against net sales in basis points

### tests/unit/dashboard-chart-data.test.ts

[tests/unit/dashboard-chart-data.test.ts](../../tests/unit/dashboard-chart-data.test.ts)

- visualización de resultados sin alterar sus cifras
- limita categorías a 10 por importe y no oculta negativos fuera del top
- conserva los días reales del mes anterior cuando el elegido es más corto
- incluye cero, negativos y máximos positivos en una escala legible
- muestra cada producto si hay menos de 25, sin agrupar Otros
- limita la dona a los 25 mayores sin alterar el período ni los datos originales
- omite valores cero y desempata de forma estable
- rechaza una dona que ocultaría devoluciones negativas
- mantiene cantidades independientes de los importes

### tests/unit/dashboard-comparison-export.test.ts

[tests/unit/dashboard-comparison-export.test.ts](../../tests/unit/dashboard-comparison-export.test.ts)

- explora y exporta las fechas del mes histórico elegido, sin resolver el mes actual
- exporta las fechas ya resueltas y el mismo resultado de un preset, sin volver a resolverlo al descargar

### tests/unit/document-areas.test.ts

[tests/unit/document-areas.test.ts](../../tests/unit/document-areas.test.ts)

- separa documentos comerciales y tesorería en el menú y conserva la facturación de proveedores

### tests/unit/draft-writer.test.ts

[tests/unit/draft-writer.test.ts](../../tests/unit/draft-writer.test.ts)

- flush serializa cambios y recupera una escritura confirmada sin acuse
- no descarta contenido si falla guardado y resultado no existe
- permite guardar después de un flush sin cambios

### tests/unit/export-selection-performance.test.ts

[tests/unit/export-selection-performance.test.ts](../../tests/unit/export-selection-performance.test.ts)

- conserva selección de filas duplicadas y rechaza claves obsoletas
- exportar todo no calcula claves de selección, pero conserva el límite

### tests/unit/feature-draft.test.ts

[tests/unit/feature-draft.test.ts](../../tests/unit/feature-draft.test.ts)

- activar entregas parciales prepara dependencias sin modificar estado original
- anticipos preparan las cuentas correspondientes sin activar la dirección opuesta
- devoluciones preparan compras y cuenta proveedor

### tests/unit/feature-groups.test.ts

[tests/unit/feature-groups.test.ts](../../tests/unit/feature-groups.test.ts)

- todas las funciones aparecen una sola vez en agregados

### tests/unit/features.test.ts

[tests/unit/features.test.ts](../../tests/unit/features.test.ts)

- una selección parcial no incorpora valores predeterminados para otras funciones
- tesorería y cierres son capacidades independientes y se mantienen apagadas por defecto
- mayorista se divide en tres funciones optativas y se preserva en cambios parciales
- las funciones futuras sin configuración se mantienen apagadas
- las operaciones comerciales requieren su función habilitada
- reservas y entregas parciales son funciones independientes y apagadas por defecto
- solo las funciones opcionales entregadas son visibles y las operaciones protegidas se asignan

### tests/unit/help-search.test.ts

[tests/unit/help-search.test.ts](../../tests/unit/help-search.test.ts)

- búsqueda de ayuda por vocabulario del comercio
- encuentra el lector por scanner, escáner o pistola
- encuentra cuenta corriente por fiar o fiado
- combina términos sin depender de su orden y conserva búsquedas distintas
- normaliza órdenes, remitos, depósitos y copias, sin confundir OC con stock

### tests/unit/help-topics.test.ts

[tests/unit/help-topics.test.ts](../../tests/unit/help-topics.test.ts)

- ayuda operativa actualizada
- mantiene identificadores únicos y contenido para cada tema
- el vendedor encuentra preparación y cobro sin recibir instrucciones de administración
- supervisor y jefe ven instrucciones acordes a sus permisos
- encuentra remitos internos y explica su desactivación independiente
- busca respaldos semanales con vocabulario habitual y no los expone al vendedor
- conserva la búsqueda puntual de caja y no muestra artículos vacíos
- distingue documentos internos de factura fiscal sin prometer ARCA

### tests/unit/home-priorities.test.ts

[tests/unit/home-priorities.test.ts](../../tests/unit/home-priorities.test.ts)

- separa prioridades observadas de mantenimiento sin alarmar por contadores grandes

### tests/unit/import-fair-scheduler.test.ts

[tests/unit/import-fair-scheduler.test.ts](../../tests/unit/import-fair-scheduler.test.ts)

- micro-lotes se habilitan sólo explícitamente y permanecen acotados
- intercala ventas y fragmentos manteniendo el orden de cada cola
- una cola vacía no bloquea a la otra y se rechaza una cuota inválida
- prioriza caja sin adelantar peticiones de la misma sesión ni barreras
- toda operación no reconocida, respaldo y restauración es barrera

### tests/unit/ipc-validation.test.ts

[tests/unit/ipc-validation.test.ts](../../tests/unit/ipc-validation.test.ts)

- frontera IPC
- rechaza operaciones desconocidas, payloads inválidos y campos adicionales
- permite sólo la ventana principal de la app, nunca iframes ni otros orígenes
- no muestra fallos SQLite como éxitos ni filtra rutas internas

### tests/unit/merchandise-presentation.test.ts

[tests/unit/merchandise-presentation.test.ts](../../tests/unit/merchandise-presentation.test.ts)

- distingue sin control y sin conteo de una existencia cero
- permite avanzar cuando hay más sugerencias que las 25 filas de la página

### tests/unit/merchandise-selection.test.ts

[tests/unit/merchandise-selection.test.ts](../../tests/unit/merchandise-selection.test.ts)

- catalog selection across searches and pages
- keeps A when selecting B and removes only the current page
- refreshes selected revisions after a mutation without losing other pages
- keeps the existing selection when a page would exceed the export limit

### tests/unit/month-boundaries.test.ts

[tests/unit/month-boundaries.test.ts](../../tests/unit/month-boundaries.test.ts)

- compara mes abierto con mismos días locales y trunca febrero

### tests/unit/navigation-policy.test.ts

[tests/unit/navigation-policy.test.ts](../../tests/unit/navigation-policy.test.ts)

- solo muestra destinos autorizados y retira grupos sin áreas visibles
- plan y agregados requiere el mismo acceso a configuración
- agrupa reposición en Stock y remitos en Ventas sin perder destinos autorizados
- los documentos comerciales tienen accesos propios solo con agregado y permiso

### tests/unit/navigation.test.ts

[tests/unit/navigation.test.ts](../../tests/unit/navigation.test.ts)

- administración conserva actividad cuando es su única área autorizada
- resultados requiere autorización propia y vendedor conserva caja
- cada destino histórico mantiene un acceso en los contenedores
- separa preparación, remitos y administración sin duplicar subcategorías
- las funciones apagadas no dejan contenedores vacíos

### tests/unit/onboarding-parties-preview.test.ts

[tests/unit/onboarding-parties-preview.test.ts](../../tests/unit/onboarding-parties-preview.test.ts)

- vista previa de clientes y proveedores
- conserva cliente y proveedor del mismo tercero sin crear duplicados por nombre
- detecta filas duplicadas, nombres contradictorios y roles desconocidos
- rechaza encabezados repetidos o mapeo ambiguo

### tests/unit/onboarding-preview.test.ts

[tests/unit/onboarding-preview.test.ts](../../tests/unit/onboarding-preview.test.ts)

- vista previa de apertura
- rechaza asignar una columna a más de un campo
- avisa en la vista previa si un identificador supera el límite de confirmación
- valida filas sin convertir silenciosamente decimales ni confundir saldos
- acepta separador punto y coma
- acepta importes argentinos con coma decimal sin perder centavos
- permite saldos de cliente y proveedor para el mismo tercero sin compensarlos
- incluye los créditos iniciales separados en los totales de la vista previa
- avisa cuando el mismo identificador aparece con nombres distintos
- marca identificadores repetidos por fila y produce hash estable ligado al mapping
- rechaza archivos mayores de 20 MiB antes de parsear
- rechaza caracteres UTF-8 inválidos
- rechaza un archivo sin filas de datos
- rechaza encabezados duplicados o faltantes y más de 25.000 filas

### tests/unit/opening-adaptive-chunks.test.ts

[tests/unit/opening-adaptive-chunks.test.ts](../../tests/unit/opening-adaptive-chunks.test.ts)

- adapta de forma acotada el tamaño al tiempo real, sin avanzar ante un fallo

### tests/unit/order-estimate.test.ts

[tests/unit/order-estimate.test.ts](../../tests/unit/order-estimate.test.ts)

- estima unidades y kilos con el redondeo de las ventas
- no muestra un total engañoso con cantidades inválidas

### tests/unit/payment-discount.test.ts

[tests/unit/payment-discount.test.ts](../../tests/unit/payment-discount.test.ts)

- calcula gramos, redondea y reparte el descuento conservando cada centavo
- conciliación de pagos mixtos usa aplicado y calcula vuelto
- rechaza excesos, descuento mayor al subtotal y admite venta bonificada sin pagos

### tests/unit/permissions.test.ts

[tests/unit/permissions.test.ts](../../tests/unit/permissions.test.ts)

- matriz explícita y operaciones desconocidas denegadas incluso para administrador
- roles acumulativos: el jefe incluye toda la caja y toda la supervision

### tests/unit/price-list-contract.test.ts

[tests/unit/price-list-contract.test.ts](../../tests/unit/price-list-contract.test.ts)

- contrato de listas valida renglones duplicados y conservación de presentación

### tests/unit/price-list-editor.test.ts

[tests/unit/price-list-editor.test.ts](../../tests/unit/price-list-editor.test.ts)

- agrega precios en centavos y evita duplicar el mismo artículo

### tests/unit/product-validation.test.ts

[tests/unit/product-validation.test.ts](../../tests/unit/product-validation.test.ts)

- valores del catálogo
- conserva ceros de barcode y exige revisión al editar
- normaliza tildes y convierte mínimos en kilos a gramos enteros

### tests/unit/product-vat.test.ts

[tests/unit/product-vat.test.ts](../../tests/unit/product-vat.test.ts)

- redondeo por alícuota y conservación del total
- pendiente y cero gravado son distintos; se rechazan códigos desconocidos

### tests/unit/promotions.test.ts

[tests/unit/promotions.test.ts](../../tests/unit/promotions.test.ts)

- motor de promociones
- aplica X por Y repetible y deja el excedente disponible
- resuelve la misma prioridad por mayor ahorro y desempata estable
- prorratea un combo con suma exacta entre productos
- aplica un precio especial desde la cantidad indicada

### tests/unit/purchase-controller.test.ts

[tests/unit/purchase-controller.test.ts](../../tests/unit/purchase-controller.test.ts)

- agrega un producto y un nuevo escaneo incrementa la misma línea
- actualiza cantidades y elimina el renglón al llevarlo a cero

### tests/unit/purchase-draft-writer.test.ts

[tests/unit/purchase-draft-writer.test.ts](../../tests/unit/purchase-draft-writer.test.ts)

- serializa el autoguardado y recupera una confirmación sin respuesta
- conserva cambios pendientes cuando el servidor no los recibió

### tests/unit/purchase-pending.test.ts

[tests/unit/purchase-pending.test.ts](../../tests/unit/purchase-pending.test.ts)

- recupera y limpia el último borrador local válido
- ignora contenido local alterado o incompatible

### tests/unit/purchases.test.ts

[tests/unit/purchases.test.ts](../../tests/unit/purchases.test.ts)

- el proveedor requiere solo nombre y agrupa datos opcionales limitados
- el borrador rechaza productos repetidos y cantidades no enteras
- permite preparar un costo pendiente pero no confirmar la compra
- calcula costos exactos por unidad y kilogramo sin floats persistidos
- el hash canónico no depende del orden de propiedades

### tests/unit/quick-payment.test.ts

[tests/unit/quick-payment.test.ts](../../tests/unit/quick-payment.test.ts)

- ofrece efectivo exacto e importes redondos sin duplicados
- no sugiere importes inválidos ni supera el límite monetario

### tests/unit/ranking-options.test.ts

[tests/unit/ranking-options.test.ts](../../tests/unit/ranking-options.test.ts)

- aplica los cinco límites sin mutar los datos y conserva los totales del período
- rechaza límites no previstos y filtros de Top en módulos ajenos

### tests/unit/report-periods.test.ts

[tests/unit/report-periods.test.ts](../../tests/unit/report-periods.test.ts)

- resuelve hoy, semana, mes y rango con un tramo anterior equivalente
- rechaza rangos invertidos o excesivos

### tests/unit/returns.test.ts

[tests/unit/returns.test.ts](../../tests/unit/returns.test.ts)

- prorrateo acumulado de devoluciones
- conserva cada centavo al devolver una línea en varias partes
- funciona igual con gramos y costos históricos
- rechaza cero, excesos y enteros inseguros

### tests/unit/sales-export-preview.test.ts

[tests/unit/sales-export-preview.test.ts](../../tests/unit/sales-export-preview.test.ts)

- vista previa de ventas conserva claves y filtros y comprueba permisos una sola vez

### tests/unit/scan-queue.test.ts

[tests/unit/scan-queue.test.ts](../../tests/unit/scan-queue.test.ts)

- cola preserva orden, repetidos son legítimos y un error no pierde lo que sigue
- cancelar descarta cola y lookup en curso sin agregar después de salir

### tests/unit/session-round-robin.test.ts

[tests/unit/session-round-robin.test.ts](../../tests/unit/session-round-robin.test.ts)

- distribuye turnos entre sesiones sin alterar orden interno ni saltar barreras

### tests/unit/stock-pending.test.ts

[tests/unit/stock-pending.test.ts](../../tests/unit/stock-pending.test.ts)

- conserva payload y clave del registro pendiente y no los reemplaza al reintentar
- no permite enviar un registro si no se pudo conservar su intención

### tests/unit/stock-units.test.ts

[tests/unit/stock-units.test.ts](../../tests/unit/stock-units.test.ts)

- convierte kilos en gramos y distingue desconocido, cero, bajo y negativo
- rechaza merma cero, recepción negativa y fracciones en unidad base

### tests/unit/supplier-accounts.test.ts

[tests/unit/supplier-accounts.test.ts](../../tests/unit/supplier-accounts.test.ts)

- imputación de pagos a proveedores
- aplica primero a la deuda más antigua y permite un pago parcial
- rechaza importe cero y pagos mayores al saldo

### tests/unit/supplier-invoice-contract.test.ts

[tests/unit/supplier-invoice-contract.test.ts](../../tests/unit/supplier-invoice-contract.test.ts)

- el contrato de conciliación exige operación, líneas y cantidades válidas

### tests/unit/supplier-invoice-matching.test.ts

[tests/unit/supplier-invoice-matching.test.ts](../../tests/unit/supplier-invoice-matching.test.ts)

- conciliación de factura y recepción
- admite imputación parcial y devuelve saldos de ambos documentos
- rechaza cantidades inválidas y superiores al saldo de cualquiera
- no concilia productos o proveedores distintos
- rechaza estados incoherentes aun si el importe de la nueva aplicación es pequeño
- normaliza número externo sin perder ceros significativos
- acumula imputaciones de un lote antes de validarlas para evitar sobreconciliación

### tests/unit/supplier-return-recovery.test.ts

[tests/unit/supplier-return-recovery.test.ts](../../tests/unit/supplier-return-recovery.test.ts)

- el recupero parcial conserva pendiente y rechaza resolver más de lo enviado

### tests/unit/supplier-return-selection.test.ts

[tests/unit/supplier-return-selection.test.ts](../../tests/unit/supplier-return-selection.test.ts)

- valida cantidades contra la recepción y conserva gramos para productos por peso
- sólo ofrece una reposición del mismo producto y exige cantidad válida

### tests/unit/transfer-ui-validation.test.ts

[tests/unit/transfer-ui-validation.test.ts](../../tests/unit/transfer-ui-validation.test.ts)

- availability before dispatching a transfer
- blocks a cached balance while changing or rechecking origin
- preserves kg base quantities and rejects invalid, missing and negative stock

### tests/unit/web-client.test.ts

[tests/unit/web-client.test.ts](../../tests/unit/web-client.test.ts)

- descarga productos seleccionados incrementalmente si el navegador permite guardar archivos
- escribe incrementalmente también otros informes si el navegador lo permite
- cancelar guardar no inicia una exportación
- no abre el archivo elegido si la exportación es rechazada por el servidor
- cancela la escritura si se interrumpe la transferencia
- keeps CSRF in memory and sends cookies without retrying writes
- un 401 ilegible invalida la sesión antes de informar el error de respuesta
- subida y descarga fallidas muestran el mismo error útil sin interpretar HTML como datos
- reports an uncertain network result without replaying a sale

### tests/unit/web-config.test.ts

[tests/unit/web-config.test.ts](../../tests/unit/web-config.test.ts)

- defaults to enabled Saturday backups in Buenos Aires retaining two scheduler copies
- supports disabling automatic backups and configuring retention and timezone
- producción exige HTTPS y clave externa; ignora configuración insegura

### tests/unit/weight-calculation.test.ts

[tests/unit/weight-calculation.test.ts](../../tests/unit/weight-calculation.test.ts)

- gramos y kilos explícitos coinciden, sin subgramos ni límites silenciosos

### tests/unit/wholesale-rules.test.ts

[tests/unit/wholesale-rules.test.ts](../../tests/unit/wholesale-rules.test.ts)

- reglas de venta mayorista
- una venta conserva factor y precio por presentación aunque se modifique el catálogo
- convierte presentaciones a unidades base sin permitir desbordes
- prioriza lista vigente y limita la acumulación de promoción
- distribuye cuotas exactamente y rechaza cuotas de cero
- aplica pago por vencimiento y luego deja sin fecha al final

### tests/unit/xlsx-import.test.ts

[tests/unit/xlsx-import.test.ts](../../tests/unit/xlsx-import.test.ts)

- convierte XLSX en proceso aislado conservando identificadores de texto
- rechaza identificadores numéricos que podrían perder ceros
- rechaza fórmulas aunque tengan resultado cacheado
- rechaza contenido que supere el límite descomprimido
- la vista previa identifica el XLSX original, no el CSV convertido

### tests/web-e2e/addon-dependencies.spec.ts

[tests/web-e2e/addon-dependencies.spec.ts](../../tests/web-e2e/addon-dependencies.spec.ts)

- activar entregas prepara dependencias y requiere revisión antes de guardar

### tests/web-e2e/backup-recovery.spec.ts

[tests/web-e2e/backup-recovery.spec.ts](../../tests/web-e2e/backup-recovery.spec.ts)

- una consulta fallida no se presenta como ausencia de copias y permite reintentar
- copia descargada: restaura venta, stock y cierre y revoca todas las sesiones

### tests/web-e2e/business-units.spec.ts

[tests/web-e2e/business-units.spec.ts](../../tests/web-e2e/business-units.spec.ts)

- BiEmpresa opcional: configurar, asignar usuario, cobrar identificado y conservar historial al pausar

### tests/web-e2e/checkout-disabled-orders.spec.ts

[tests/web-e2e/checkout-disabled-orders.spec.ts](../../tests/web-e2e/checkout-disabled-orders.spec.ts)

- Caja no consulta órdenes preparadas cuando el agregado está desactivado

### tests/web-e2e/commercial-navigation.spec.ts

[tests/web-e2e/commercial-navigation.spec.ts](../../tests/web-e2e/commercial-navigation.spec.ts)

- Ventas distingue historial, presupuestos y pedidos en recorridos reales
- una cotización de proveedor conserva el precio al abrir y confirmar el pedido

### tests/web-e2e/commercial-orders.spec.ts

[tests/web-e2e/commercial-orders.spec.ts](../../tests/web-e2e/commercial-orders.spec.ts)

- conserva borradores separados al alternar presupuesto y pedido
- registra y reintegra parcialmente una seña desde la cuenta
- muestra el historial de reintegros de una seña
- la entrega registra saldo aun cuando existe una seña
- crear y aceptar un presupuesto y convertirlo en pedido
- el remito deja saldo y solo el recibo de efectivo mueve la caja
- reserva y entrega de pedido conservan el lote elegido
- ORC reparte su saldo entre pedidos y conserva la referencia
- un solo remito para varios artículos desde la cabecera del pedido

### tests/web-e2e/consultant-access.spec.ts

[tests/web-e2e/consultant-access.spec.ts](../../tests/web-e2e/consultant-access.spec.ts)

- contador abre resultados sin navegación o acciones de modificación

### tests/web-e2e/control-tools.spec.ts

[tests/web-e2e/control-tools.spec.ts](../../tests/web-e2e/control-tools.spec.ts)

- Inicio, vistas, resumen semanal y actividad en escritorio y móvil

### tests/web-e2e/customer-credit-circuit.spec.ts

[tests/web-e2e/customer-credit-circuit.spec.ts](../../tests/web-e2e/customer-credit-circuit.spec.ts)

- fallo de consulta de clientes se muestra como error y se recupera con Reintentar
- cliente: alta, límite, venta a cuenta, cobro parcial y saldo cancelado en celular

### tests/web-e2e/dashboard-navigation.spec.ts

[tests/web-e2e/dashboard-navigation.spec.ts](../../tests/web-e2e/dashboard-navigation.spec.ts)

- el dashboard conserva el mes elegido y permite consultar días con teclado y celular
- Resultados limita la dona a 25, compara meses y conserva negativos fuera del resumen

### tests/web-e2e/delivery-notes.spec.ts

[tests/web-e2e/delivery-notes.spec.ts](../../tests/web-e2e/delivery-notes.spec.ts)

- activa remitos, emite desde una venta, imprime y conserva historial al desactivar

### tests/web-e2e/excel-export.spec.ts

[tests/web-e2e/excel-export.spec.ts](../../tests/web-e2e/excel-export.spec.ts)

- Excel de Perla exporta filas elegidas entre páginas y conserva números y códigos
- Excel: filtros actuales, descarga real y diálogo usable en celular

### tests/web-e2e/expenses.spec.ts

[tests/web-e2e/expenses.spec.ts](../../tests/web-e2e/expenses.spec.ts)

- gasto y pago parcial se muestran en Resultados

### tests/web-e2e/fiscal.spec.ts

[tests/web-e2e/fiscal.spec.ts](../../tests/web-e2e/fiscal.spec.ts)

- prepara una factura y descarga su PDF sin credenciales de ARCA

### tests/web-e2e/frontend-interactions.spec.ts

[tests/web-e2e/frontend-interactions.spec.ts](../../tests/web-e2e/frontend-interactions.spec.ts)

- Alta de productos: escanear no guarda y permite cargar varios sin perder clasificación
- Excel conserva el alcance al abrir y cerrar el ajuste de filtros
- Caja selecciona con teclado, conserva búsqueda en error y devuelve foco
- El alta de categoría y marca conserva el producto y los filtros al volver

### tests/web-e2e/funds.spec.ts

[tests/web-e2e/funds.spec.ts](../../tests/web-e2e/funds.spec.ts)

- reintegra devolución no efectiva desde la cuenta elegida
- vincula un cobro registrado sin duplicar el saldo
- deposita efectivo desde la caja de la sesión sin duplicarlo
- administra fondos y concilia movimientos, y cierra y reabre un período
- consulta fondos y reabre un período después de desactivar las funciones
- Fondos se abre desde Gestión y conserva la consulta histórica al desactivarlo

### tests/web-e2e/help.spec.ts

[tests/web-e2e/help.spec.ts](../../tests/web-e2e/help.spec.ts)

- ayuda del jefe: remitos, órdenes, backups y búsqueda sin resultados en móvil
- vendedor: guía de órdenes accesible con función apagada y administración oculta

### tests/web-e2e/home-menu.spec.ts

[tests/web-e2e/home-menu.spec.ts](../../tests/web-e2e/home-menu.spec.ts)

- Inicio es un menú autorizado, buscable y adaptable

### tests/web-e2e/home-summary.spec.ts

[tests/web-e2e/home-summary.spec.ts](../../tests/web-e2e/home-summary.spec.ts)

- Inicio: resumen útil, pendientes bajo demanda y accesos correctos en escritorio y móvil

### tests/web-e2e/http-benchmark.spec.ts

[tests/web-e2e/http-benchmark.spec.ts](../../tests/web-e2e/http-benchmark.spec.ts)

- línea de referencia HTTP en una instalación aislada

### tests/web-e2e/installments-draft.spec.ts

[tests/web-e2e/installments-draft.spec.ts](../../tests/web-e2e/installments-draft.spec.ts)

- gestiona lista y asignación al cliente conservando presentación
- programar cuotas actualiza la agenda sin duplicar el total
- responsable administra presentaciones sin perder el código ni la revisión

### tests/web-e2e/lazy-results.spec.ts

[tests/web-e2e/lazy-results.spec.ts](../../tests/web-e2e/lazy-results.spec.ts)

- Resultados carga su código al abrirse, no durante el ingreso

### tests/web-e2e/loading-brand.spec.ts

[tests/web-e2e/loading-brand.spec.ts](../../tests/web-e2e/loading-brand.spec.ts)

- marca visible antes de JavaScript y durante la conexión a ${width}px
- carga de Inicio y catálogo; conserva los datos durante una actualización
- una conexión fallida muestra reintento en lugar de una carga perpetua

### tests/web-e2e/login-layout.spec.ts

[tests/web-e2e/login-layout.spec.ts](../../tests/web-e2e/login-layout.spec.ts)

- contraseña editable y botón Mostrar proporcionado a ${width}px

### tests/web-e2e/modules.spec.ts

[tests/web-e2e/modules.spec.ts](../../tests/web-e2e/modules.spec.ts)

- web real: módulos, terminal, venta escaneada y consulta
- web: permisos de vendedor y supervisor

### tests/web-e2e/multi-lot-trace.spec.ts

[tests/web-e2e/multi-lot-trace.spec.ts](../../tests/web-e2e/multi-lot-trace.spec.ts)

- recepción multilot y trazabilidad por lote

### tests/web-e2e/notifications.spec.ts

[tests/web-e2e/notifications.spec.ts](../../tests/web-e2e/notifications.spec.ts)

- web real: avisa stock bajo y compara períodos en celular

### tests/web-e2e/opening-import.spec.ts

[tests/web-e2e/opening-import.spec.ts](../../tests/web-e2e/opening-import.spec.ts)

- perfil B: cadencia independiente de caja durante importación completa
- perfil B: venta durante importación por lotes
- importa más de 500 saldos por HTTP y recupera el resultado sin duplicar
- aplica y revierte un saldo inicial del proveedor
- aplica y revierte un saldo inicial a favor desde la cuenta del cliente
- importa un XLSX conservando el identificador textual
- importa saldos XLSX y conserva el identificador textual
- importa un tercero de forma explícita y el reintento no lo duplica
- importa una apertura vinculada y conserva la idempotencia

### tests/web-e2e/party-import.spec.ts

[tests/web-e2e/party-import.spec.ts](../../tests/web-e2e/party-import.spec.ts)

- importa un tercero con dos roles y un reintento no duplica

### tests/web-e2e/plan-navigation.spec.ts

[tests/web-e2e/plan-navigation.spec.ts](../../tests/web-e2e/plan-navigation.spec.ts)

- el circuito de recepción y la caja se ubican según el plan

### tests/web-e2e/prepared-orders.spec.ts

[tests/web-e2e/prepared-orders.spec.ts](../../tests/web-e2e/prepared-orders.spec.ts)

- especialista prepara sin caja y cajero cobra con remitos internos desactivados; recupera respuesta perdida sin duplicar

### tests/web-e2e/price-list-pages.spec.ts

[tests/web-e2e/price-list-pages.spec.ts](../../tests/web-e2e/price-list-pages.spec.ts)

- conserva bajas seleccionadas en distintas páginas al editar una lista

### tests/web-e2e/promotion-packages.spec.ts

[tests/web-e2e/promotion-packages.spec.ts](../../tests/web-e2e/promotion-packages.spec.ts)

- promoción permite definir precio de paquete independiente y volver a editarlo

### tests/web-e2e/promotions.spec.ts

[tests/web-e2e/promotions.spec.ts](../../tests/web-e2e/promotions.spec.ts)

- web real: crea una promoción responsive y cotiza el ahorro

### tests/web-e2e/purchases.spec.ts

[tests/web-e2e/purchases.spec.ts](../../tests/web-e2e/purchases.spec.ts)

- web real: recibe una compra y conserva su detalle histórico
- ubicaciones carga traslados solo al abrir su pestaña

### tests/web-e2e/qa-edge-circuits.spec.ts

[tests/web-e2e/qa-edge-circuits.spec.ts](../../tests/web-e2e/qa-edge-circuits.spec.ts)

- precio cambiado durante carrito: revisión visible, actualización explícita e histórico intacto
- cobro sin conexión antes de guardar: reintento explícito y doble clic no duplican
- revocación de usuario con sesión abierta: bloquea nuevas operaciones desde su sesión
- stock insuficiente: rechazo conserva carrito y saldo; corregir cantidad permite cobrar
- producto desactivado durante carrito: retirar y reescanear no reutiliza datos activos antiguos

### tests/web-e2e/real-addon-activation.spec.ts

[tests/web-e2e/real-addon-activation.spec.ts](../../tests/web-e2e/real-addon-activation.spec.ts)

- activa los bloques reales desde Plan y agregados y conserva configuración al volver

### tests/web-e2e/real-plans-flow.spec.ts

[tests/web-e2e/real-plans-flow.spec.ts](../../tests/web-e2e/real-plans-flow.spec.ts)

- plan real respeta derechos, permite activar y conserva configuración al recargar

### tests/web-e2e/sales-export-benchmark.spec.ts

[tests/web-e2e/sales-export-benchmark.spec.ts](../../tests/web-e2e/sales-export-benchmark.spec.ts)

- mide Caja durante exportación de ventas con historial grande

### tests/web-e2e/scanner-circuit.spec.ts

[tests/web-e2e/scanner-circuit.spec.ts](../../tests/web-e2e/scanner-circuit.spec.ts)

- lector USB simulado: ráfaga, demoras, errores, foco, borrador y cobro único

### tests/web-e2e/security-circuit.spec.ts

[tests/web-e2e/security-circuit.spec.ts](../../tests/web-e2e/security-circuit.spec.ts)

- web adversarial: XSS, CSRF, permisos, importes manipulados e idempotencia

### tests/web-e2e/settings-query-efficiency.spec.ts

[tests/web-e2e/settings-query-efficiency.spec.ts](../../tests/web-e2e/settings-query-efficiency.spec.ts)

- Configuración consulta terminales y ubicaciones solo al abrir Terminales

### tests/web-e2e/sidebar-groups.spec.ts

[tests/web-e2e/sidebar-groups.spec.ts](../../tests/web-e2e/sidebar-groups.spec.ts)

- finalizar cierre de facturas muestra pendientes antes de confirmar
- finalizar cierre de facturas requiere confirmación y conserva revisión
- el plan ${label} informa el acceso a presupuestos
- el cierre de devoluciones advierte que descarta otros cambios
- Plan y agregados tiene acceso propio y explica las funciones fuera del plan
- plan y navegación se pueden usar al rotar una tablet
- al vencer la sesión oculta inmediatamente los datos mientras consulta el estado
- cambiar de dueño a vendedor no conserva el espacio ni la navegación anterior
- sidebar reorganizado: Inicio directo, categorías cerradas, subopciones y teclado
- Stock agrupa reposición y pedidos sin mezclarlos con la recepción de compras
- módulos opcionales y vendedor sin enlaces de administración; caja no depende de Stock
- subcategorías en móvil: expandir no navega y elegir una tarea cierra el menú

### tests/web-e2e/store-day.spec.ts

[tests/web-e2e/store-day.spec.ts](../../tests/web-e2e/store-day.spec.ts)

- jornada real: dos cajeros, promoción, peso, cobro incierto, devolución y cierres

### tests/web-e2e/stream-download.spec.ts

[tests/web-e2e/stream-download.spec.ts](../../tests/web-e2e/stream-download.spec.ts)

- exporta selección a un archivo escribiendo bloques sin blob

### tests/web-e2e/supplier-invoices-draft.spec.ts

[tests/web-e2e/supplier-invoices-draft.spec.ts](../../tests/web-e2e/supplier-invoices-draft.spec.ts)

- registrar factura muestra saldo y fecha sin duplicarla

### tests/web-e2e/supplier-returns-draft.spec.ts

[tests/web-e2e/supplier-returns-draft.spec.ts](../../tests/web-e2e/supplier-returns-draft.spec.ts)

- recibe mercadería y registra una devolución con saldo a favor
- devuelve un lote bloqueado conservando la cantidad trazada

### tests/web-e2e/tablet-accounts.spec.ts

[tests/web-e2e/tablet-accounts.spec.ts](../../tests/web-e2e/tablet-accounts.spec.ts)

- cobro y pago parcial de cuentas en tablet

### tests/web-e2e/tablet-business-circuits.spec.ts

[tests/web-e2e/tablet-business-circuits.spec.ts](../../tests/web-e2e/tablet-business-circuits.spec.ts)

- se recibe una compra desde una tablet y se conserva al girar
- se registra un pago parcial desde una tablet
- se despacha un traslado desde una tablet

### tests/web-e2e/tablet-checkout.spec.ts

[tests/web-e2e/tablet-checkout.spec.ts](../../tests/web-e2e/tablet-checkout.spec.ts)

- Caja funciona al tocar en tablet y conserva la venta al girar

## Especificaciones y planes de desarrollo

Los estados de tareas son marcas documentales, no evidencia de ejecución actual. Una casilla completa no sustituye pruebas ni lectura del código.

| Especificación | Artefactos disponibles | Tareas marcadas / total |
|---|---|---|
| 001-desktop-core | [specs/001-desktop-core/data-model.md](../../specs/001-desktop-core/data-model.md), [specs/001-desktop-core/plan.md](../../specs/001-desktop-core/plan.md), [specs/001-desktop-core/quickstart.md](../../specs/001-desktop-core/quickstart.md), [specs/001-desktop-core/research.md](../../specs/001-desktop-core/research.md), [specs/001-desktop-core/spec.md](../../specs/001-desktop-core/spec.md), [specs/001-desktop-core/tasks.md](../../specs/001-desktop-core/tasks.md) | 6 / 12 |
| 002-product-catalog | [specs/002-product-catalog/data-model.md](../../specs/002-product-catalog/data-model.md), [specs/002-product-catalog/plan.md](../../specs/002-product-catalog/plan.md), [specs/002-product-catalog/quickstart.md](../../specs/002-product-catalog/quickstart.md), [specs/002-product-catalog/research.md](../../specs/002-product-catalog/research.md), [specs/002-product-catalog/spec.md](../../specs/002-product-catalog/spec.md), [specs/002-product-catalog/tasks.md](../../specs/002-product-catalog/tasks.md) | 7 / 12 |
| 003-stock-ledger | [specs/003-stock-ledger/data-model.md](../../specs/003-stock-ledger/data-model.md), [specs/003-stock-ledger/plan.md](../../specs/003-stock-ledger/plan.md), [specs/003-stock-ledger/quickstart.md](../../specs/003-stock-ledger/quickstart.md), [specs/003-stock-ledger/research.md](../../specs/003-stock-ledger/research.md), [specs/003-stock-ledger/spec.md](../../specs/003-stock-ledger/spec.md), [specs/003-stock-ledger/tasks.md](../../specs/003-stock-ledger/tasks.md) | 11 / 12 |
| 004-checkout-scanner | [specs/004-checkout-scanner/data-model.md](../../specs/004-checkout-scanner/data-model.md), [specs/004-checkout-scanner/plan.md](../../specs/004-checkout-scanner/plan.md), [specs/004-checkout-scanner/quickstart.md](../../specs/004-checkout-scanner/quickstart.md), [specs/004-checkout-scanner/research.md](../../specs/004-checkout-scanner/research.md), [specs/004-checkout-scanner/spec.md](../../specs/004-checkout-scanner/spec.md), [specs/004-checkout-scanner/tasks.md](../../specs/004-checkout-scanner/tasks.md) | 6 / 12 |
| 005-weighted-products | [specs/005-weighted-products/data-model.md](../../specs/005-weighted-products/data-model.md), [specs/005-weighted-products/plan.md](../../specs/005-weighted-products/plan.md), [specs/005-weighted-products/quickstart.md](../../specs/005-weighted-products/quickstart.md), [specs/005-weighted-products/research.md](../../specs/005-weighted-products/research.md), [specs/005-weighted-products/spec.md](../../specs/005-weighted-products/spec.md), [specs/005-weighted-products/tasks.md](../../specs/005-weighted-products/tasks.md) | 5 / 12 |
| 006-sales-payments-history | [specs/006-sales-payments-history/data-model.md](../../specs/006-sales-payments-history/data-model.md), [specs/006-sales-payments-history/plan.md](../../specs/006-sales-payments-history/plan.md), [specs/006-sales-payments-history/quickstart.md](../../specs/006-sales-payments-history/quickstart.md), [specs/006-sales-payments-history/research.md](../../specs/006-sales-payments-history/research.md), [specs/006-sales-payments-history/spec.md](../../specs/006-sales-payments-history/spec.md), [specs/006-sales-payments-history/tasks.md](../../specs/006-sales-payments-history/tasks.md) | 8 / 12 |
| 007-monthly-dashboard | [specs/007-monthly-dashboard/data-model.md](../../specs/007-monthly-dashboard/data-model.md), [specs/007-monthly-dashboard/plan.md](../../specs/007-monthly-dashboard/plan.md), [specs/007-monthly-dashboard/quickstart.md](../../specs/007-monthly-dashboard/quickstart.md), [specs/007-monthly-dashboard/research.md](../../specs/007-monthly-dashboard/research.md), [specs/007-monthly-dashboard/spec.md](../../specs/007-monthly-dashboard/spec.md), [specs/007-monthly-dashboard/tasks.md](../../specs/007-monthly-dashboard/tasks.md) | 11 / 12 |
| 008-backup-installation | [specs/008-backup-installation/data-model.md](../../specs/008-backup-installation/data-model.md), [specs/008-backup-installation/plan.md](../../specs/008-backup-installation/plan.md), [specs/008-backup-installation/quickstart.md](../../specs/008-backup-installation/quickstart.md), [specs/008-backup-installation/research.md](../../specs/008-backup-installation/research.md), [specs/008-backup-installation/spec.md](../../specs/008-backup-installation/spec.md), [specs/008-backup-installation/tasks.md](../../specs/008-backup-installation/tasks.md) | 0 / 12 |
| 009-users-roles | [specs/009-users-roles/data-model.md](../../specs/009-users-roles/data-model.md), [specs/009-users-roles/plan.md](../../specs/009-users-roles/plan.md), [specs/009-users-roles/quickstart.md](../../specs/009-users-roles/quickstart.md), [specs/009-users-roles/research.md](../../specs/009-users-roles/research.md), [specs/009-users-roles/spec.md](../../specs/009-users-roles/spec.md), [specs/009-users-roles/tasks.md](../../specs/009-users-roles/tasks.md) | 9 / 9 |
| 010-web-api-security | [specs/010-web-api-security/data-model.md](../../specs/010-web-api-security/data-model.md), [specs/010-web-api-security/plan.md](../../specs/010-web-api-security/plan.md), [specs/010-web-api-security/quickstart.md](../../specs/010-web-api-security/quickstart.md), [specs/010-web-api-security/research.md](../../specs/010-web-api-security/research.md), [specs/010-web-api-security/spec.md](../../specs/010-web-api-security/spec.md), [specs/010-web-api-security/tasks.md](../../specs/010-web-api-security/tasks.md) | 5 / 5 |
| 011-web-backup-recovery | [specs/011-web-backup-recovery/data-model.md](../../specs/011-web-backup-recovery/data-model.md), [specs/011-web-backup-recovery/plan.md](../../specs/011-web-backup-recovery/plan.md), [specs/011-web-backup-recovery/quickstart.md](../../specs/011-web-backup-recovery/quickstart.md), [specs/011-web-backup-recovery/research.md](../../specs/011-web-backup-recovery/research.md), [specs/011-web-backup-recovery/spec.md](../../specs/011-web-backup-recovery/spec.md), [specs/011-web-backup-recovery/tasks.md](../../specs/011-web-backup-recovery/tasks.md) | 5 / 5 |
| 012-web-business-operations | [specs/012-web-business-operations/data-model.md](../../specs/012-web-business-operations/data-model.md), [specs/012-web-business-operations/plan.md](../../specs/012-web-business-operations/plan.md), [specs/012-web-business-operations/quickstart.md](../../specs/012-web-business-operations/quickstart.md), [specs/012-web-business-operations/research.md](../../specs/012-web-business-operations/research.md), [specs/012-web-business-operations/spec.md](../../specs/012-web-business-operations/spec.md), [specs/012-web-business-operations/tasks.md](../../specs/012-web-business-operations/tasks.md) | 6 / 6 |
| 013-web-frontend | [specs/013-web-frontend/data-model.md](../../specs/013-web-frontend/data-model.md), [specs/013-web-frontend/plan.md](../../specs/013-web-frontend/plan.md), [specs/013-web-frontend/quickstart.md](../../specs/013-web-frontend/quickstart.md), [specs/013-web-frontend/research.md](../../specs/013-web-frontend/research.md), [specs/013-web-frontend/spec.md](../../specs/013-web-frontend/spec.md), [specs/013-web-frontend/tasks.md](../../specs/013-web-frontend/tasks.md) | 13 / 13 |
| 014-business-modules | [specs/014-business-modules/spec.md](../../specs/014-business-modules/spec.md), [specs/014-business-modules/tasks.md](../../specs/014-business-modules/tasks.md) | 6 / 6 |
| 015-suppliers-purchases | [specs/015-suppliers-purchases/data-model.md](../../specs/015-suppliers-purchases/data-model.md), [specs/015-suppliers-purchases/plan.md](../../specs/015-suppliers-purchases/plan.md), [specs/015-suppliers-purchases/quickstart.md](../../specs/015-suppliers-purchases/quickstart.md), [specs/015-suppliers-purchases/research.md](../../specs/015-suppliers-purchases/research.md), [specs/015-suppliers-purchases/spec.md](../../specs/015-suppliers-purchases/spec.md), [specs/015-suppliers-purchases/tasks.md](../../specs/015-suppliers-purchases/tasks.md) | 47 / 47 |
| 016-costs-profitability | [specs/016-costs-profitability/data-model.md](../../specs/016-costs-profitability/data-model.md), [specs/016-costs-profitability/plan.md](../../specs/016-costs-profitability/plan.md), [specs/016-costs-profitability/quickstart.md](../../specs/016-costs-profitability/quickstart.md), [specs/016-costs-profitability/spec.md](../../specs/016-costs-profitability/spec.md), [specs/016-costs-profitability/tasks.md](../../specs/016-costs-profitability/tasks.md) | 10 / 10 |
| 017-stock-lots-returns | [specs/017-stock-lots-returns/data-model.md](../../specs/017-stock-lots-returns/data-model.md), [specs/017-stock-lots-returns/plan.md](../../specs/017-stock-lots-returns/plan.md), [specs/017-stock-lots-returns/spec.md](../../specs/017-stock-lots-returns/spec.md), [specs/017-stock-lots-returns/tasks.md](../../specs/017-stock-lots-returns/tasks.md) | 12 / 12 |
| 018-prices-promotions | [specs/018-prices-promotions/data-model.md](../../specs/018-prices-promotions/data-model.md), [specs/018-prices-promotions/plan.md](../../specs/018-prices-promotions/plan.md), [specs/018-prices-promotions/quickstart.md](../../specs/018-prices-promotions/quickstart.md), [specs/018-prices-promotions/spec.md](../../specs/018-prices-promotions/spec.md), [specs/018-prices-promotions/tasks.md](../../specs/018-prices-promotions/tasks.md) | 9 / 9 |
| 019-notifications-comparisons | [specs/019-notifications-comparisons/data-model.md](../../specs/019-notifications-comparisons/data-model.md), [specs/019-notifications-comparisons/plan.md](../../specs/019-notifications-comparisons/plan.md), [specs/019-notifications-comparisons/quickstart.md](../../specs/019-notifications-comparisons/quickstart.md), [specs/019-notifications-comparisons/spec.md](../../specs/019-notifications-comparisons/spec.md), [specs/019-notifications-comparisons/tasks.md](../../specs/019-notifications-comparisons/tasks.md) | 8 / 8 |
| 020-supplier-accounts | [specs/020-supplier-accounts/data-model.md](../../specs/020-supplier-accounts/data-model.md), [specs/020-supplier-accounts/plan.md](../../specs/020-supplier-accounts/plan.md), [specs/020-supplier-accounts/quickstart.md](../../specs/020-supplier-accounts/quickstart.md), [specs/020-supplier-accounts/spec.md](../../specs/020-supplier-accounts/spec.md), [specs/020-supplier-accounts/tasks.md](../../specs/020-supplier-accounts/tasks.md) | 8 / 8 |
| 021-customers-credit | [specs/021-customers-credit/data-model.md](../../specs/021-customers-credit/data-model.md), [specs/021-customers-credit/plan.md](../../specs/021-customers-credit/plan.md), [specs/021-customers-credit/quickstart.md](../../specs/021-customers-credit/quickstart.md), [specs/021-customers-credit/spec.md](../../specs/021-customers-credit/spec.md), [specs/021-customers-credit/tasks.md](../../specs/021-customers-credit/tasks.md) | 7 / 7 |
| 022-locations-transfers | [specs/022-locations-transfers/data-model.md](../../specs/022-locations-transfers/data-model.md), [specs/022-locations-transfers/plan.md](../../specs/022-locations-transfers/plan.md), [specs/022-locations-transfers/quickstart.md](../../specs/022-locations-transfers/quickstart.md), [specs/022-locations-transfers/spec.md](../../specs/022-locations-transfers/spec.md), [specs/022-locations-transfers/tasks.md](../../specs/022-locations-transfers/tasks.md) | 6 / 6 |
| 023-consolidation-scale | [specs/023-consolidation-scale/plan.md](../../specs/023-consolidation-scale/plan.md), [specs/023-consolidation-scale/quickstart.md](../../specs/023-consolidation-scale/quickstart.md), [specs/023-consolidation-scale/spec.md](../../specs/023-consolidation-scale/spec.md), [specs/023-consolidation-scale/tasks.md](../../specs/023-consolidation-scale/tasks.md) | 6 / 6 |
| 024-dashboard-navigation | [specs/024-dashboard-navigation/plan.md](../../specs/024-dashboard-navigation/plan.md), [specs/024-dashboard-navigation/spec.md](../../specs/024-dashboard-navigation/spec.md), [specs/024-dashboard-navigation/tasks.md](../../specs/024-dashboard-navigation/tasks.md) | 8 / 8 |
| 025-store-day-dashboard-motion | [specs/025-store-day-dashboard-motion/plan.md](../../specs/025-store-day-dashboard-motion/plan.md), [specs/025-store-day-dashboard-motion/spec.md](../../specs/025-store-day-dashboard-motion/spec.md), [specs/025-store-day-dashboard-motion/tasks.md](../../specs/025-store-day-dashboard-motion/tasks.md) | 9 / 9 |
| 026-web-circuits-security | [specs/026-web-circuits-security/plan.md](../../specs/026-web-circuits-security/plan.md), [specs/026-web-circuits-security/spec.md](../../specs/026-web-circuits-security/spec.md), [specs/026-web-circuits-security/tasks.md](../../specs/026-web-circuits-security/tasks.md) | 12 / 12 |
| 027-control-home-saved-views | [specs/027-control-home-saved-views/plan.md](../../specs/027-control-home-saved-views/plan.md), [specs/027-control-home-saved-views/spec.md](../../specs/027-control-home-saved-views/spec.md), [specs/027-control-home-saved-views/tasks.md](../../specs/027-control-home-saved-views/tasks.md) | 5 / 6 |
| 028-replenishment-orders | [specs/028-replenishment-orders/plan.md](../../specs/028-replenishment-orders/plan.md), [specs/028-replenishment-orders/spec.md](../../specs/028-replenishment-orders/spec.md), [specs/028-replenishment-orders/tasks.md](../../specs/028-replenishment-orders/tasks.md) | 5 / 6 |
| 029-merchandise-price-review | [specs/029-merchandise-price-review/plan.md](../../specs/029-merchandise-price-review/plan.md), [specs/029-merchandise-price-review/spec.md](../../specs/029-merchandise-price-review/spec.md), [specs/029-merchandise-price-review/tasks.md](../../specs/029-merchandise-price-review/tasks.md) | 6 / 6 |
| 030-guided-stock-cash-controls | [specs/030-guided-stock-cash-controls/plan.md](../../specs/030-guided-stock-cash-controls/plan.md), [specs/030-guided-stock-cash-controls/spec.md](../../specs/030-guided-stock-cash-controls/spec.md), [specs/030-guided-stock-cash-controls/tasks.md](../../specs/030-guided-stock-cash-controls/tasks.md) | 6 / 6 |
| 031-collections-payment-agenda | [specs/031-collections-payment-agenda/plan.md](../../specs/031-collections-payment-agenda/plan.md), [specs/031-collections-payment-agenda/spec.md](../../specs/031-collections-payment-agenda/spec.md), [specs/031-collections-payment-agenda/tasks.md](../../specs/031-collections-payment-agenda/tasks.md) | 6 / 6 |
| 032-weekly-summary-audit | [specs/032-weekly-summary-audit/plan.md](../../specs/032-weekly-summary-audit/plan.md), [specs/032-weekly-summary-audit/spec.md](../../specs/032-weekly-summary-audit/spec.md), [specs/032-weekly-summary-audit/tasks.md](../../specs/032-weekly-summary-audit/tasks.md) | 4 / 6 |
| 033-frontend-consistency | [specs/033-frontend-consistency/plan.md](../../specs/033-frontend-consistency/plan.md), [specs/033-frontend-consistency/spec.md](../../specs/033-frontend-consistency/spec.md), [specs/033-frontend-consistency/tasks.md](../../specs/033-frontend-consistency/tasks.md) | 15 / 20 |
| 034-modular-commerce | [specs/034-modular-commerce/data-model.md](../../specs/034-modular-commerce/data-model.md), [specs/034-modular-commerce/plan.md](../../specs/034-modular-commerce/plan.md), [specs/034-modular-commerce/quickstart.md](../../specs/034-modular-commerce/quickstart.md), [specs/034-modular-commerce/research.md](../../specs/034-modular-commerce/research.md), [specs/034-modular-commerce/spec.md](../../specs/034-modular-commerce/spec.md) | — |
