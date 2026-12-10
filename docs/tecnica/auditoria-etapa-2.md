# Etapa 2 · Circuitos comerciales, concurrencia y permisos

Revisión local del 9 de diciembre de 2026. Las pruebas usan bases aisladas. Los nombres de archivo de la tabla corresponden a [las pruebas de integración](../../tests/integration).

## 2. Circuitos comerciales

| Circuito | Qué se comprueba | Pruebas de referencia |
| --- | --- | --- |
| Mostrador y caja | Venta, devolución, reintegro, cierre y diferencia de efectivo. Dos devoluciones de la misma unidad producen un solo reintegro. | web-flow, returns, web-concurrency-qa |
| COT → ORC → PED | Vencimiento, adjudicación por renglón, división en pedidos, precios históricos y saldos al cancelar. | commercial-orders-draft |
| Reserva → despacho → REM | Dos pedidos compiten por stock. La entrega parcial conserva la reserva pendiente. Cancelar libera el saldo. Se prueban origen propio y movimientos internos REM, REE y RDT. | commercial-reservations-draft, commercial-normal-lifecycle, commercial-http-draft |
| FAV y notas de crédito | El borrador conserva los documentos de origen. Se simulan la autorización, la pérdida de respuesta y la recuperación del CAE. | commercial-orders-draft, fiscal, fiscal-connector |
| Cobranzas | La deuda del remito pasa a figurar con la factura. Un cobro parcial deja saldo y el segundo lo cancela. Reenviar el recibo conserva el importe y el número. | commercial-normal-lifecycle, customer-accounts |
| Compras y proveedores | Recepción, conciliación de factura, cuenta a pagar, devoluciones y recuperos. | purchases, supplier-invoice-linked-http, supplier-accounts, supplier-returns-http-concurrency |
| Stock entre ubicaciones | Pedidos parciales, permisos por ubicación, saldo en tránsito y depósito asignado a la terminal. | locations-transfers, location-web-isolation |
| Fondos, gastos y anticipos | Imputaciones, pagos parciales, reversión, período cerrado y movimientos de caja únicos. | expenses, normal-funds-advances, fund-payment-link-draft |
| Resultados | Totales, medios de pago, comparación de períodos y navegación desde el panel. | reports-payment-export y [pruebas web del panel](../../tests/web-e2e/dashboard-navigation.spec.ts) |

La cobertura combina escenarios de servicio, HTTP e interfaz. En la prueba de cobranzas se inserta una factura autorizada de prueba. El conector fiscal se prueba por separado con respuestas simuladas. La homologación externa corresponde al punto 4.

## 3. Veinte usuarios simultáneos

Ejecutar desde la raíz con las dependencias instaladas.

```sh
npm test -- tests/integration/web-concurrency-qa.test.ts
```

La prueba abre un servidor HTTP en un puerto local y usa el trabajador de la API y SQLite. Prepara 20 usuarios, sesiones y cajas independientes. Los inicios de sesión son secuenciales. Las operaciones de cada tanda se lanzan juntas.

| Tanda | Resultado exigido |
| --- | --- |
| 20 ventas sobre 21 unidades | 20 identificadores y números distintos |
| Consulta de la venta de otro vendedor | 20 rechazos HTTP 403 |
| Reenvío de las 20 ventas con sus claves originales | Mismos identificadores y una unidad disponible |
| 20 intentos sobre la última unidad | Una venta, 19 rechazos por stock insuficiente y saldo cero |
| Consulta de usuarios y cierre de cada caja | 20 accesos denegados al padrón y 20 arqueos sin diferencias |

En una corrida local, la primera tanda completa tardó 74 ms. El tiempo excluye la preparación, la interfaz y la red externa. Las escrituras pasan por el trabajador de la API. Esta medición describe una ráfaga y queda pendiente medir carga sostenida en infraestructura equivalente a producción.

## 5. Permisos por puesto

La [matriz del servidor](../../src/domain/permissions.ts) define el acceso general. También se aplican el plan, los módulos activos, la terminal y las restricciones de ubicación de cada operación.

| Perfil | Alcance y límites relevantes |
| --- | --- |
| Vendedor | Opera caja y consulta ventas propias. El servidor oculta costos en el detalle y rechaza ventas ajenas. |
| Supervisor | Suma operaciones comerciales, reservas, remitos, stock, compras, cobros a clientes y pagos a proveedores. Carece de administración de usuarios y del panel mensual. |
| Contador | Consulta informes, cuentas y exportaciones habilitadas. La [lista de consulta](../../src/domain/consultant-policy.ts) limita las operaciones comerciales. |
| Jefe | Administra el negocio, usuarios comunes, resultados, conciliaciones y facturación según plan. |
| Administrador | También gestiona cuentas de administración. El desbloqueo de esas cuentas quedó restringido en el servidor y en la pantalla de usuarios. |

**Decisión pendiente para equipos con funciones separadas.** Vendedor incluye caja y carece de gestión de ORC y PED. Supervisor permite preparar pedidos y también mover dinero. Asignarlo a depósito, ventas o compras da acceso financiero. Antes de distribuir accesos entre esos puestos conviene definir quién puede reservar, despachar, cobrar, pagar y anular. La revisión conserva las atribuciones comerciales vigentes.

Las pruebas de regresión están en [permisos](../../tests/unit/permissions.test.ts), [autenticación](../../tests/integration/auth-roles.test.ts) y [consulta contable](../../tests/integration/consultant-http-draft.test.ts). Para repetir la validación general, ejecutar primero `npm run check` y después `npm run test:web`.

## Resultados locales

| Ejecución | Casos aprobados |
| --- | ---: |
| Verificación general | 830 |
| Simulación local y medición de apertura, activadas por separado | 2 |
| Navegador general | 57 |
| Escritorio | 9 |
| Navegador con configuraciones específicas | 22 |

Para repetir escritorio, ejecutar `npm run test:e2e`. Para los 22 casos adicionales, ejecutar desde la raíz después de compilar.

```sh
for suite in commercial commercial-navigation fiscal consultant funds invoice supplier-returns
do
  npx playwright test --config "tests/playwright/playwright.$suite.config.ts" || exit 1
done
```

Fondos inicia un negocio independiente por caso para evitar que el cierre de funciones afecte al siguiente usuario. Contador verifica el saldo de una factura de proveedor. Devoluciones comprueba la descarga Excel por navegador sin abrir el selector de archivos del sistema operativo.

Las dos pruebas opcionales requieren una base de simulación local y las variables correspondientes.

```sh
PERLA_SIMULATION_DB=/ruta/a/base-de-simulacion.sqlite PERLA_OPENING_ADAPTIVE_BENCH=1 PERLA_RUN_LOCAL_SIMULATION=1 npx vitest run tests/integration/opening-adaptive-benchmark.test.ts tests/integration/simulation-activation.local.test.ts
```

Los conteos corresponden a ejecuciones y pueden cubrir la misma operación en distintas capas. La prueba simultánea mide una ráfaga local con sesiones ya abiertas. Quedan fuera la carga sostenida, la latencia de producción y la conexión real con ARCA.
