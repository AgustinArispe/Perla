# 3 · Solicitudes y respuestas

[Índice](README.md) · [Siguiente](circuitos.md)

## Cómo usar una ficha de la API

1. Buscar el método y la URL en [Rutas](rutas.md). Hay 246 rutas y 243 operaciones diferentes. Varias URLs pueden ejecutar la misma operación.
2. Leer el **adaptador** de la ruta elegida. `params(r)` toma segmentos como `:id`, `query(r)` toma filtros de la URL y `r.body` toma el cuerpo. Una constante como `kind: 'QUOTE'` la incorpora el servidor. Si el adaptador entrega `null` o `{}`, no hay campos que completar.
3. Leer **Entrada** como el esquema del valor que recibe la operación después de la adaptación. En las importaciones preparadas se muestra el cuerpo web previo al procesamiento del archivo. En fiscal se muestra el contenido de `input`. En Control hay además un validador por acción.
4. Seguir el método enlazado para ver parámetros derivados, permisos y transacción. El [catálogo de retornos](salidas.md) muestra el tipo inferido por TypeScript. Buscar los nombres anidados en [tipos compartidos](tipos.md) y en el archivo del método. Las ramas compartidas pueden listar varios métodos. El que se ejecuta depende de las condiciones de la rama.
5. Los enlaces al pie señalan menciones de la operación y coincidencias literales de ruta. Cuando el panel construye una URL dinámica, buscar la ruta base en `src/renderer/features`.

| Elemento del esquema | Interpretación |
|---|---|
| `properties` y `required` | Claves posibles y claves que deben estar presentes, por nivel |
| `type: null` o una variante nula | Se admite enviar explícitamente `null`. Omitir la clave es otra decisión. |
| `default` | Valor aplicado si falta el campo |
| `items` y `minItems` | Estructura de cada renglón y cantidad mínima |
| `enum`, `const`, `anyOf`, `oneOf` | Valores o formas alternativas |
| `additionalProperties: false` | El objeto rechaza claves extra |
| `{}` como esquema de una propiedad | La representación estática no restringe el valor. Revisar la validación posterior. |

La referencia JSON describe estructura. El recorte de espacios, las conversiones, las reglas entre campos y las condiciones sobre filas existentes se verifican en [Zod](validadores.md) y en el servicio. Un retorno `unknown` o `any` carece de detalle estático. Para esos casos revisar la proyección SELECT, sus alias y el objeto construido en el método.

## Transporte web

- `POST /api/v1/auth/login` recibe `username` y `password`. Establece una cookie y entrega `user` y `csrfToken` dentro de `value`. `GET /api/v1/auth/session` recupera el estado. `POST /api/v1/auth/terminal` selecciona `terminalId`.
- Conservar la cookie. En POST, PUT y DELETE enviar el origen configurado y, salvo login, `x-csrf-token`. La regla también aplica a lecturas implementadas mediante POST. El host se valida. No registrar contraseñas, cookies, tokens ni claves fiscales.
- GET usa parámetros de ruta y filtros habilitados. El servidor rechaza cuerpos con campos en GET y parámetros de consulta en los otros métodos. El helper convierte `limit` y `offset` en números y procesa `activeOnly` e `includeInactive`. Conservar el tipo literal cuando el contrato pide `"1"`.
- Para JSON usar `Content-Type: application/json`. El resultado habitual es `{ok:true,value:…}` o `{ok:false,error:{code,message,retryable}}`. Revisar HTTP y `ok`. Un resultado vacío puede carecer de `value`.
- En IPC se envía la operación con su payload al puente de escritorio. Consultar el [contrato expuesto](../../src/shared/contracts.ts) antes de asumir que una función web también está disponible por IPC.

## Excepciones

| Familia | Entrada y resultado |
|---|---|
| Fiscal | POST con `{"input":…}`. `lines` recibe ID de origen. `issue` y `pdf` reciben ID fiscal. `pdf` devuelve `name` y `base64` en JSON. |
| Control | `{area,action,input}`. Consultar [validación por área](control.md) y [servicio de Control](../../src/worker/control/service.ts). Los alias de importación pueden fijar área y acción. |
| Exportaciones | `exports.preview` devuelve JSON. `exports.excel` y descargas GET de `exports.*` devuelven archivos. Leer `Content-Disposition` y tipo MIME. Los errores pueden seguir siendo JSON. |
| Importaciones | Productos recibe texto y nombre. XLSX y saldos iniciales reciben `contentBase64` y `mapping`. El base64 debe tener longitud múltiplo de cuatro. La previsualización y la confirmación son operaciones distintas. |
| Copias | La carga usa bytes, la descarga devuelve un archivo. La restauración requiere previsualización vinculada al usuario y contraseña actual. Revisar [protocolo de copias](../documentacion/00-e-soporte.md). |

## Concurrencia y reintentos

Leer el detalle para obtener la revisión actual. Mandar `expectedRevision` donde se pida. Ante conflicto, recargar y reconciliar con el operador. Generar una `operationKey` por intención de negocio y conservarla junto al mismo cuerpo si se pierde la respuesta. Un timeout del RPC puede ocurrir mientras sigue el trabajo. Consultar el estado antes de repetir, especialmente si el comando carece de clave o se comunicó con un servicio externo.

Una respuesta 403 puede venir del origen, CSRF, rol o ubicación. Una respuesta 409 requiere leer el código de negocio. Ante saturación, esperar y comprobar si la operación llegó a registrarse. Nunca resolver un conflicto editando saldos, revisiones o estados a mano.
