# Perla: integración del frontend con planes y agregados

Fecha: 11 de noviembre de 2026. Estado: propuesta para implementación; no implica que estas pantallas o contratos estén disponibles.

## Objetivo

Que una persona pueda vender, controlar mercadería y administrar su negocio sin aprender la estructura interna del software. Una misma aplicación para Perla Negra, Perla Nácar y Perla Dorada: cambia la capacidad disponible, pero los lugares, nombres y recorridos conocidos permanecen estables.

Alcance: arquitectura de navegación, administración de planes y agregados, integración de los módulos existentes, estados, tablet y eficiencia. Sin implementar ARCA, Mercado Pago, contratación ni cobros de suscripciones. Sin cambios de código, migraciones, commit ni push en esta etapa de planificación.

## Diagnóstico del código revisado

- `src/worker/plans/service.ts` clasifica las funciones por NEGRA, NACAR y DORADA. LEGACY mantiene compatibilidad; no es un cuarto plan comercial. El cambio de plan es una operación de aprovisionamiento confiable, no una acción libre del cliente.
- `src/shared/features.ts` describe funciones activas, modo de cierre e histórico, pero no un contrato de presentación del plan contratado y sus derechos. Debe extenderse antes de construir la pantalla comercial.
- `src/renderer/navigation.ts` ya agrupa Ventas y caja, Mercadería, Gestión y Administración. Conviene conservar esa estructura.
- `FeaturesPanel.tsx` agrupa interruptores y repite dependencias en el frontend. No cubre en sus grupos todas las funciones declaradas: fondos, cierres, presentaciones, listas de precios y condiciones de pago necesitan integración explícita.
- `SettingsPage.tsx` mezcla configuración con operación: Fondos aparece entre pestañas de configuración; además inicia consultas de terminales, ubicaciones, importaciones y unidades al montar la pantalla. Separar carga y destinos por tarea.
- `App.tsx` ya usa carga diferida para documentos comerciales, pero la visibilidad depende de decisiones distribuidas. Debe existir una resolución común para menú, rutas, pestañas y acciones.
- Las migraciones y módulos en borrador requieren verificar su disponibilidad real. Tener código o un plan contratado no basta para mostrar una acción operativa.
- PRODUCT.md conserva el contexto histórico de Perla Negra como pescadería. Esta propuesta sigue el alcance actual de Perla como producto para distintos negocios; no reescribe ese documento.

## Decisión de producto

Se consideran tres alternativas:

1. **Una navegación progresiva — recomendada.** Conserva lugares y muestra solo funciones utilizables. Facilita capacitar, subir de plan y mantener el producto.
2. Tres aplicaciones o menús completamente distintos: más claridad inicial aparente, pero multiplica mantenimiento y obliga a reaprender al crecer.
3. Mostrar todos los módulos bloqueados: facilita descubrir opciones, pero introduce ruido en cada jornada. Reservar esa comparación para Administración.

El plan define lo contratado. Los agregados definen lo que el negocio quiere usar dentro de su plan. Los permisos definen lo que cada persona puede hacer. La disponibilidad técnica determina si el circuito está listo. No confundir estas cuatro condiciones.

## Planes: respetar la clasificación actual

| Plan | Negocio objetivo | Capacidades según la clasificación del backend |
|---|---|---|
| Perla Negra | Almacén o comercio de atención directa | Caja, catálogo, stock, ventas, compras simples y proveedores, devoluciones, etiquetas, comprobantes internos, resultados y avisos |
| Perla Nácar | Comercio que coordina sucursales y depósitos | Lo anterior más reposición, costos y margen, lotes, promociones, clientes y cuentas corrientes, cuentas de proveedores, ubicaciones y traslados, remitos, órdenes para caja, registro de facturas de compra e importaciones iniciales |
| Perla Dorada | Empresa con circuitos comerciales y administrativos | Lo anterior más presupuestos, pedidos de clientes, reservas, entregas parciales, anticipos, devoluciones a proveedores, gastos, fondos, cierre de períodos, presentaciones, listas de precios, condiciones de pago y unidades operativas |

Los planes habilitan capacidades: no obligan a activarlas todas. No inventar límites de sucursales, usuarios o depósitos que el backend no aplica. Los dos o tres locales de Nácar son un perfil comercial, no un límite contractual implementado.

