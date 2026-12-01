# M3 — Devolución y recupero del proveedor

**Prioridad:** P1, E4. **FR:** 04. **Requiere:** M2, stock y lotes si corresponden.

## Spec

- Desde compra/recepción elegir cantidades, lote y motivo; no superar recibido menos devuelto ni stock físico libre de compromisos.
- Borrador no afecta stock; Enviar lo descuenta una vez y abre recupero. Resolver por crédito, reposición o rechazo; resolución puede ser parcial.
- Crédito se aplica a deuda o queda a favor, sin inventar ingreso de efectivo. Reposición referencia recepción real con costo/lotificación y no crea deuda adicional por reemplazo gratuito.
- Diferencia cobrada por reemplazo se registra en factura explícita. Si proveedor rechaza y devuelve mercadería, registrar ingreso físico explícito; rechazo sin retorno no aumenta stock.
- Cierre exige toda cantidad resuelta, o pérdida aceptada por dueño con motivo; no esconder pendiente como cancelación.
- Permitir abrir detalle desde compra, proveedor, stock y agenda sin pantallas duplicadas.

## Aceptación

1. Compra10, devuelve3: stock7; crédito2 y reposición1 dejan recupero0 y stock8, deuda ajustada sólo por2.
2. Dos devoluciones concurrentes de mismo disponible: una se limita/rechaza, nunca stock negativo.
3. Reintentar envío/crédito no duplica salida ni saldo a favor.
4. Devolver lote bloqueado se permite como salida a proveedor, nunca como venta; preservar origen.
5. Apagar con SENT sin resolver ofrece cierre y no oculta recupero.

## Plan

**Crear:** `src/shared/supplier-returns.ts`, `src/worker/supplier-returns/service.ts`, `src/renderer/features/purchases/SupplierReturnsPanel.tsx`, `tests/integration/supplier-returns.test.ts`, `tests/web-e2e/supplier-returns.spec.ts`.
**Extender:** stock/lotes, supplier-accounts, recepción M2 y remitos de compra con origen de devolución identificado.

- [ ] T3.1 Estados/cantidades y tres tablas con FK; pruebas de devolución máxima y rechazo de duplicados.
- [ ] T3.2 Enviar/revertir envío con stock/lote/auditoría atómicos; test concurrencia y reintento.
- [ ] T3.3 Resolución parcial, crédito/reposición/pérdida, cuenta corriente y documento relacionado; reconciliar saldo y cantidades.
- [ ] T3.4 UI de recuperos, filtros y acciones por estado; exportación de pendientes y métricas sin sumarlos como deuda cierta; benchmark por proveedor/estado.
