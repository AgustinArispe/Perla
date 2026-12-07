# Referencia HTTP local — 13 de noviembre de 2026

Medición con Chromium y servidor Fastify en el mismo equipo, contra una base temporal vacía creada por `scripts/web-test-server.mjs`. Se habilitó Compras, se autenticó un usuario administrador y se midieron 100 solicitudes consecutivas por endpoint después de 10 de calentamiento, sin concurrencia. Cada tiempo incluye fetch, servidor y lectura completa de la respuesta; los bytes son del cuerpo descomprimido. No son mediciones del motor SQL por separado.

| GET | p50 | p95 | Cuerpo |
|---|---:|---:|---:|
| `/api/v1/products?limit=50` | 1,9 ms | 2,2 ms | 60 bytes |
| `/api/v1/settings/features` | 1,5 ms | 1,7 ms | 8.949 bytes |
| `/api/v1/terminals` | 1,3 ms | 1,5 ms | 22 bytes |
| `/api/v1/purchases/draft` | 1,9 ms | 2,2 ms | 24 bytes |

En una sesión, tras el calentamiento anterior, se contabilizaron las solicitudes API durante el primer segundo al navegar: Productos 3 (productos, taxonomía, funciones), Compras 1 (borrador), Configuración 4 (funciones, unidades operativas, control y configuración). El resultado depende de la caché y del orden de navegación. No es un conteo de toda la actividad posterior ni confirma ausencia de consultas por fila con datos.

Reproducción, con builds web y API existentes:

```powershell
npx playwright test --config tests/playwright/playwright.http-benchmark.config.ts --reporter=line
```

El servidor usa un directorio temporal y un puerto dedicado; no se conecta a la base del negocio ni a Railway. Esta referencia con base vacía no representa una tienda real, una tablet, red remota ni varias personas a la vez. No hay comparación anterior/posterior y no permite concluir que se cumpla el objetivo de no aumentar más de 10 % la latencia de Caja. Las pruebas SQL con catálogo sintético más grande están en `mediciones-locales-2026-11-13.md`.
