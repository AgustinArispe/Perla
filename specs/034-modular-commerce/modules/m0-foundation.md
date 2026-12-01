# M0 — Funciones seguras y rendimiento

**Prioridad:** P1, E0. **Objetivo:** crecer sobre activación existente, sin crear framework de plugins. **FR:** 01, 11, 12.

## Spec

- Registro de capacidades con nombre, propósito, dependencias, comandos de escritura/lectura/cierre y default explícito.
- Preservar selección existente; nuevas claves false, incluyendo ausencia de fila. El fallback actual que habilita claves desconocidas no debe habilitar ampliaciones accidentalmente.
- Cambio revisionado y atómico; preview devuelve dependencias y pendientes, sin efectos. Owner/Admin pueden administrar según política vigente; no habilitar rol contador para esto.
- ACTIVE/CLOSING/OFF según contrato. Apagado no purga, ni evita conciliaciones del pasado. Sin tareas automáticas propias al estar apagado.
- Si hay reservas, devoluciones enviadas, crédito no aplicado o facturas sin conciliar: ofrecer CLOSING; sólo OFF al resolver o documentar transferencia soportada. No existe botón de forzar pérdida de saldo.
- Dependencias físicas históricas (lotes/equivalencias) siguen validándose aunque su UI nueva se apague. Configuración y rol se comprueban en servidor y en operación interna.

## Aceptación

1. Agregar clave al registro sin fila DB devuelve apagada; migración no cambia los flags previos.
2. Dos cambios con igual expectedRevision: uno guarda, otro conflicto; no configuración parcial.
3. Off + URL/RPC directo rechaza escritura; histórico permitido sólo por rol.
4. Apagar pedidos con reserva 6 no libera nada, muestra pendiente y permite cerrar pedido sin crear otro.
5. Restore de backup invalida caché y adopta flags restaurados, no los que había en memoria.

## Plan

**Modificar:** `src/shared/features.ts`, `src/domain/features.ts`, `src/worker/features/service.ts`, `src/renderer/navigation.ts`, `src/renderer/features/settings/FeaturesPanel.tsx`, `scripts/benchmark-queries.mjs`. Agregar migración de mode compatible y pruebas `tests/integration/module-lifecycle.test.ts`, `tests/web-e2e/module-lifecycle.spec.ts`; extender `tests/unit/features.test.ts`.

- [ ] T0.1 Capturar baseline aislado, inventario de tablas/vistas/índices, tiempos de Caja y tamaño bundle; extender fixture de benchmark a perfiles A/B y mezcla concurrente. Entrega: informe reproducible, sin tocar DB activa.
- [ ] T0.2 Test de defaults/dependencias/revisión; implementar catálogo declarativo y preview/change transaccionales, mode y allowlist de cierre. Entrega: casos 1–5 pasando con SQLite real y HTTP.
- [ ] T0.3 UI Funciones por necesidad, chips de dependencias y pendientes accionables; navegación/Inicio y query hooks usan mismo catálogo. Playwright verifica apagado, historial y teclado.
- [ ] T0.4 Carga diferida de nuevos módulos y caché de flags por revisión; comprobar cero consultas administrativas al abrir Caja y benchmark bajo exportación. Documentar activación/desactivación.

**Salida:** contrato de capacidades estable para siguientes módulos; sin nuevas tablas. No convertir preferencias de usuario en flags de negocio.
