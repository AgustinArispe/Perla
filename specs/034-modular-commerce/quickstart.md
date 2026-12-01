# Guía de validación de las entregas

Esta guía se ejecuta al implementar. Las pruebas nuevas citadas en los módulos aún no existen. No interpretar este documento como pruebas pasadas.

## Preparación

Node24 y dependencias del lockfile actual. Base temporal creada por fixtures; nunca usar `DATABASE_PATH` apuntando a demo, Docker o Railway. No iniciar `docker compose up`: el usuario no autorizó nuevos contenedores y ServiPronto debe seguir funcionando.

Antes de migraciones reales: respaldo consistente, verificación y ventana sin escrituras. Para las pruebas, construir copia descartable de esquema38 con casos de deuda/crédito/lotes y operaciones históricas.

## Comandos existentes

Desde `C:\Proyectos\GestionProductos`:

```powershell
npm run typecheck
npm run lint
npm test
npm run build:web
npm run build:api
npm run benchmark:queries
npm run test:web
```

Antes de la suite web, verificar configuración/puerto y que sus fixtures apunten a DB temporal. Si compite con una aplicación activa, usar configuración de test aislada; no detener servicios del usuario. El benchmark se amplía en T0.1 para perfiles A/B; antes de eso sólo acredita lo que su fixture actual cubre.

## Matriz de evidencia por entrega

| Entrega | Prueba funcional | Prueba de seguridad/recuperación | Rendimiento |
|---|---|---|---|
| E0 | defaults, dependencias y cierre | bypass API, revisión, restore flags | baseline A/B, Caja bajo carga |
| E1 | gasto/pago/resultados concilian | reintento y reversión pagada | listado/mes |
| E2 | splits y FEFO suman | lote incompatible, reintento | trazabilidad por lote |
| E3 | recibir10/facturar6+4 | migración deuda legacy, duplicado | conciliación N:M |
| E4 | devolver3/crédito2/reponer1 | concurrencia, rechazo y retorno | pendientes proveedor |
| E5 | seña/aplicación/reembolso | doble aplicación simultánea | saldo por tercero |
| E6 | importación repetida/interrumpida | rol consulta, revocación, archivo inválido | memoria y latencia de Caja |
| E7 | presupuesto/pedido/entrega | reserva concurrente, caída postcommit | carrito y disponibilidad |
| E8 | caja12/lista/cuotas33+33+34 | cambio histórico y conflictos código | precios lote50 líneas |
| E9 | fondos/cargos/traspaso | bloqueo fecha por todos los comandos | saldo/movimientos |

En todas: flag activo/cierre/apagado, sin permiso, entrada inválida, revisión obsoleta, idempotencia, SQL real y HTTP real. Verificar que informes incluyan historia de funciones apagadas. Restauración interrumpida según infraestructura existente.

## Evidencia que se guarda

- Versión/commit, hardware y tamaños de datos, p50/p95/p99, baseline y comparación.
- Plan de consulta de cada listado/lookup nuevo, número de consultas y memoria de exportación.
- Conteos/totales antes y después de migrar, integrity_check y foreign_key_check.
- Recorridos de teclado y capturas en1366×768,1920×1080 y tablet768; prueba con cuatro de cinco usuarios sin ayuda según spec.
- Registro de fallos/reintentos/reversión y limitaciones pendientes. No screenshots con secretos ni credenciales en informes.

No se libera una entrega con fallos de conciliación, permisos, recuperación o presupuesto de latencia, aunque su pantalla se vea completa.
