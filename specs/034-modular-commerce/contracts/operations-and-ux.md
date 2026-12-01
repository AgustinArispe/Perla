# Contratos transversales: operación, módulos e interfaz

## Transporte y consistencia

Ampliar el registro tipado existente en `src/shared/contracts.ts`, `src/shared/requests.ts` y el dispatcher actual. Los nombres siguientes son operaciones propuestas, no endpoints ya disponibles. Mismo origen/sesión/CSRF, validación Zod y permisos backend. Internamente cada servicio devuelve objetos tipados, no SQL/RPC arbitrario.

```ts
type WriteContext = { operationKey: string; expectedRevision?: number };
type PageInput = { cursor?: string; limit?: number }; // default 50, max 100
type Page<T> = { items: T[]; nextCursor: string | null };
type Confirmed = { id: string; revision: number; operationKey: string };
type ModuleMode = 'ACTIVE' | 'CLOSING' | 'OFF';
```

Cada escritura: permiso → función/dependencia → revisión → transacción → efecto/auditoría/resultado. Misma clave+payload devuelve resultado previo; distinta carga misma clave devuelve conflicto. Revisiones vencidas no sobreescriben. Errores: validación de campos, permiso denegado, módulo inactivo, dependencias/pendientes que impiden apagado, saldo/stock insuficiente, conflicto de revisión. Mapear al formato actual sin exponer SQL.

| Operación propuesta | Entrada relevante | Salida/invariante |
|---|---|---|
| settings.features.previewChange | selección, expectedRevision | dependencias, pendientes, efectos sin escribir |
| settings.features.change | selección, modo solicitado, expectedRevision | configuración y revisión nuevas atómicas |
| expenses.post / reverse | fecha, categoría, amountCents, tercero/ref; id/motivo | gasto o reversión, sin doble caja |
| expenses.pay | expenseId, amountCents, método, caja/cuenta, WriteContext | pago/aplicación en una transacción |
| purchases.receive | líneas con splits de lote, modo rápido/separado | recepción; factura sólo modo rápido |
| supplierInvoices.post / match / reverse | proveedor/número/fecha/líneas; cantidades a recepciones | deuda y conciliación, sin stock |
| supplierReturns.send / settle | origen/lotes/cantidades; resolución y documentos | salida/recupero trazables |
| advances.receive / apply / refund | party/direction/amount; paymentId/destino/amount | saldo no negativo y efecto único |
| lots.trace | lote, producto, ubicación, fechas, PageInput | entradas/salidas, documento origen y destino autorizado |
| commercial.saveQuote / accept / convert | cliente/líneas/vigencia/revisión | snapshot aceptado y pedido único |
| commercial.reserve / release | orderId, líneas/ubicación/lotes, WriteContext | reservado/disponible resultantes |
| commercial.deliver | orderId, cantidades, pagos/aplicaciones, WriteContext | venta+remito+stock+reserva atómicos |
| imports.preview / commit | tipo, archivo/mapping; batchId/hash/revisión | errores/resumen; resultado recuperable |
| presentations.save / priceLists.save | factores/códigos o precios/vigencia | validación exacta y revisión |
| installments.schedule | obligación, vencimientos/importes | suma exacta, sin deuda duplicada |
| funds.record / transfer / reconcile | cuentas/importe/origen/fecha; movimiento/referencia | entrada/salida vinculadas, no venta |
| periods.close / reopen | hastaFecha, expectedRevision, motivo | bloqueo administrativo auditado |

Lecturas equivalentes `list/detail` paginadas y exportaciones usan exactamente filtros/permisos del listado. Selección de exportación conserva IDs al buscar/paginar; servidor revalida pertenencia y permisos. No exportar sólo lo visible ni cambiar silenciosamente de selección a todos.

## Activación y permisos

- Matriz estática en `src/domain/features.ts`; persistencia en business_features. Dependencias acíclicas validadas, defaults explícitos false para claves nuevas.
- `ACTIVE`: uso normal según rol. `CLOSING`: sin nuevos documentos/compromisos, permite resolver pendientes existentes con comandos explícitos. `OFF`: consulta histórica autorizada y reversión excepcional del dueño, no operación normal.
- No cascada silenciosa. Al apagar dependencia con hijos activos, informar hijos y ofrecer cerrar conjunto; si hay pendientes bloqueantes no aceptar OFF.
- Condiciones duraderas siguen en vigor estando OFF: efectos en informes, restricciones de lotes ya controlados, equivalencias históricas, documentos y cierres. No usar flag para omitir controles de integridad.
- Modo CLOSING persistido como columna en business_features; no cambiar API vieja a un enum de golpe: `enabled` se deriva y clientes reciben `mode` adicional. Servicio decide comando de cierre por allowlist, no por argumento del cliente.
- Navegación usa intersección función×permiso; contador no es dueño y no recibe comodines. Acceso histórico desde Administración → Historial de funciones desactivadas, con permisos por dominio.
- Revisión de configuración en respuesta, invalidación de caché y suscripciones existentes al guardar/restaurar. Última validación dentro de transacción de escritura, no sólo al cargar pantalla.

## Contrato UX común

- Mantener sidebar actual: Trabajo diario / Mercadería / Negocio / Administración. Presupuestos y pedidos dentro de Ventas; facturas/devoluciones dentro de Compras; Gastos y Fondos en Negocio; módulos/importación/accesos en Administración.
- No una sección lateral por capacidad. Funciones avanzadas aparecen cuando se activan; ninguna tarjeta promocional de módulos apagados en Inicio.
- Mismo encabezado, acción principal, filtros, tabla, estados y panel de detalle existentes. Reutilizar tokens/tipografía/componentes; texto y cantidades según constitución, sin introducir biblioteca visual nueva.
- Formularios cortos: datos imprescindibles primero, términos/lotes/referencias en detalle progresivo. Guardado claro, errores por campo, borrador recuperable; nunca doble confirmación para una acción rutinaria reversible.
- Nombre para usuario: Señas y anticipos; Recibir mercadería; Factura del proveedor; Pendiente de entregar; Saldo a favor. No nombres de tablas ni siglas de ERP.
- Cero pasos extra en Caja si encargo está apagado. Si activo, abrir pedido desde búsqueda/acción explícita; no obligar a elegir presupuesto por venta.
- Historial del documento con enlaces a sus relacionados y saldo pendiente. Estados con texto además de color. Totales con definición, cobertura y fecha actualizada.
- Enter/Tab/escape compatibles con scanner; foco retorna tras diálogo, accesibilidad de teclado, feedback de carga sin saltos de layout. Probar escritorio 1366×768 y 1920×1080, tablet 768 px; móvil para consulta y tareas sencillas, no prometer ergonomía completa de Caja sin prueba.
- Listados conservan búsqueda, filtros y selección entre páginas; barra de selección indica cantidad y limpiar; Excel usa identidad Perla y alcance explícito.
