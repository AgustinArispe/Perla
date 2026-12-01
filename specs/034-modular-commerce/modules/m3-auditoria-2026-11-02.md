# Revisión M3 — devoluciones a proveedores

Estado: **no habilitar**. La migración 051 sigue fuera del registro de la aplicación.

## Evidencia

- Pruebas de integración: creación, envío, reintento, límites por recepción/lote, crédito, reposición y cierre gradual. Dos recorridos Playwright sobre SQLite temporal cubren crédito/reposición/cancelación y lote bloqueado.
- Exportación de recuperos pendientes por proveedor valida permisos, expresa cantidades pendientes y excluye resoluciones; rechazos no se cuentan como resueltos. Límite explícito 10.000; el exportador actual construye el libro en memoria, por lo que falta streaming/carga mixta.
- SQL de 051 ejecutado en transacción sobre copia aislada de la simulación previamente migrada a esquema 48: conservaron 4.004 productos, 13.976 documentos de venta/devolución, 769 compras, 2.469 pagos, los totales de ventas/compras/pagos, stock y deuda de proveedor. `integrity_check=ok` y `foreign_key_check` sin filas. La base original y activa no se modificaron. Es ensayo de SQL sobre copia, no una prueba del migrador registrado ni de restauración de 051.
- Corregida autorización de pérdida: sólo OWNER puede aceptarla, incluso si ADMIN puede gestionar devoluciones. Prueba reproduce el fallo anterior.
- Configuración ahora muestra la función de devoluciones; el E2E prueba CLOSING: no permite crear, sí resolver, y conserva historia.

## Pendiente antes de liberar

1. El rechazo del proveedor se registra sin reingreso, correctamente, pero falta un circuito explícito y vinculado para registrar la devolución física al comercio si el proveedor devuelve la mercadería; un ajuste manual aislado no satisface la trazabilidad pedida.
2. Faltan acceso y enlaces al detalle desde stock y agenda; existe panel en Compras, cuenta del proveedor e historial de créditos.
3. Comprobar dos solicitudes HTTP concurrentes de devoluciones con mismo stock y validar que sólo una confirme. Hay validaciones transaccionales y pruebas unitarias, pero esto no sustituye la prueba concurrente.
4. Registrar migración sólo tras auditoría global de 045–053, conciliación financiera y ensayo de migrador/backup/restore completos. 051 añade tablas de saldo a favor, aplicaciones y reversión que deben contabilizarse en el presupuesto de esquema.
5. Medir consulta/exportación por proveedor con volumen grande y Caja simultánea; no presentar el límite de 10.000 como streaming.

No se implementaron ni activaron funcionalidades fiscales o farmacéuticas.
