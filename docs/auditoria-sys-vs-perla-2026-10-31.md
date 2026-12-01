# Comparación funcional de SyS y Perla

Fecha: 31 de octubre de 2026. Código de Perla revisado: `2c68e4e`. Fuentes: carpeta local `docs/docum perla aux ayuda`, sus manuales originales, conversiones y páginas wiki. Se excluyen psicotrópicos y requisitos sanitarios específicos. La integración ARCA/AFIP queda reconocida como pendiente conocido, fuera de la priorización.

La [comparación conjunta con Containdt y el criterio de producto](criterio-producto-perla-sys-containdt-2026-10-31.md) selecciona cuáles de estas brechas conviene implementar para nuestro foco y cuáles dejar opcionales o fuera de la etapa actual.

## Conclusión

Perla tiene una base importante para un comercio: venta, caja, compras, stock, cuentas, lotes, reposición, remitos, órdenes para caja y reportes. La distancia con SyS aparece en la profundidad del circuito comercial y administrativo: presupuestar, comprometer stock, entregar parcialmente, recibir mercadería separadamente de la factura, gestionar recuperos y administrar fondos fuera de caja.

Para un comercio de mostrador, la brecha es acotada a funciones concretas. Para una distribuidora con vendedores, pedidos grandes, entregas sucesivas, crédito y logística, todavía faltan circuitos completos. Contar pantallas o comparar nombres de módulos no permite expresar responsablemente un porcentaje de avance.

Las ausencias indicadas significan que no se encontró una implementación equivalente en contratos, rutas, servicios, persistencia y pruebas inspeccionados. La documentación de SyS describe procedimientos y versiones de distintas épocas; no demuestra que todas las funciones sigan vigentes ni que cada requerimiento reciente haya sido implementado.

## Alcance documental

El inventario encontró 26.331 archivos en la carpeta. Al excluir dependencias y cachés de herramientas quedaron **747 archivos**: 265 Markdown, 176 documentos originales de oficina/PDF/Visio, 286 imágenes, seis ZIP y archivos auxiliares. Los 176 originales contienen **123 contenidos binarios únicos**; los 265 Markdown, **183 contenidos únicos**. Hay numerosas duplicaciones entre áreas, manual original y wiki.

Se extrajo texto de los 59 DOCX, 18 PDF y estructura/contenido de los cinco XLSX, además de las conversiones Markdown existentes de DOC, XLS y VSD. Las versiones de psicotrópicos se inventariaron para excluirlas. Se revisaron fuentes funcionales de ventas, compras, depósitos, cobranzas, pagos, tesorería, gerencia, logística e informática y se contrastaron con el código actual. El diagrama de pedidos y la portada del manual de reservas también se comprobaron visualmente.

Límites de cobertura:

- No hubo una inspección visual individual de las 286 imágenes. Las capturas acompañan procedimientos; no se dedujeron funciones a partir de un nombre de archivo.
- Algunos DOC/VSD sólo tienen un aviso de diagrama en su conversión. Los diagramas de devolución al proveedor no se reconstruyeron. La existencia de devoluciones/recuperos sí está documentada por otras fuentes.
- `PROCEDIMIENTOS DE COBRABANZAS.doc.md` sólo contiene «1)»; no permite establecer un circuito adicional.
- El PDF exportado del manual de reservas tiene problemas de extracción de fuentes; se usaron la wiki y el procedimiento validado, además de la inspección visual del flujo.
- El manual M09 de control de vencimiento termina truncado. No se completaron sus reglas por suposición.
- `output/actualizaciones-octubre` mezcla correcciones y requerimientos. Se usa como evidencia de necesidades, no como prueba de funciones entregadas.
- Scripts, dependencias, archivos de configuración y herramientas auxiliares no se ejecutaron. No se copiaron credenciales históricas de los documentos.

Esta auditoría fue de documentación y código. No se ejecutó una nueva suite ni se alteraron Docker, Railway o bases de datos. Las pruebas citadas acreditan casos existentes en el repositorio, no una ejecución realizada durante la revisión.

## Funciones que Perla ya tiene

