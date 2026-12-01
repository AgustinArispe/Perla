# Subespecificaciones y planes

Cada archivo contiene alcance, reglas, aceptación y plan independiente. Las restricciones del [plan maestro](../plan.md), [modelo](../data-model.md) y [contrato](../contracts/operations-and-ux.md) aplican a todos.

| ID | Módulo | Spec y plan | Nueva activación propuesta |
|---|---|---|---|
| M0 | Funciones y rendimiento | [M0](m0-foundation.md) | Amplía funciones existentes |
| M1 | Gastos y resultado | [M1](m1-expenses.md) | EXPENSES; resultado requiere COSTS_MARGIN y MONTHLY_DASHBOARD |
| M2 | Recepción/factura | [M2](m2-purchasing.md) | PURCHASE_INVOICING, requiere SUPPLIERS_PURCHASES y SUPPLIER_ACCOUNTS |
| M3 | Devolución proveedor | [M3](m3-supplier-returns.md) | SUPPLIER_RETURNS, requiere PURCHASE_INVOICING |
| M4 | Señas/anticipos | [M4](m4-advances.md) | CUSTOMER_ADVANCES / SUPPLIER_ADVANCES, requieren respectivas cuentas |
| M5 | Multilot/trazabilidad | [M5](m5-lots.md) | Amplía LOTS; recepción requiere compras |
| M6 | Venta por encargo | [M6](m6-commercial.md) | QUOTATIONS → CUSTOMER_ORDERS → STOCK_RESERVATIONS / PARTIAL_DELIVERIES |
| M7 | Importación/contador | [M7](m7-adoption.md) | Importación sólo dueño, consulta mediante rol y permisos |
| M8 | Mayorista simple | [M8](m8-wholesale.md) | PRODUCT_PRESENTATIONS / CUSTOMER_PRICE_LISTS / PAYMENT_TERMS independientes |
| M9 | Tesorería/control | [M9](m9-treasury.md) | MANUAL_TREASURY / PERIOD_LOCKS independientes |

M4 de clientes requiere CUSTOMERS y CUSTOMER_CREDIT; de proveedores SUPPLIER_ACCOUNTS. Pedido puede crearse directamente: CUSTOMER_ORDERS no exige QUOTATIONS, flecha representa recorrido posible. STOCK_RESERVATIONS requiere CUSTOMER_ORDERS y STOCK_CONTROL; PARTIAL_DELIVERIES requiere CUSTOMER_ORDERS, STOCK_CONTROL y DELIVERY_NOTES_SALES; reserva es opcional. PRODUCT_PRESENTATIONS requiere catálogo, no pedidos; CUSTOMER_PRICE_LISTS requiere CUSTOMERS; PAYMENT_TERMS requiere al menos una cuenta habilitada, sólo habilita direcciones soportadas.

Perfiles sugeridos, confirmados por el dueño: **Mostrador** (núcleo y funciones actuales elegidas); **Perecederos** (stock/lotes/vencimientos/compras); **Por encargo** (clientes/pedidos/entregas y reservas optativas); **Administración** (gastos/cuentas/resultados). Perfil no es permiso ni licencia; cada función puede ajustarse dentro de sus dependencias.
