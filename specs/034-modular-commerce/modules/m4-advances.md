# M4 — Señas y anticipos

**Prioridad:** P1, E5. **FR:** 05. **Dependencias:** cuentas de cliente/proveedor; M2 para nuevos documentos de proveedores.

## Spec

- Recibir seña cliente o pagar anticipo proveedor aun sin deuda. Documento de dinero con contraparte, fecha, método y referencia opcional a pedido; no venta ni gasto.
- Mostrar recibido/pagado, aplicado y disponible por dirección. Cliente/proveedor de misma persona no compensa automáticamente.
- Aplicar todo o parte a obligación vigente; selección explícita o FIFO confirmado. No superar saldo de dinero ni deuda. Revertir aplicación restituye ambos saldos sin mover efectivo.
- Devolver saldo no aplicado crea devolución monetaria inversa, vinculada y auditada. Anticipo aplicado requiere des-aplicar antes, siempre que la obligación permita su reversión.
- Efectivo requiere turno autorizado; métodos no cash conservan política actual. Medio manual TRANSFER no implica integración bancaria.
- No duplicar saldo de crédito por devolución ni fondos iniciales importados. Presentar fuentes diferenciadas de saldo a favor.

## Aceptación

1. Seña30.000, aplicar20.000 a venta50.000 → disponible10.000/deuda30.000; caja sólo30.000.
2. Aplicaciones simultáneas20.000+20.000 sobre30.000: una rechazada por saldo, ningún negativo.
3. Des-aplicar20.000 devuelve disponible30.000/deuda50.000, caja no cambia.
4. Reembolsar10.000 deja disponible20.000 y salida real10.000, sin devolución de venta inexistente.
5. Apagar con saldo disponible bloquea OFF, ofrece CLOSING para aplicar o devolver.

## Plan

**Crear:** `src/shared/advances.ts`, `src/worker/accounts/advances.ts`, `src/renderer/features/accounts/AdvancesPanel.tsx`, `tests/integration/advances.test.ts`, `tests/web-e2e/advances.spec.ts`.
**Extender:** account_payments/allocations y servicios actuales de clientes/proveedores; constraints, índices y destinos M1/M2.

- [ ] T4.1 Tests contables de saldo/reversión/concurrencia; ampliar pagos para saldo no aplicado y allocations append-only con claves únicas de operación.
- [ ] T4.2 Comandos receive/apply/refund con caja y auditoría atómicos; mantener cobros ordinarios que antes exigían deuda sin cambiar su UX.
- [ ] T4.3 Integrar cuenta cliente/proveedor, agenda y anticipo vinculado a pedido; lector de saldos agrupado, no consulta por fila.
- [ ] T4.4 UI Seña/Aplicar/Devolver, estados parciales, comprobante interno y exportación; roles, apagado y benchmark por tercero.

**Persistencia:** ninguna tabla nueva; ampliar relaciones actuales, no construir una cuenta paralela de señas.