| Área | Implementación actual comprobada | Evidencia de Perla |
|---|---|---|
| Venta y caja | Lector, unidad/kilo, descuentos, promociones, pagos mixtos, turnos, ingresos/retiros, cierre y diferencias | `src/worker/sales/service.ts`, `src/worker/operations/cash.ts`, `src/shared/sales.ts` |
| Clientes y cuentas | Límite y disponible de crédito, deuda, cobros parciales, imputación explícita o FIFO, efectos de devoluciones | `src/worker/customers/service.ts:173`, `:238`; `tests/integration/customer-accounts.test.ts` |
| Proveedores | Directorio, cuenta corriente, pagos parciales e imputaciones, crédito por anulación | `src/worker/purchases/service.ts:90`; `src/worker/supplier-accounts/service.ts:42` |
| Vencimientos de deuda | Fecha por obligación, historial de cambios, agenda de vencidos/próximos/sin fecha, filtros y exportación | `src/worker/control/operations.ts:644`, `:682`; `src/shared/operational-control.ts` |
| Compras planificadas | Órdenes al proveedor, pendientes, recepciones parciales y vinculación con ingreso/deuda | `src/worker/control/replenishment.ts:399`, `:445`, `:492` |
| Reposición | Demanda/calendario, días de cobertura, entrantes, stock utilizable y múltiplos de compra | `src/worker/control/replenishment.ts:560`, `:600`, `:637`, `:675` |
| Stock y depósitos | Movimientos, mermas, conteos por ubicación/lote, diferencias y traslados con recepción | `src/worker/stock/service.ts`; `src/worker/control/operations.ts:146`; `src/worker/locations/service.ts` |
| Lotes | Vencimiento, FEFO, separación de salidas entre lotes y bloqueo de lotes | `src/worker/lots/service.ts:190`, `:266`, `:343`; `tests/integration/lots.test.ts` |
| Devoluciones de clientes | Parciales, destino de mercadería, reintegro/compensación y trazabilidad | `src/shared/returns.ts`; `src/worker/returns/service.ts` |
| Órdenes para caja | Preparación por usuario, número, impresión y cobro posterior con control de cambios | `src/shared/prepared-orders.ts`; `src/worker/prepared-orders/service.ts` |
| Remitos | De venta, compra y traslado; snapshot, impresión, confirmación, cancelación y sustitución | `src/shared/delivery-notes.ts`; `src/worker/delivery-notes/service.ts` |
| Resultados y control | Neto, margen bruto conocido, cobertura de costos, comparación, rankings, categorías, productos sin ventas y stock valorizado | `src/worker/reports/queries.ts`; `src/worker/control/commercial.ts:394` |
| Administración | Roles, autorización por operación, auditoría, exportaciones, backups cifrados, restauración y retención | `src/domain/permissions.ts`; `src/worker/auth`; `src/server/backups/service.ts` |
| Unidades de negocio | BiEmpresa opcional, asignación por usuario, identificación histórica de ventas/órdenes y filtro en histórico | `src/worker/business-units/service.ts`; [alcance de BiEmpresa](biempresa.md) |

## Brechas comerciales

### C1 Presupuestos persistentes y convertibles

**Falta un documento comercial de presupuesto.** El cálculo `quote` del carrito y el snapshot de una orden preparada no equivalen a una oferta con número, cliente, vigencia, condiciones, versiones, aceptación/rechazo y conversión de renglones aceptados.

Ejemplo: una casa de sanitarios entrega una oferta válida siete días para una obra y convierte sólo lo aceptado sin volver a cargarlo. Criterio de cierre: presupuesto guardado/imprimible, historial, fecha de validez, precios acordados, conversión y vínculo a la operación posterior.

Vigencia, versionado y estados de aceptación/rechazo son criterios propuestos para Perla; las fuentes acreditan cotización persistente y continuidad comercial, pero no permiten asegurar todos esos estados en SyS.

Evidencia: SyS `documwiki/ventas/cotizacion-comun/index.md:28`, `:86`, `:123`; Perla `src/worker/sales/service.ts:115`, `src/worker/prepared-orders/service.ts:201`. Prioridad alta para comercios que presupuestan.

### C2 Listas de precios y condiciones por cliente

