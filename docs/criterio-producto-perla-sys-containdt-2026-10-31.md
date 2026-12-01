# Perla frente a SyS y Containdt

Fecha: 31 de octubre de 2026. Base de Perla: commit `2c68e4e`. Complementa la [auditoría de SyS](auditoria-sys-vs-perla-2026-10-31.md) y actualiza la [lectura comercial de Containdt](analisis-competencia-containdt-2026-10-12.md).

## Decisión propuesta

Completar Perla como sistema para comercios físicos con mercadería, ventas por unidad o peso y administración cotidiana. Poder sumar venta por encargo, mayorista simple y canales digitales mediante módulos activables. Este es el foco asumido a partir del proyecto y sus casos; no implica restringir Perla a pescaderías.

La combinación más útil es tomar de Containdt la visión de resultado, facilidad de adopción y conexión con servicios cotidianos, y de SyS la continuidad entre pedidos, stock, documentos y dinero. Incorporar todos sus módulos extendería Perla hacia RR.HH., contabilidad general y operación corporativa sin que eso complete mejor el trabajo de cada comercio.

## Cómo se realizó la comparación

- **Perla:** código, contratos, persistencia y pruebas existentes inspeccionados. La auditoría detallada identifica evidencia y límites. No se ejecutaron nuevas pruebas en esta revisión.
- **SyS:** documentación operativa suministrada. Hay versiones antiguas, duplicados y requerimientos recientes; un procedimiento documentado no certifica el comportamiento de una instalación actual.
- **Containdt:** web pública consultada el 31 de octubre. Se recuperó el HTML público, porque la apertura mediante el buscador no fue accesible. No se abrió una cuenta ni se verificó funcionamiento, estabilidad o profundidad de sus integraciones.

Que una función no aparezca detallada en la web de Containdt significa **no comprobada**, no inexistente. Su oferta puede tener alcance distinto al de un módulo con nombre similar en SyS o Perla.

## Actualización de Containdt

La página actual anuncia MercadoPago incluido, junto con Tiendanube y Mercado Libre. Describe detección de cobros aprobados para revisar/registrar; eso no acredita conciliación bancaria completa. Mantiene presupuestos/listas, variantes/kits/servicios, gastos/resultados, acceso del contador, varias empresas e IA/MCP. Los planes publicados ahora son USD 20 y USD 30 mensuales; la revisión del 12 de octubre había registrado USD 25 y USD 50, y MercadoPago en desarrollo.

