# Plan de eficiencia web

Perla debe poder vender, buscar y navegar con pocas esperas visibles. El usuario conserva sus datos en pantalla mientras se actualizan y recibe confirmación clara cuando la operación quedó guardada.

| Etapa | Experiencia | Trabajo técnico | Cómo se acepta |
|---|---|---|---|
| 1. Medir | Usar Caja, catálogo y pedidos tal como se usan hoy | Medir solicitudes, bytes, SQL, latencia HTTP, espera de escritura, CPU y RAM con los perfiles A y B del plan técnico | Guardar una línea base repetible por recorrido, con red lenta y varias sesiones |
| 2. Evitar trabajo repetido | Volver a una pantalla conserva búsqueda, posición y datos disponibles | Deduplicar solicitudes simultáneas, cancelar búsquedas viejas, invalidar por entidad al guardar y limitar revalidación al volver al foco | Cambiar de pantalla y regresar no repite una carga completa. Sin tráfico de módulos apagados ni consultas periódicas desde pestañas ocultas |
| 3. Acelerar lecturas | Código de barras responde rápido. Listas muestran primero la página que se necesita | Priorizar búsqueda exacta, agrupar lecturas, traer sólo campos visibles, paginar por cursor y verificar índices con EXPLAIN QUERY PLAN | Código exacto SQL p95 ≤30 ms, listados SQL p95 ≤100 ms, sin consultas por fila. Comparar bytes y solicitudes por recorrido |
| 4. Confirmar bien las escrituras | Escanear y editar el carrito responde al instante. Cobrar muestra estado pendiente hasta confirmación y permite retomar si se corta la red | Validar stock, saldo y caja en la transacción de SQLite. Usar revisión optimista y clave idempotente. Devolver el resultado confirmado para actualizar sólo lo afectado | Dos cajas compitiendo por el último artículo respetan el disponible. Un timeout seguido de reintento produce un único cobro |
| 5. Proteger Caja bajo carga | Informes y descargas avanzan sin frenar ventas | Limitar concurrencia, paginar exportaciones y medir importaciones por lotes. Usar una conexión de lectura para informes pesados si la medición demuestra bloqueo | Caja mantiene el límite de p95 del plan técnico durante informes, exportaciones e importaciones |
| 6. Validar en Railway | La fluidez se mantiene en el entorno web real | Comparar la misma carga en una instancia con volumen persistente. Registrar CPU por recorrido, RAM pico, tráfico, disco y errores, además de latencia | Publicar antes/después y aceptar sólo si baja el trabajo repetido y se mantienen consistencia y latencia |

## Reglas de actualización

- Catálogos y configuración pueden reutilizarse por revisión, con caché acotada y separada por negocio y permisos. Limpiar al cerrar sesión, cambiar de negocio o restaurar la base.
- Stock, saldo y turno visibles pueden actualizarse en segundo plano. En un conflicto, conservar el carrito y mostrar qué cambió. El dato mostrado nunca sustituye la validación del servidor.
- Actualizar al guardar, al entrar a una vista que necesita datos frescos o al recuperar conexión. Si una pantalla necesita seguimiento continuo, medir primero y acotar la frecuencia a cuando esté visible.
- Abrir la vista con datos disponibles y un estado de actualización discreto. Mostrar carga completa sólo cuando aún no hay datos. Los errores tienen reintento en el lugar donde ocurrieron.

## Uso desde tablet

- Validar Safari en iPad y Chrome en Android, en vertical y horizontal. Cubrir Caja, catálogo, stock y pedidos. Las acciones esenciales deben quedar visibles y no depender de pasar el cursor, hacer clic derecho ni usar atajos de teclado.
- Usar áreas táctiles de al menos 44 × 44 píxeles CSS para acciones principales. Adaptar las tablas para mostrar primero los datos necesarios y abrir el detalle al tocar. Evitar que toda la página se desplace horizontalmente.
- En Caja, probar búsqueda y carga manual con teclado en pantalla y lector que funcione como teclado. Verificar que el teclado no tape el total ni la acción principal, y que rotar la tablet conserve el carrito y el foco cuando corresponda.
- Probar Wi-Fi lento, pérdida de conexión durante el cobro y retorno desde segundo plano. Conservar el carrito, mostrar si el cobro quedó pendiente de confirmación y resolver el reintento con la misma clave de operación.
- Medir solicitudes, bytes y tiempo hasta poder usar la pantalla en una tablet real. Verificar que volver a una pantalla reutiliza los datos y que abrir Caja no descarga informes ni módulos administrativos.

## Orden de entrega

Primero medir y mejorar Caja, búsqueda y catálogo. Después extender el patrón a Compras, Stock y Pedidos. Dejar informes y exportaciones para las pruebas bajo carga. Los cambios de interfaz corresponden a una etapa posterior al alcance actual de backend. Las metas de latencia y los perfiles de prueba se mantienen en [el plan técnico](plan.md).