Facturación fiscal queda fuera de esta entrega: no anunciarla como disponible. Registrar una factura recibida de un proveedor y emitir un comprobante interno no equivalen a facturar ante ARCA. Órdenes de compra se encuadran en el circuito existente de reposición; verificar su equivalencia funcional antes de renombrar sus documentos.

## Navegación propuesta

Inicio permanece como acceso independiente. Cuatro grupos colapsables con el diseño actual de Perla:

| Grupo | Accesos principales | Detalle dentro de cada espacio |
|---|---|---|
| Ventas y caja | Caja, Ventas, Turnos | Ventas: historial, presupuestos, pedidos de clientes, remitos de venta y órdenes para caja, según capacidades |
| Mercadería | Productos, Stock, Compras, Ubicaciones | Productos: catálogo, precios y presentaciones. Stock: existencias, reposición, conteos y vencimientos. Compras: recibir, historial, órdenes de compra, proveedores, facturas recibidas y devoluciones. Ubicaciones: existencias y traslados con remitos internos |
| Gestión | Clientes, Cobros y pagos, Resultados | Cuentas y anticipos desde cada tercero; Gastos y Fondos como accesos cuando se activen; Promociones conserva su acceso actual |
| Administración | Plan y agregados, Configuración, Usuarios, Actividad, Copias de seguridad | Configuración: negocio, terminales, lector, unidades operativas, importaciones iniciales y cierre de períodos según capacidades |

Los accesos que desaparecen del primer nivel, como Reposición o Remitos, conservan destinos compatibles y redirigen al espacio correspondiente. No eliminar funciones ni cambiar el significado de sus identificadores internos por una decisión de etiquetas.

- Un circuito tiene un destino canónico. Desde Inicio o un documento puede haber accesos contextuales al mismo destino.
- No mostrar grupos vacíos, pestañas vacías ni candados en la navegación de trabajo.
- Sidebar reducido: un icono por grupo, panel accesible por clic o toque, nombre visible al abrir y retorno del foco al cerrar. Nunca desplegar verticalmente todos los iconos secundarios.
- Recordar el estado por usuario y negocio. Abrir una ruta no debe deshacer la preferencia de sidebar reducido.
- Persistir búsqueda, filtros, selección y posición al volver desde un detalle. Selección de Excel por identificadores, conservada entre búsquedas; contador y acción para limpiar.
- Inicio para vendedor: vender, turno y operaciones propias pendientes. Inicio para responsable: resumen y prioridades autorizadas. Cada aviso lleva al listado ya filtrado y solo consulta módulos activos.

## Administración → Plan y agregados

Cabecera sobria: nombre del plan, breve descripción y acción «Comparar planes». Sin precios ni botones que prometan cambiar unilateralmente el contrato. Comparación solo en esta sección y para personas autorizadas.

Debajo: dos vistas «En uso» y «Disponibles», búsqueda por tareas y grupos de herramientas. Cada agregado presenta nombre cotidiano, utilidad en una frase, estado y acción. Evitar una tarjeta por cada flag: agrupar por trabajo, conservando control de las opciones internas.

Ejemplos de agrupación:

- **Sucursales y depósitos:** ubicaciones, traslados y remitos internos. Los remitos internos conservan una opción identificable dentro del grupo.
- **Compras y reposición:** sugerencias y órdenes de compra; registro de facturas y devoluciones como opciones separadas según plan.
- **Venta por encargo:** presupuestos, pedidos, reservas y entregas parciales.
- **Cuentas de clientes y proveedores:** cuentas corrientes, anticipos y vencimientos según plan.
- **Precios y presentaciones:** listas, bultos/unidades y condiciones comerciales.
- **Administración del dinero:** gastos, fondos y cierre de períodos, con límites claros entre sus tareas.

Activación: elegir herramienta → mostrar dependencias y configuración mínima → revisar cambios → confirmar → mostrar dónde quedó y ofrecer «Abrir». No habilitar silenciosamente un conjunto entero. El servidor calcula dependencias, valida disponibilidad y aplica el cambio con revisión esperada.

Desactivación: mostrar compromisos reales y acciones necesarias. Si el servidor admite cierre, ofrecer «Terminar pendientes»: impide nuevas operaciones, conserva las acciones para completar las existentes. No generalizar CLOSING a funciones cuyo backend no lo soporta. OFF conserva consulta histórica autorizada y bloquea nuevas escrituras.

