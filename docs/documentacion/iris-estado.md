# Iris en Perla Web

Iris abre una pizarra con los editores de Perla y un chat. Cada mensaje pasa primero por GPT-6 Luna con la vista actual, los datos necesarios para decidir la acción y hasta 20 consultas recientes. El chat caduca tras 15 minutos de inactividad. Perla ejecuta las acciones con los permisos y las validaciones de cada módulo.

## Qué funciona hoy

| Función | Alcance |
| --- | --- |
| ORC | Carga del cliente, número de OC y productos. Las coincidencias claras se aplican al borrador. Las variantes se eligen por botones. Si falta la cantidad, Iris la pregunta. |
| ORC → PED → remito | El circuito encadenado guarda la ORC, prepara el PED y, cuando se pide emitir el remito, confirma y despacha el PED. Usa el saldo de la ORC y valida stock, origen y crédito con las operaciones de Perla. |
| COT, PED y remitos | Edición en pizarra y acceso a los flujos de origen habilitados. En el módulo de cotizaciones se pueden guardar y retomar borradores privados. |
| Búsquedas y datos | Búsqueda de referencias, informes precargados y consultas temporales sobre ventas. Luna arma filtros para la consulta a medida. Perla usa SQL parametrizado de solo lectura, comprueba el alcance del usuario y limita la salida a 100 grupos. |
| Compras | Comparación de cotizaciones y propuesta por proveedor con stock. El espacio de compras permite importar ofertas desde Excel, PDF y fotos y revisar los renglones detectados. |

En la simulación local se probó con Luna una ORC de Materiales Tandil hasta emitir el remito. Se verificaron ambos renglones guardados y la salida de Movediza. También se verificó que Luna elige entre un informe precargado y una consulta temporal antes de ejecutar.

## Qué falta

1. **Reconocer más formas de pedir un circuito.** Luna elige la herramienta. Las operaciones encadenadas todavía dependen de formatos reconocidos por Perla. Conviene reemplazar esa parte por un plan estructurado y validado que distinga crear, editar, retomar y consultar el estado.
2. **Retomar operaciones interrumpidas.** Si falla un paso después de guardar la ORC o el PED, el usuario puede encontrar los documentos creados. Falta retomar desde el paso pendiente con el mismo identificador y prevenir duplicados al recargar o reintentar.
3. **Ampliar las consultas y el catálogo.** Las consultas a medida se limitan a las métricas y dimensiones de ventas habilitadas. Falta incorporar vistas controladas de compras, existencias y cobranzas, y mejorar las coincidencias con sinónimos propios de cada comercio.
4. **Mejorar los bloqueos de operación.** Mostrar el origen, saldo y crédito antes de emitir cuando haya datos suficientes. Cuando falte algún dato, ofrecer opciones concretas para resolverlo desde la pizarra.
5. **Medir el piloto en Railway.** Falta verificar el entorno desplegado, sus permisos, el presupuesto disponible, la persistencia de SQLite tras redeploy y los circuitos con operadores de cada perfil. La reserva local sirve para controlar el tope. La facturación efectiva se concilia con el proveedor.

[Guía del piloto](asistente-piloto.md) · [Plan y tareas](../../specs/035-asistente-ia/tasks.md) · [Base de simulación y Railway](../railway-base-simulacion.md)