**Parcial.** Perla tiene precio de catálogo, modificaciones masivas y promociones. No se encontró selección automática de lista minorista/mayorista/convenio por cliente, vigencia de acuerdos o condiciones comerciales que generen vencimientos.

Ejemplo: el cliente mayorista compra a su lista y con plazo de 30 días; no depende de un descuento manual cada vez. No hace falta copiar licitaciones ni comparativas de competidores para incorporar esto.

Evidencia: SyS `documwiki/ventas/cotizacion-comun/index.md:28`, `documentacion_erp/cobranzas/gestion/index.md:19`; Perla `src/shared/catalog.ts:13`, `src/shared/pricing.ts`, `src/shared/customers.ts:6`. Prioridad alta/media según segmento.

### C3 Reserva de mercadería

**Falta compromiso de stock por cliente/pedido.** Crear una orden preparada no reserva stock; las pruebas lo confirman. Hay que distinguir físico, reservado y disponible, con liberación y consumo al entregar.

Ejemplo: diez unidades físicas y cinco comprometidas dejan cinco disponibles para otra venta. Reservar no debe descontar físicamente ni volver a descontar al cobrar.

Evidencia: SyS `docum_var/Ventas/Stock_Reservas/Procedimiento_validado_reservas_Diego.pdf.md:9`, `output/wiki-reservas-pag-vDiego/03-reservar-stock.md:32`; Perla `src/worker/prepared-orders/service.ts:125`, `tests/integration/prepared-orders.test.ts:85`. Prioridad alta para pedidos anticipados.

### C4 Pedido comercial y pendientes

**Parcial.** Las órdenes actuales sirven para entregar un carrito a Caja: READY/PAID/CANCELLED, nombre libre de cliente y cobro completo. Falta un pedido ligado al cliente con revisión, aprobación, preparación, faltantes, cantidades entregadas/pendientes, cancelación del remanente y seguimiento.

Ejemplo: se piden veinte cajas, salen doce y quedan ocho pendientes. No requiere crear dos ventas inconexas ni perder la cantidad original. La orden de compra recibida del cliente puede ser una referencia del mismo circuito; un expediente de licitación completo es opcional.

Evidencia: SyS `documwiki/ventas/pedidos/index.md:59`, `:122`, `documwiki/ventas/orden-compra-cliente/index.md`; Perla `src/shared/prepared-orders.ts:6`, `:28`, `src/worker/prepared-orders/service.ts:212`, `:222`. Prioridad alta para venta con preparación/entrega.

### C5 Entregas parciales y relación comercial entre documentos

**Parcial.** Ya hay remitos. El de venta nace de una venta COMPLETED, incluye todas sus líneas y permite un remito activo por origen. No existe selección de cantidades, saldo pendiente ni múltiples entregas de un pedido con documentación comercial posterior agrupada.

Ejemplo: remitir treinta unidades hoy y veinte mañana, conservando la referencia común y sin duplicar stock ni deuda. Esto es independiente de que el comprobante final obtenga autorización ARCA.

Evidencia: SyS `documwiki/ventas/pedidos/index.md:124`, `output/wiki-reservas-pag-vDiego/07-facturar-cerrar.md:7`; Perla `src/worker/delivery-notes/service.ts:30`, `:173`, `:202`. Prioridad alta en distribuidoras, media en retail con entregas.

### C6 Anticipos y señas

**Falta ingreso a cuenta sin deuda previa con aplicación posterior.** Hay créditos por anulaciones/devoluciones, pero el cobro ordinario rechaza superar la deuda. Lo mismo sucede con anticipos a proveedores.

Ejemplo: recibir una seña hoy y aplicarla a una venta futura o pagar una reserva al proveedor antes de recibir su factura. Criterio de cierre: saldo sin aplicar, imputación posterior, reversión y movimiento de caja/banco registrado una sola vez.

Evidencia: SyS `documwiki/gerencia/manual-gestion/index.md:629`, `docum_var/Contaduria/Facturas_de_Compra/M07_GESTION_DE_PROVE.doc.md:63`; Perla `src/worker/customers/service.ts:255`, `src/domain/supplier-accounts.ts:24`. Prioridad alta si se admiten señas.

## Brechas en compras y mercadería

