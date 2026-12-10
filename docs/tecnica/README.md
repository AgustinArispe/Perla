# Perla · Parte I · Referencia técnica

Para quien recibe el repositorio, investiga un incidente o tiene que cambiar una función. Corte del 8 de diciembre de 2026. Describe la implementación local, incluidas funciones por permiso, plan y compatibilidad. La presencia de una ruta o tabla no garantiza que aparezca en el menú de una instalación.

## Lectura en orden

1. [Arquitectura y mapa de funciones](arquitectura.md). Cómo llega una acción al servicio y qué módulo mantiene cada dato.
2. [Base de datos](datos.md). Relaciones, unidades, vistas, claves y consultas de diagnóstico.
3. [Contratos de comunicación](contratos.md). Cómo construir una solicitud, interpretar su resultado y recuperarse de un error.
4. [Circuitos con ejemplos](circuitos.md). Del presupuesto al despacho, la factura y el cobro. Compras y recepción por proveedor.
5. [Mantenimiento y verificación](mantenimiento.md). Cómo cambiar un contrato, migrar y regenerar las referencias.

## Consulta directa

[Plan de pruebas manuales y registro de resultados](../operacion/pruebas-manuales.md)

[Etapa 2 · Circuitos, prueba con 20 usuarios y permisos por puesto](auditoria-etapa-2.md)

[ARCA, IVA por producto y prioridades contables](arca-iva.md)


| Si conocés… | Empezá por… |
|---|---|
| Una oportunidad de simplificación o rendimiento | [Auditoría del esquema v64, tabla por tabla](auditoria-esquema-v64.md) |
| Una tabla o columna | [95 tablas con tipos, claves, índices y DDL](../documentacion/referencia-base-datos.md) |
| Un nombre SQL que no aparece entre las tablas | [41 vistas y 114 disparadores](vistas.md) |
| El dato que cambia | [Consultas por tabla y por servicio, con parámetros](consultas.md) |
| Una URL o el nombre de una operación | [246 rutas con adaptadores y esquemas de entrada](rutas.md) |
| El método que produce la respuesta | [Retornos](salidas.md), [tipos compartidos](tipos.md) y [validadores](validadores.md) |
| Una acción de Control | [Validaciones por área](control.md) y [acciones, permisos y conjuntos exportables](../documentacion/referencia-api-permisos.md) |
| Una carpeta o una prueba | [Inventario del repositorio](../documentacion/referencia-inventario.md) |

Los ejemplos usan identificadores ficticios. Las referencias se extraen del código y de una base vacía. El [manual existente](../documentacion/README.md) conserva los antecedentes y las guías de operación.
