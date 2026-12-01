# Revisión de especificación — 2026-10-31

Estado de revisión documental, no certificación de software implementado.

- [x] Objetivo orientado a comercios y casos concretos, sin copiar ERP farmacéutico.
- [x] Spec principal separa necesidad de implementación técnica.
- [x] Requisitos FR-01–12 mapeados a módulos y entregas.
- [x] Cada módulo contiene reglas, aceptación, archivos propuestos y tareas.
- [x] Dependencias explícitas; pedido directo no exige presupuesto; reserva y anticipo son opcionales.
- [x] Nuevas funciones apagadas por defecto, control servidor y cierre de pendientes.
- [x] Datos históricos conservados y presentes en informes al desactivar.
- [x] Compra/deuda legacy tiene migración sin dos fuentes de saldo.
- [x] Stock, reservas, señas y ventas tienen efectos diferenciados.
- [x] Modelo justifica cardinalidades y presupuesto de18 tablas sin duplicar maestros.
- [x] Rendimiento tiene perfiles, latencias, límites y protocolo reproducible.
- [x] UX integrada en secciones existentes, sin campos obligatorios de módulos no usados.
- [x] Integraciones y especializaciones futuras separadas del alcance inmediato.
- [x] Rol contador identifica cambio constitucional requerido antes de liberar.
- [x] No se presentan pruebas futuras como ejecutadas ni estimaciones como mediciones.
- [x] No implementación ni cambios de DB/Docker/producción en esta entrega documental.

Para ejecutar, seguir E0–E9 y los checkboxes T0.1–T9.4 dentro de cada módulo. La validación funcional sigue pendiente hasta implementar cada tarea.