Los identificadores P1–P7 de esta tabla nombran hallazgos; no son categorías de severidad.

| ID y estado | Qué falta o debe ampliarse | Ejemplo / criterio de cierre | Evidencia documental y de código |
|---|---|---|---|
| P1 **Parcial** Recepción y factura de compra | Separar ingreso físico de documento económico del proveedor: número externo, fechas, diferencias y conciliación | Recibir hoy y cargar factura después sin duplicar stock; mostrar recepciones sin facturar y facturas con diferencias | SyS `documwiki/compras/gestion-de-compras/index.md:42`, `:189`; Perla `src/shared/purchases.ts:44`, `src/worker/purchases/service.ts:222`, `:304` |
| P2 **Falta** Devolución a proveedor | Salida parcial por artículo/lote y resolución por crédito, cambio, reposición o rechazo | Devolver tres de diez unidades después de vender parte del resto; seguir lo que el proveedor debe reconocer | SyS `docum_var/Depositos/Stock_y_Vencimientos/M05_STOCK.doc.md:35`, wiki compras `:208`; Perla sólo anula recepción con restricciones `src/worker/purchases/service.ts:500` |
| P3 **Falta** Ofertas y proveedores alternativos | Proveedor habitual explícito, relación producto-proveedores, precios/fecha y comparación | Comprar por precio y confiabilidad sin depender del último proveedor utilizado | SyS `docum_var/Compras/Compras_y_Proveedores/M03_COMPRAS.doc.md:9`, `:57`; Perla toma última compra `src/worker/control/replenishment.ts:643`, `:717` |
| P4 **Parcial** Recepción de varios lotes del mismo artículo | Más de un lote/vencimiento en una misma línea/recepción | Ingresar sesenta unidades del lote A y cuarenta del B en el mismo remito | Perla admite un lote por línea y prohíbe repetir producto `src/shared/purchases.ts:34`, `:53`; la necesidad multilot es inferencia operativa, apoyada en los procedimientos de recepción por lote |
| P5 **Parcial** Presentaciones y bultos | Cantidad por pack, etiquetas de bulto con lote/cantidad y reetiquetado al fraccionar | Recibir cien unidades en cinco packs de veinte y renovar etiquetas al fraccionar | SyS `docum_var/Depositos/Etiquetas_y_Trazabilidad/Gestion_Cantidades _Pack_Gtin.pdf.md:5`, `Circuito de Etiquetas.docx.md:7`; Perla sólo UNIT/KG `src/shared/catalog.ts:20` y etiquetas de producto `src/worker/products/repository.ts:169`. El múltiplo de compra no identifica bultos |
| P6 **Parcial** Consulta de trazabilidad por lote | Exponer movimientos/documentos y destino de un lote, con búsquedas y exportación | Ante un lote defectuoso, localizar entradas, salidas y clientes relacionados | Movimientos persistidos en `src/worker/lots/service.ts:529`; contrato público `src/shared/contracts.ts:210` no ofrece esa consulta. SyS `docum_var/Direccion_Tecnica/Trazabilidad_ANMAT/Manual Demo Trazabilidad.doc.md:127` |
| P7 **Parcial** Control de recepción y riesgo de vencimiento | Mercadería pendiente de control, proyección de agotamiento, rechazo/aceptación y riesgo por lote | Evitar aceptar cantidad que probablemente vencerá antes de venderse; distinguir bloqueada de disponible | SyS `docum_var/Compras/Ingreso_de_Mercaderia/M09_CONTROL_DE_ VTO_INGRESO_ARTI.doc.md:11`, `documentacion_erp/compras/productos-criticos/index.md:10`; Perla ya tiene bloqueos, alertas, stock sin ventas y reposición, sin ese circuito completo |

P1 y P2 son las brechas más relevantes para completar compras. P4 y P6 aprovechan estructuras de lotes existentes. P5 tiene valor en numerosos rubros, aunque la parte de GTIN/ANMAT de la fuente queda fuera. P3 y P7 se justifican según volumen y perecibilidad.

Como ampliación generalizable de P5, convendría modelar compra por caja, venta por unidad, equivalencias, costo proporcional y códigos por presentación. Ejemplo: comprar dos cajas de doce y vender tres unidades. Es una adaptación propuesta para Perla, no una capacidad comercial completa demostrada por el manual de packs.

