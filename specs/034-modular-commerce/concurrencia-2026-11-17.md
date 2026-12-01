# Concurrencia y protección del servicio — 17 de noviembre de 2026

El cliente RPC conserva un máximo global de 64 operaciones pendientes y ahora admite hasta 8 por sesión. Las solicitudes anónimas comparten su cupo. La saturación se rechaza antes de enviar el comando al worker, sin escritura ni reintento automático. El cierre interno puede atravesar el límite para terminar ordenadamente.

Los cupos se liberan cuando responde el worker, no por timeout: que el navegador deje de esperar no prueba que SQL haya terminado. Se conserva la indicación de consultar el resultado antes de repetir una operación.

La prueba aislada reproduce que una sesión ocupaba más de ocho lugares antes del cambio y comprueba rechazo, acceso de otra sesión y recuperación de cupos. Las pruebas HTTP existentes comprueban venta concurrente de última unidad, revisión de edición, borradores, devoluciones y unicidad de códigos. Build API, TypeScript y 11 pruebas aprobadas.

El límite proporciona control de presión, no garantiza latencia ni cantidad de usuarios. SQLite conserva un escritor y el worker procesa comandos en serie. Los próximos ensayos de capacidad deben usar múltiples sesiones HTTP con mezcla representativa de ventas y consultas, reportando p50/p95, rechazos, memoria y tiempo de espera; no equiparar operaciones pendientes a usuarios simultáneos. No habilitar varias réplicas contra el mismo archivo para intentar escalar escrituras.

## Reparto por sesiones

La cola del worker alterna sesiones entre operaciones interactivas reconocidas (ventas, búsqueda/lectura de productos y listado de stock), conservando FIFO dentro de cada sesión. Operaciones no reconocidas, cambios globales, respaldos y restauraciones siguen como barreras y no son adelantadas. Importación priorizada permanece experimental.

La prueba de orden muestra A1/B1/A2/B2 en lugar de A1/A2/A3/B1; esto demuestra equidad de turnos, no un p95 de red. Las operaciones SQLite siguen siendo seriales y no se interrumpe una consulta que ya empezó.

Se ajustó el cupo por sesión a 16 (global 64): el cupo anterior de 8 rechazaba parte de la prueba de diez confirmaciones idempotentes simultáneas. Con el ajuste, la prueba vuelve a confirmar una única venta. Pasaron 19 pruebas de reparto, concurrencia HTTP, resiliencia y flujo completo de venta/restauración con worker compilado.