| Estado visible | Qué comunica | Acción |
|---|---|---|
| En uso | Disponible para trabajar | Configurar / revisar desactivación |
| Disponible | Incluido y apagado | Activar |
| Pendientes por terminar | En cierre | Ver pendientes; explicar qué se permite |
| Desactivado con historial | Conserva documentos | Consultar historial |
| Incluido en otro plan | Fuera del contrato | Ver comparación, solo en Administración |
| Aún no disponible | Falta habilitación técnica | Explicación breve; sin botón de activación |

LEGACY se presenta como «Configuración actual», preservando capacidades; no asignar automáticamente un plan ni activar módulos al migrar. Una reducción de plan no oculta deudas o documentos ni fuerza OFF: requiere el proceso validado por el servidor antes de aprovisionar el cambio.

## Recorridos y vocabulario

1. **Venta directa:** Caja → agregar productos → cobrar → comprobante. Ningún dato de planes durante el cobro.
2. **Venta por encargo:** Ventas → Presupuestos → aceptar y crear pedido → reservar si corresponde → entregar parcial o totalmente → consultar saldo. Cada paso muestra qué falta entregar y cobrar; no crear pantallas duplicadas por etapa.
3. **Compra:** Compras → Órdenes de compra → recibir → registrar/vincular factura cuando esté activo → pagar desde la cuenta del proveedor. No duplicar deuda al vincular recepción y factura.
4. **Traslado:** Ubicaciones → nuevo traslado → origen/destino → enviar → recibir. El remito interno documenta ese traslado; no genera otra salida de stock.
5. **Cuenta corriente:** Cliente/proveedor → cuenta → deuda y vencimientos → pago parcial o anticipo. Mostrar «Te debe», «Le debés» o «Saldo a favor» según corresponda.

Usar «Órdenes de compra», «Pedidos de clientes» y «Órdenes para caja». No usar «ORC» ni «Órdenes» como etiqueta aislada. Usar «Sucursales y depósitos» para ubicación física y «Unidades operativas» para la separación administrativa existente: no prometer aislamiento fiscal multiempresa sin validarlo.

Cada documento abre un detalle con estado, tercero, importes/cantidades pendientes, documentos relacionados y una acción principal válida. Crear o editar muestra primero campos indispensables; las opciones avanzadas se despliegan cuando aplican. Conservar borradores y advertir antes de abandonarlos.

## Dirección visual y tablet

Mantener Manrope, petróleo, arena y latón, cifras tabulares, contraste legible, esquinas suaves y bordes discretos. El plan no cambia el tema ni el diseño de los botones. El latón identifica selección y acción principal, sin colorear cada agregado de una forma diferente.

- Cabecera: título, contexto y acción principal; debajo pestañas; después filtros y contenido. Reutilizar PageHeader, Dialog y componentes existentes.
- Evitar menús de pestañas interminables: en espacios extensos, pestañas principales y «Más» con nombre explícito de cada destino; conservar el destino activo visible.
- Desktop: navegación lateral y detalle con retorno al listado. Tablet horizontal: sidebar reducido. Tablet vertical: menú temporal que no consume ancho persistente.
- Controles táctiles de al menos 44 × 44 px. Ninguna acción esencial depende de hover, clic derecho o teclas de función.
- En tablet, filas muestran nombre, estado y dato principal; el detalle expone columnas secundarias. Sin scroll horizontal de toda la página.
- Diálogos ajustados al viewport y teclado virtual, foco contenido y regreso al disparador. Rotar conserva carrito, borradores y selección.
- Carga inicial localizada; actualización conserva datos visibles. Error con reintento contextual. Módulo sin datos explica el primer paso. Sin permiso no debe confundirse con sin registros.

## Contrato técnico y eficiencia

Ampliar el contrato existente de funciones con información de solo lectura del plan y capacidades efectivas. No exponer `changeTrusted` por HTTP ni duplicar `minimumPlan` en React.

Contrato propuesto: `plan { code, label, revision }` y por función `entitled`, `available`, `mode`, `previouslyConfigured`, acciones permitidas y motivo de bloqueo. El contrato definitivo debe distinguir derechos comerciales de permisos de usuario y mantenerse coherente con la validación de cada operación del backend.

