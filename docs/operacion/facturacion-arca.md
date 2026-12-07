# Conectar un emisor a ARCA

Perla Web (Docker) factura ventas locales de mercadería en pesos. En **Administración → Configuración fiscal**, el jefe carga el CUIT, la razón social, el domicilio, la condición de IVA, ingresos brutos, el inicio de actividades y el punto de venta. La configuración corresponde a la unidad de negocio activa. Perla prepara facturas ordinarias A, B y C y notas de crédito por devoluciones de ventas facturadas. Para prestaciones, exportaciones, FCE, clases con leyenda, percepciones o impuestos internos se requiere otro circuito fiscal.

## Preparación con el cliente

1. Confirmá con el responsable fiscal la clase de comprobante habilitada y las alícuotas de los productos. El precio de venta de Perla es el precio final con IVA incluido.
2. Usá un punto de venta de factura electrónica por web services dedicado a Perla. El titular o su representante gestiona el certificado y la autorización para el servicio **Facturación Electrónica (wsfe)**. Para pruebas utilizá WSASS. Producción requiere un certificado y una autorización propios. Consultá [WSAA](https://www.arca.gob.ar/ws/documentacion/wsaa.asp) y la [documentación de factura electrónica](https://www.arca.gob.ar/ws/documentacion/ws-factura-electronica.asp).
3. Generá la clave privada RSA y la solicitud CSR en un directorio privado fuera del proyecto. En un directorio nuevo y vacío, reemplazá CUIT por los once dígitos y EMPRESA por la razón social.

   ```sh
   umask 077
   openssl genrsa -out key.pem 3072
   openssl req -new -sha256 -key key.pem -out solicitud.csr \
     -subj "/C=AR/O=EMPRESA/CN=Perla/serialNumber=CUIT CUIT"
   ```

   En `serialNumber` conservá la primera palabra CUIT y reemplazá la segunda por el número. Entregá a ARCA únicamente la solicitud CSR. Guardá el certificado emitido como `cert.pem`.

4. En el servidor organizá la carpeta externa como `homologacion/<cuit>/cert.pem` y `homologacion/<cuit>/key.pem`. Para producción utilizá `produccion/<cuit>/`. Permití la lectura al usuario `node` del contenedor (UID 1000) y restringí el acceso a la clave. La contraseña fiscal del cliente se utiliza en el portal de ARCA.
5. Para la instalación local, definí `PERLA_ARCA_CERTS` con la ruta absoluta de la carpeta externa y ejecutá:

   ```sh
   docker compose -f compose.yaml -f compose.arca.yaml up -d --build --wait perla
   ```

   En el despliegue de producción montá la misma carpeta en el servicio `api`, destino `/run/perla-arca`, en modo de solo lectura. El contenedor guarda el ticket temporal WSAA en `/data/arca-tickets`. Conservá una copia privada de los certificados separada del respaldo de la base.

## Prueba antes de emitir

Guardá el emisor en homologación y pulsá **Probar conexión**. La prueba autentica al emisor y consulta la numeración del punto. Habilitá emisión en homologación, abrí **Cobranzas → Facturas de venta**, seleccioná una venta y revisá el PDF del borrador. Solicitá el CAE y verificá los datos del PDF autorizado. Repetí la prueba con una devolución parcial. Para emitir con validez fiscal, cargá las credenciales de producción, verificá el punto, probá la conexión y activá ese ambiente.

Si se pierde la respuesta, abrí el comprobante pendiente y elegí **Consultar y reintentar**. Perla consulta el número reservado antes de volver a solicitar el CAE. Si ARCA informa datos distintos, verificá el punto de venta y su numeración. Nunca borres el registro pendiente para forzar un reintento.