## Brechas administrativas y financieras

| ID y estado | Qué falta o debe ampliarse | Ejemplo / criterio de cierre | Evidencia |
|---|---|---|---|
| F1 **Parcial** Gastos y resultado operativo | Categorías, fecha, proveedor/cuenta, comprobante, recurrencia y lectura de gastos contra margen | Registrar alquiler, luz, sueldos y comisiones; mostrar resultado operativo estimado y qué costos faltan | SyS `docum_var/Contaduria/Facturas_de_Compra/M07_GESTION_DE_PROVE.doc.md:69`; Perla caja tiene monto/dirección/motivo `src/shared/operations.ts:50` y reportes margen bruto `src/shared/reports.ts:95` |
| F2 **Falta** Tesorería bancaria y cartera de valores | Cuentas y saldos bancarios, transferencias entre fondos, cheques individualizados, depósito/endoso/rechazo y conciliación | Un cheque recibido, entregado a proveedor y rechazado debe conservar su historia y efectos | SyS `documwiki/gerencia/manual-gestion/index.md:861`, `:891`, `:919`; Perla métodos CASH/DEBIT/CREDIT/TRANSFER/OTHER en `src/shared/customers.ts:40`. Registrar TRANSFER no crea una cuenta bancaria |
| F3 **Parcial** Condiciones, cuotas y análisis de deuda | Generar varios vencimientos por comprobante; ampliar la lectura histórica y de mora | Vender a 30/60/90 y cobrar cada cuota, con montos y vencimientos propios | SyS `docum_var/Gerencia/Informes_y_Cierre_Mensual/SYS_Informes.doc.md:41` documenta cuotas y manual gerencia `:989` compara saldos históricos a 30/60/90/120. No demuestra clasificación por días de mora; esta última es recomendación de producto. Perla tiene fecha por obligación y agenda `src/worker/control/operations.ts:644` |
| F4 **Parcial** Gestión de cobranza comercial | Responsable de cuenta, contacto/promesa de pago, próxima acción, resultado y filtros de cartera | Mostrar a quién llamar hoy y qué se acordó; conservar cambios sin perder la deuda original | SyS `documentacion_erp/cobranzas/gestion/index.md:7`, `:19`; Perla agenda/fechas/historial ya existen, pero no se encontró un caso comercial de cobranza |
| F5 **Falta** Cierre de períodos | Bloqueo de cambios en fechas cerradas y reapertura autorizada/auditada | Cerrar septiembre y exigir permiso para cargar un ajuste de ese período | SyS `docum_var/Informatica/Configuracion_y_Mantenimiento/SYS_VARIABLES DEL SISTEMA.doc.md:303`; reportes mensuales de Perla no constituyen un cierre contable |

F1 y C6 aportan valor a muchos comercios. F2 y F3 ganan prioridad con venta a empresas y pagos diferidos. Calcular gastos y resultado operativo no obliga a desarrollar contabilidad completa: plan de cuentas, asientos, mayor y balance son un alcance adicional, documentado en SyS, que puede integrarse con otra herramienta. Tampoco corresponde llamar utilidad final al margen conocido actual.

En cobranzas, un recibo con efectivo, cheques y retenciones estructuradas supera el modelo de un único método por cobro actual. La registración de una retención recibida y su aplicación es distinta de calcular automáticamente obligaciones fiscales; esta última permanece fuera de la auditoría solicitada.

## Logística y posventa

