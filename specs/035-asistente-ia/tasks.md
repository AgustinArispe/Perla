# Etapas y tareas del asistente de Perla

Estado propuesto. El estado del primer piloto y las comprobaciones están en [el registro de implementación](piloto.md). El [plan funcional](plan.md) define reglas, límites y ejemplos. Las rutas indican dónde buscar o integrar cada cambio. Elegir nombres nuevos al implementar y respetar la estructura existente.

## Orden recomendado

- **Primer piloto.** Etapas 0 y 1, primeras cuatro tareas de 2, etapas 3 y 4, y controles de 10. Entregar tres recetas locales, interpretación de texto y COT editable. Permite medir ahorro, precisión y carga antes de ampliar permisos.
- **Segunda entrega.** Avanzar por separado con consultas personalizadas (5), documentos (6) y comparación (7). Priorizar según uso del piloto. La comparación manual puede adelantarse desde 1. Completar el catálogo de recetas conforme estén disponibles sus fuentes.
- **Tercera entrega.** Conectar abastecimiento (8) e incorporar adjuntos por formato (9). Repetir los controles de 10 en cada habilitación.
- **Regla de cierre.** Marcar una tarea cuando se haya verificado su comportamiento y registrado evidencia. Una etapa se habilita al cumplir su salida y los criterios del plan. Los números indican orden sugerido. Las dependencias indican qué puede avanzar en paralelo. [P] identifica trabajo inicial independiente.

## Etapa 0 · Inventario y decisiones

**Dependencias** — Inicio.

**Salida** — Una matriz vincula cada variante a una acción real, un permiso y un efecto. Las decisiones pendientes tienen alternativa conservadora.

- [x] T001 [P] Mapear COT, ORC, PED, REM y REE en `src/shared/` y `src/worker/commercial-orders/`. Documentar variantes directas, derivadas, parciales, revisiones y efectos en la matriz de esta especificación.
- [x] T002 [P] Inventariar cálculos, permisos y ofertas existentes en `src/worker/reports/`, `src/worker/purchases/` y `src/worker/auth/`. Registrar brechas de datos y campos sensibles.
- [x] T003 [P] Medir Caja, tiempos de informes y memoria con 20 usuarios sobre copia aislada siguiendo `docs/verificacion-multiusuario-local.md`. Registrar entorno y percentiles.
- [x] T004 Definir en `specs/035-asistente-ia/` ejemplos anónimos, resultados esperados y conjunto reservado para evaluación. Cubrir español argentino, ambigüedad, abuso y datos incompletos.

## Etapa 1 · Base compartida y permisos

**Dependencias** — 0.

**Salida** — Cada capacidad se habilita y revoca por separado. Ninguna depende de una clave para abrir Perla.

- [x] T005 Definir en `src/shared/` contratos versionados de intención, referencias, propuesta, cambios, aclaraciones, límites y errores recuperables. Rechazar propiedades adicionales.
- [x] T006 Integrar capacidades con `src/worker/features/`, `src/worker/plans/` y autorización vigente. Calcular permisos efectivos en servidor por sesión, operación, unidad y campo.
- [x] T007 Añadir en `src/server/app.ts` rutas acotadas con CSRF, validación, cuotas atómicas entre pestañas y cancelación. Evitar registrar cuerpos, URLs sensibles o resultados.
- [x] T008 Integrar en `src/renderer/features/settings/` activación por capacidad y límites dentro de topes de servidor. Mostrar disponibilidad y motivo de bloqueo.
- [x] T009 Preparar en `src/renderer/` panel contextual accesible por teclado y móvil, selección visible, limpieza por sesión y recuperación ante fallos. Mantener formularios manuales disponibles.

## Etapa 2 · US1 · Preguntar por el negocio sin consumir IA

**Dependencias** — 1.

**Salida** — «¿Cuánto gané este mes?» coincide con Resultados, indica cobertura y funciona sin proveedor externo.

- [x] T010 [US1] Crear registro de recetas en `src/shared/` con alias, ámbitos, filtros compatibles y formato. Resolver fechas locales y variaciones comunes de forma determinista.
- [x] T011 [US1] Conectar en `src/worker/reports/` resultado estimado, ventas y comparación de períodos. Reutilizar cálculos vigentes, incluidos meses incompletos, devoluciones y base cero.
- [x] T012 [US1] Mostrar en `src/renderer/features/dashboard/` indicador, tabla y gráfico con fuente, período, filtros y recorte. Cambiar vista sin consultar otra vez.
- [x] T013 [US1] Aplicar en `src/renderer/` memoria de pestaña, caducidad, descarte de respuestas tardías y limpieza al cambiar de contexto. Verificar en `src/server/app.ts` respuestas sin caché ni contenido persistido.
- [x] T014 [US1] Completar tras el primer piloto las demás recetas del plan en `src/worker/`, conectando la de proveedores al finalizar la etapa 7. Verificar paridad y permisos por receta.

## Etapa 3 · US2 · Interpretar texto con un proveedor intercambiable

**Dependencias** — 1.

