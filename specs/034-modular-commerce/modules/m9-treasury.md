# M9 — Fondos manuales y cierres administrativos

**Prioridad:** P2, E9. **FR:** 10. MANUAL_TREASURY y PERIOD_LOCKS activables por separado. No conexión bancaria.

## Spec

- Cuentas manuales ARS: bancos/billeteras y representación vinculada de cajas actuales. Apertura, ingreso, egreso, traspaso y cargo; origen único vinculado a pago/caja/gasto.
- Transferencia entre cuentas registra dos lados atómicos; no ingreso de venta ni gasto. Comisión/cargo exige gasto relacionado M1 si afecta resultado; no contar cargo como otro pago de mercadería.
- Saldos de fondos explican disponible registrado, no saldo bancario certificado. Conciliación inicial manual: seleccionar movimiento, referencia/fecha externa y marcar conciliado; desmarcar con motivo y auditoría. No importar extractos ni prometer conciliación automática.
- Históricos de pagos previos no se atribuyen a una cuenta inventada: apertura de cuenta con fecha de corte y saldos conciliados; vinculación futura obligatoria si función activa.
- Cierre administrativo hasta fecha por comercio impide registrar/modificar/revertir operaciones económicas o físicas retroactivas anteriores al corte, incluso por importación o comando directo. Reapertura sólo dueño con motivo, auditoría y nueva revisión. No cierre contable/fiscal.
- Documentos históricos conservan fecha original; corrección en período abierto identifica operación corregida y fecha de reconocimiento nueva según circuito, sin falsificar fecha de origen.
- Apagar PERIOD_LOCKS conserva cortes ya confirmados; desactivación no equivale a reapertura. Apagar fondos permite historial y exige resolver movimientos pendientes, no borra saldos.

## Aceptación

1. CuentaA100.000, traspaso20.000 aB: A80.000/B20.000, resultado económico sin cambio.
2. Cargo1.000 genera un gasto y un movimiento, no dos gastos.
3. Pago ya vinculado no puede registrarse de nuevo como movimiento manual de mismo origen.
4. Cierre al31/10 rechaza escritura de30/10 por UI, importador y API; reapertura auditada habilita según rol.
5. Desactivar función mantiene saldo/historia y bloqueo de períodos cerrados.

## Plan

**Crear:** `src/shared/funds.ts`, `src/worker/funds/service.ts`, `src/worker/accounts/period-locks.ts`, `src/renderer/features/funds/FundsPage.tsx`, `tests/integration/funds-period-locks.test.ts`, `tests/web-e2e/funds.spec.ts`.
**Extender:** pagos/caja/gastos, business_settings para corte y revisión, audit_events para reaperturas. Dos tablas nuevas; sin tabla por banco.

- [ ] T9.1 Cuentas/movimientos únicos y puente con caja sin duplicación; tests de apertura, traspaso, reintento y reversión.
- [ ] T9.2 Conciliación manual y costos vinculados; reportes de saldos con corte explícito y lectura paginada por cuenta.
- [ ] T9.3 Regla central de período aplicada a todos los comandos con efecto económico/físico, revisión y reapertura; inventario de comandos cubiertos comprobado en test.
- [ ] T9.4 UI Fondos y estado de período, acciones claras y exportación; benchmark y prueba con todos los módulos apagados salvo cierres.

**Fuera:** cartera de cheques, extractos, conexión bancaria y Mercado Pago. No son dependencias para liberar tesorería manual.
