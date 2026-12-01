# M2 — Compra rápida o recepción y factura separadas

**Prioridad:** P1, E3. **FR:** 03. **Requiere:** compras/cuentas actuales, M0; M5 si se usan lotes.

## Spec

- Flujo habitual conserva Recibir compra: confirma recepción+factura interna en una operación. Función separada habilita Recibir mercadería y Registrar factura; recepción no significa factura fiscal emitida.
- Una factura reúne varias recepciones y una recepción admite facturas parciales. Cantidad conciliada no supera recibido ni facturado; cantidades faltantes permanecen visibles.
- Se admite factura previa a recepción como deuda sin ingreso de stock. No se exige vincular recepción inexistente; pendientes muestran qué falta recibir/conciliar.
- Cabecera proveedor/número/tipo externo/fecha/total/vencimiento, líneas y cargos explícitos. Antiduplicación por proveedor+tipo+número normalizados, no sólo fecha/importe.
- Recepción incorpora stock y costo provisional conocido. Si falta costo fiable, mostrar cobertura pendiente. Factura ajusta valoración actual y registra diferencia atribuible; no recalcula ventas confirmadas ni genera stock.
- No implantar cálculo fiscal ARCA ni crédito fiscal automático: guardar importes documentales y costo según política comercial actual, indicando qué incluye el importe.
- Desactivar modo separado impide nuevos documentos separados, no elimina facturas, pagos o pendientes; completar conciliación mediante CLOSING.

## Aceptación

1. Recibir10, factura6, factura4: stock10, pendiente conciliar0 y deuda por suma facturas; no30 unidades.
2. Factura10 antes de recibir: deuda sí, stock0; recibir10 luego deja stock10 y vínculo único.
3. Migrar compras legacy pagadas/parciales/anuladas conserva saldo exacto por proveedor y fecha de vencimiento.
4. Factura repetida rechazada; reintento misma clave devuelve factura original.
5. Precio final superior al provisional explica ajuste sin reescribir margen histórico silenciosamente.

## Plan

**Extender:** `src/shared/purchases.ts`, `src/worker/purchases/service.ts`, `src/worker/supplier-accounts/service.ts`, agenda, costos, reportes. **Crear:** `src/shared/supplier-invoices.ts`, `src/worker/supplier-invoices/service.ts`, `src/worker/supplier-invoices/queries.ts`, `src/renderer/features/purchases/SupplierInvoicesPanel.tsx`, `tests/integration/purchase-invoice-matching.test.ts`, `tests/web-e2e/purchase-invoices.spec.ts`.

- [ ] T2.1 Migración de tres tablas y deuda legacy según modelo; test de reconciliación compra/factura/pagos/créditos/agenda en base esquema38 y restore. Nunca liberar con dos fuentes de deuda.
- [ ] T2.2 Separar comando de recepción física de documento económico; modo rápido los orquesta atómicamente. Tests de corte entre efectos y cantidades/costo.
- [ ] T2.3 Registrar factura, conciliar N:M, diferencias y reversión: impedir revertir aplicación con pago activo sin resolverlo. Resultado explícito con saldos pendientes.
- [ ] T2.4 UI Compras con Recibir/Facturas/Pendientes, detalle enlazado; conservar importación y pedido de reposición existente. Pruebas de teclado y benchmark conciliación por FK.

**Persistencia:** tres tablas; recepción reutiliza purchases/items. No duplicar proveedores.
