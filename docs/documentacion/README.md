# Manual del sistema Perla

[Parte I · Referencia técnica de arquitectura, SQLite y API](../tecnica/README.md)

Edición del 6 de diciembre de 2026. [Abrir el manual navegable](DOCUMENTACION-COMPLETA.html) · [Leer la versión Markdown completa](DOCUMENTACION-COMPLETA.md).

## Buscar por tarea

| Quiero… | Guía |
|---|---|
| Preparar la instalación, organizar roles o trabajar en caja | [Primeros pasos y trabajo diario](00-a-operacion.md) |
| Cotizar, adjudicar, preparar pedidos, entregar, facturar y cobrar | [Ventas y documentos asociados](00-b-documentos.md) |
| Comprar a proveedores, recibir o controlar inventario | [Compras y stock](00-c-compras-stock.md) |
| Comparar locales, registrar un gasto o interpretar resultados | [Gestión y gerencia](00-d-gerencia.md) |
| Desplegar, recuperar datos o investigar un incidente | [Administración técnica y soporte](00-e-soporte.md) |
| Guardar y retomar una cotización, preparar ORC, pedidos y remitos, consultar métricas o configurar el piloto | [Asistente de Perla Web](asistente-piloto.md) |

## Referencias del código actual

- [Esquema SQLite, columnas, relaciones e historial de migraciones](referencia-base-datos.md)
- [Rutas HTTP, roles, permisos, exportaciones y contratos](referencia-api-permisos.md)
- [Inventario de módulos, pruebas, dependencias y comandos](referencia-inventario.md)

## Biblioteca histórica de octubre

Los capítulos siguientes conservan el detalle de la implementación y los procedimientos del 9 de octubre. Para facturación, multiempresa, permisos, esquema y circuitos actuales, usá las guías y referencias de arriba.

| Capítulo | Contenido | Para quién |
|---|---|---|
| [01. Producto y alcance](01-producto-y-alcance.md) | Identidad, problema que resuelve, conceptos, plataformas y límites | Dueño, analista, comercial, desarrollador |
| [02. Manual funcional completo](02-manual-funcional.md) | Todos los módulos, circuitos diarios, acciones y decisiones | Dueño, supervisor, operador |
| [03. Reglas de negocio y consistencia](03-reglas-de-negocio.md) | Dinero, peso, stock, ventas, costos, promociones, cuentas y concurrencia | Analista, desarrollador, QA |
| [04. Arquitectura e implementación](04-arquitectura.md) | Capas, procesos, archivos, transporte web y Electron | Desarrollador, mantenimiento |
| [05. Persistencia y modelo de datos](05-persistencia.md) | Familias de tablas, relaciones, migraciones, historial y unidades | Desarrollador, datos, soporte |
| [06. Frontend, UX, escáner e impresión](06-frontend-y-dispositivos.md) | Componentes, estado, diseño, teclado, recuperación y periféricos | Frontend, UX, QA, soporte |
| [07. API, permisos y seguridad](07-api-y-seguridad.md) | Contratos, autenticación, autorización, validaciones y límites | Backend, integraciones, seguridad |
| [08. Instalación, despliegue y mantenimiento](08-operacion-y-despliegue.md) | Entornos, configuración, comandos, backups, restauración y diagnóstico | Operaciones, responsable técnico |
| [09. Reportes, Excel y lectura de métricas](09-reportes-y-exportaciones.md) | Fórmulas, períodos, filtros, versiones, interpretación y cautelas | Dueño, analista, QA |
| [10. Pruebas, limitaciones y evolución](10-calidad-y-evolucion.md) | Estrategia QA, circuitos completos, deuda y recomendaciones | QA, desarrollador, responsable del producto |
| [11. Glosario y guía de mantenimiento del código](11-glosario-y-mantenimiento.md) | Términos, ejemplos, cómo cambiar una funcionalidad y mantener esta documentación | Todo el equipo |