Crear un resolvedor puro para rutas/pestañas/acciones que consuma el contexto validado por el servidor. La UI oculta o explica; el servidor sigue autorizando cada lectura y escritura. El historial requiere permisos y capacidad explícita, no solamente `previouslyConfigured`.

- Reutilizar la consulta compartida de configuración; ningún fetch por tarjeta, fila o entrada del sidebar.
- No montar módulos apagados ni consultas de pestañas ocultas. Cargar código por espacio cuando se abre. Abrir Caja no descarga fondos, importaciones ni gráficos de Resultados.
- Caché separada por usuario, negocio/unidad y revisiones pertinentes. Limpiar al salir o perder sesión y refrescar capacidades al cambiar permisos/plan. No mostrar datos protegidos mientras se resuelve identidad.
- Invalidar entidades afectadas al guardar; sin recarga global ni sondeo periódico general. Al entrar o recuperar foco, revalidar según criticidad y política existente.
- Búsqueda cancelable y paginada; código de barras exacto sin demora artificial. Totales calculados por el servidor, sin traer catálogos o historiales completos al navegador.
- En conflicto de revisión: conservar borrador, traer estado actual y ofrecer revisar. Ante timeout al cobrar, consultar resultado/reintentar con la misma identidad de operación.
- Proteger navegación con trabajo sin guardar cuando cambien capacidades. Una ruta que ya no permite operar pasa a consulta histórica si corresponde o muestra explicación con retorno seguro.
- Reutilizar tablas de configuración existentes. Este frontend no justifica agregar tablas ni descargar la base al cliente.

## Plan de implementación por entregas

### 1. Contrato de capacidades y pruebas de acceso

Archivos: `src/shared/features.ts`, `src/worker/plans/service.ts`, `src/worker/features/service.ts`, integración en `src/server/app.ts`; pruebas `tests/integration/commercial-plans.test.ts` y `business-features.test.ts`.

- [ ] Exponer plan y disponibilidad efectiva como lectura autenticada, usando el catálogo único del backend.
- [ ] Resolver por separado activo, cierre, histórico y permisos de operación.
- [ ] Verificar todos los FeatureKey y la disponibilidad del esquema; los borradores no se activan desde la UI por existir en código.
- [ ] Probar NEGRA/NACAR/DORADA/LEGACY, permiso insuficiente, sesión expirada y conflicto de revisión. Peticiones directas no pueden saltar restricciones.

Salida: un contrato fiable para construir la navegación. Dependencia previa a activar nuevos circuitos: completar y verificar su integración de migraciones.

### 2. Navegación única y compatible

Archivos: `src/renderer/navigation.ts`, `App.tsx`, `components/SidebarGroup.tsx`, `SidebarEntry.tsx`; nuevo `src/renderer/navigation-policy.ts`; pruebas nuevas `tests/unit/navigation-policy.test.ts` y ampliación de `tests/web-e2e/sidebar-groups.spec.ts`.

- [ ] Modelar destinos con identificadores estables y capacidades requeridas; derivar el menú desde ellos.
- [ ] Reagrupar accesos según el mapa, conservando enlaces/destinos previos y contexto de regreso.
- [ ] Filtrar grupos/pestañas vacíos; conservar navegación de cierre e histórico donde esté permitida.
- [ ] Verificar sidebar expandido/reducido, recarga, cambio de usuario, teclado y toque. Un vendedor no ve controles de contratación.

Salida: navegar igual en todos los planes, con complejidad proporcional a lo activado.

### 3. Plan y agregados

Archivos: `features/settings/FeaturesPanel.tsx`, `SettingsPage.tsx`; nuevos `PlanAndAddonsPage.tsx` y `PlanComparison.tsx` en esa carpeta; prueba nueva `tests/web-e2e/plan-addons.spec.ts`.

- [ ] Separar el destino de configuración general y presentar el plan real sin opciones ficticias de contratación.
- [ ] Agrupar funciones por tareas; asegurar que todas las funciones tengan un destino de configuración o una razón explícita para no exponerlas.
- [ ] Incorporar revisión de dependencias, pendientes, configuración mínima, revisión concurrente y acceso final al módulo.
- [ ] Probar activación incluida, bloqueo por plan, bloqueo técnico, cierre con pendientes e histórico conservado.

