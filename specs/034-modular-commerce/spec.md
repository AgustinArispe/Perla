# Perla: comercio modular, rápido y completo

**Feature Branch**: `codex/desarrollo` (documentación, sin nueva rama).
**Created**: 2026-10-31. **Status**: especificado, no implementado.
**Input**: Completar las capacidades útiles de SyS/Containdt para comercios, priorizar velocidad, datos livianos, módulos optativos y uso homogéneo. Mercado Pago y conectores externos quedan apartados.

## User Scenarios & Testing

### US1 — Usar solamente lo necesario (P1)

El dueño selecciona funciones desde Administración → Funciones. Ve qué resuelve cada una, requisitos y efecto de desactivarla. Caja conserva su recorrido corto.

**Independent Test**: comercio de mostrador, con todas las ampliaciones apagadas, puede buscar, vender, devolver y cerrar caja igual que antes.

**Acceptance Scenarios**:
1. Al actualizar una instalación se conserva su configuración; ninguna ampliación nueva se habilita sola.
2. Una función apagada no expone pantalla, botones, avisos ni acciones ejecutables mediante acceso directo.
3. Si hay reservas o anticipos pendientes, apagar informa cantidades y soluciones; no oculta obligaciones ni libera compromisos silenciosamente.
4. Apagar sin pendientes conserva el historial para usuarios autorizados y los efectos confirmados en informes.

### US2 — Entender el resultado (P1)

El responsable registra un gasto y distingue resultado económico de caja.

**Independent Test**: ventas netas $100.000, costo conocido $60.000 y gasto $10.000 producen margen conocido $40.000 y resultado operativo estimado $30.000.

**Acceptance Scenarios**: gasto sin pagar afecta resultado y pendiente; pagar cancela pendiente y mueve fondos sin otro gasto; retiro del dueño no es gasto operativo; costos/gastos faltantes se declaran como cobertura, no ganancia neta.

### US3 — Recibir, facturar y devolver compras (P1)

**Independent Test**: recibir 10, facturar 6+4 y devolver 2 deja stock 8; en modo separado sólo las facturas generan deuda definitiva y el crédito proveedor la reduce una vez.

**Acceptance Scenarios**: compra rápida existente sigue disponible; factura sin recepción no agrega stock; consolidar recepciones no reingresa mercadería; reintentos no duplican documentos; rechazo del proveedor deja recupero pendiente visible.

### US4 — Cobrar una seña antes de vender (P1)

**Independent Test**: seña $30.000, venta $50.000, aplicación $20.000: crédito disponible $10.000 y saldo de venta $30.000.

**Acceptance Scenarios**: recibir seña mueve dinero una vez, no ventas; aplicar no vuelve a cobrar; devolver saldo es trazable; dos usuarios no consumen el mismo saldo.

### US5 — Vender por encargo (P2)

Presupuesto → pedido → reserva → entregas parciales, conectado con ventas, remitos y cuentas existentes.

**Independent Test**: físico 10, reserva 6, disponible 4; entregar 2 deja físico 8, reservado 4, disponible 4. Cancelar remanente libera 4 sin alterar lo entregado.

**Acceptance Scenarios**: presupuesto no reserva ni vende; convertir no duplica pedido; seña no descuenta stock; entrega y venta no descuentan dos veces; pedido para Caja actual conserva su funcionamiento.

### US6 — Arrancar y colaborar (P1/P2)

Importar maestros/saldos con previsualización y dar acceso de consulta al contador.

**Independent Test**: importar dos veces no duplica aperturas; contador consulta/exporta sin registrar cobros ni cambiar precios.

**Acceptance Scenarios**: errores por fila con solución; apertura no aparece como venta del mes; stock inicial usa circuito existente; no importar credenciales/sesiones.

### Edge Cases

- Corte después de confirmar: recuperar resultado por clave, no repetir efecto.
- Cambio de permisos/funciones en otra pestaña: próxima escritura revalida configuración y revisión.
- Documento aplicado: reversión vinculada con motivo; no borrar original.
- Costo cambiado después de vender: conservar costo histórico, explicitar diferencias de compra.
- Lote reservado bloqueado/vencido: impedir entrega y pedir reasignación.
- Función apagada con historial: resultados siguen incluyendo gastos/deudas/créditos confirmados.
- Tercero cliente y proveedor: saldos por dirección, sin compensación automática.

## Requirements

### Functional Requirements

| ID | Requisito verificable | Módulo |
|---|---|---|
| FR-01 | Activación por comercio, dependencias, permisos y apagado seguro | M0 |
| FR-02 | Gastos, pendientes, reversión y resultado estimado | M1 |
| FR-03 | Recepción/factura separables, conciliación parcial y diferencias | M2 |
| FR-04 | Devolución proveedor con crédito/reposición/recupero | M3 |
| FR-05 | Anticipos clientes/proveedores, saldo y aplicaciones | M4 |
| FR-06 | Multilot y trazabilidad operativa | M5 |
| FR-07 | Presupuestos, pedidos, reservas y entregas parciales | M6 |
| FR-08 | Importación de maestros/aperturas y consulta contador | M7 |
| FR-09 | Presentaciones, listas y condiciones activables | M8, segunda entrega |
| FR-10 | Tesorería manual y control administrativo optativos | M9, segunda entrega |
| FR-11 | Navegación, términos, selección/exportación y teclado homogéneos | Todos, contrato UX |
| FR-12 | Rendimiento medido y ausencia de doble imputación | Todos, plan/validación |

Subespecificaciones y planes en [módulos](modules/README.md). Segunda entrega significa incluida en el plan, no requisito para liberar las primeras. Opciones especializadas y conectores están separados en [evolución](future.md).

### Key Entities

Configuración; gasto/cancelación; recepción; factura y conciliación; devolución/recupero; anticipo/aplicaciones; presupuesto/pedido/líneas; reserva/entrega; importación/apertura; presentación; lista de precios; cuenta de fondos/movimiento.

Un servidor central por comercio. Activación por cliente significa por instalación/comercio; no alojamiento multicliente en una DB compartida. BiEmpresa no se presenta como separación fiscal integral.

## Success Criteria

- SC-01: todas las acciones nuevas tienen permiso, dependencia y apagado comprobados; cero pérdidas de historia.
- SC-02: cantidades y dinero concilian exactamente ante reintentos, concurrencia y reversión.
- SC-03: primera página/búsqueda ≤500 ms p95 y operación normal ≤700 ms p95, en entorno de referencia, excluyendo red externa/impresión.
- SC-04: informe mensual ≤2 s p95; Caja no empeora más de 10% respecto de mismo hardware/datos/base y respeta límite absoluto.
- SC-05: al menos cuatro de cinco usuarios representativos completan sin ayuda los circuitos habilitados de gasto, importación o pedido/entrega; registrar errores y tiempos.
- SC-06: sólo mostrador no agrega pasos obligatorios al cobro ni consultas de módulos inactivos.
- SC-07: repetir/recuperar importación no duplica stock, aperturas ni pagos.

## Assumptions

- Nuevas funciones apagadas por defecto; perfiles mostrador/perecederos/encargo son sugerencias editables, no planes tarifarios ni roles.
- Mercado Pago, Tiendanube, Mercado Libre y ARCA quedan fuera de esta implementación; arquitectura preparada sin código de conectores vacíos.
- Moneda ARS, dinero exacto y cantidades base actuales; sin conversión monetaria.
- No modificar DB reales, contenedores ni producción al documentar.
- Cada módulo se libera de punta a punta, con migración verificada; no menús vacíos.
