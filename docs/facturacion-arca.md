# Facturar en Perla

[Precios con y sin IVA, alícuotas y circuitos de ARCA](tecnica/arca-iva.md)

En Cobranzas → Facturas de venta → Configurar emisor, cargá el CUIT y el punto de venta para Web Services. Empezá en homologación con la emisión desactivada.

## Vincular el certificado

1. En el servidor, generá una clave privada y la solicitud de certificado siguiendo la [guía de ARCA](https://www.arca.gob.ar/ws/documentacion/certificados.asp). Conservá la clave en el servidor.
2. En pruebas usá WSASS. En producción usá Administración de Certificados Digitales y Administrador de Relaciones. Autorizá el servicio wsfe para el CUIT que factura.
3. Instalá el certificado firmado como cert.pem y su clave como key.pem. Dentro de la carpeta externa de certificados usá una subcarpeta por ambiente y CUIT, por ejemplo homologacion/20123456786/. Restringí la lectura al servicio. Nunca subas la clave al repositorio.
4. En Docker definí PERLA_ARCA_CERTS con la ruta absoluta de la carpeta externa y levantá el servicio con ambos archivos. Conservá también las opciones propias de tu instalación.

```sh
docker compose -f compose.yaml -f compose.arca.yaml up -d perla
```

5. Guardá la configuración y elegí Probar conexión. Verificá el ambiente, el punto y la vigencia. Para emitir, activá la casilla y guardá. Repetí la vinculación con las credenciales de producción cuando corresponda.

## Emitir

En Nueva factura buscá la venta por cliente, número o remito. Revisá receptor e IVA y guardá el borrador. En Revisar y emitir verificá los productos y el total antes de confirmar. En producción se solicita autorización fiscal real. Descargá el PDF autorizado con CAE. Los cobros se registran en Cobranzas.

Si queda pendiente, usá Consultar y reintentar sobre el mismo comprobante. Si ARCA lo rechaza, revisá el motivo antes de preparar otro borrador.