Salida: el responsable puede activar una herramienta y encontrarla sin asistencia.

### 4. Integrar circuitos operativos existentes

Archivos: `features/purchases/PurchaseWorkspace.tsx`, `features/commercial-orders/CommercialOrdersPanel.tsx`, `features/locations/LocationsPage.tsx`, `features/customers/CustomerPage.tsx`, `features/purchases/SupplierAccountDialog.tsx`, `features/funds/`, `features/expenses/`, `App.tsx`.

- [ ] Integrar compras, presupuestos/pedidos, remitos y cuentas en sus destinos canónicos; mover operación de fondos fuera de configuración.
- [ ] Mostrar enlaces entre documentos, estado y siguientes acciones con nombres consistentes.
- [ ] Mantener pagos parciales, idempotencia y borradores; evitar duplicar operaciones al cambiar de pantalla.
- [ ] Ejecutar pruebas existentes de documentos comerciales, facturas, devoluciones, cuotas, anticipos y fondos; agregar recorridos cruzados por plan.

Salida: circuitos completos conectados, sin módulos aislados ni duplicación de saldos o stock.

### 5. Inicio y resultados según el negocio

Archivos: `features/dashboard/DashboardPage.tsx`, espacios de control y reportes actualmente montados por `App.tsx`.

- [ ] Priorizar acciones y pendientes según rol y módulos activos; enlazar listados filtrados.
- [ ] Mantener métricas con período y alcance claros. Margen conocido no se presenta como ganancia neta.
- [ ] Reutilizar gráficos existentes; impedir consultas de indicadores sin capacidad y evitar duplicar reportes completos para alimentar Inicio.
- [ ] Probar negocio nuevo, sin ventas, con pendientes, plan básico y completo con agregados apagados.

Salida: Inicio ayuda a trabajar y Resultados ayuda a decidir, sin crecer por cada flag agregado.

### 6. Tablet, rendimiento y aceptación

Archivos: pruebas existentes `tests/web-e2e/tablet-checkout.spec.ts`, nueva `tests/web-e2e/plans-navigation.spec.ts`, estilos de los espacios modificados y políticas de consultas en `src/renderer/web-client.ts` cuando sea necesario.

- [ ] Registrar solicitudes, bytes, tiempo hasta interacción y SQL de la misma base antes/después en Caja, Productos, Compras y Plan y agregados.
- [ ] Verificar cero consultas de módulos inactivos y cero consultas por fila. Volver a listados con caché vigente no vuelve a descargar el conjunto completo.
- [ ] Comparar p50/p95 bajo condiciones repetibles; no aceptar regresión superior al 10% en Caja. Mantener objetivos SQL del plan de eficiencia: código exacto p95 ≤30 ms y listados p95 ≤100 ms en el entorno de referencia.
- [ ] Probar emulación a 768 × 1024 y 1024 × 768, teclado, lector, red lenta, reconexión y rotación. Verificar Safari/iPad y Chrome/Android reales antes de afirmar compatibilidad validada en dispositivos.
- [ ] Ejecutar `npm run typecheck`, pruebas unitarias/integración afectadas, build web y suites Playwright pertinentes; registrar pendientes de dispositivo o Railway por separado.

## Criterios finales de aceptación

1. Un usuario de Perla Negra puede vender sin encontrarse controles de funciones ajenas a su plan.
2. Subir de plan no cambia de lugar Caja, Productos, Compras ni Clientes; las capacidades nuevas aparecen al activarlas.
3. Un responsable entiende qué está en uso, qué puede activar y dónde se usa cada agregado.
4. Se distinguen en todos los recorridos órdenes de compra, pedidos de clientes, órdenes para caja y remitos internos.
5. Desactivar no borra histórico, no esconde obligaciones pendientes y no permite crear operaciones incompatibles.
6. Cada módulo operativo tiene acceso canónico, permiso y consulta histórica definidos; no queda enterrado en Configuración.
7. En tablet se puede completar venta, recepción, traslado y cobro parcial sin teclado físico.
8. La integración no agrega consultas por menú/fila ni carga módulos apagados, y se documenta la comparación de rendimiento.

Primera entrega recomendada: contrato + navegación + Plan y agregados. Después integrar los circuitos existentes y cerrar con métricas, tablet y aceptación. No ampliar el catálogo de funciones durante este trabajo.
