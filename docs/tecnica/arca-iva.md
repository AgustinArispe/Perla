# ARCA e IVA en Perla

[Índice técnico](README.md) · [Configurar el emisor](../facturacion-arca.md)

## Cómo cargar precios

En Productos elegí la alícuota y escribí el neto o el precio final. El último importe editado es la base del cálculo mientras completás la ficha. Si cambiás la tasa, revisá el resultado antes de guardar. Al volver a abrir el artículo se parte del precio final guardado.

| Neto | IVA | Impuesto incluido | Final |
|---:|---:|---:|---:|
| $10.000 | 21 % | $2.100 | $12.100 |
| $10.000 | 10,5 % | $1.050 | $11.050 |

Para obtener el neto de $12.100 al 21 %, dividir por 1,21. Restar el 21 % del final daría un valor incorrecto. Los precios son por unidad o por kilo. En el listado se ve el final destacado y debajo el neto y la tasa.

Las tasas disponibles corresponden a operaciones gravadas. Ante dudas, validar clasificación y vigencia con el responsable contable de la empresa. Dejar pendiente un artículo sin clasificar. La tasa cero gravada, las operaciones exentas y las no gravadas requieren tratamientos diferentes. Perla aún no modela estas dos últimas por renglón. Tampoco deduce impuestos internos del precio calculado.

## Qué viaja y qué queda guardado

- Productos recibe `priceCents` final y `vatRateId`. Omitir la clave conserva la clasificación existente. Enviar `null` la borra. En lectura, si falta el campo, la tasa está pendiente.
- Los códigos WSFE son 3 para 0 %, 9 para 2,5 %, 8 para 5 %, 4 para 10,5 %, 5 para 21 % y 6 para 27 %. El código 5 significa 21 %.
- La [migración 63](../../src/worker/db/migrations/063_product_vat.sql) conserva importes existentes y deja las tasas históricas vacías. Cada venta nueva copia `products.vat_rate_id` a `sale_items.vat_rate_id` al insertar la línea. El momento de referencia es la venta, incluso si proviene de una cotización anterior.
- `fiscal.lines` devuelve la tasa guardada. En facturas A/B se puede corregir antes de guardar el borrador. `rateIds` usa el ID de línea de venta como clave. Si falta, se consulta la copia de la venta. Si ambas faltan, hay que elegir. La corrección afecta al comprobante. La nota de crédito usa la factura original. Los comprobantes C siguen sin discriminar IVA.
- El [cálculo](../../src/shared/vat.ts) agrupa finales después de descuentos por tasa, redondea el neto de cada grupo a centavos y obtiene el impuesto por diferencia. Sumar netos unitarios redondeados puede diferir por centavos. La factura conserva el resultado en `fiscal_invoices.payload.vat`.
- No se recalculan precios históricos, listas, márgenes ni costos. La importación masiva de alícuotas y el desglose en todos los presupuestos, etiquetas y canales de venta quedan pendientes.

## Operaciones empresariales y prioridades

Las obligaciones dependen del emisor, régimen, receptor y operación. Esta revisión distingue las funciones existentes de las ampliaciones propuestas.

| Circuito | Situación y siguiente paso | Referencia oficial |
|---|---|---|
| Autorización de comprobantes | Perla tiene perfil por unidad, certificado, homologación, emisión, consulta, CAE y PDF. Validar cada CUIT y punto en homologación. Ampliar a notas de débito y excepciones fiscales según necesidad. | [Servicios de facturación y manuales](https://www.arca.gob.ar/fe/ayuda/homologacion_externa.asp) |
| Precios al consumidor | Revisar exhibición pública, etiquetas y comprobantes. El neto interno de IVA solo coincide con el precio sin impuestos nacionales cuando no hay otros tributos nacionales a descontar. | [Resolución 4/2025](https://www.argentina.gob.ar/normativa/nacional/resolucion-4-2025-408455/texto) y [Ley 27.743](https://biblioteca.arca.gob.ar/dcp/LEY_C_027743_2024_06_27) |
| Cierre mensual de IVA | Propuesta prioritaria para Gestión. Conciliar por CUIT, período, punto, tipo y número. Separar ventas autorizadas, notas de crédito, compras computables y diferencias con ARCA. Preparar revisión del contador para IVA Simple y F. 2051. La declaración sigue en el Portal IVA. | [RG 5705](https://biblioteca.arca.gob.ar/search/query/norma.aspx?p=t%3ARAG%7Cn%3A5705%7Co%3A9%7Ca%3A2025%7Cf%3A30%2F05%2F2025) |
| Retenciones y percepciones | Incorporar en Cobranzas y pagos el certificado, agente, régimen, fecha, base e importe. Conciliar saldo cancelado, fondos efectivamente recibidos e impuesto a computar. | [Criterios de IVA Simple](https://www.arca.gob.ar/iva/iva-simple/retenciones-percepciones.asp) |
| Factura de crédito electrónica MiPyME | Evaluar aplicabilidad antes de habilitar el circuito. Registrar aceptación, rechazo, cancelación y vencimientos por separado de la FAV común. | [Registro de FCE para emisores](https://serviciosweb.arca.gob.ar/genericos/guiasPasoPaso/VerGuia.aspx?id=301) |

## Verificación antes de operar

Probar un artículo pendiente, dos alícuotas en una venta, descuento, devolución parcial y cambio de tasa posterior. Comparar totales del borrador, respuesta y PDF. Validar numeración y recuperación ante pérdida de respuesta en homologación. Mantener separadas las credenciales y las ventas de prueba. La revisión de documentación pública y las pruebas con un conector simulado no certifican una cuenta real.