**Salida** — La misma solicitud produce un contrato válido con Luna y un proveedor simulado. Desactivar Luna conserva las recetas locales.

- [x] T015 [US2] Definir interfaz por capacidad en `src/server/` y adaptadores simulado y OpenAI Responses con GPT-6 Luna, salida estricta, secreto externo, plazo, cancelación y almacenamiento desactivado.
- [x] T016 [US2] Versionar instrucciones por intención en `src/server/`. Priorizar resolución local, enviar contexto mínimo y limitar reparación a un intento dentro del presupuesto.
- [x] T017 [US2] Implementar resolución por lotes en `src/worker/` para clientes, proveedores, productos, presentaciones y documentos. Devolver alternativas autorizadas con evidencia.
- [x] T018 [US2] Controlar en `src/server/` tokens, llamadas, concurrencia y gasto antes de despachar. Contabilizar reintentos y reservar presupuesto para solicitudes simultáneas. Cerrar acceso externo al agotarse.
- [x] T019 [US2] Integrar aclaraciones y modificaciones por línea estable en `src/renderer/`. Invalidar dependencias al cambiar cliente, producto, fecha o unidad. Verificar rechazo de intenciones fuera de alcance.

## Etapa 4 · US3 · Preparar una COT editable

**Dependencias** — 3.

**Salida** — Un vendedor prepara y corrige una COT, vuelve al editor y confirma por el circuito normal sin exponer costos.

- [x] T020 [US3] Extraer en `src/worker/commercial-orders/` la preparación sin efectos de COT directa, copia y versión. Aplicar precios, promociones compatibles, unidades, vigencias y condiciones del circuito nativo.
- [x] T021 [US3] Revisar `src/worker/drafts.ts` y guardar solo por acción explícita. Aislar dueño y ámbito, controlar revisión y limpiar datos exploratorios. Si se necesita migración, verificar actualización y restauración.
- [x] T022 [US3] Integrar en `src/renderer/features/commercial-orders/` diferencias por línea, deshacer, faltantes y traspaso al editor. Evitar sobrescribir cambios manuales o crear dos copias editables.
- [x] T023 [US3] Revalidar en `src/worker/commercial-orders/` antes de confirmar y deduplicar reintentos. Comprobar que ni vista previa ni guardado privado asignen número o alteren saldos.

## Etapa 5 · US4 · Consultas personalizadas temporales

**Dependencias** — 2 excepto ampliación del catálogo, y 3.

**Salida** — Una pregunta nueva combina métricas autorizadas, respeta límites y desaparece al limpiar. Caja sigue operativa bajo carga.

- [x] T024 [US4] Definir catálogo semántico en `src/shared/reports.ts` o módulo asociado. Especificar granularidad, combinaciones permitidas, unidades, fechas, agregaciones y restricciones por campo.
- [x] T025 [US4] Traducir planes validados en `src/worker/reports/` a informes existentes o consultas parametrizadas. Impedir cruces no autorizados, duplicación de totales e inferencias por agrupación, filtros u orden.
- [x] T026 [US4] Aislar ejecución de lectura en `src/server/` con presupuesto de trabajo, interrupción real, cierre de conexión y coordinación con restauraciones. Bloquear planes caros antes de ejecutarlos.
- [x] T027 [US4] Aplicar en `src/server/` paginación vinculada a ámbito, revisión, consulta y cupo acumulado. Evitar reiniciar el cupo reutilizando un cursor. Invalidar páginas ante cambios incompatibles.
- [x] T028 [US4] Integrar en `src/renderer/` ajustes conversacionales y visuales, totales completos, advertencias y alternativas cuando la consulta sea ambigua, costosa o incompatible. Verificar limpieza y revocación.

## Etapa 6 · US5 · Continuar de COT a ORC, PED y REM

**Dependencias** — 4.

**Salida** — Una adjudicación parcial puede continuar hasta entrega sin duplicar reservas, movimientos ni ventas. Habilitar cada familia tras verificar su matriz.

- [x] T029 [US5] Preparar ORC directa y desde versión de COT en `src/worker/commercial-orders/` y su editor en `src/renderer/features/commercial-orders/`. Validar referencias y saldo adjudicable.
- [x] T030 [US5] Preparar PED en `src/worker/prepared-orders/` y `src/worker/commercial-orders/` según origen. Integrar editor en `src/renderer/features/prepared-orders/` con parciales, depósitos y reservas previstas.
- [x] T031 [US5] Cubrir en `src/shared/delivery-notes.ts` y `src/renderer/features/delivery-notes/` los orígenes SALE, PURCHASE y TRANSFER. Distinguir REM, REE y documentación de movimiento previo.
- [x] T032 [US5] Integrar entrega desde PED en `src/worker/commercial-orders/delivery.ts` y editor correspondiente. Mostrar venta asociada, división por origen y documentos internos antes de confirmar.
- [x] T033 [US5] Verificar trazabilidad, concurrencia y reintentos por grupo en `src/worker/commercial-orders/`. Recuperar pendientes sin repetir éxitos. Bloquear cantidades superiores al saldo actualizado.