| ID y estado | Ampliación generalizable | Evidencia y prioridad |
|---|---|---|
| L1 **Falta** Despachos y manifiestos | Agrupar remitos, transportista, bultos, planilla de carga y verificación de salidas | SyS `documwiki/logistica/ingreso-de-manifiestos/index.md:24`; Perla `src/shared/delivery-notes.ts:15` no contempla esos campos/circuito. Media si se hacen repartos |
| L2 **Parcial** Entrega conformada | Adjuntar firma/foto/documento recibido y recuperarlo desde cuenta/remito | Ya existe marcar DELIVERED, pero no archivo de comprobante firmado; SyS `documentacion_erp/cobranzas/rem-conformados/index.md:7`; Perla `src/shared/delivery-notes.ts:48`. Media en entregas a empresas |
| L3 **Falta** Reclamos | Caso ligado a documento/línea, producto/cantidad esperados, responsable, estado y resolución | SyS `output/wiki-reclamos/reclamos.md:17`, `:29`, `:42`. La fuente trata errores en cotización/digitalización; extender a posventa es una adaptación recomendada. Media |
| L4 **Parcial** Devolución solicitada y controlada | Solicitar → autorizar → recibir/controlar → acreditar/reintegrar, sin mover stock antes de recibirlo | SyS `docum_var/Ventas/Devoluciones_de_Clientes/Modulo_devolucion_clientes_v2.docx.md:9`, `:25`; Perla registra devolución CONFIRMED directamente `src/shared/returns.ts:48`. Media para devoluciones remotas |

## Ampliaciones condicionadas al tipo de negocio

1. **Vendedores, carteras, objetivos y comisiones.** Los roles SELLER/SUPERVISOR y el actor de venta ya existen. Falta una entidad comercial con clientes asignados, objetivos, comisiones sobre venta/cobranza y liquidación. Fuentes: `SYS_Informes.doc.md:23`, `Manual_Web_Liq_ver01.doc.md:85`. Los manuales de liquidación tienen fórmulas incompletas: no son una especificación lista para codificar.
2. **Multiempresa completa e interempresa.** BiEmpresa ya identifica ventas y órdenes de dos unidades con stock compartido. No ofrece identidades fiscales, fondos y saldos separados ni venta/compra recíproca automática. Fuente: `output/wiki-circuito-cot-interempresa/circuito-cot-interempresa.md:60`, `:150`, `:296`; alcance actual en [BiEmpresa](biempresa.md). Sólo priorizar si se operan realmente varias entidades.
3. **Venta en calle y sincronización desconectada.** Capturar pedidos/cobros de vendedores y sincronizarlos con conflictos/idempotencia, giras y seguimiento. Esto es distinto de poder ejecutar Perla localmente o usar Electron. Fuentes: `0404_Modulo_Visualizar_Giras_Tracking.docx.md:7`, `RNE_Módulo de recibos offline.docx.md:7` en Herramientas del Vendedor.
4. **Préstamos, consignación y muestras.** Stock que sigue siendo propio pero está en un cliente, devolución/regularización y seguimiento. Fuente: `docum_var/Ventas/Cotizaciones_y_Pedidos/M02_PRESTAMOS.doc.md:21`. Un traslado entre depósitos propios no resuelve todo ese circuito.
5. **Permisos configurables y autorizaciones.** Perla ya verifica roles por operación. Una matriz configurable por empleado y aprobaciones por importe/descuento/deuda deben incorporarse si hay segregación de funciones; no convertirlo en configuración obligatoria para cada negocio pequeño.
6. **Conteo contra fecha de corte histórica.** Los ajustes y conteos actuales actúan sobre saldo/revisión vigente. Un inventario con corte de la noche anterior requiere reconstrucción y tratamiento explícito de movimientos posteriores. Fuente `M06_AJUSTESTOCK.doc.md:11`; Perla `src/shared/stock.ts:16`, `src/worker/stock/service.ts:175`.
7. **Evaluación de proveedores.** Cumplimiento por cantidad, calidad y plazo, sobre datos reales de recepción. Útil con compras frecuentes; no necesario para empezar. Fuente `Manual Demo Trazabilidad.doc.md:287`.
8. **Multimoneda.** Perla está definido en ARS. Las fuentes mencionan cotización del dólar, pero eso por sí solo no prueba un sistema multimoneda integral. Desarrollarlo sólo con reglas concretas de valuación, pagos y diferencias de cambio.

Licitaciones, adjudicaciones por renglón, expedientes institucionales, digitalización de ofertas y análisis de competidores son una especialización mayorista. Pueden inspirar presupuestos y seguimiento, pero no son requisitos universales de un sistema de comercio.

## Orden recomendado

### Primera etapa para completar la operación cotidiana

