# Verificación local de Perla · 6 de diciembre de 2026

[Pruebas reproducibles](../tests/integration/local-multiuser.test.ts) · [Referencia técnica](tecnica/README.md)

## Resultado de las 20 pruebas

Se ejecutaron en orden, tres veces desde cero. Pasaron las 60 ejecuciones. Los tiempos en milisegundos incluyen preparación de datos dentro de cada caso. No son latencias individuales de la API.

| Caso | Resultado | Corrida 1 | Corrida 2 | Corrida 3 |
|---|---|---:|---:|---:|
| 01 Sesiones distintas en ambos servidores | Aprobado | 5 | 3 | 6 |
| 02 CSRF de otra sesión | Aprobado | 10 | 8 | 10 |
| 03 Cantidad negativa sin escrituras | Aprobado | 6 | 5 | 5 |
| 04 COT conserva presentación, precio y condiciones | Aprobado | 9 | 7 | 7 |
| 05 Adjudicación parcial COT a ORC y PED | Aprobado | 13 | 11 | 10 |
| 06 ORC repetida del mismo cliente | Aprobado | 7 | 6 | 6 |
| 07 Reserva sin salida física | Aprobado | 15 | 10 | 8 |
| 08 Dos REM parciales completan un PED | Aprobado | 25 | 19 | 20 |
| 09 REM genera deuda sin cobrar | Aprobado | 15 | 11 | 12 |
| 10 Rechazo de pago en despacho y reversión íntegra | Aprobado | 9 | 7 | 8 |
| 11 Cobranza parcial y cancelación del saldo | Aprobado | 23 | 17 | 19 |
| 12 Exceso de entrega sin descontar stock | Aprobado | 10 | 8 | 8 |
| 13 Ocho altas simultáneas sin pérdidas | Aprobado | 21 | 16 | 13 |
| 14 Misma revisión de PED en ocho sesiones | Aprobado | 13 | 11 | 11 |
| 15 Últimas tres unidades disputadas por ocho pedidos | Aprobado | 64 | 55 | 57 |
| 16 Reenvíos simultáneos del mismo REM | Aprobado | 28 | 25 | 21 |
| 17 Ocho cobros distintos sobre la misma deuda | Aprobado | 20 | 29 | 20 |
| 18 Mismo cobro reenviado a ambos servidores | Aprobado | 19 | 22 | 23 |
| 19 Lecturas y escrituras entrelazadas · 160 solicitudes | Aprobado | 136 | 180 | 157 |
| 20 Integridad final, claves externas y conciliación por local | Aprobado | 2 | 3 | 3 |

## Concurrencia y paralelismo

Ocho cuentas independientes, un dueño y siete supervisores, ingresaron por HTTP local. Dos servidores compartieron la sesión mediante la misma clave CSRF y el mismo proceso de datos. Cada corrida usó una base temporal. SQLite serializa escrituras. La prueba 19 mantuvo abierta una transacción de lectura independiente mientras avanzaban las escrituras. El lector conservó su vista inicial y al terminar vio las 40 altas.

- Ocho confirmaciones sobre la misma revisión dejaron una confirmación y siete conflictos.
- Con tres unidades disponibles, ocho pedidos generaron tres ventas y tres remitos distintos. Cinco recibieron falta de stock. El saldo final fue cero.
- Ocho cobros por el total de la misma deuda dejaron un pago y siete conflictos.
- Reenviar ocho veces una misma operación desde la misma sesión conservó un único remito o cobro, según el caso.
- La carga mixta completó 120 consultas y 40 altas. Los controles finales verificaron integridad, claves externas, existencias por ubicación y límites de deuda.

## Otros controles

La suite general aprobó 816 casos, incluidos los 20 nuevos. Dos pruebas opcionales quedaron fuera de esa corrida. Se ejecutó por separado la importación de 25.000 saldos, que pasó sin duplicados. Falta la simulación histórica de activación porque no está disponible la base esperada en `.data/five-month-local/pos.sqlite`.

Se corrigieron dos pruebas desactualizadas. Inicio ahora evalúa la misma agrupación del menú que usa la aplicación. La prueba de importación dejó de aplicar migraciones ya incluidas al abrir la base.

Pasaron TypeScript, ESLint sobre los tres archivos de pruebas modificados y la compilación web. En Chromium local se verificaron ingreso e Inicio con Caja, Productos y Cobranzas a 1366 y 390 píxeles de ancho. No se recorrieron todas las pantallas ni se emitieron facturas reales. La carga local no determina la capacidad máxima de producción.

## Repetir desde la raíz

```sh
npm test -- tests/integration/local-multiuser.test.ts --reporter=verbose
PERLA_OPENING_ADAPTIVE_BENCH=1 npm test -- --maxWorkers=5
npm run typecheck
```
