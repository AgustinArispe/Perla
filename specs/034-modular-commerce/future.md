# Evolución separada: no implementar anticipadamente

Este archivo distingue las capacidades posteriores de las entregas M0–M9. La petición de modularidad no convierte todo lo observado en los competidores en alcance obligatorio.

## Integraciones: etapa posterior explícita

Mercado Pago queda apartado por decisión de Agus. También Tiendanube y Mercado Libre hasta completar circuitos y elegir canal. ARCA sigue como iniciativa fiscal independiente conocida. No crear tablas, credenciales, SDK, workers ni menús de conectores ahora.

Diseño reservado: cada adaptador traduce eventos externos a comandos de dominio existentes, conserva identificador externo único y resultado idempotente; webhooks autenticados, reintentos, conciliación y operaciones fallidas revisables. No escribir stock o pagos directamente desde webhook. Cobro externo se aplica a venta/deuda existente, no crea una segunda venta. Para canales, disponibilidad respeta reservas y entregas. Al diseñar cada conector se revisarán contratos oficiales vigentes y límites reales; el análisis comercial no basta.

## Opcionales por demanda, con criterio de entrada

| Capacidad | Cuándo iniciar | Alcance inicial y frontera |
|---|---|---|
| Variantes | Cliente con talles/colores y SKUs propios | Atributos y matriz de selección, stock por SKU; sin cambiar identidad histórica |
| Kits | Combos con componentes físicos reales | Receta versionada, salida atómica por componentes; no confundir promoción3×2 con kit |
| Cartera de cheques | Clientes B2B que efectivamente los usan | Recibir/endosar/depositar/rechazar, vencimientos y origen; depende M9 |
| Conformados/reclamos | Reparto con diferencias frecuentes | Evidencia de entrega y reclamo ligado a documento, responsable/resolución; archivos fuera DB con backup coherente |
| Transportistas/bultos | Volumen diario que exige agrupar entregas | Manifiesto, bultos y estado por envío; sin optimización de rutas |
| Ofertas proveedor | Decisiones de compra comparan proveedores | Código/precio/vigencia y proveedor habitual; integra Reponer, no segundo motor de compras |
| Riesgo de vencimiento | Historial y calendario de venta fiables | Demanda/stock/lote y sugerencia explicable; sin descartar automáticamente mercadería |
| Seguimiento de cobranza | Responsable gestiona muchas promesas | Contacto, fecha prometida, responsable y próxima acción; aprovecha agenda existente |
| Comisiones | Equipo comercial con regla acordada | Base cobrada/neta y devoluciones trazables; no nómina |
| Recurrencia gastos | Registro manual mensual repetitivo | Próximos borradores con revisión; nunca ejecutar pago automático |
| Multiempresa real | Cliente contrata separación legal/fiscal | Especificación de aislamiento, saldos, cuentas y documentos; no ampliar BiEmpresa por nombre |
| Permisos personalizados | Roles actuales insuficientes demostrablemente | Capacidades por rol sin permisos ambiguos; no matriz arbitraria antes de necesidad |

## Fuera del foco

Psicotrópicos y regulación farmacéutica, nómina/RR.HH., contabilidad general completa, expedientes/licitaciones, giras y sincronización desconectada multi-sucursal, IA/MCP genéricos y API pública como producto. Se integran herramientas especializadas cuando corresponda; no construir por paridad de catálogo.

Cada iniciativa futura obtiene spec/plan propios, benchmark, presupuesto de datos y regla de activación. No ampliar las18 tablas previstas de M0–M9 para acomodar posibilidades todavía no elegidas.