Referencias: [web e integraciones](https://containdt.com.ar/), [planes](https://containdt.com.ar/#precios). Son condiciones publicitadas a la fecha, no una evaluación de cuenta contratada.

## Comparación orientada a decisiones

| Capacidad | Containdt anuncia | SyS documenta | Perla actual | Decisión para nuestro foco |
|---|---|---|---|---|
| Venta, caja, clientes, proveedores y stock | Gestión integrada | Circuitos amplios | Base implementada, con unidad/peso, pagos mixtos, cuentas, lotes y depósitos | Consolidar uso real y calidad; no rehacer módulos porque el competidor los enumera |
| Gastos y lectura del resultado | Gastos y estado de resultados | Gastos, fondos e imputaciones contables | Caja con motivos y margen bruto conocido | **Prioridad alta:** gastos clasificados y resultado operativo estimado con cobertura explícita |
| Compra, recepción y factura | Compras; no detalla suficientemente la separación de documentos | Recepción y factura diferenciadas | Recepción registra stock/costo/deuda; pedidos con recepción parcial ya existen | **Prioridad alta:** separar documento físico/económico y conciliar sin duplicar stock |
| Devolución y recupero a proveedor | No comprobado en detalle | Devolución/reposición/recupero | Anulación de compra, sin ese circuito parcial | **Prioridad alta:** completa una operación frecuente y sus saldos |
| Anticipos y señas | No comprobado en detalle | Recibos sin aplicar y anticipos | Créditos derivados de devoluciones, pero cobro no supera deuda previa | **Prioridad alta** como capacidad activable: cobrar/pagar antes y aplicar después |
| Presupuestos y listas | Incluidos | Cotización y continuidad comercial | Cotización del carrito y órdenes para caja, no oferta comercial persistente | **Siguiente bloque comercial:** presupuesto simple y condiciones/listas sin burocracia institucional |
| Pedidos, reservas y entregas parciales | No comprobado al nivel de sus estados/stock | Circuito detallado de reserva, preparación y saldos de entrega | Órdenes READY/PAID/CANCELLED; remitos de operación completa; sin reserva real | **Módulo por encargo/mayorista:** desarrollarlo como circuito, no agregar sólo un estado a la pantalla |
| Lotes y trazabilidad | Inventario/kardex; profundidad no comprobada | Lotes, packs y control operativo; parte sanitaria excluida | FEFO, bloqueos, vencimientos y movimientos ya presentes | **Prioridad alta en perecederos:** recepción multilot y consulta por lote; control proyectado posterior |
| Presentaciones | Variantes/kits anunciados | Packs y etiquetas; conversión comercial completa no comprobada | UNIT/KG y múltiplos de compra, sin equivalencias comerciales | **Prioridad media**, alta si se compra por caja y vende fraccionado; códigos/equivalencias/costo coherentes |
| Servicios | Catálogo e insumos | No es el centro de la evidencia revisada | Un ítem sin control de stock representa un servicio simple | Aprovechar esa base; **postergar servicios con recetas/insumos** hasta un caso concreto |
| Kits/combos compuestos | Kits anunciados | No comprobado como módulo general | Promociones existen; no composición de stock por componentes | **Opcional:** útil para canastas/combos reales; una promoción 3×2 no exige un kit |
| Bancos, cheques y conciliación | La oferta anterior describía bancos; profundidad actual no comprobada | Cuentas bancarias, cartera y conciliación | Métodos de pago; sin ciclo bancario/cheques | **Por etapas:** cuenta/fondo y costo de cobro; cartera completa según clientes B2B |
| MercadoPago | Incluido, cobros aprobados | No es evidencia comparable principal | Registro manual por medio de pago | **Primer conector candidato**, si el comercio lo usa con frecuencia; vincular al cobro/venta sin duplicar ingresos |
| Tienda online | Tiendanube/Mercado Libre | No es evidencia comparable principal | Sin conectores | **Opcional por canal:** elegir uno con clientes reales; compartir disponibilidad antes de sumar canales |
| Contador | Acceso de lectura y archivos fiscales | Contaduría/informes | Roles fijos, auditoría y exportaciones | **Prioridad media:** acceso de consulta/exportación; portal fiscal completo va con el trabajo ARCA conocido |
| Importación y puesta en marcha | Importación de varios maestros/movimientos y acompañamiento | Herramientas/procedimientos de carga | Importación de productos con vista previa y confirmaciones; exportaciones amplias | **Prioridad comercial alta:** migración guiada, validación y saldos iniciales controlados, sin cambiar stock por accidente |
| Empleados/legajos | Incluidos en PyME | Liquidaciones comerciales y administración | Usuarios y permisos | **Fuera del núcleo actual:** conservar usuarios; no construir RR.HH. para competir por cantidad de módulos |
| Objetivos/comisiones | No comprobado en la web actual | Vendedores, cartera y liquidaciones | Actor y rol vendedor, sin comisión comercial | **Opcional B2B**, condicionado a varios vendedores con esquema de remuneración |
| Varias empresas | Hasta cinco, según plan | Circuitos y documentos entre empresas | BiEmpresa con stock compartido y atribución; no aislamiento fiscal | **Condicionado:** terminar lo que requiera el cliente, no publicitar BiEmpresa como multiempresa integral |
| Asistente IA/MCP | Incluidos en PyME | No es el diferencial principal observado | No se encontró equivalente de producto | **Postergar:** sólo priorizar una tarea medible, con permisos y cifras verificables |
| Portal/API pública | API anunciada próximamente | Integraciones/procedimientos específicos | API existente para el producto | **Postergar API pública como producto:** estabilizar contratos y conectores concretos primero |
| Contabilidad completa y nómina | La web no acredita un libro mayor/ERP contable completo | Asientos y procedimientos contables; liquidación comercial | No contabilidad general ni nómina | **No implementar ahora:** facilitar salida al contador e integrar si se necesita |

No se utiliza esta tabla para concluir que Perla es más rápido, más robusto o mejor en lotes que Containdt: faltaría probar el mismo circuito en ambos. Sí permite identificar dónde tenemos código existente y dónde sólo contamos con una promesa comercial externa.

## Qué implementaría primero

### Bloque A Completar el dinero y las compras

1. **Gastos clasificados.** Categoría, fecha, importe, medio/cuenta, comprobante y proveedor cuando corresponda. Recurrencia simple después de resolver el registro normal.
2. **Resultado operativo estimado.** Ventas menos devoluciones, costo conocido y gastos registrados. Mostrar importes sin costo y comisiones aún no reconocidas; no presentar ganancia neta definitiva.
3. **Recepción/factura y devoluciones a proveedor.** Vincular documentos, diferencias y créditos/reposiciones. No duplicar stock ni borrar compras históricas.
4. **Anticipos/señas.** Fondos sin aplicar y aplicación posterior a venta/compra, con reversión e integración de caja/cuenta.
5. **Multilot y consulta de trazabilidad.** Aprovechar la estructura ya persistida y resolver una recepción real con dos lotes del mismo producto.

Es el bloque que priorizaría para que Perla explique mejor el negocio y cierre operaciones frecuentes. La tesorería inicial puede tener cuentas/fondos y cargos manuales; el ciclo completo de cheques no es prerrequisito de gastos.

### Bloque B Venta por encargo y mayorista simple

1. Presupuesto persistente con cliente, condiciones y conversión.
2. Pedido comercial vinculado, distinto del carrito preparado para Caja.
3. Reserva física/disponible, liberación y consumo.
4. Entregas parciales y saldo pendiente; remitos vinculados.
5. Listas por cliente y plazos/cuotas cuando se utilicen.

El diseño de este bloque debe hacerse de manera conjunta, aunque la entrega sea incremental. Es innecesario exigir expediente, licitación, adjudicación y múltiples autorizaciones a quien sólo vende mercadería en mostrador. El módulo se activa cuando el negocio trabaja por encargo.

### Bloque C Adopción y conexión

1. Importar lo necesario para arrancar: catálogo, clientes, proveedores y saldos de apertura, con previsualización y conciliación. Importar todo el histórico de otro ERP es un alcance distinto.
2. Acceso de consulta/exportación para responsable o contador, sin permisos de escritura financiera.
3. Si los clientes cobran por MercadoPago habitualmente, integrarlo como primer conector. Luego elegir Tiendanube o Mercado Libre según el canal realmente utilizado.

Este bloque puede avanzar antes de partes de B si la primera demanda viene de comercios de mostrador con cobros digitales. La evidencia de clientes determina esa decisión.

## Qué dejaría opcional

- **Presentaciones, variantes y kits:** la equivalencia caja/unidad puede ser urgente en almacén/mayorista; talles/colores lo serán en indumentaria. No todos necesitan un motor completo de variantes y composición.
- **Tesorería completa/cheques:** alta prioridad si los comercios venden a empresas; menor si predominan efectivo y cobro electrónico inmediato.
- **Reclamos y conformados:** útiles al repartir o entregar a terceros; una venta de mostrador puede resolverse con el circuito actual de devolución y una mejora de notas.
- **Transportistas, bultos y manifiestos:** justificables con reparto propio o varias entregas por jornada. No incluir optimización de rutas al inicio.
- **Comisiones, objetivos y cartera por vendedor:** cuando exista equipo comercial, no por la presencia de un rol SELLER.
- **Ofertas y evaluación de proveedores, riesgo de vencimiento proyectado:** evolución para compras con volumen; no sustituye lo que ya hace Reponer.
- **Cierres de períodos y permisos más granulares:** introducir a medida que haya responsables administrativos y necesidad real de segregación.
- **Multiempresa real:** separar identidad, saldos y reglas sólo cuando ese sea el producto vendido. Las operaciones interempresa automáticas son otro nivel de alcance.

## Qué no desarrollaría en esta etapa

- Legajos, nómina, liquidación de sueldos y gestión de RR.HH.
- Plan de cuentas, asientos, mayor y balances contables completos dentro de Perla.
- Licitaciones, adjudicaciones institucionales, expedientes y comparativas de ofertas competidoras.
- Procedimientos sanitarios, psicotrópicos y trazabilidad regulatoria farmacéutica.
- Préstamos/consignaciones/muestras sin demanda concreta.
- Sincronización de múltiples sucursales desconectadas, giras de vendedores y tracking de campo.
- Asistente IA genérico, MCP y una API pública como objetivos independientes de una tarea de usuario.
- Termómetro del monotributo como prioridad frente a stock/caja/compras; es una utilidad tributaria opcional después del alcance fiscal conocido.

Son decisiones de foco, no prohibiciones permanentes. Un cliente concreto puede cambiar la prioridad si el caso y el costo de mantenimiento lo justifican.

## Reglas de producto para crecer sin entorpecer la operación

- **Caja conserva un camino corto:** escanear/pesar, revisar y cobrar. Los módulos administrativos no agregan campos obligatorios a cada venta.
- **Activar sólo lo utilizado:** un comercio sin pedidos no ve estados de preparación; uno sin cheques no ve cartera de valores.
- **Un ingreso de dinero no se cuenta dos veces:** detectar un pago de plataforma debe vincularlo con la venta/cobranza correspondiente, no generar otra venta o duplicar ingresos.
- **Stock físico y compromiso son distintos:** cobrar, reservar y remitir requieren eventos definidos; cada movimiento físico se aplica una sola vez.
- **Los informes explican cobertura:** costos, gastos, comisiones y períodos deben poder conciliarse con sus documentos.
- **Separar funciones de promesas:** incorporación a una landing o presencia de una pantalla no es criterio de cierre; se necesita completar el circuito, incluyendo fallos, reintentos y reversión.

## Qué tomar de cada referencia

De **Containdt**: claridad sobre qué deja el negocio, facilidad para traer datos, colaboración con el contador y conexión con canales cotidianos. Su combinación de nube, prueba y acompañamiento también compite en adopción; desarrollar funciones no reemplaza esa tarea comercial.

De **SyS**: vínculo entre documentos, cantidades pendientes y responsables; seguimiento de entregas, fondos y recuperos. Copiar su cantidad de siglas, menús y controles históricos podría aumentar la carga de operación sin aportar el mismo valor a un comercio pequeño.

Para **Perla**: mantener una operación fluida y sumar administración suficiente para decidir cuánto comprar, qué falta cobrar/pagar y qué resultado produjo el período. La propuesta se completa cuando un usuario puede trabajar con sus datos y resolver las excepciones habituales, no cuando todas las casillas de ambos competidores estén cubiertas.
