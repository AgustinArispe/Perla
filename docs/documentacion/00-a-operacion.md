# Empezar y trabajar por función

[Volver al índice](README.md)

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
