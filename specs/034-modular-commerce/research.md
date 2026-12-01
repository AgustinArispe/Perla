# Decisiones de arquitectura y evidencia

Fecha2026-10-31. Inspección estática sobre base2c68e4e; no benchmark ni implementación ejecutados durante la planificación.

## Fuentes del proyecto

- `src/shared/features.ts`, `src/worker/features/service.ts`: flags, revisión y controles ya existentes; ampliar, no reemplazar.
- `src/domain/permissions.ts`: roles/operaciones centrales; consulta requiere allowlist y modificación de constitución al entregar.
- Migraciones032–035: atributos en entidades, partes/cuentas y registros comunes consolidados; preservar este trabajo y sus vistas.
- Migraciones036–038: remitos, órdenes preparadas y unidades operativas; no confundirlos con pedidos comerciales ni empresas fiscales separadas.
- `scripts/benchmark-queries.mjs`: fixture aislada y medición existentes, extender a crecimiento/carga mixta.
- `docs/criterio-producto-perla-sys-containdt-2026-10-31.md` y auditoría SyS: selección de necesidades, no contratos técnicos de competidores.

## Alternativas y decisión

| Tema | Elegido | Alternativas descartadas y razón |
|---|---|---|
| Modularidad | Monolito con catálogo de capacidades y servicios delimitados | Microservicios añaden despliegue/red/transacciones distribuidas; ocultar menú solamente no protege operaciones |
| Datos | Reutilizar tablas comunes y añadir relaciones necesarias | Una megatabla/JSON/EAV dificulta índices/FK; una tabla por pantalla duplica fuentes |
| Activación | Estado revisionado con cierre de pendientes | OFF inmediato podría esconder fondos/reservas; borrar datos destruye trazabilidad |
| Pedidos | Venta por entrega, seña separada | Venta anticipada completa necesita otro ciclo de costo/deuda y aumenta riesgo de doble stock |
| Compras | Separar recepción/factura, mantener comando rápido | Obligar doble carga en todos los comercios contradice simplicidad; seguir uniendo impide conciliar facturas parciales |
| Rendimiento | Medir primero, índices y consultas acotadas | Agregados/cachés anticipados crean invalidación y discrepancias; menos tablas no prueba velocidad |
| Despliegue | Una API y DB central por comercio | Multi-API o tenants compartidos requieren aislamiento fuera de alcance |
| Integraciones | Contratos de dominio listos, conectores después | SDK/tablas vacías ahora añaden mantenimiento sin valor operativo |

## Límites explícitos de conocimiento

Metas de latencia y18 tablas son presupuesto propuesto, no resultado verificado. Constraints exactos se contrastarán con esquema vigente al implementar cada migración. No se verificaron servicios externos ni versiones de sus APIs porque no se implementan conectores. No hay decisiones técnicas pendientes que bloqueen el inicio de E0; cambios de alcance posteriores se registran antes de implementarlos.