## Etapa 7 · US6 · Comparar ofertas de proveedores

**Dependencias** — 1 para comparación manual, 3 para texto libre.

**Salida** — La matriz explica precio por línea, costo entregado y cobertura. Resuelve el ejemplo de $1.850 incluso con la IA desactivada.

- [x] T034 [US6] Normalizar ofertas existentes en `src/worker/purchases/` con fuente, presentación, moneda, vigencia, disponibilidad e impuestos. Extender persistencia solo si faltan campos para ofertas confirmadas.
- [x] T035 [US6] Implementar cálculo exacto reutilizable en `src/worker/purchases/` para bultos, mínimos, escalas, fletes por pedido y excedentes. Diferenciar desconocido, cero, histórico y vencido.
- [x] T036 [US6] Resolver tres escenarios en `src/worker/purchases/` con límites de tiempo y combinaciones. Contrastar contra enumeración en canastas pequeñas. Indicar aproximación, empate o cobertura parcial.
- [x] T037 [US6] Integrar matriz en `src/renderer/features/purchases/` con filtros, fuentes, proveedores fijados y recálculo local. Comparar alternativas sobre demanda equivalente.
- [x] T038 [US6] Interpretar ofertas pegadas mediante `src/server/` y revisar correspondencias en `src/renderer/features/purchases/`. Detectar duplicados y conflictos de versiones antes de guardar.

## Etapa 8 · US7 · Convertir necesidades en propuestas de compra

**Dependencias** — 4 y 7. Integrar PED y consultas libres cuando estén disponibles 6 y 5.

**Salida** — Desde una lista o COT se obtiene una propuesta por proveedor, con faltantes explícitos y margen visible solo para perfiles autorizados.

- [x] T039 [US7] Resolver demanda desde lista, COT, ORC o PED en `src/worker/`. Descontar disponibilidad utilizable sin duplicar reservas y explicar cada cantidad.
- [x] T040 [US7] Incorporar en `src/renderer/features/purchases/` solicitudes de precio para faltantes y borradores de pedido agrupados. Respetar selección manual y exigir revisión por proveedor.
- [x] T041 [US7] Conectar en `src/renderer/features/commercial-orders/` costos internos, margen y alternativas. Verificar ausencia de costos restringidos en respuestas, vistas de cliente, impresiones y exportaciones.
- [x] T042 [US7] Habilitar traspaso explícito desde `src/renderer/features/dashboard/`. Aclarar si incluye filas seleccionadas o toda la demanda permitida. Resolver datos actuales y transferir solo campos necesarios.

## Etapa 9 · US8 · Leer ofertas adjuntas

**Dependencias** — 7 y 3.

**Salida** — Cada importe extraído puede cotejarse con su ubicación original. Un archivo ambiguo queda pendiente de revisión.

- [x] T043 [US8] Definir en `src/server/` adaptadores por formato con límites de bytes, páginas, celdas, descompresión y tiempo. Rechazar contenido activo y tratar instrucciones incrustadas como datos.
- [x] T044 [US8] Integrar primero Excel estructurado con lectura local en `src/worker/imports/`. Incorporar PDF y fotos por separado, usando extracción externa solo si está habilitada y es necesaria.
- [x] T045 [US8] Mostrar evidencia por hoja, fila o página en `src/renderer/features/purchases/`. Limpiar temporales al terminar, cancelar o fallar. Limitar deduplicación exploratoria a la sesión.

## Etapa 10 · Validación y despliegue progresivo

**Dependencias** — Aplicar a cada entrega habilitada desde el primer piloto.

**Salida** — Publicar solo capacidades que pasen sus controles. Desactivar una conserva formularios, documentos y datos válidos.

- [x] T046 Registrar en `specs/035-asistente-ia/` resultados por perfil, unidad y variante, incluidos intentos de inyección, manipulación de contexto, pérdida de permisos y ausencia de persistencia exploratoria. Repetir la matriz al habilitar nuevas capacidades.
- [x] T047 Evaluar en `specs/035-asistente-ia/` el corpus reservado con proveedor simulado y muestra real controlada. Medir exactitud por campo y acción, aclaraciones, costo y aceptación sin correcciones.
  - [x] Evaluar reglas locales, contrato simulado y muestra de Luna. Registrar precisión, latencia y reserva en [el piloto](piloto.md).
  - [x] Habilitar evaluación voluntaria por propuesta y totales anónimos de aceptación y corrección en Configuración.
  - [x] Medir la aceptación con respuestas de usuarios del piloto. Para este cierre el responsable eligió usar la reserva local. La facturación efectiva queda sin conciliar (Costs devolvió HTTP 403).
- [x] T048 Repetir medición de Caja y restauración sobre copia según `docs/verificacion-multiusuario-local.md`. Verificar cancelación efectiva, saturación, reinicio y proveedor caído.
- [x] T049 Documentar en `docs/documentacion/` permisos, límites, privacidad, configuración, sustitución del modelo y reversión. Validar apagado por módulo antes de ampliar el piloto.