- Gastos clasificados y resultado operativo estimado (F1).
- Anticipos/señas y aplicación posterior (C6).
- Devoluciones y recuperos al proveedor (P2).
- Separación de recepción y factura de compra (P1).
- Mejoras de lotes: recepción multilot y consulta de trazabilidad (P4/P6).

### Segunda etapa para venta por encargo y mayorista

- Presupuestos y condiciones/listas por cliente (C1/C2).
- Pedido comercial con cliente, cantidades y estados (C4).
- Reserva de stock (C3), diseñada junto con pedidos y disponibilidad.
- Entregas parciales/documentos relacionados (C5), aprovechando los remitos actuales.
- Cuotas/antigüedad de deuda y gestión de cobranza (F3/F4).

### Tercera etapa según el comercio

- Tesorería bancaria y cheques (F2), subirla a primera etapa si el negocio usa estos medios a diario.
- Presentaciones/cajas/unidades y etiquetas de bultos (P5), subirla si se compra por caja y se vende fraccionado.
- Ofertas de proveedores, control de recepción y riesgo de vencimiento (P3/P7).
- Reclamos, conformados, devoluciones autorizadas y repartos (L1–L4).
- Cierres y aprobaciones, comisiones e interempresa según necesidad demostrada.

Son prioridades de producto, no estimaciones de esfuerzo ni compromisos de implementación. ARCA continúa como línea conocida que debe diseñarse coordinadamente con documentos comerciales, sin mezclar autorización fiscal con movimientos físicos.

## Dependencias y condiciones para considerar un circuito completo

El circuito de venta debe mantener una referencia entre presupuesto, pedido, reserva, entrega, venta/deuda y cobro. Un dato comercial puede reutilizarse; los movimientos económicos y físicos deben ocurrir exactamente una vez. Cancelaciones y operaciones parciales necesitan liberar sólo lo pendiente.

El de compra debe relacionar pedido a proveedor, recepción, factura/deuda, pago y devolución/recupero. Una factura posterior a la recepción no vuelve a incrementar stock; una devolución posterior no borra la historia de la recepción.

Cada nueva etapa debería demostrar, con casos de negocio, al menos: entrega/recepción parcial; reintento sin duplicación; cambio concurrente; cancelación de remanentes; falta de permiso; efecto en lotes; y conciliación de saldos/reportes. La mera existencia de una pantalla no alcanza para cerrar una brecha.

## Fuentes principales

Todas las rutas siguientes son relativas a `docs/docum perla aux ayuda/`:

- `SYSGestionWiki/documwiki/gerencia/manual-gestion/index.md`: maestros, cuenta corriente, fondos, bancos, conciliación y antigüedad.
- `SYSGestionWiki/documwiki/ventas/`: cotización común, pedidos, orden de compra del cliente y seguimiento por expediente.
- `SYSGestionWiki/documwiki/compras/gestion-de-compras/index.md`: proveedor, ofertas, órdenes, recepciones y factura.
- `SYSGestionWiki/documentacion_erp/compras/productos-criticos/index.md`: vencimiento proyectado, análisis de stock y acciones.
- `SYSGestionWiki/documentacion_erp/cobranzas/gestion/index.md` y `rem-conformados/index.md`: gestión comercial de cobro y soporte de entregas.
- `SYSGestionWiki/docum_var/Ventas/Stock_Reservas/Procedimiento_validado_reservas_Diego.pdf.md`: prioridad sobre siglas/procedimientos históricos de reservas.
- `SYSGestionWiki/docum_var/Compras/` y `Depositos/`: compras, control de vencimiento, devoluciones, packs y etiquetas.
- `SYSGestionWiki/docum_var/Gerencia/Informes_y_Cierre_Mensual/`: plazos, informes y liquidación comercial.
- `SYSGestionWiki/docum_var/Tesoreria/Recibos_y_Valores/`: recibos y valores.
- `output/wiki-reclamos/`, `output/wiki-circuito-cot-interempresa/`, `output/actualizaciones-octubre/`: material reciente, con vigencia/estado distinguido en cada caso.
- `outputs/`: comparación de inventario, seguimiento documental y secuencia de eventos. Estos auxiliares aportan contexto; no son contratos de comportamiento de SyS.
