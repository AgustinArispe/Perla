# Contratos P-Z

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Cómo leer las entradas y respuestas](contratos.md) · [Buscar ruta](rutas.md)

<a id="periodlocks-close"></a>

## periodLocks.close

`POST /api/v1/period-locks/close` · [Adaptador](../../src/server/app.ts#L684)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "through": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "through",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PeriodLockService.close](salidas.md#src-worker-accounts-period-locks-ts-1238) · [Tipos de retorno](salidas.md)

[shared/requests.ts:258](../../src/shared/requests.ts#L258) · [worker/application.ts:710](../../src/worker/application.ts#L710) · [renderer/features/funds/PeriodLockPanel.tsx:30](../../src/renderer/features/funds/PeriodLockPanel.tsx#L30)

<a id="periodlocks-reopen"></a>

## periodLocks.reopen

`POST /api/v1/period-locks/reopen` · [Adaptador](../../src/server/app.ts#L685)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "expectedRevision",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PeriodLockService.reopen](salidas.md#src-worker-accounts-period-locks-ts-2155) · [Tipos de retorno](salidas.md)

[shared/requests.ts:259](../../src/shared/requests.ts#L259) · [worker/application.ts:715](../../src/worker/application.ts#L715) · [worker/features/service.ts:561](../../src/worker/features/service.ts#L561) · [renderer/features/funds/PeriodLockPanel.tsx:30](../../src/renderer/features/funds/PeriodLockPanel.tsx#L30)

<a id="periodlocks-status"></a>

## periodLocks.status

`POST /api/v1/period-locks/status` · [Adaptador](../../src/server/app.ts#L683)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PeriodLockService.status](salidas.md#src-worker-accounts-period-locks-ts-793) · [Tipos de retorno](salidas.md)

[shared/requests.ts:257](../../src/shared/requests.ts#L257) · [worker/application.ts:708](../../src/worker/application.ts#L708) · [worker/features/service.ts:561](../../src/worker/features/service.ts#L561) · [renderer/features/funds/PeriodLockPanel.tsx:22](../../src/renderer/features/funds/PeriodLockPanel.tsx#L22)

<a id="preparedorders-bynumber"></a>

## preparedOrders.byNumber

`GET /api/v1/prepared-orders/by-number/:number` · [Adaptador](../../src/server/app.ts#L617)
```ts
(r) => ({
    number: Number(params(r).number),
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "number": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "number"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PreparedOrderService.byNumber](salidas.md#src-worker-prepared-orders-service-ts-3147) · [Tipos de retorno](salidas.md)

[shared/requests.ts:395](../../src/shared/requests.ts#L395) · [worker/application.ts:989](../../src/worker/application.ts#L989)

<a id="preparedorders-cancel"></a>

## preparedOrders.cancel

`POST /api/v1/prepared-orders/cancel` · [Adaptador](../../src/server/app.ts#L621)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "orderId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "orderId",
    "expectedRevision",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PreparedOrderService.cancel](salidas.md#src-worker-prepared-orders-service-ts-9381) · [Tipos de retorno](salidas.md)

[shared/requests.ts:396](../../src/shared/requests.ts#L396) · [worker/application.ts:994](../../src/worker/application.ts#L994) · [renderer/web-client.ts:229](../../src/renderer/web-client.ts#L229)

<a id="preparedorders-create"></a>

## preparedOrders.create

`POST /api/v1/prepared-orders` · [Adaptador](../../src/server/app.ts#L620)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "customerName": {
      "type": "string",
      "minLength": 2,
      "maxLength": 160
    },
    "note": {
      "default": "",
      "type": "string",
      "maxLength": 1000
    },
    "body": {
      "type": "object",
      "properties": {
        "checkoutKey": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "lines": {
          "maxItems": 200,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "lineId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "productId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "quantityBase": {
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000000
              },
              "expectedProductRevision": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9007199254740991
              },
              "expectedPriceCents": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9999999999
              },
              "presentation": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                  },
                  "expectedRevision": {
                    "type": "integer",
                    "exclusiveMinimum": 0,
                    "maximum": 9007199254740991
                  },
                  "count": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 1000000000
                  }
                },
                "required": [
                  "id",
                  "expectedRevision",
                  "count"
                ],
                "additionalProperties": false
              },
              "nameSnapshot": {
                "type": "string",
                "minLength": 2,
                "maxLength": 140
              },
              "unitSnapshot": {
                "type": "string",
                "enum": [
                  "UNIT",
                  "KG"
                ]
              }
            },
            "required": [
              "lineId",
              "productId",
              "quantityBase",
              "expectedProductRevision",
              "expectedPriceCents"
            ],
            "additionalProperties": false
          }
        },
        "discount": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "type": {
                  "type": "string",
                  "const": "NONE"
                }
              },
              "required": [
                "type"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "type": "string",
                  "const": "PERCENT"
                },
                "basisPoints": {
                  "type": "integer",
                  "minimum": 0,
                  "maximum": 10000
                }
              },
              "required": [
                "type",
                "basisPoints"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "type": {
                  "type": "string",
                  "const": "FIXED"
                },
                "amountCents": {
                  "type": "integer",
                  "minimum": 0,
                  "maximum": 9999999999
                }
              },
              "required": [
                "type",
                "amountCents"
              ],
              "additionalProperties": false
            }
          ]
        }
      },
      "required": [
        "checkoutKey",
        "lines",
        "discount"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "operationKey",
    "customerName",
    "body"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PreparedOrderService.create](salidas.md#src-worker-prepared-orders-service-ts-4099) · [Tipos de retorno](salidas.md)

[shared/requests.ts:391](../../src/shared/requests.ts#L391) · [worker/application.ts:979](../../src/worker/application.ts#L979) · [renderer/web-client.ts:227](../../src/renderer/web-client.ts#L227)

<a id="preparedorders-list"></a>

## preparedOrders.list

`GET /api/v1/prepared-orders` · [Adaptador](../../src/server/app.ts#L610)
```ts
(r) => {
    const input = query(r);
    return {
      ...input,
      ...(Object.hasOwn(input, 'number') ? { number: Number(input.number) } : {}),
    };
  }
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "READY",
        "PAID",
        "CANCELLED"
      ]
    },
    "number": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "limit": {
      "default": 30,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "offset": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PreparedOrderService.list](salidas.md#src-worker-prepared-orders-service-ts-3411) · [Tipos de retorno](salidas.md)

[shared/requests.ts:394](../../src/shared/requests.ts#L394) · [worker/application.ts:984](../../src/worker/application.ts#L984) · [renderer/web-client.ts:227](../../src/renderer/web-client.ts#L227)

<a id="presentations-list"></a>

## presentations.list

`POST /api/v1/presentations/list` · [Adaptador](../../src/server/app.ts#L783)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "after": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string",
          "maxLength": 100
        },
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        }
      },
      "required": [
        "name",
        "id"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "productId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PresentationService.list](salidas.md#src-worker-products-presentations-ts-1150) · [Tipos de retorno](salidas.md)

[shared/requests.ts:145](../../src/shared/requests.ts#L145) · [worker/application.ts:847](../../src/worker/application.ts#L847) · [renderer/features/products/PresentationsManager.tsx:15](../../src/renderer/features/products/PresentationsManager.tsx#L15) · [renderer/features/products/PriceListsManager.tsx:61](../../src/renderer/features/products/PriceListsManager.tsx#L61)

<a id="presentations-save"></a>

## presentations.save

`POST /api/v1/presentations/save` · [Adaptador](../../src/server/app.ts#L784)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "name": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    },
    "barcode": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 64,
          "pattern": "^[\\p{L}\\p{N}._/-]+$"
        },
        {
          "type": "null"
        }
      ]
    },
    "factorBase": {
      "type": "integer",
      "minimum": 1,
      "maximum": 1000000000
    },
    "priceCents": {
      "anyOf": [
        {
          "type": "integer",
          "minimum": 1,
          "maximum": 9999999999
        },
        {
          "type": "null"
        }
      ]
    },
    "active": {
      "type": "boolean"
    }
  },
  "required": [
    "productId",
    "name",
    "barcode",
    "factorBase",
    "priceCents",
    "active"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PresentationService.save](salidas.md#src-worker-products-presentations-ts-1870) · [Tipos de retorno](salidas.md)

[shared/requests.ts:149](../../src/shared/requests.ts#L149) · [worker/application.ts:859](../../src/worker/application.ts#L859) · [worker/products/presentations.ts:106](../../src/worker/products/presentations.ts#L106) · [renderer/features/products/PresentationsManager.tsx:19](../../src/renderer/features/products/PresentationsManager.tsx#L19)

<a id="pricelists-assign"></a>

## priceLists.assign

`POST /api/v1/price-lists/assign` · [Adaptador](../../src/server/app.ts#L788)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "customerId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "listId": {
      "anyOf": [
        {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        {
          "type": "null"
        }
      ]
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "customerId",
    "listId",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PriceListService.assignToCustomer](salidas.md#src-worker-pricing-price-lists-ts-6054) · [Tipos de retorno](salidas.md)

[shared/requests.ts:156](../../src/shared/requests.ts#L156) · [worker/application.ts:907](../../src/worker/application.ts#L907) · [worker/pricing/price-lists.ts:177](../../src/worker/pricing/price-lists.ts#L177) · [renderer/features/products/PriceListsManager.tsx:128](../../src/renderer/features/products/PriceListsManager.tsx#L128)

<a id="pricelists-detail"></a>

## priceLists.detail

`POST /api/v1/price-lists/detail` · [Adaptador](../../src/server/app.ts#L786)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "afterId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "id"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PriceListService.detail](salidas.md#src-worker-pricing-price-lists-ts-4326) · [Tipos de retorno](salidas.md)

[shared/requests.ts:154](../../src/shared/requests.ts#L154) · [worker/application.ts:886](../../src/worker/application.ts#L886) · [renderer/features/products/PriceListsManager.tsx:87](../../src/renderer/features/products/PriceListsManager.tsx#L87)

<a id="pricelists-list"></a>

## priceLists.list

`POST /api/v1/price-lists/list` · [Adaptador](../../src/server/app.ts#L785)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "limit": {
      "default": 50,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "after": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string",
          "maxLength": 100
        },
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        }
      },
      "required": [
        "name",
        "id"
      ],
      "additionalProperties": false
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PriceListService.list](salidas.md#src-worker-pricing-price-lists-ts-2869) · [Tipos de retorno](salidas.md)

[shared/requests.ts:150](../../src/shared/requests.ts#L150) · [worker/application.ts:872](../../src/worker/application.ts#L872) · [renderer/features/products/PriceListsManager.tsx:42](../../src/renderer/features/products/PriceListsManager.tsx#L42)

<a id="pricelists-save"></a>

## priceLists.save

`POST /api/v1/price-lists/save` · [Adaptador](../../src/server/app.ts#L787)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "anyOf": [
    {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "expectedRevision": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "name": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "active": {
          "type": "boolean"
        },
        "validFrom": {
          "anyOf": [
            {
              "type": "string",
              "format": "date",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "validUntil": {
          "anyOf": [
            {
              "type": "string",
              "format": "date",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "allowPromotion": {
          "type": "boolean"
        },
        "items": {
          "maxItems": 10000,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "productId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "presentationId": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "uuid",
                    "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "priceCents": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9999999999
              }
            },
            "required": [
              "productId",
              "presentationId",
              "priceCents"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "name",
        "active",
        "validFrom",
        "validUntil",
        "allowPromotion",
        "items"
      ],
      "additionalProperties": false
    },
    {
      "type": "object",
      "properties": {
        "mode": {
          "default": "PATCH",
          "type": "string",
          "const": "PATCH"
        },
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "expectedRevision": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "name": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "active": {
          "type": "boolean"
        },
        "validFrom": {
          "anyOf": [
            {
              "type": "string",
              "format": "date",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "validUntil": {
          "anyOf": [
            {
              "type": "string",
              "format": "date",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "allowPromotion": {
          "type": "boolean"
        },
        "upsert": {
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "productId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "presentationId": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "uuid",
                    "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "priceCents": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9999999999
              }
            },
            "required": [
              "productId",
              "presentationId",
              "priceCents"
            ],
            "additionalProperties": false
          }
        },
        "remove": {
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        }
      },
      "required": [
        "id",
        "expectedRevision",
        "name",
        "active",
        "validFrom",
        "validUntil",
        "allowPromotion",
        "upsert",
        "remove"
      ],
      "additionalProperties": false
    }
  ]
}
```

[shared/requests.ts:155](../../src/shared/requests.ts#L155) · [worker/application.ts:896](../../src/worker/application.ts#L896) · [worker/pricing/price-lists.ts:236](../../src/worker/pricing/price-lists.ts#L236) · [renderer/features/products/PriceListsManager.tsx:171](../../src/renderer/features/products/PriceListsManager.tsx#L171)

<a id="pricing-confirm"></a>

## pricing.confirm

`POST /api/v1/pricing/confirm` · [Adaptador](../../src/server/app.ts#L584)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "previewToken": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "previewToken",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PriceChangeService.confirm](salidas.md#src-worker-pricing-service-ts-2053) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:35](../../src/renderer/features/audit/operation-labels.ts#L35) · [shared/requests.ts:357](../../src/shared/requests.ts#L357) · [worker/application.ts:1100](../../src/worker/application.ts#L1100) · [renderer/web-client.ts:173](../../src/renderer/web-client.ts#L173)

<a id="pricing-preview"></a>

## pricing.preview

`POST /api/v1/pricing/preview` · [Adaptador](../../src/server/app.ts#L583)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productIds": {
      "minItems": 1,
      "maxItems": 1000,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    },
    "change": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "PERCENT"
            },
            "basisPoints": {
              "type": "integer",
              "minimum": -9900,
              "maximum": 100000
            }
          },
          "required": [
            "type",
            "basisPoints"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "FIXED"
            },
            "priceCents": {
              "type": "integer",
              "minimum": 1,
              "maximum": 9999999999
            }
          },
          "required": [
            "type",
            "priceCents"
          ],
          "additionalProperties": false
        }
      ]
    }
  },
  "required": [
    "productIds",
    "change"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PriceChangeService.preview](salidas.md#src-worker-pricing-service-ts-721) · [Tipos de retorno](salidas.md)

[shared/requests.ts:356](../../src/shared/requests.ts#L356) · [worker/application.ts:1098](../../src/worker/application.ts#L1098) · [renderer/web-client.ts:172](../../src/renderer/web-client.ts#L172)

<a id="products-applyimport"></a>

## products.applyImport

`POST /api/v1/products/import/apply` · [Adaptador](../../src/server/app.ts#L582)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "previewToken": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "confirmPriceChanges": {
      "type": "boolean"
    },
    "confirmStockCounts": {
      "type": "boolean"
    }
  },
  "required": [
    "previewToken",
    "operationKey",
    "confirmPriceChanges"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogImporter.apply](salidas.md#src-worker-products-import-ts-9113) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:65](../../src/renderer/features/audit/operation-labels.ts#L65) · [shared/requests.ts:355](../../src/shared/requests.ts#L355) · [worker/application.ts:1096](../../src/worker/application.ts#L1096) · [renderer/web-client.ts:169](../../src/renderer/web-client.ts#L169)

<a id="products-createlabel"></a>

## products.createLabel

`POST /api/v1/products/labels` · [Adaptador](../../src/server/app.ts#L579)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "productId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogRepository.createLabel](salidas.md#src-worker-products-repository-ts-6256) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:66](../../src/renderer/features/audit/operation-labels.ts#L66) · [shared/requests.ts:352](../../src/shared/requests.ts#L352) · [worker/application.ts:1092](../../src/worker/application.ts#L1092) · [renderer/web-client.ts:158](../../src/renderer/web-client.ts#L158)

<a id="products-findbybarcode"></a>

## products.findByBarcode

`GET /api/v1/barcodes/:barcode` · [Adaptador](../../src/server/app.ts#L574)
```ts
(r) => ({
    barcode: params(r).barcode,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "barcode": {
      "type": "string",
      "minLength": 1,
      "maxLength": 64
    }
  },
  "required": [
    "barcode"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogRepository.findByBarcode](salidas.md#src-worker-products-repository-ts-3938) · [Tipos de retorno](salidas.md)

[shared/requests.ts:347](../../src/shared/requests.ts#L347) · [worker/application.ts:1084](../../src/worker/application.ts#L1084)

<a id="products-get"></a>

## products.get

`GET /api/v1/products/:id` · [Adaptador](../../src/server/app.ts#L569)
```ts
(r) => ({ productId: params(r).id })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "productId"
  ],
  "additionalProperties": false
}
```

[server/excel.ts:777](../../src/server/excel.ts#L777) · [server/runtime.ts:293](../../src/server/runtime.ts#L293) · [shared/requests.ts:339](../../src/shared/requests.ts#L339) · [worker/application.ts:1033](../../src/worker/application.ts#L1033) · [worker/imports/session-fair-scheduler.ts:5](../../src/worker/imports/session-fair-scheduler.ts#L5)

<a id="products-labels"></a>

## products.labels

`GET /api/v1/products/labels` · [Adaptador](../../src/server/app.ts#L578)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "PENDING",
        "PRINTED"
      ]
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogRepository.labels](salidas.md#src-worker-products-repository-ts-5381) · [Tipos de retorno](salidas.md)

[shared/requests.ts:351](../../src/shared/requests.ts#L351) · [worker/application.ts:1090](../../src/worker/application.ts#L1090) · [renderer/web-client.ts:158](../../src/renderer/web-client.ts#L158)

<a id="products-marklabelprinted"></a>

## products.markLabelPrinted

`POST /api/v1/products/labels/printed` · [Adaptador](../../src/server/app.ts#L580)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "labelId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "labelId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogRepository.markLabelPrinted](salidas.md#src-worker-products-repository-ts-7031) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:67](../../src/renderer/features/audit/operation-labels.ts#L67) · [shared/requests.ts:353](../../src/shared/requests.ts#L353) · [worker/application.ts:1094](../../src/worker/application.ts#L1094) · [renderer/web-client.ts:159](../../src/renderer/web-client.ts#L159)

<a id="products-proposeinternalbarcode"></a>

## products.proposeInternalBarcode

`POST /api/v1/products/internal-barcode` · [Adaptador](../../src/server/app.ts#L577)
```ts
() => null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "null"
}
```

[shared/requests.ts:350](../../src/shared/requests.ts#L350) · [worker/application.ts:1088](../../src/worker/application.ts#L1088) · [renderer/web-client.ts:156](../../src/renderer/web-client.ts#L156)

<a id="products-save"></a>

## products.save

`POST /api/v1/products` · [Adaptador](../../src/server/app.ts#L568)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "sku": {
      "type": "string",
      "minLength": 1,
      "maxLength": 64,
      "pattern": "^[\\p{L}\\p{N}._/-]+$"
    },
    "barcode": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 64,
          "pattern": "^[\\p{L}\\p{N}._/-]+$"
        },
        {
          "type": "null"
        }
      ]
    },
    "internalBarcode": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 64,
          "pattern": "^[\\p{L}\\p{N}._/-]+$"
        },
        {
          "type": "null"
        }
      ]
    },
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 140
    },
    "category": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 80
        },
        {
          "type": "null"
        }
      ]
    },
    "categoryId": {
      "anyOf": [
        {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        {
          "type": "null"
        }
      ]
    },
    "brand": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 80
        },
        {
          "type": "null"
        }
      ]
    },
    "brandId": {
      "anyOf": [
        {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        {
          "type": "null"
        }
      ]
    },
    "saleUnit": {
      "type": "string",
      "enum": [
        "UNIT",
        "KG"
      ]
    },
    "vatRateId": {
      "anyOf": [
        {
          "anyOf": [
            {
              "type": "number",
              "const": 3
            },
            {
              "type": "number",
              "const": 4
            },
            {
              "type": "number",
              "const": 5
            },
            {
              "type": "number",
              "const": 6
            },
            {
              "type": "number",
              "const": 8
            },
            {
              "type": "number",
              "const": 9
            }
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "priceCents": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9999999999
    },
    "active": {
      "type": "boolean"
    },
    "trackStock": {
      "type": "boolean"
    },
    "minStockBase": {
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000000
    },
    "id": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "generateInternalBarcode": {
      "type": "boolean"
    }
  },
  "required": [
    "sku",
    "barcode",
    "name",
    "category",
    "saleUnit",
    "priceCents",
    "active",
    "trackStock",
    "minStockBase"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogRepository.save](salidas.md#src-worker-products-repository-ts-11415) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:12](../../src/renderer/features/audit/operation-labels.ts#L12) · [shared/requests.ts:340](../../src/shared/requests.ts#L340) · [worker/application.ts:1053](../../src/worker/application.ts#L1053) · [worker/control/workspace.ts:18](../../src/worker/control/workspace.ts#L18) · [renderer/web-client.ts:150](../../src/renderer/web-client.ts#L150)

<a id="products-savebrand"></a>

## products.saveBrand

`POST /api/v1/products/brands` · [Adaptador](../../src/server/app.ts#L573)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 80
    },
    "active": {
      "type": "boolean"
    }
  },
  "required": [
    "name",
    "active"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogRepository.saveTaxonomy](salidas.md#src-worker-products-repository-ts-8200) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:64](../../src/renderer/features/audit/operation-labels.ts#L64) · [shared/requests.ts:346](../../src/shared/requests.ts#L346) · [worker/application.ts:1082](../../src/worker/application.ts#L1082) · [renderer/web-client.ts:154](../../src/renderer/web-client.ts#L154)

<a id="products-savecategory"></a>

## products.saveCategory

`POST /api/v1/products/categories` · [Adaptador](../../src/server/app.ts#L572)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 80
    },
    "active": {
      "type": "boolean"
    }
  },
  "required": [
    "name",
    "active"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogRepository.saveTaxonomy](salidas.md#src-worker-products-repository-ts-8200) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:63](../../src/renderer/features/audit/operation-labels.ts#L63) · [shared/requests.ts:345](../../src/shared/requests.ts#L345) · [worker/application.ts:1080](../../src/worker/application.ts#L1080) · [renderer/web-client.ts:153](../../src/renderer/web-client.ts#L153)

<a id="products-search"></a>

## products.search

`GET /api/v1/products` · [Adaptador](../../src/server/app.ts#L562)
```ts
(r) => ({
    query: '',
    activeOnly: false,
    limit: 50,
    ...query(r),
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "saleUnit": {
      "type": "string",
      "enum": [
        "UNIT",
        "KG"
      ]
    },
    "query": {
      "type": "string",
      "maxLength": 120
    },
    "activeOnly": {
      "type": "boolean"
    },
    "status": {
      "default": "ALL",
      "type": "string",
      "enum": [
        "ALL",
        "ACTIVE",
        "INACTIVE"
      ]
    },
    "categoryId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "brandId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 1000
    }
  },
  "required": [
    "query",
    "activeOnly",
    "limit"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogRepository.search](salidas.md#src-worker-products-repository-ts-20082) · [Tipos de retorno](salidas.md)

[server/excel.ts:247](../../src/server/excel.ts#L247) · [shared/requests.ts:338](../../src/shared/requests.ts#L338) · [worker/application.ts:1047](../../src/worker/application.ts#L1047) · [worker/imports/session-fair-scheduler.ts:5](../../src/worker/imports/session-fair-scheduler.ts#L5) · [renderer/web-client.ts:150](../../src/renderer/web-client.ts#L150)

<a id="products-setactive"></a>

## products.setActive

`POST /api/v1/products/active` · [Adaptador](../../src/server/app.ts#L570)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "active": {
      "type": "boolean"
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "productId",
    "active",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogRepository.setActive](salidas.md#src-worker-products-repository-ts-19395) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:13](../../src/renderer/features/audit/operation-labels.ts#L13) · [shared/requests.ts:341](../../src/shared/requests.ts#L341) · [worker/application.ts:1069](../../src/worker/application.ts#L1069) · [renderer/web-client.ts:151](../../src/renderer/web-client.ts#L151)

<a id="products-taxonomy"></a>

## products.taxonomy

`GET /api/v1/products/taxonomy` · [Adaptador](../../src/server/app.ts#L571)
```ts
(r) => query(r)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "includeInactive": {
      "default": false,
      "type": "boolean"
    }
  },
  "additionalProperties": false
}
```

[shared/requests.ts:342](../../src/shared/requests.ts#L342) · [worker/application.ts:1071](../../src/worker/application.ts#L1071) · [renderer/web-client.ts:152](../../src/renderer/web-client.ts#L152)

<a id="promotions-get"></a>

## promotions.get

`GET /api/v1/promotions/:id` · [Adaptador](../../src/server/app.ts#L586)
```ts
(r) => ({ promotionId: params(r).id })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "promotionId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "promotionId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PromotionService.get](salidas.md#src-worker-promotions-service-ts-3824) · [Tipos de retorno](salidas.md)

[shared/requests.ts:359](../../src/shared/requests.ts#L359) · [worker/application.ts:1104](../../src/worker/application.ts#L1104)

<a id="promotions-list"></a>

## promotions.list

`GET /api/v1/promotions` · [Adaptador](../../src/server/app.ts#L585)
```ts
() => null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "null"
}
```

Métodos y retornos de la rama · [PromotionService.list](salidas.md#src-worker-promotions-service-ts-5074) · [Tipos de retorno](salidas.md)

[server/excel.ts:462](../../src/server/excel.ts#L462) · [shared/requests.ts:358](../../src/shared/requests.ts#L358) · [worker/application.ts:1102](../../src/worker/application.ts#L1102) · [worker/control/workspace.ts:25](../../src/worker/control/workspace.ts#L25) · [renderer/web-client.ts:178](../../src/renderer/web-client.ts#L178)

<a id="promotions-save"></a>

## promotions.save

`POST /api/v1/promotions` · [Adaptador](../../src/server/app.ts#L587)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "oneOf": [
    {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "expectedRevision": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "name": {
          "type": "string",
          "minLength": 2,
          "maxLength": 100
        },
        "status": {
          "type": "string",
          "enum": [
            "DRAFT",
            "ACTIVE",
            "PAUSED"
          ]
        },
        "priority": {
          "default": 10,
          "type": "integer",
          "minimum": 0,
          "maximum": 100
        },
        "startsAt": {
          "anyOf": [
            {
              "type": "string",
              "format": "date-time",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "endsAt": {
          "anyOf": [
            {
              "type": "string",
              "format": "date-time",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "productIds": {
          "default": [],
          "maxItems": 1000,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "categoryIds": {
          "default": [],
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "brandIds": {
          "default": [],
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "type": {
          "type": "string",
          "const": "PERCENT"
        },
        "basisPoints": {
          "type": "integer",
          "minimum": 1,
          "maximum": 10000
        }
      },
      "required": [
        "name",
        "status",
        "startsAt",
        "endsAt",
        "type",
        "basisPoints"
      ],
      "additionalProperties": false
    },
    {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "expectedRevision": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "name": {
          "type": "string",
          "minLength": 2,
          "maxLength": 100
        },
        "status": {
          "type": "string",
          "enum": [
            "DRAFT",
            "ACTIVE",
            "PAUSED"
          ]
        },
        "priority": {
          "default": 10,
          "type": "integer",
          "minimum": 0,
          "maximum": 100
        },
        "startsAt": {
          "anyOf": [
            {
              "type": "string",
              "format": "date-time",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "endsAt": {
          "anyOf": [
            {
              "type": "string",
              "format": "date-time",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "productIds": {
          "default": [],
          "maxItems": 1000,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "categoryIds": {
          "default": [],
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "brandIds": {
          "default": [],
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "type": {
          "type": "string",
          "const": "X_FOR_Y"
        },
        "buyQuantity": {
          "type": "integer",
          "minimum": 2,
          "maximum": 100
        },
        "payQuantity": {
          "type": "integer",
          "minimum": 1,
          "maximum": 99
        },
        "appliesToPresentations": {
          "type": "boolean"
        }
      },
      "required": [
        "name",
        "status",
        "startsAt",
        "endsAt",
        "type",
        "buyQuantity",
        "payQuantity"
      ],
      "additionalProperties": false
    },
    {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "expectedRevision": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "name": {
          "type": "string",
          "minLength": 2,
          "maxLength": 100
        },
        "status": {
          "type": "string",
          "enum": [
            "DRAFT",
            "ACTIVE",
            "PAUSED"
          ]
        },
        "priority": {
          "default": 10,
          "type": "integer",
          "minimum": 0,
          "maximum": 100
        },
        "startsAt": {
          "anyOf": [
            {
              "type": "string",
              "format": "date-time",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "endsAt": {
          "anyOf": [
            {
              "type": "string",
              "format": "date-time",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "productIds": {
          "default": [],
          "maxItems": 1000,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "categoryIds": {
          "default": [],
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "brandIds": {
          "default": [],
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "type": {
          "type": "string",
          "const": "QUANTITY_PRICE"
        },
        "thresholdBase": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000000
        },
        "specialPriceCents": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9999999999
        },
        "presentationThreshold": {
          "type": "integer",
          "minimum": 1,
          "maximum": 1000000000
        },
        "presentationSpecialPriceCents": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9999999999
        }
      },
      "required": [
        "name",
        "status",
        "startsAt",
        "endsAt",
        "type",
        "thresholdBase",
        "specialPriceCents"
      ],
      "additionalProperties": false
    },
    {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "expectedRevision": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "name": {
          "type": "string",
          "minLength": 2,
          "maxLength": 100
        },
        "status": {
          "type": "string",
          "enum": [
            "DRAFT",
            "ACTIVE",
            "PAUSED"
          ]
        },
        "priority": {
          "default": 10,
          "type": "integer",
          "minimum": 0,
          "maximum": 100
        },
        "startsAt": {
          "anyOf": [
            {
              "type": "string",
              "format": "date-time",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "endsAt": {
          "anyOf": [
            {
              "type": "string",
              "format": "date-time",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
            },
            {
              "type": "null"
            }
          ]
        },
        "productIds": {
          "default": [],
          "maxItems": 1000,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "categoryIds": {
          "default": [],
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "brandIds": {
          "default": [],
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "type": {
          "type": "string",
          "const": "COMBO_PRICE"
        },
        "comboPriceCents": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9999999999
        },
        "appliesToPresentations": {
          "type": "boolean"
        },
        "components": {
          "minItems": 2,
          "maxItems": 20,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "productId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "quantityBase": {
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000000
              }
            },
            "required": [
              "productId",
              "quantityBase"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "name",
        "status",
        "startsAt",
        "endsAt",
        "type",
        "comboPriceCents",
        "components"
      ],
      "additionalProperties": false
    }
  ]
}
```

Métodos y retornos de la rama · [PromotionService.save](salidas.md#src-worker-promotions-service-ts-449) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:36](../../src/renderer/features/audit/operation-labels.ts#L36) · [shared/requests.ts:360](../../src/shared/requests.ts#L360) · [worker/application.ts:1108](../../src/worker/application.ts#L1108) · [renderer/web-client.ts:178](../../src/renderer/web-client.ts#L178)

<a id="purchases-canceldraft"></a>

## purchases.cancelDraft

`POST /api/v1/purchases/draft/cancel` · [Adaptador](../../src/server/app.ts#L688)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "expectedRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.cancelDraft](salidas.md#src-worker-purchases-service-ts-5362) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:31](../../src/renderer/features/audit/operation-labels.ts#L31) · [shared/requests.ts:421](../../src/shared/requests.ts#L421) · [worker/application.ts:1320](../../src/worker/application.ts#L1320) · [renderer/web-client.ts:290](../../src/renderer/web-client.ts#L290)

<a id="purchases-detail"></a>

## purchases.detail

`GET /api/v1/purchases/:id` · [Adaptador](../../src/server/app.ts#L766)
```ts
(r) => ({
    purchaseId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "purchaseId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "purchaseId"
  ],
  "additionalProperties": false
}
```

[server/excel.ts:800](../../src/server/excel.ts#L800) · [shared/requests.ts:427](../../src/shared/requests.ts#L427) · [worker/application.ts:1332](../../src/worker/application.ts#L1332)

<a id="purchases-findbyreceiptkey"></a>

## purchases.findByReceiptKey

`GET /api/v1/purchases/by-key/:key` · [Adaptador](../../src/server/app.ts#L760)
```ts
(r) => ({
    receiptKey: params(r).key,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "receiptKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "receiptKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.findByReceiptKey](salidas.md#src-worker-purchases-service-ts-15756) · [Tipos de retorno](salidas.md)

[shared/requests.ts:426](../../src/shared/requests.ts#L426) · [worker/application.ts:1328](../../src/worker/application.ts#L1328)

<a id="purchases-getdraft"></a>

## purchases.getDraft

`GET /api/v1/purchases/draft` · [Adaptador](../../src/server/app.ts#L686)
```ts
() => null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "null"
}
```

Métodos y retornos de la rama · [PurchaseService.getDraft](salidas.md#src-worker-purchases-service-ts-3783) · [Tipos de retorno](salidas.md)

[shared/requests.ts:419](../../src/shared/requests.ts#L419) · [worker/application.ts:1316](../../src/worker/application.ts#L1316) · [renderer/web-client.ts:289](../../src/renderer/web-client.ts#L289)

<a id="purchases-lastcost"></a>

## purchases.lastCost

`GET /api/v1/products/:id/last-cost` · [Adaptador](../../src/server/app.ts#L770)
```ts
(r) => ({
    productId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "productId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.lastCost](salidas.md#src-worker-purchases-service-ts-16003) · [Tipos de retorno](salidas.md)

[shared/requests.ts:431](../../src/shared/requests.ts#L431) · [worker/application.ts:1347](../../src/worker/application.ts#L1347)

<a id="purchases-list"></a>

## purchases.list

`GET /api/v1/purchases` · [Adaptador](../../src/server/app.ts#L689)
```ts
(r) => ({ limit: 50, ...query(r) })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fromDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "toDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "supplierId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "status": {
      "default": "ALL",
      "type": "string",
      "enum": [
        "ALL",
        "RECEIVED",
        "VOIDED"
      ]
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 1200
    }
  },
  "required": [
    "limit"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.list](salidas.md#src-worker-purchases-service-ts-19548) · [Tipos de retorno](salidas.md)

[server/excel.ts:341](../../src/server/excel.ts#L341) · [shared/requests.ts:428](../../src/shared/requests.ts#L428) · [worker/application.ts:1339](../../src/worker/application.ts#L1339) · [worker/control/workspace.ts:20](../../src/worker/control/workspace.ts#L20) · [renderer/web-client.ts:294](../../src/renderer/web-client.ts#L294)

<a id="purchases-previewvoid"></a>

## purchases.previewVoid

`GET /api/v1/purchases/:id/void-preview` · [Adaptador](../../src/server/app.ts#L763)
```ts
(r) => ({
    purchaseId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "purchaseId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "purchaseId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.previewVoid](salidas.md#src-worker-purchases-service-ts-22024) · [Tipos de retorno](salidas.md)

[shared/requests.ts:429](../../src/shared/requests.ts#L429) · [worker/application.ts:1341](../../src/worker/application.ts#L1341)

<a id="purchases-receive"></a>

## purchases.receive

`POST /api/v1/purchases` · [Adaptador](../../src/server/app.ts#L759)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "receiptKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "supplierId": {
      "anyOf": [
        {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        {
          "type": "null"
        }
      ]
    },
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "lines": {
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "lineId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "productId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "quantityBase": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000000000
          },
          "unitCostCents": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9999999999
          },
          "expectedProductRevision": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 9007199254740991
          },
          "presentation": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "expectedRevision": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "count": {
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000000
              },
              "costCents": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9999999999
              }
            },
            "required": [
              "id",
              "expectedRevision",
              "count",
              "costCents"
            ],
            "additionalProperties": false
          },
          "lotCode": {
            "type": "string",
            "minLength": 1,
            "maxLength": 80
          },
          "expiresOn": {
            "anyOf": [
              {
                "type": "string",
                "format": "date",
                "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
              },
              {
                "type": "null"
              }
            ]
          },
          "lots": {
            "minItems": 1,
            "maxItems": 100,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "code": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 80
                },
                "expiresOn": {
                  "anyOf": [
                    {
                      "type": "string",
                      "format": "date",
                      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
                    },
                    {
                      "type": "null"
                    }
                  ]
                },
                "quantityBase": {
                  "type": "integer",
                  "minimum": 1,
                  "maximum": 1000000000
                }
              },
              "required": [
                "code",
                "expiresOn",
                "quantityBase"
              ],
              "additionalProperties": false
            }
          }
        },
        "required": [
          "lineId",
          "productId",
          "quantityBase",
          "unitCostCents",
          "expectedProductRevision"
        ],
        "additionalProperties": false
      }
    },
    "expectedDraftRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "receiptKey",
    "supplierId",
    "businessDate",
    "lines"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.receive](salidas.md#src-worker-purchases-service-ts-5879) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:32](../../src/renderer/features/audit/operation-labels.ts#L32) · [shared/requests.ts:424](../../src/shared/requests.ts#L424) · [worker/application.ts:1326](../../src/worker/application.ts#L1326) · [renderer/web-client.ts:294](../../src/renderer/web-client.ts#L294)

<a id="purchases-savedraft"></a>

## purchases.saveDraft

`PUT /api/v1/purchases/draft` · [Adaptador](../../src/server/app.ts#L687)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "body": {
      "type": "object",
      "properties": {
        "receiptKey": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "supplierId": {
          "anyOf": [
            {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            {
              "type": "null"
            }
          ]
        },
        "businessDate": {
          "type": "string",
          "format": "date",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
        },
        "lines": {
          "maxItems": 200,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "lineId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "productId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "quantityBase": {
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000000
              },
              "unitCostCents": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9999999999
              },
              "expectedProductRevision": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "presentation": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                  },
                  "expectedRevision": {
                    "type": "integer",
                    "exclusiveMinimum": 0,
                    "maximum": 9007199254740991
                  },
                  "count": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 1000000000
                  },
                  "costCents": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 9999999999
                  }
                },
                "required": [
                  "id",
                  "expectedRevision",
                  "count",
                  "costCents"
                ],
                "additionalProperties": false
              },
              "lotCode": {
                "type": "string",
                "minLength": 1,
                "maxLength": 80
              },
              "expiresOn": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date",
                    "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "lots": {
                "minItems": 1,
                "maxItems": 100,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 80
                    },
                    "expiresOn": {
                      "anyOf": [
                        {
                          "type": "string",
                          "format": "date",
                          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
                        },
                        {
                          "type": "null"
                        }
                      ]
                    },
                    "quantityBase": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 1000000000
                    }
                  },
                  "required": [
                    "code",
                    "expiresOn",
                    "quantityBase"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "lineId",
              "productId",
              "quantityBase",
              "unitCostCents",
              "expectedProductRevision"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "receiptKey",
        "supplierId",
        "businessDate",
        "lines"
      ],
      "additionalProperties": false
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "body",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.saveDraft](salidas.md#src-worker-purchases-service-ts-4222) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:30](../../src/renderer/features/audit/operation-labels.ts#L30) · [shared/requests.ts:420](../../src/shared/requests.ts#L420) · [worker/application.ts:1318](../../src/worker/application.ts#L1318) · [renderer/web-client.ts:289](../../src/renderer/web-client.ts#L289)

<a id="purchases-void"></a>

## purchases.void

`POST /api/v1/purchases/void` · [Adaptador](../../src/server/app.ts#L769)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "purchaseId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "purchaseId",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.void](salidas.md#src-worker-purchases-service-ts-24328) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:33](../../src/renderer/features/audit/operation-labels.ts#L33) · [shared/requests.ts:430](../../src/shared/requests.ts#L430) · [worker/application.ts:1345](../../src/worker/application.ts#L1345) · [renderer/web-client.ts:296](../../src/renderer/web-client.ts#L296)

<a id="receipts-create"></a>

## receipts.create

`POST /api/v1/receipts` · [Adaptador](../../src/server/app.ts#L637)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "saleId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "format": {
      "default": "THERMAL_80",
      "type": "string",
      "enum": [
        "THERMAL_58",
        "THERMAL_80",
        "A4"
      ]
    },
    "reprintReason": {
      "type": "string",
      "minLength": 2,
      "maxLength": 160
    }
  },
  "required": [
    "saleId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ReceiptService.create](salidas.md#src-worker-receipts-service-ts-1166) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:68](../../src/renderer/features/audit/operation-labels.ts#L68) · [shared/requests.ts:390](../../src/shared/requests.ts#L390) · [worker/application.ts:1233](../../src/worker/application.ts#L1233) · [renderer/web-client.ts:245](../../src/renderer/web-client.ts#L245)

<a id="receipts-list"></a>

## receipts.list

`GET /api/v1/receipts` · [Adaptador](../../src/server/app.ts#L609)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "PENDING",
        "PRINTED"
      ]
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ReceiptService.list](salidas.md#src-worker-receipts-service-ts-2812) · [Tipos de retorno](salidas.md)

[shared/requests.ts:403](../../src/shared/requests.ts#L403) · [worker/application.ts:1238](../../src/worker/application.ts#L1238) · [renderer/web-client.ts:245](../../src/renderer/web-client.ts#L245)

<a id="receipts-markprinted"></a>

## receipts.markPrinted

`POST /api/v1/receipts/printed` · [Adaptador](../../src/server/app.ts#L638)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "receiptId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "receiptId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ReceiptService.markPrinted](salidas.md#src-worker-receipts-service-ts-3189) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:69](../../src/renderer/features/audit/operation-labels.ts#L69) · [shared/requests.ts:404](../../src/shared/requests.ts#L404) · [worker/application.ts:1240](../../src/worker/application.ts#L1240) · [renderer/web-client.ts:246](../../src/renderer/web-client.ts#L246)

<a id="sales-complete"></a>

## sales.complete

`POST /api/v1/sales` · [Adaptador](../../src/server/app.ts#L593)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "checkoutKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "lines": {
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "lineId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "productId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "quantityBase": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000000000
          },
          "expectedProductRevision": {
            "type": "integer",
            "minimum": 1,
            "maximum": 9007199254740991
          },
          "expectedPriceCents": {
            "type": "integer",
            "minimum": 1,
            "maximum": 9999999999
          },
          "presentation": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "expectedRevision": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "count": {
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000000
              }
            },
            "required": [
              "id",
              "expectedRevision",
              "count"
            ],
            "additionalProperties": false
          },
          "nameSnapshot": {
            "type": "string",
            "minLength": 2,
            "maxLength": 140
          },
          "unitSnapshot": {
            "type": "string",
            "enum": [
              "UNIT",
              "KG"
            ]
          }
        },
        "required": [
          "lineId",
          "productId",
          "quantityBase",
          "expectedProductRevision",
          "expectedPriceCents"
        ],
        "additionalProperties": false
      }
    },
    "discount": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "NONE"
            }
          },
          "required": [
            "type"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "PERCENT"
            },
            "basisPoints": {
              "type": "integer",
              "minimum": 0,
              "maximum": 10000
            }
          },
          "required": [
            "type",
            "basisPoints"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "FIXED"
            },
            "amountCents": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9999999999
            }
          },
          "required": [
            "type",
            "amountCents"
          ],
          "additionalProperties": false
        }
      ]
    },
    "payments": {
      "maxItems": 20,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "method": {
            "type": "string",
            "enum": [
              "CASH",
              "DEBIT",
              "CREDIT",
              "TRANSFER",
              "OTHER"
            ]
          },
          "amountCents": {
            "type": "integer",
            "minimum": 1,
            "maximum": 9999999999
          },
          "tenderedCents": {
            "type": "integer",
            "minimum": 1,
            "maximum": 9999999999
          },
          "fundAccountId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "required": [
          "method",
          "amountCents"
        ],
        "additionalProperties": false
      }
    },
    "customerId": {
      "anyOf": [
        {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        {
          "type": "null"
        }
      ]
    },
    "onAccountCents": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 9999999999
    },
    "expectedQuoteHash": {
      "type": "string",
      "minLength": 64,
      "maxLength": 64
    },
    "expectedDraftRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "negativeStockOverride": {
      "type": "object",
      "properties": {
        "reason": {
          "type": "string",
          "minLength": 3,
          "maxLength": 240
        }
      },
      "required": [
        "reason"
      ],
      "additionalProperties": false
    },
    "locationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "preparedOrderId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "checkoutKey",
    "lines",
    "discount",
    "payments"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ServerRuntime.saleContext](salidas.md#src-server-runtime-ts-20179) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:9](../../src/renderer/features/audit/operation-labels.ts#L9) · [server/runtime.ts:558](../../src/server/runtime.ts#L558) · [shared/requests.ts:327](../../src/shared/requests.ts#L327) · [worker/application.ts:1394](../../src/worker/application.ts#L1394) · [worker/imports/session-fair-scheduler.ts:5](../../src/worker/imports/session-fair-scheduler.ts#L5) · [renderer/web-client.ts:190](../../src/renderer/web-client.ts#L190)

<a id="sales-detail"></a>

## sales.detail

`GET /api/v1/sales/:id` · [Adaptador](../../src/server/app.ts#L597)
```ts
(r) => ({ saleId: params(r).id })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "saleId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "saleId"
  ],
  "additionalProperties": false
}
```

[server/excel.ts:800](../../src/server/excel.ts#L800) · [server/runtime.ts:614](../../src/server/runtime.ts#L614) · [shared/requests.ts:329](../../src/shared/requests.ts#L329) · [worker/application.ts:1204](../../src/worker/application.ts#L1204)

<a id="sales-findbycheckoutkey"></a>

## sales.findByCheckoutKey

`GET /api/v1/sales/by-key/:key` · [Adaptador](../../src/server/app.ts#L594)
```ts
(r) => ({
    checkoutKey: params(r).key,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "checkoutKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "checkoutKey"
  ],
  "additionalProperties": false
}
```

[server/runtime.ts:673](../../src/server/runtime.ts#L673) · [shared/requests.ts:328](../../src/shared/requests.ts#L328) · [worker/application.ts:1198](../../src/worker/application.ts#L1198)

<a id="sales-list"></a>

## sales.list

`GET /api/v1/sales` · [Adaptador](../../src/server/app.ts#L592)
```ts
(r) => ({ limit: 50, ...query(r) })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fromDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "toDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "status": {
      "default": "ALL",
      "type": "string",
      "enum": [
        "ALL",
        "COMPLETED",
        "VOIDED"
      ]
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 1200
    },
    "businessUnitId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "limit"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SalesService.list](salidas.md#src-worker-sales-service-ts-35698) · [Tipos de retorno](salidas.md)

[server/excel.ts:322](../../src/server/excel.ts#L322) · [shared/requests.ts:330](../../src/shared/requests.ts#L330) · [worker/application.ts:1206](../../src/worker/application.ts#L1206) · [worker/control/workspace.ts:26](../../src/worker/control/workspace.ts#L26) · [renderer/web-client.ts:190](../../src/renderer/web-client.ts#L190)

<a id="sales-previewreturn"></a>

## sales.previewReturn

`GET /api/v1/sales/:id/return-preview` · [Adaptador](../../src/server/app.ts#L602)
```ts
(r) => ({
    saleId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "saleId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "saleId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ReturnService.preview](salidas.md#src-worker-returns-service-ts-1608) · [Tipos de retorno](salidas.md)

[shared/requests.ts:333](../../src/shared/requests.ts#L333) · [worker/application.ts:1218](../../src/worker/application.ts#L1218)

<a id="sales-previewvoid"></a>

## sales.previewVoid

`GET /api/v1/sales/:id/void-preview` · [Adaptador](../../src/server/app.ts#L598)
```ts
(r) => ({
    saleId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "saleId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "saleId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SalesService.previewVoid](salidas.md#src-worker-sales-service-ts-30848) · [Tipos de retorno](salidas.md)

[shared/requests.ts:331](../../src/shared/requests.ts#L331) · [worker/application.ts:1208](../../src/worker/application.ts#L1208)

<a id="sales-quote"></a>

## sales.quote

`POST /api/v1/sales/quote` · [Adaptador](../../src/server/app.ts#L591)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "checkoutKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "lines": {
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "lineId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "productId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "quantityBase": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000000000
          },
          "expectedProductRevision": {
            "type": "integer",
            "minimum": 1,
            "maximum": 9007199254740991
          },
          "expectedPriceCents": {
            "type": "integer",
            "minimum": 1,
            "maximum": 9999999999
          },
          "presentation": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "expectedRevision": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "count": {
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000000
              }
            },
            "required": [
              "id",
              "expectedRevision",
              "count"
            ],
            "additionalProperties": false
          },
          "nameSnapshot": {
            "type": "string",
            "minLength": 2,
            "maxLength": 140
          },
          "unitSnapshot": {
            "type": "string",
            "enum": [
              "UNIT",
              "KG"
            ]
          }
        },
        "required": [
          "lineId",
          "productId",
          "quantityBase",
          "expectedProductRevision",
          "expectedPriceCents"
        ],
        "additionalProperties": false
      }
    },
    "discount": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "NONE"
            }
          },
          "required": [
            "type"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "PERCENT"
            },
            "basisPoints": {
              "type": "integer",
              "minimum": 0,
              "maximum": 10000
            }
          },
          "required": [
            "type",
            "basisPoints"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "FIXED"
            },
            "amountCents": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9999999999
            }
          },
          "required": [
            "type",
            "amountCents"
          ],
          "additionalProperties": false
        }
      ]
    },
    "customerId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "checkoutKey",
    "lines",
    "discount"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:326](../../src/shared/requests.ts#L326) · [worker/application.ts:1173](../../src/worker/application.ts#L1173) · [renderer/web-client.ts:186](../../src/renderer/web-client.ts#L186)

<a id="sales-return"></a>

## sales.return

`POST /api/v1/sales/returns` · [Adaptador](../../src/server/app.ts#L605)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "saleId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    },
    "refundMethod": {
      "type": "string",
      "enum": [
        "CASH",
        "DEBIT",
        "CREDIT",
        "TRANSFER",
        "OTHER"
      ]
    },
    "fundAccountId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "items": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "saleItemId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "quantityBase": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000000000
          },
          "disposition": {
            "type": "string",
            "enum": [
              "RESTOCK",
              "WASTE",
              "NONE"
            ]
          }
        },
        "required": [
          "saleItemId",
          "quantityBase",
          "disposition"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "saleId",
    "operationKey",
    "reason",
    "refundMethod",
    "items"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ReturnService.confirm](salidas.md#src-worker-returns-service-ts-5269) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:11](../../src/renderer/features/audit/operation-labels.ts#L11) · [server/runtime.ts:644](../../src/server/runtime.ts#L644) · [shared/requests.ts:334](../../src/shared/requests.ts#L334) · [worker/application.ts:1223](../../src/worker/application.ts#L1223) · [renderer/web-client.ts:194](../../src/renderer/web-client.ts#L194)

<a id="sales-returns"></a>

## sales.returns

`GET /api/v1/sales/:id/returns` · [Adaptador](../../src/server/app.ts#L606)
```ts
(r) => ({
    saleId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "saleId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "saleId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ReturnService.listForSale](salidas.md#src-worker-returns-service-ts-4987) · [Tipos de retorno](salidas.md)

[shared/requests.ts:335](../../src/shared/requests.ts#L335) · [worker/application.ts:1228](../../src/worker/application.ts#L1228)

<a id="sales-void"></a>

## sales.void

`POST /api/v1/sales/void` · [Adaptador](../../src/server/app.ts#L601)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "saleId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    },
    "acknowledgeRecount": {
      "type": "boolean"
    }
  },
  "required": [
    "saleId",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ServerRuntime.saleContext](salidas.md#src-server-runtime-ts-20179) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:10](../../src/renderer/features/audit/operation-labels.ts#L10) · [server/runtime.ts:605](../../src/server/runtime.ts#L605) · [shared/requests.ts:332](../../src/shared/requests.ts#L332) · [worker/application.ts:1400](../../src/worker/application.ts#L1400) · [renderer/web-client.ts:192](../../src/renderer/web-client.ts#L192)

<a id="settings-features-get"></a>

## settings.features.get

`GET /api/v1/settings/features` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FeatureService.status](salidas.md#src-worker-features-service-ts-17378) · [Tipos de retorno](salidas.md)

[shared/operations.ts:24](../../src/shared/operations.ts#L24) · [worker/operations/service.ts:32](../../src/worker/operations/service.ts#L32) · [renderer/App.tsx:318](../../src/renderer/App.tsx#L318) · [renderer/features/accounts/AdvancesPanel.tsx:56](../../src/renderer/features/accounts/AdvancesPanel.tsx#L56) · [renderer/features/auth/UserList.tsx:291](../../src/renderer/features/auth/UserList.tsx#L291) · [renderer/features/control/AgendaPanel.tsx:50](../../src/renderer/features/control/AgendaPanel.tsx#L50) · [renderer/features/funds/PaymentAccountSelector.tsx:26](../../src/renderer/features/funds/PaymentAccountSelector.tsx#L26) · [renderer/features/products/ProductList.tsx:79](../../src/renderer/features/products/ProductList.tsx#L79) · [renderer/features/purchases/SupplierReturnCreditsPanel.tsx:35](../../src/renderer/features/purchases/SupplierReturnCreditsPanel.tsx#L35) · [renderer/features/settings/FeaturesPanel.tsx:100](../../src/renderer/features/settings/FeaturesPanel.tsx#L100) · [renderer/features/settings/SettingsPage.tsx:62](../../src/renderer/features/settings/SettingsPage.tsx#L62)

<a id="settings-features-preview"></a>

## settings.features.preview

`POST /api/v1/settings/features/preview` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "expectedRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "enabled": {
      "type": "object",
      "properties": {
        "REPLENISHMENT": {
          "type": "boolean"
        },
        "STOCK_CONTROL": {
          "type": "boolean"
        },
        "MONTHLY_DASHBOARD": {
          "type": "boolean"
        },
        "RECEIPTS": {
          "type": "boolean"
        },
        "PRODUCT_LABELS": {
          "type": "boolean"
        },
        "SUPPLIERS_PURCHASES": {
          "type": "boolean"
        },
        "COSTS_MARGIN": {
          "type": "boolean"
        },
        "RETURNS": {
          "type": "boolean"
        },
        "LOTS": {
          "type": "boolean"
        },
        "PROMOTIONS": {
          "type": "boolean"
        },
        "NOTIFICATIONS": {
          "type": "boolean"
        },
        "SUPPLIER_ACCOUNTS": {
          "type": "boolean"
        },
        "CUSTOMERS": {
          "type": "boolean"
        },
        "CUSTOMER_CREDIT": {
          "type": "boolean"
        },
        "LOCATIONS_TRANSFERS": {
          "type": "boolean"
        },
        "DELIVERY_NOTES_SALES": {
          "type": "boolean"
        },
        "DELIVERY_NOTES_PURCHASES": {
          "type": "boolean"
        },
        "DELIVERY_NOTES_INTERNAL": {
          "type": "boolean"
        },
        "PREPARED_ORDERS": {
          "type": "boolean"
        },
        "BUSINESS_UNITS": {
          "type": "boolean"
        },
        "EXPENSES": {
          "type": "boolean"
        },
        "PURCHASE_INVOICING": {
          "type": "boolean"
        },
        "QUOTATIONS": {
          "type": "boolean"
        },
        "CUSTOMER_ORDERS": {
          "type": "boolean"
        },
        "STOCK_RESERVATIONS": {
          "type": "boolean"
        },
        "PARTIAL_DELIVERIES": {
          "type": "boolean"
        },
        "CUSTOMER_ADVANCES": {
          "type": "boolean"
        },
        "SUPPLIER_ADVANCES": {
          "type": "boolean"
        },
        "OPENING_IMPORTS": {
          "type": "boolean"
        },
        "SUPPLIER_RETURNS": {
          "type": "boolean"
        },
        "MANUAL_TREASURY": {
          "type": "boolean"
        },
        "PERIOD_LOCKS": {
          "type": "boolean"
        },
        "PRODUCT_PRESENTATIONS": {
          "type": "boolean"
        },
        "CUSTOMER_PRICE_LISTS": {
          "type": "boolean"
        },
        "PAYMENT_TERMS": {
          "type": "boolean"
        }
      }
    },
    "modes": {
      "type": "object",
      "properties": {
        "REPLENISHMENT": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "LOCATIONS_TRANSFERS": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "CUSTOMER_ADVANCES": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "SUPPLIER_ADVANCES": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "SUPPLIER_RETURNS": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "PURCHASE_INVOICING": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        }
      }
    }
  },
  "required": [
    "expectedRevision",
    "enabled"
  ]
}
```

Métodos y retornos de la rama · [FeatureService.preview](salidas.md#src-worker-features-service-ts-1532) · [Tipos de retorno](salidas.md)

[shared/operations.ts:25](../../src/shared/operations.ts#L25) · [worker/operations/service.ts:34](../../src/worker/operations/service.ts#L34) · [renderer/features/settings/FeaturesPanel.tsx:140](../../src/renderer/features/settings/FeaturesPanel.tsx#L140)

<a id="settings-features-save"></a>

## settings.features.save

`PUT /api/v1/settings/features` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "expectedRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "enabled": {
      "type": "object",
      "properties": {
        "REPLENISHMENT": {
          "type": "boolean"
        },
        "STOCK_CONTROL": {
          "type": "boolean"
        },
        "MONTHLY_DASHBOARD": {
          "type": "boolean"
        },
        "RECEIPTS": {
          "type": "boolean"
        },
        "PRODUCT_LABELS": {
          "type": "boolean"
        },
        "SUPPLIERS_PURCHASES": {
          "type": "boolean"
        },
        "COSTS_MARGIN": {
          "type": "boolean"
        },
        "RETURNS": {
          "type": "boolean"
        },
        "LOTS": {
          "type": "boolean"
        },
        "PROMOTIONS": {
          "type": "boolean"
        },
        "NOTIFICATIONS": {
          "type": "boolean"
        },
        "SUPPLIER_ACCOUNTS": {
          "type": "boolean"
        },
        "CUSTOMERS": {
          "type": "boolean"
        },
        "CUSTOMER_CREDIT": {
          "type": "boolean"
        },
        "LOCATIONS_TRANSFERS": {
          "type": "boolean"
        },
        "DELIVERY_NOTES_SALES": {
          "type": "boolean"
        },
        "DELIVERY_NOTES_PURCHASES": {
          "type": "boolean"
        },
        "DELIVERY_NOTES_INTERNAL": {
          "type": "boolean"
        },
        "PREPARED_ORDERS": {
          "type": "boolean"
        },
        "BUSINESS_UNITS": {
          "type": "boolean"
        },
        "EXPENSES": {
          "type": "boolean"
        },
        "PURCHASE_INVOICING": {
          "type": "boolean"
        },
        "QUOTATIONS": {
          "type": "boolean"
        },
        "CUSTOMER_ORDERS": {
          "type": "boolean"
        },
        "STOCK_RESERVATIONS": {
          "type": "boolean"
        },
        "PARTIAL_DELIVERIES": {
          "type": "boolean"
        },
        "CUSTOMER_ADVANCES": {
          "type": "boolean"
        },
        "SUPPLIER_ADVANCES": {
          "type": "boolean"
        },
        "OPENING_IMPORTS": {
          "type": "boolean"
        },
        "SUPPLIER_RETURNS": {
          "type": "boolean"
        },
        "MANUAL_TREASURY": {
          "type": "boolean"
        },
        "PERIOD_LOCKS": {
          "type": "boolean"
        },
        "PRODUCT_PRESENTATIONS": {
          "type": "boolean"
        },
        "CUSTOMER_PRICE_LISTS": {
          "type": "boolean"
        },
        "PAYMENT_TERMS": {
          "type": "boolean"
        }
      }
    },
    "modes": {
      "type": "object",
      "properties": {
        "REPLENISHMENT": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "LOCATIONS_TRANSFERS": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "CUSTOMER_ADVANCES": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "SUPPLIER_ADVANCES": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "SUPPLIER_RETURNS": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        },
        "PURCHASE_INVOICING": {
          "type": "string",
          "enum": [
            "ACTIVE",
            "CLOSING",
            "OFF"
          ]
        }
      }
    }
  },
  "required": [
    "expectedRevision",
    "enabled"
  ]
}
```

Métodos y retornos de la rama · [FeatureService.change](salidas.md#src-worker-features-service-ts-24244) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:18](../../src/renderer/features/audit/operation-labels.ts#L18) · [shared/operations.ts:26](../../src/shared/operations.ts#L26) · [worker/features/service.ts:1161](../../src/worker/features/service.ts#L1161) · [worker/operations/service.ts:36](../../src/worker/operations/service.ts#L36) · [renderer/App.tsx:318](../../src/renderer/App.tsx#L318) · [renderer/features/accounts/AdvancesPanel.tsx:56](../../src/renderer/features/accounts/AdvancesPanel.tsx#L56) · [renderer/features/auth/UserList.tsx:291](../../src/renderer/features/auth/UserList.tsx#L291) · [renderer/features/control/AgendaPanel.tsx:50](../../src/renderer/features/control/AgendaPanel.tsx#L50) · [renderer/features/funds/PaymentAccountSelector.tsx:26](../../src/renderer/features/funds/PaymentAccountSelector.tsx#L26) · [renderer/features/products/ProductList.tsx:79](../../src/renderer/features/products/ProductList.tsx#L79) · [renderer/features/purchases/SupplierReturnCreditsPanel.tsx:35](../../src/renderer/features/purchases/SupplierReturnCreditsPanel.tsx#L35) · [renderer/features/settings/FeaturesPanel.tsx:100](../../src/renderer/features/settings/FeaturesPanel.tsx#L100) · [renderer/features/settings/SettingsPage.tsx:62](../../src/renderer/features/settings/SettingsPage.tsx#L62)

<a id="settings-get"></a>

## settings.get

`GET /api/v1/settings` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [OperationsService.settings](salidas.md#src-worker-operations-service-ts-6411) · [Tipos de retorno](salidas.md)

[server/excel.ts:1202](../../src/server/excel.ts#L1202) · [server/runtime.ts:411](../../src/server/runtime.ts#L411) · [shared/operations.ts:23](../../src/shared/operations.ts#L23) · [worker/operations/service.ts:30](../../src/worker/operations/service.ts#L30) · [renderer/features/checkout/Checkout.tsx:75](../../src/renderer/features/checkout/Checkout.tsx#L75) · [renderer/features/settings/SettingsPage.tsx:327](../../src/renderer/features/settings/SettingsPage.tsx#L327)

<a id="settings-save"></a>

## settings.save

`PUT /api/v1/settings` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "businessName": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    },
    "currency": {
      "type": "string",
      "const": "ARS"
    },
    "paymentMethods": {
      "minItems": 1,
      "maxItems": 5,
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "CASH",
          "DEBIT",
          "CREDIT",
          "TRANSFER",
          "OTHER"
        ]
      }
    }
  },
  "required": [
    "expectedRevision",
    "businessName",
    "currency",
    "paymentMethods"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [OperationsService.settings](salidas.md#src-worker-operations-service-ts-6411) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:17](../../src/renderer/features/audit/operation-labels.ts#L17) · [renderer/features/settings/SettingsPage.tsx:321](../../src/renderer/features/settings/SettingsPage.tsx#L321) · [shared/operations.ts:27](../../src/shared/operations.ts#L27) · [worker/operations/service.ts:38](../../src/worker/operations/service.ts#L38) · [renderer/features/checkout/Checkout.tsx:75](../../src/renderer/features/checkout/Checkout.tsx#L75) · [renderer/features/settings/SettingsPage.tsx:327](../../src/renderer/features/settings/SettingsPage.tsx#L327)

<a id="shifts-details"></a>

## shifts.details

`GET /api/v1/cash/detail` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "shiftId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "shiftId"
  ],
  "additionalProperties": false
}
```

[shared/operations.ts:58](../../src/shared/operations.ts#L58) · [worker/operations/service.ts:121](../../src/worker/operations/service.ts#L121)

<a id="shifts-list"></a>

## shifts.list

`GET /api/v1/cash/shifts` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "limit": {
      "default": 50,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 2000
    },
    "fromDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "toDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "terminalId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "status": {
      "default": "ALL",
      "type": "string",
      "enum": [
        "OPEN",
        "CLOSED",
        "ALL"
      ]
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [OperationsService.page](salidas.md#src-worker-operations-service-ts-6892) · [Tipos de retorno](salidas.md)

[server/excel.ts:358](../../src/server/excel.ts#L358) · [shared/operations.ts:59](../../src/shared/operations.ts#L59) · [worker/control/workspace.ts:27](../../src/worker/control/workspace.ts#L27) · [worker/operations/service.ts:134](../../src/worker/operations/service.ts#L134)

<a id="stock-count"></a>

## stock.count

`POST /api/v1/stock/count` · [Adaptador](../../src/server/app.ts#L853)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "expectedProductRevision": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    },
    "countedBase": {
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000000
    }
  },
  "required": [
    "productId",
    "operationKey",
    "expectedRevision",
    "expectedProductRevision",
    "reason",
    "countedBase"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [StockService.count](salidas.md#src-worker-stock-service-ts-3455) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:15](../../src/renderer/features/audit/operation-labels.ts#L15) · [shared/requests.ts:367](../../src/shared/requests.ts#L367) · [worker/application.ts:1131](../../src/worker/application.ts#L1131) · [renderer/web-client.ts:202](../../src/renderer/web-client.ts#L202)

<a id="stock-get"></a>

## stock.get

`GET /api/v1/stock/:id` · [Adaptador](../../src/server/app.ts#L846)
```ts
(r) => ({ productId: params(r).id })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "productId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [StockService.get](salidas.md#src-worker-stock-service-ts-1999) · [Tipos de retorno](salidas.md)

[shared/requests.ts:363](../../src/shared/requests.ts#L363) · [worker/application.ts:1120](../../src/worker/application.ts#L1120)

<a id="stock-listlow"></a>

## stock.listLow

`GET /api/v1/stock/low` · [Adaptador](../../src/server/app.ts#L842)
```ts
(r) => ({ limit: 50, ...query(r) })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 1200
    }
  },
  "required": [
    "limit"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [StockService.listLow](salidas.md#src-worker-stock-service-ts-10644) · [Tipos de retorno](salidas.md)

[shared/requests.ts:369](../../src/shared/requests.ts#L369) · [worker/application.ts:1137](../../src/worker/application.ts#L1137) · [renderer/web-client.ts:204](../../src/renderer/web-client.ts#L204)

<a id="stock-movements"></a>

## stock.movements

`GET /api/v1/stock/:id/movements` · [Adaptador](../../src/server/app.ts#L847)
```ts
(r) => ({
    limit: 50,
    ...query(r),
    productId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 1200
    },
    "fromDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "toDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    }
  },
  "required": [
    "productId",
    "limit"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [StockService.movements](salidas.md#src-worker-stock-service-ts-12740) · [Tipos de retorno](salidas.md)

[server/excel.ts:790](../../src/server/excel.ts#L790) · [shared/requests.ts:373](../../src/shared/requests.ts#L373) · [worker/application.ts:1146](../../src/worker/application.ts#L1146)

<a id="stock-opening"></a>

## stock.opening

`POST /api/v1/stock/opening` · [Adaptador](../../src/server/app.ts#L852)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "expectedProductRevision": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    },
    "countedBase": {
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000000
    }
  },
  "required": [
    "productId",
    "operationKey",
    "expectedRevision",
    "expectedProductRevision",
    "reason",
    "countedBase"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [StockService.opening](salidas.md#src-worker-stock-service-ts-3036) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:16](../../src/renderer/features/audit/operation-labels.ts#L16) · [shared/requests.ts:366](../../src/shared/requests.ts#L366) · [worker/application.ts:1128](../../src/worker/application.ts#L1128) · [renderer/web-client.ts:201](../../src/renderer/web-client.ts#L201)

<a id="stock-operation"></a>

## stock.operation

`GET /api/v1/stock/operations/:key` · [Adaptador](../../src/server/app.ts#L843)
```ts
(r) => ({
    operationKey: params(r).key,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [StockService.operation](salidas.md#src-worker-stock-service-ts-3156) · [Tipos de retorno](salidas.md)

[shared/requests.ts:364](../../src/shared/requests.ts#L364) · [worker/application.ts:1122](../../src/worker/application.ts#L1122)

<a id="stock-record"></a>

## stock.record

`POST /api/v1/stock/movement` · [Adaptador](../../src/server/app.ts#L854)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "expectedProductRevision": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    },
    "kind": {
      "type": "string",
      "enum": [
        "RECEIPT",
        "WASTE"
      ]
    },
    "deltaBase": {
      "type": "integer",
      "minimum": -1000000000,
      "maximum": 1000000000
    },
    "allowNegative": {
      "type": "boolean"
    }
  },
  "required": [
    "productId",
    "operationKey",
    "expectedRevision",
    "expectedProductRevision",
    "reason",
    "kind",
    "deltaBase"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [StockService.record](salidas.md#src-worker-stock-service-ts-3571) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:14](../../src/renderer/features/audit/operation-labels.ts#L14) · [shared/requests.ts:368](../../src/shared/requests.ts#L368) · [worker/application.ts:1134](../../src/worker/application.ts#L1134) · [renderer/web-client.ts:203](../../src/renderer/web-client.ts#L203)

<a id="stock-search"></a>

## stock.search

`GET /api/v1/stock` · [Adaptador](../../src/server/app.ts#L841)
```ts
(r) => ({ limit: 50, ...query(r) })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "default": "",
      "type": "string",
      "maxLength": 120
    },
    "filter": {
      "default": "ALL",
      "type": "string",
      "enum": [
        "ALL",
        "UNKNOWN",
        "OUT",
        "LOW",
        "NEGATIVE",
        "OK",
        "DISABLED",
        "SHORTAGES"
      ]
    },
    "includeInactive": {
      "default": false,
      "type": "boolean"
    },
    "categoryId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "brandId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 1200
    }
  },
  "required": [
    "limit"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [StockService.search](salidas.md#src-worker-stock-service-ts-7998) · [Tipos de retorno](salidas.md)

[server/excel.ts:261](../../src/server/excel.ts#L261) · [shared/requests.ts:365](../../src/shared/requests.ts#L365) · [worker/application.ts:1126](../../src/worker/application.ts#L1126) · [worker/control/workspace.ts:19](../../src/worker/control/workspace.ts#L19) · [renderer/web-client.ts:200](../../src/renderer/web-client.ts#L200)

<a id="supplieraccounts-detail"></a>

## supplierAccounts.detail

`GET /api/v1/suppliers/:id/account` · [Adaptador](../../src/server/app.ts#L643)
```ts
(r) => ({
    supplierId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "supplierId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "supplierId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierAccountService.detail](salidas.md#src-worker-supplier-accounts-service-ts-8195) · [Tipos de retorno](salidas.md)

[server/excel.ts:584](../../src/server/excel.ts#L584) · [shared/requests.ts:409](../../src/shared/requests.ts#L409) · [worker/application.ts:1256](../../src/worker/application.ts#L1256)

<a id="supplieraccounts-pay"></a>

## supplierAccounts.pay

`POST /api/v1/supplier-payments` · [Adaptador](../../src/server/app.ts#L646)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "supplierId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "amountCents": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9999999999
    },
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "method": {
      "type": "string",
      "enum": [
        "CASH",
        "DEBIT",
        "CREDIT",
        "TRANSFER",
        "OTHER"
      ]
    },
    "fundAccountId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "shiftId": {
      "anyOf": [
        {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        {
          "type": "null"
        }
      ]
    },
    "note": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 240
        },
        {
          "type": "null"
        }
      ]
    },
    "allocations": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "purchaseId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "amountCents": {
            "type": "integer",
            "minimum": 1,
            "maximum": 9999999999
          },
          "expectedBalanceCents": {
            "type": "integer",
            "minimum": 1,
            "maximum": 9999999999
          }
        },
        "required": [
          "purchaseId",
          "amountCents"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "operationKey",
    "supplierId",
    "amountCents",
    "businessDate",
    "method"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierAccountService.pay](salidas.md#src-worker-supplier-accounts-service-ts-1609) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:40](../../src/renderer/features/audit/operation-labels.ts#L40) · [shared/requests.ts:410](../../src/shared/requests.ts#L410) · [worker/application.ts:1260](../../src/worker/application.ts#L1260) · [worker/supplier-accounts/service-v45-draft.ts:250](../../src/worker/supplier-accounts/service-v45-draft.ts#L250) · [worker/supplier-accounts/service.ts:167](../../src/worker/supplier-accounts/service.ts#L167) · [renderer/web-client.ts:256](../../src/renderer/web-client.ts#L256)

<a id="supplieradvances-apply"></a>

## supplierAdvances.apply

`POST /api/v1/supplier-advances/apply` · [Adaptador](../../src/server/app.ts#L798)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "paymentId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "targetKind": {
      "type": "string",
      "enum": [
        "SALE",
        "INVOICE"
      ]
    },
    "targetId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "amountCents": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9999999999
    }
  },
  "required": [
    "operationKey",
    "paymentId",
    "targetKind",
    "targetId",
    "amountCents"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:178](../../src/shared/requests.ts#L178) · [worker/application.ts:382](../../src/worker/application.ts#L382)

<a id="supplieradvances-history"></a>

## supplierAdvances.history

`POST /api/v1/supplier-advances/history` · [Adaptador](../../src/server/app.ts#L803)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "paymentId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "afterId": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "refundCursor": {
      "type": "object",
      "properties": {
        "createdAt": {
          "type": "string",
          "format": "date-time",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
        },
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        }
      },
      "required": [
        "createdAt",
        "id"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "paymentId"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:182](../../src/shared/requests.ts#L182) · [worker/application.ts:389](../../src/worker/application.ts#L389)

<a id="supplieradvances-list"></a>

## supplierAdvances.list

`POST /api/v1/supplier-advances/list` · [Adaptador](../../src/server/app.ts#L802)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "partyId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "cursor": {
      "type": "object",
      "properties": {
        "createdAt": {
          "type": "string",
          "format": "date-time",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
        },
        "id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        }
      },
      "required": [
        "createdAt",
        "id"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "partyId"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:187](../../src/shared/requests.ts#L187) · [worker/application.ts:391](../../src/worker/application.ts#L391)

<a id="supplieradvances-receive"></a>

## supplierAdvances.receive

`POST /api/v1/supplier-advances/receive` · [Adaptador](../../src/server/app.ts#L797)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "partyId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "direction": {
      "type": "string",
      "enum": [
        "IN",
        "OUT"
      ]
    },
    "method": {
      "type": "string",
      "enum": [
        "CASH",
        "DEBIT",
        "CREDIT",
        "TRANSFER",
        "OTHER"
      ]
    },
    "amountCents": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9999999999
    },
    "shiftId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "fundAccountId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "note": {
      "type": "string",
      "minLength": 1,
      "maxLength": 240
    }
  },
  "required": [
    "operationKey",
    "partyId",
    "businessDate",
    "direction",
    "method",
    "amountCents"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:177](../../src/shared/requests.ts#L177) · [worker/application.ts:380](../../src/worker/application.ts#L380)

<a id="supplieradvances-refund"></a>

## supplierAdvances.refund

`POST /api/v1/supplier-advances/refund` · [Adaptador](../../src/server/app.ts#L799)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "paymentId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "method": {
      "type": "string",
      "enum": [
        "CASH",
        "DEBIT",
        "CREDIT",
        "TRANSFER",
        "OTHER"
      ]
    },
    "amountCents": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9999999999
    },
    "shiftId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "fundAccountId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "operationKey",
    "paymentId",
    "businessDate",
    "method",
    "amountCents",
    "reason"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:179](../../src/shared/requests.ts#L179) · [worker/application.ts:384](../../src/worker/application.ts#L384)

<a id="supplieradvances-reverse"></a>

## supplierAdvances.reverse

`POST /api/v1/supplier-advances/reverse` · [Adaptador](../../src/server/app.ts#L800)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "allocationId": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "operationKey",
    "allocationId",
    "reason"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:180](../../src/shared/requests.ts#L180) · [worker/application.ts:386](../../src/worker/application.ts#L386)

<a id="supplieradvances-summary"></a>

## supplierAdvances.summary

`POST /api/v1/supplier-advances/summary` · [Adaptador](../../src/server/app.ts#L801)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "partyId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "partyId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [AdvanceService.list](salidas.md#src-worker-accounts-advances-ts-3049) · [AdvanceService.receive](salidas.md#src-worker-accounts-advances-ts-15673) · [AdvanceService.apply](salidas.md#src-worker-accounts-advances-ts-8326) · [AdvanceService.refund](salidas.md#src-worker-accounts-advances-ts-5296) · [AdvanceService.reverse](salidas.md#src-worker-accounts-advances-ts-12640) · [Tipos de retorno](salidas.md)

[shared/requests.ts:181](../../src/shared/requests.ts#L181) · [worker/application.ts:392](../../src/worker/application.ts#L392)

<a id="supplierinvoices-costreview"></a>

## supplierInvoices.costReview

`POST /api/v1/supplier-invoices/cost-review` · [Adaptador](../../src/server/app.ts#L744)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "invoiceLineId": {
      "type": "string",
      "minLength": 1
    },
    "expectedDifferenceCents": {
      "type": "integer",
      "minimum": -9999999999,
      "maximum": 9999999999
    },
    "inventoryCents": {
      "type": "integer",
      "minimum": -9999999999,
      "maximum": 9999999999
    },
    "periodCents": {
      "type": "integer",
      "minimum": -9999999999,
      "maximum": 9999999999
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "operationKey",
    "invoiceLineId",
    "expectedDifferenceCents",
    "inventoryCents",
    "periodCents",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.recordCostReview](salidas.md#src-worker-supplier-invoices-service-ts-18597) · [Tipos de retorno](salidas.md)

[shared/requests.ts:286](../../src/shared/requests.ts#L286) · [worker/application.ts:804](../../src/worker/application.ts#L804) · [renderer/features/purchases/SupplierInvoicesPanel.tsx:388](../../src/renderer/features/purchases/SupplierInvoicesPanel.tsx#L388)

<a id="supplierinvoices-create"></a>

## supplierInvoices.create

`POST /api/v1/supplier-invoices` · [Adaptador](../../src/server/app.ts#L742)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "supplierId": {
      "type": "string",
      "minLength": 1
    },
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "dueOn": {
      "anyOf": [
        {
          "type": "string",
          "format": "date",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
        },
        {
          "type": "null"
        }
      ]
    },
    "externalType": {
      "type": "string",
      "minLength": 1,
      "maxLength": 20
    },
    "externalNumber": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    },
    "amountCents": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9999999999
    },
    "lines": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "anyOf": [
              {
                "type": "string",
                "minLength": 1
              },
              {
                "type": "null"
              }
            ]
          },
          "quantityBase": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 1000000000
          },
          "amountCents": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9999999999
          },
          "receipts": {
            "maxItems": 100,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "receiptLineId": {
                  "type": "string",
                  "minLength": 1
                },
                "quantityBase": {
                  "type": "integer",
                  "exclusiveMinimum": 0,
                  "maximum": 1000000000
                },
                "amountCents": {
                  "type": "integer",
                  "minimum": 0,
                  "maximum": 9999999999
                }
              },
              "required": [
                "receiptLineId",
                "quantityBase",
                "amountCents"
              ],
              "additionalProperties": false
            }
          }
        },
        "required": [
          "productId",
          "quantityBase",
          "amountCents"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "operationKey",
    "supplierId",
    "businessDate",
    "externalType",
    "externalNumber",
    "amountCents"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.create](salidas.md#src-worker-supplier-invoices-service-ts-40033) · [Tipos de retorno](salidas.md)

[shared/requests.ts:274](../../src/shared/requests.ts#L274) · [worker/application.ts:792](../../src/worker/application.ts#L792) · [renderer/features/purchases/SupplierInvoicesPanel.tsx:63](../../src/renderer/features/purchases/SupplierInvoicesPanel.tsx#L63)

<a id="supplierinvoices-detail"></a>

## supplierInvoices.detail

`GET /api/v1/supplier-invoices/detail` · [Adaptador](../../src/server/app.ts#L741)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "invoiceId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "afterPosition": {
      "default": -1,
      "type": "integer",
      "minimum": -1,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "invoiceId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.detail](salidas.md#src-worker-supplier-invoices-service-ts-27028) · [Tipos de retorno](salidas.md)

[shared/requests.ts:281](../../src/shared/requests.ts#L281) · [worker/application.ts:798](../../src/worker/application.ts#L798)

<a id="supplierinvoices-inventorygroup"></a>

## supplierInvoices.inventoryGroup

`POST /api/v1/supplier-invoices/inventory-group` · [Adaptador](../../src/server/app.ts#L750)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "productId": {
      "type": "string",
      "minLength": 1
    },
    "lines": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "invoiceLineId": {
            "type": "string",
            "minLength": 1
          },
          "expectedDifferenceCents": {
            "type": "integer",
            "minimum": -9999999999,
            "maximum": 9999999999
          }
        },
        "required": [
          "invoiceLineId",
          "expectedDifferenceCents"
        ],
        "additionalProperties": false
      }
    },
    "expectedStockRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "expectedCostRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "confirmedInventoryValueCents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9999999999
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "operationKey",
    "productId",
    "lines",
    "expectedStockRevision",
    "expectedCostRevision",
    "confirmedInventoryValueCents",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.settleInventoryGroup](salidas.md#src-worker-supplier-invoices-service-ts-6244) · [Tipos de retorno](salidas.md)

[shared/requests.ts:288](../../src/shared/requests.ts#L288) · [worker/application.ts:814](../../src/worker/application.ts#L814) · [renderer/features/purchases/SupplierInvoicesPanel.tsx:303](../../src/renderer/features/purchases/SupplierInvoicesPanel.tsx#L303)

<a id="supplierinvoices-inventoryvaluation"></a>

## supplierInvoices.inventoryValuation

`POST /api/v1/supplier-invoices/inventory-valuation` · [Adaptador](../../src/server/app.ts#L745)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "invoiceLineId": {
      "type": "string",
      "minLength": 1
    },
    "expectedDifferenceCents": {
      "type": "integer",
      "minimum": -9999999999,
      "maximum": 9999999999
    },
    "expectedStockRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "expectedCostRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "confirmedInventoryValueCents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9999999999
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "operationKey",
    "invoiceLineId",
    "expectedDifferenceCents",
    "expectedStockRevision",
    "expectedCostRevision",
    "confirmedInventoryValueCents",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.settleInventoryValue](salidas.md#src-worker-supplier-invoices-service-ts-10591) · [Tipos de retorno](salidas.md)

[shared/requests.ts:287](../../src/shared/requests.ts#L287) · [worker/application.ts:809](../../src/worker/application.ts#L809)

<a id="supplierinvoices-list"></a>

## supplierInvoices.list

`GET /api/v1/supplier-invoices` · [Adaptador](../../src/server/app.ts#L690)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "OPEN",
        "PAID",
        "REVERSED"
      ]
    },
    "supplierId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "cursor": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "limit": {
      "default": 50,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.list](salidas.md#src-worker-supplier-invoices-service-ts-31216) · [Tipos de retorno](salidas.md)

[shared/requests.ts:275](../../src/shared/requests.ts#L275) · [worker/application.ts:794](../../src/worker/application.ts#L794) · [renderer/features/purchases/SupplierInvoicesPanel.tsx:63](../../src/renderer/features/purchases/SupplierInvoicesPanel.tsx#L63)

<a id="supplierinvoices-match"></a>

## supplierInvoices.match

`POST /api/v1/supplier-invoices/match` · [Adaptador](../../src/server/app.ts#L743)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "allocations": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "invoiceLineId": {
            "type": "string",
            "minLength": 1
          },
          "receiptLineId": {
            "type": "string",
            "minLength": 1
          },
          "quantityBase": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 1000000000
          },
          "amountCents": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9999999999
          }
        },
        "required": [
          "invoiceLineId",
          "receiptLineId",
          "quantityBase",
          "amountCents"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "operationKey",
    "allocations"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.match](salidas.md#src-worker-supplier-invoices-service-ts-22933) · [Tipos de retorno](salidas.md)

[shared/requests.ts:285](../../src/shared/requests.ts#L285) · [worker/application.ts:802](../../src/worker/application.ts#L802) · [renderer/features/purchases/SupplierInvoicesPanel.tsx:358](../../src/renderer/features/purchases/SupplierInvoicesPanel.tsx#L358)

<a id="supplierinvoices-pendinginventorygroup"></a>

## supplierInvoices.pendingInventoryGroup

`POST /api/v1/supplier-invoices/pending-inventory-group` · [Adaptador](../../src/server/app.ts#L752)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "productId": {
      "type": "string",
      "minLength": 1
    }
  },
  "required": [
    "productId"
  ]
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.pendingInventoryGroup](salidas.md#src-worker-supplier-invoices-service-ts-4836) · [Tipos de retorno](salidas.md)

[shared/requests.ts:290](../../src/shared/requests.ts#L290) · [worker/application.ts:824](../../src/worker/application.ts#L824) · [renderer/features/purchases/SupplierInvoicesPanel.tsx:268](../../src/renderer/features/purchases/SupplierInvoicesPanel.tsx#L268)

<a id="supplierinvoices-periodadjustment"></a>

## supplierInvoices.periodAdjustment

`POST /api/v1/supplier-invoices/period-adjustment` · [Adaptador](../../src/server/app.ts#L751)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "invoiceLineId": {
      "type": "string",
      "minLength": 1
    },
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "operationKey",
    "invoiceLineId",
    "businessDate",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.recognizePeriodAdjustment](salidas.md#src-worker-supplier-invoices-service-ts-1277) · [Tipos de retorno](salidas.md)

[shared/requests.ts:289](../../src/shared/requests.ts#L289) · [worker/application.ts:819](../../src/worker/application.ts#L819) · [renderer/features/purchases/SupplierInvoicesPanel.tsx:334](../../src/renderer/features/purchases/SupplierInvoicesPanel.tsx#L334)

<a id="supplierinvoices-receive"></a>

## supplierInvoices.receive

`POST /api/v1/supplier-invoices/receive` · [Adaptador](../../src/server/app.ts#L758)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "anyOf": [
    {
      "type": "object",
      "properties": {
        "receiptKey": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "supplierId": {
          "anyOf": [
            {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            {
              "type": "null"
            }
          ]
        },
        "businessDate": {
          "type": "string",
          "format": "date",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
        },
        "lines": {
          "maxItems": 200,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "lineId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "productId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "quantityBase": {
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000000
              },
              "unitCostCents": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9999999999
              },
              "expectedProductRevision": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "presentation": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                  },
                  "expectedRevision": {
                    "type": "integer",
                    "exclusiveMinimum": 0,
                    "maximum": 9007199254740991
                  },
                  "count": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 1000000000
                  },
                  "costCents": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 9999999999
                  }
                },
                "required": [
                  "id",
                  "expectedRevision",
                  "count",
                  "costCents"
                ],
                "additionalProperties": false
              },
              "lotCode": {
                "type": "string",
                "minLength": 1,
                "maxLength": 80
              },
              "expiresOn": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date",
                    "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "lots": {
                "minItems": 1,
                "maxItems": 100,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 80
                    },
                    "expiresOn": {
                      "anyOf": [
                        {
                          "type": "string",
                          "format": "date",
                          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
                        },
                        {
                          "type": "null"
                        }
                      ]
                    },
                    "quantityBase": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 1000000000
                    }
                  },
                  "required": [
                    "code",
                    "expiresOn",
                    "quantityBase"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "lineId",
              "productId",
              "quantityBase",
              "unitCostCents",
              "expectedProductRevision"
            ],
            "additionalProperties": false
          }
        },
        "expectedDraftRevision": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "allocations": {
          "minItems": 1,
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "lineId": {
                "type": "string",
                "minLength": 1
              },
              "invoiceLineId": {
                "type": "string",
                "minLength": 1
              },
              "quantityBase": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 1000000000
              },
              "amountCents": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9999999999
              }
            },
            "required": [
              "lineId",
              "invoiceLineId",
              "quantityBase",
              "amountCents"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "receiptKey",
        "supplierId",
        "businessDate",
        "lines",
        "allocations"
      ],
      "additionalProperties": false
    },
    {
      "type": "object",
      "properties": {
        "receiptKey": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "supplierId": {
          "anyOf": [
            {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            {
              "type": "null"
            }
          ]
        },
        "businessDate": {
          "type": "string",
          "format": "date",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
        },
        "lines": {
          "maxItems": 200,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "lineId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "productId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "quantityBase": {
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000000
              },
              "unitCostCents": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9999999999
              },
              "expectedProductRevision": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "presentation": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
                  },
                  "expectedRevision": {
                    "type": "integer",
                    "exclusiveMinimum": 0,
                    "maximum": 9007199254740991
                  },
                  "count": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 1000000000
                  },
                  "costCents": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 9999999999
                  }
                },
                "required": [
                  "id",
                  "expectedRevision",
                  "count",
                  "costCents"
                ],
                "additionalProperties": false
              },
              "lotCode": {
                "type": "string",
                "minLength": 1,
                "maxLength": 80
              },
              "expiresOn": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date",
                    "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "lots": {
                "minItems": 1,
                "maxItems": 100,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 80
                    },
                    "expiresOn": {
                      "anyOf": [
                        {
                          "type": "string",
                          "format": "date",
                          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
                        },
                        {
                          "type": "null"
                        }
                      ]
                    },
                    "quantityBase": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 1000000000
                    }
                  },
                  "required": [
                    "code",
                    "expiresOn",
                    "quantityBase"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "lineId",
              "productId",
              "quantityBase",
              "unitCostCents",
              "expectedProductRevision"
            ],
            "additionalProperties": false
          }
        },
        "expectedDraftRevision": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        }
      },
      "required": [
        "receiptKey",
        "supplierId",
        "businessDate",
        "lines"
      ],
      "additionalProperties": false
    }
  ]
}
```

Métodos y retornos de la rama · [receiveForSupplierInvoices](salidas.md#src-worker-supplier-invoices-linked-receipt-ts-391) · [PurchaseService.receive](salidas.md#src-worker-purchases-service-ts-5879) · [Tipos de retorno](salidas.md)

[shared/requests.ts:425](../../src/shared/requests.ts#L425) · [worker/application.ts:833](../../src/worker/application.ts#L833) · [renderer/features/purchases/PurchaseDraft.tsx:185](../../src/renderer/features/purchases/PurchaseDraft.tsx#L185)

<a id="supplierinvoices-reverse"></a>

## supplierInvoices.reverse

`POST /api/v1/supplier-invoices/reverse` · [Adaptador](../../src/server/app.ts#L757)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "invoiceId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "invoiceId",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierInvoiceService.create](salidas.md#src-worker-supplier-invoices-service-ts-40033) · [SupplierInvoiceService.list](salidas.md#src-worker-supplier-invoices-service-ts-31216) · [SupplierInvoiceService.detail](salidas.md#src-worker-supplier-invoices-service-ts-27028) · [SupplierInvoiceService.match](salidas.md#src-worker-supplier-invoices-service-ts-22933) · [SupplierInvoiceService.recordCostReview](salidas.md#src-worker-supplier-invoices-service-ts-18597) · [SupplierInvoiceService.settleInventoryValue](salidas.md#src-worker-supplier-invoices-service-ts-10591) · [SupplierInvoiceService.settleInventoryGroup](salidas.md#src-worker-supplier-invoices-service-ts-6244) · [SupplierInvoiceService.recognizePeriodAdjustment](salidas.md#src-worker-supplier-invoices-service-ts-1277) · [SupplierInvoiceService.pendingInventoryGroup](salidas.md#src-worker-supplier-invoices-service-ts-4836) · [SupplierInvoiceService.reverse](salidas.md#src-worker-supplier-invoices-service-ts-33085) · [Tipos de retorno](salidas.md)

[shared/requests.ts:291](../../src/shared/requests.ts#L291) · [worker/application.ts:789](../../src/worker/application.ts#L789)

<a id="supplierreturns-applycreditbalance"></a>

## supplierReturns.applyCreditBalance

`POST /api/v1/supplier-returns/apply-credit-balance` · [Adaptador](../../src/server/app.ts#L700)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "creditId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "invoiceId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "amountCents": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9999999999
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "creditId",
    "invoiceId",
    "amountCents",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.applyCreditBalance](salidas.md#src-worker-supplier-returns-service-ts-17633) · [Tipos de retorno](salidas.md)

[shared/requests.ts:268](../../src/shared/requests.ts#L268) · [worker/application.ts:765](../../src/worker/application.ts#L765) · [worker/supplier-returns/service.ts:506](../../src/worker/supplier-returns/service.ts#L506) · [renderer/features/purchases/SupplierReturnCreditsPanel.tsx:139](../../src/renderer/features/purchases/SupplierReturnCreditsPanel.tsx#L139)

<a id="supplierreturns-cancel"></a>

## supplierReturns.cancel

`POST /api/v1/supplier-returns/cancel` · [Adaptador](../../src/server/app.ts#L696)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "returnId": {
      "type": "string",
      "minLength": 1
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "returnId",
    "expectedRevision",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.cancelDraft](salidas.md#src-worker-supplier-returns-service-ts-47768) · [Tipos de retorno](salidas.md)

[shared/requests.ts:264](../../src/shared/requests.ts#L264) · [worker/application.ts:757](../../src/worker/application.ts#L757) · [renderer/features/purchases/SupplierReturnsPanel.tsx:414](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx#L414)

<a id="supplierreturns-create"></a>

## supplierReturns.create

`POST /api/v1/supplier-returns` · [Adaptador](../../src/server/app.ts#L695)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    },
    "supplierId": {
      "type": "string",
      "minLength": 1
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    },
    "lines": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "purchaseItemId": {
            "type": "string",
            "minLength": 1
          },
          "lotId": {
            "type": "string",
            "minLength": 1
          },
          "quantityBase": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 1000000000
          }
        },
        "required": [
          "purchaseItemId",
          "quantityBase"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "operationKey",
    "supplierId",
    "reason",
    "lines"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.createDraft](salidas.md#src-worker-supplier-returns-service-ts-49825) · [Tipos de retorno](salidas.md)

[shared/requests.ts:263](../../src/shared/requests.ts#L263) · [worker/application.ts:755](../../src/worker/application.ts#L755) · [renderer/features/purchases/SupplierReturnsPanel.tsx:147](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx#L147)

<a id="supplierreturns-credit"></a>

## supplierReturns.credit

`POST /api/v1/supplier-returns/credit` · [Adaptador](../../src/server/app.ts#L698)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "returnLineId": {
      "type": "string",
      "minLength": 1
    },
    "invoiceId": {
      "type": "string",
      "minLength": 1
    },
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    },
    "quantityBase": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 1000000000
    },
    "amountCents": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9999999999
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "returnLineId",
    "invoiceId",
    "operationKey",
    "quantityBase",
    "amountCents",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.resolveCredit](salidas.md#src-worker-supplier-returns-service-ts-32403) · [Tipos de retorno](salidas.md)

[shared/requests.ts:266](../../src/shared/requests.ts#L266) · [worker/application.ts:761](../../src/worker/application.ts#L761) · [worker/supplier-returns/service.ts:903](../../src/worker/supplier-returns/service.ts#L903)

<a id="supplierreturns-creditbalance"></a>

## supplierReturns.creditBalance

`POST /api/v1/supplier-returns/credit-balance` · [Adaptador](../../src/server/app.ts#L699)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "returnLineId": {
      "type": "string",
      "minLength": 1
    },
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    },
    "quantityBase": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 1000000000
    },
    "amountCents": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9999999999
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "returnLineId",
    "operationKey",
    "quantityBase",
    "amountCents",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.resolveCreditBalance](salidas.md#src-worker-supplier-returns-service-ts-13729) · [Tipos de retorno](salidas.md)

[shared/requests.ts:267](../../src/shared/requests.ts#L267) · [worker/application.ts:763](../../src/worker/application.ts#L763) · [worker/supplier-returns/service.ts:408](../../src/worker/supplier-returns/service.ts#L408) · [renderer/features/purchases/SupplierReturnsPanel.tsx:162](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx#L162)

<a id="supplierreturns-credithistory"></a>

## supplierReturns.creditHistory

`GET /api/v1/supplier-returns/credit-history` · [Adaptador](../../src/server/app.ts#L694)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "creditId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "limit": {
      "default": 50,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 1000
    }
  },
  "required": [
    "creditId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.creditHistory](salidas.md#src-worker-supplier-returns-service-ts-7286) · [Tipos de retorno](salidas.md)

[shared/requests.ts:270](../../src/shared/requests.ts#L270) · [worker/application.ts:767](../../src/worker/application.ts#L767) · [worker/features/service.ts:591](../../src/worker/features/service.ts#L591)

<a id="supplierreturns-detail"></a>

## supplierReturns.detail

`GET /api/v1/supplier-returns/detail` · [Adaptador](../../src/server/app.ts#L693)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "returnId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "returnId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.detail](salidas.md#src-worker-supplier-returns-service-ts-24168) · [Tipos de retorno](salidas.md)

[shared/requests.ts:262](../../src/shared/requests.ts#L262) · [worker/application.ts:753](../../src/worker/application.ts#L753) · [worker/features/service.ts:591](../../src/worker/features/service.ts#L591)

<a id="supplierreturns-list"></a>

## supplierReturns.list

`GET /api/v1/supplier-returns` · [Adaptador](../../src/server/app.ts#L691)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "supplierId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "status": {
      "type": "string",
      "enum": [
        "DRAFT",
        "SENT",
        "CLOSED",
        "CANCELLED"
      ]
    },
    "limit": {
      "default": 50,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "minLength": 1,
      "maxLength": 2000
    }
  },
  "required": [
    "supplierId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.list](salidas.md#src-worker-supplier-returns-service-ts-21542) · [Tipos de retorno](salidas.md)

[server/excel.ts:675](../../src/server/excel.ts#L675) · [shared/requests.ts:260](../../src/shared/requests.ts#L260) · [worker/application.ts:751](../../src/worker/application.ts#L751) · [worker/features/service.ts:591](../../src/worker/features/service.ts#L591) · [renderer/features/purchases/SupplierReturnsPanel.tsx:147](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx#L147)

<a id="supplierreturns-locations"></a>

## supplierReturns.locations

`GET /api/v1/supplier-returns/locations` · [Adaptador](../../src/server/app.ts#L692)
```ts
() => ({})
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.listLocations](salidas.md#src-worker-locations-service-ts-3642) · [Tipos de retorno](salidas.md)

[shared/requests.ts:261](../../src/shared/requests.ts#L261) · [worker/application.ts:747](../../src/worker/application.ts#L747) · [renderer/features/purchases/SupplierReturnsPanel.tsx:104](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx#L104)

<a id="supplierreturns-nonfinancial"></a>

## supplierReturns.nonfinancial

`POST /api/v1/supplier-returns/nonfinancial` · [Adaptador](../../src/server/app.ts#L711)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "returnLineId": {
      "type": "string",
      "minLength": 1
    },
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    },
    "kind": {
      "type": "string",
      "enum": [
        "REJECTED",
        "LOSS"
      ]
    },
    "quantityBase": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 1000000000
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "returnLineId",
    "operationKey",
    "kind",
    "quantityBase",
    "reason"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:272](../../src/shared/requests.ts#L272) · [worker/application.ts:732](../../src/worker/application.ts#L732) · [renderer/features/purchases/SupplierReturnsPanel.tsx:175](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx#L175)

<a id="supplierreturns-replacement"></a>

## supplierReturns.replacement

`POST /api/v1/supplier-returns/replacement` · [Adaptador](../../src/server/app.ts#L710)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "returnLineId": {
      "type": "string",
      "minLength": 1
    },
    "replacementItemId": {
      "type": "string",
      "minLength": 1
    },
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    },
    "quantityBase": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 1000000000
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "returnLineId",
    "replacementItemId",
    "operationKey",
    "quantityBase",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.resolveReplacement](salidas.md#src-worker-supplier-returns-service-ts-27027) · [Tipos de retorno](salidas.md)

[shared/requests.ts:271](../../src/shared/requests.ts#L271) · [worker/application.ts:774](../../src/worker/application.ts#L774) · [worker/supplier-returns/service.ts:792](../../src/worker/supplier-returns/service.ts#L792) · [renderer/features/purchases/SupplierReturnsPanel.tsx:200](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx#L200)

<a id="supplierreturns-returnphysical"></a>

## supplierReturns.returnPhysical

`POST /api/v1/supplier-returns/return-physical` · [Adaptador](../../src/server/app.ts#L712)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "returnLineId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "quantityBase": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 1000000000
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "returnLineId",
    "operationKey",
    "quantityBase",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.returnPhysical](salidas.md#src-worker-supplier-returns-service-ts-1592) · [Tipos de retorno](salidas.md)

[shared/requests.ts:273](../../src/shared/requests.ts#L273) · [worker/application.ts:776](../../src/worker/application.ts#L776) · [worker/supplier-returns/service.ts:166](../../src/worker/supplier-returns/service.ts#L166) · [renderer/features/purchases/SupplierReturnsPanel.tsx:169](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx#L169)

<a id="supplierreturns-reversecreditapplication"></a>

## supplierReturns.reverseCreditApplication

`POST /api/v1/supplier-returns/reverse-credit-application` · [Adaptador](../../src/server/app.ts#L705)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "applicationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "applicationId",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.reverseCreditApplication](salidas.md#src-worker-supplier-returns-service-ts-9441) · [Tipos de retorno](salidas.md)

[shared/requests.ts:269](../../src/shared/requests.ts#L269) · [worker/application.ts:769](../../src/worker/application.ts#L769) · [worker/supplier-returns/service.ts:318](../../src/worker/supplier-returns/service.ts#L318) · [renderer/features/purchases/SupplierReturnCreditsPanel.tsx:176](../../src/renderer/features/purchases/SupplierReturnCreditsPanel.tsx#L176)

<a id="supplierreturns-send"></a>

## supplierReturns.send

`POST /api/v1/supplier-returns/send` · [Adaptador](../../src/server/app.ts#L697)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "returnId": {
      "type": "string",
      "minLength": 1
    },
    "locationId": {
      "type": "string",
      "minLength": 1
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    }
  },
  "required": [
    "returnId",
    "locationId",
    "expectedRevision",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [SupplierReturnsService.send](salidas.md#src-worker-supplier-returns-service-ts-41123) · [Tipos de retorno](salidas.md)

[shared/requests.ts:265](../../src/shared/requests.ts#L265) · [worker/application.ts:759](../../src/worker/application.ts#L759) · [worker/supplier-returns/service.ts:1130](../../src/worker/supplier-returns/service.ts#L1130) · [renderer/features/purchases/SupplierReturnsPanel.tsx:391](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx#L391)

<a id="suppliers-get"></a>

## suppliers.get

`GET /api/v1/suppliers/:id` · [Adaptador](../../src/server/app.ts#L640)
```ts
(r) => ({ supplierId: params(r).id })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "supplierId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "supplierId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.supplier](salidas.md#src-worker-purchases-service-ts-3712) · [Tipos de retorno](salidas.md)

[shared/requests.ts:406](../../src/shared/requests.ts#L406) · [worker/application.ts:1248](../../src/worker/application.ts#L1248)

<a id="suppliers-save"></a>

## suppliers.save

`POST /api/v1/suppliers` · [Adaptador](../../src/server/app.ts#L641)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 140
    },
    "phone": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 40
        },
        {
          "type": "null"
        }
      ]
    },
    "contactName": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        {
          "type": "null"
        }
      ]
    },
    "address": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 240
        },
        {
          "type": "null"
        }
      ]
    },
    "notes": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1,
          "maxLength": 1000
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "name"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.saveSupplier](salidas.md#src-worker-purchases-service-ts-3200) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:28](../../src/renderer/features/audit/operation-labels.ts#L28) · [shared/requests.ts:407](../../src/shared/requests.ts#L407) · [worker/application.ts:1252](../../src/worker/application.ts#L1252) · [renderer/web-client.ts:251](../../src/renderer/web-client.ts#L251)

<a id="suppliers-search"></a>

## suppliers.search

`GET /api/v1/suppliers` · [Adaptador](../../src/server/app.ts#L639)
```ts
(r) => ({ limit: 50, ...query(r) })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "default": "",
      "type": "string",
      "maxLength": 120
    },
    "status": {
      "default": "ACTIVE",
      "type": "string",
      "enum": [
        "ALL",
        "ACTIVE",
        "INACTIVE"
      ]
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 1200
    }
  },
  "required": [
    "limit"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.searchSuppliers](salidas.md#src-worker-purchases-service-ts-3584) · [Tipos de retorno](salidas.md)

[server/excel.ts:281](../../src/server/excel.ts#L281) · [shared/requests.ts:405](../../src/shared/requests.ts#L405) · [worker/application.ts:1246](../../src/worker/application.ts#L1246) · [worker/control/workspace.ts:21](../../src/worker/control/workspace.ts#L21) · [renderer/web-client.ts:251](../../src/renderer/web-client.ts#L251)

<a id="suppliers-setactive"></a>

## suppliers.setActive

`POST /api/v1/suppliers/active` · [Adaptador](../../src/server/app.ts#L642)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "supplierId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "active": {
      "type": "boolean"
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "supplierId",
    "active",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [PurchaseService.setSupplierActive](salidas.md#src-worker-purchases-service-ts-3382) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:29](../../src/renderer/features/audit/operation-labels.ts#L29) · [shared/requests.ts:408](../../src/shared/requests.ts#L408) · [worker/application.ts:1254](../../src/worker/application.ts#L1254) · [renderer/web-client.ts:252](../../src/renderer/web-client.ts#L252)

<a id="terminals-active"></a>

## terminals.active

`GET /api/v1/terminals/active` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

[shared/operations.ts:38](../../src/shared/operations.ts#L38) · [worker/operations/service.ts:64](../../src/worker/operations/service.ts#L64) · [renderer/components/ExportButton.tsx:196](../../src/renderer/components/ExportButton.tsx#L196) · [renderer/features/register/RegisterGate.tsx:27](../../src/renderer/features/register/RegisterGate.tsx#L27) · [renderer/features/register/ShiftHistory.tsx:36](../../src/renderer/features/register/ShiftHistory.tsx#L36)

<a id="terminals-list"></a>

## terminals.list

`GET /api/v1/terminals` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

[shared/operations.ts:39](../../src/shared/operations.ts#L39) · [worker/operations/service.ts:58](../../src/worker/operations/service.ts#L58) · [renderer/features/settings/SettingsPage.tsx:417](../../src/renderer/features/settings/SettingsPage.tsx#L417)

<a id="terminals-save"></a>

## terminals.save

`POST /api/v1/terminals` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "name": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    },
    "active": {
      "type": "boolean"
    }
  },
  "required": [
    "name",
    "active"
  ],
  "additionalProperties": false
}
```

[renderer/features/audit/operation-labels.ts:19](../../src/renderer/features/audit/operation-labels.ts#L19) · [renderer/features/settings/SettingsPage.tsx:412](../../src/renderer/features/settings/SettingsPage.tsx#L412) · [shared/operations.ts:40](../../src/shared/operations.ts#L40) · [worker/operations/service.ts:74](../../src/worker/operations/service.ts#L74) · [renderer/features/settings/SettingsPage.tsx:417](../../src/renderer/features/settings/SettingsPage.tsx#L417)

<a id="transfers-cancel"></a>

## transfers.cancel

`POST /api/v1/transfers/cancel` · [Adaptador](../../src/server/app.ts#L669)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "transferId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "transferId",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.cancel](salidas.md#src-worker-locations-service-ts-23861) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:54](../../src/renderer/features/audit/operation-labels.ts#L54) · [shared/requests.ts:446](../../src/shared/requests.ts#L446) · [worker/application.ts:1314](../../src/worker/application.ts#L1314) · [worker/features/service.ts:638](../../src/worker/features/service.ts#L638) · [renderer/web-client.ts:285](../../src/renderer/web-client.ts#L285)

<a id="transfers-closerequest"></a>

## transfers.closeRequest

`POST /api/v1/transfers/requests/close` · [Adaptador](../../src/server/app.ts#L664)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "requestId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "requestId",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.closeRequest](salidas.md#src-worker-locations-service-ts-29055) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:59](../../src/renderer/features/audit/operation-labels.ts#L59) · [shared/requests.ts:441](../../src/shared/requests.ts#L441) · [worker/application.ts:1302](../../src/worker/application.ts#L1302) · [worker/features/service.ts:640](../../src/worker/features/service.ts#L640) · [renderer/web-client.ts:280](../../src/renderer/web-client.ts#L280)

<a id="transfers-detail"></a>

## transfers.detail

`GET /api/v1/transfers/:id` · [Adaptador](../../src/server/app.ts#L666)
```ts
(r) => ({ transferId: params(r).id })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "transferId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "transferId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.detail](salidas.md#src-worker-locations-service-ts-32078) · [Tipos de retorno](salidas.md)

[server/excel.ts:419](../../src/server/excel.ts#L419) · [shared/requests.ts:443](../../src/shared/requests.ts#L443) · [worker/application.ts:1306](../../src/worker/application.ts#L1306) · [worker/features/service.ts:636](../../src/worker/features/service.ts#L636)

<a id="transfers-dispatch"></a>

## transfers.dispatch

`POST /api/v1/transfers` · [Adaptador](../../src/server/app.ts#L667)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "fromLocationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "toLocationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "note": {
      "default": "",
      "type": "string",
      "maxLength": 240
    },
    "items": {
      "minItems": 1,
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "quantityBase": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000000000
          }
        },
        "required": [
          "productId",
          "quantityBase"
        ],
        "additionalProperties": false
      }
    },
    "requestId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "operationKey",
    "fromLocationId",
    "toLocationId",
    "items"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.dispatch](salidas.md#src-worker-locations-service-ts-15430) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:60](../../src/renderer/features/audit/operation-labels.ts#L60) · [shared/requests.ts:444](../../src/shared/requests.ts#L444) · [worker/application.ts:1310](../../src/worker/application.ts#L1310) · [renderer/web-client.ts:283](../../src/renderer/web-client.ts#L283)

<a id="transfers-list"></a>

## transfers.list

`GET /api/v1/transfers` · [Adaptador](../../src/server/app.ts#L665)
```ts
(r) => ({ limit: 30, ...query(r) })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "default": "ALL",
      "type": "string",
      "enum": [
        "ALL",
        "IN_TRANSIT",
        "RECEIVED",
        "CANCELLED"
      ]
    },
    "limit": {
      "default": 30,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.listTransfers](salidas.md#src-worker-locations-service-ts-31503) · [Tipos de retorno](salidas.md)

[server/excel.ts:411](../../src/server/excel.ts#L411) · [shared/requests.ts:442](../../src/shared/requests.ts#L442) · [worker/application.ts:1304](../../src/worker/application.ts#L1304) · [worker/control/workspace.ts:23](../../src/worker/control/workspace.ts#L23) · [worker/features/service.ts:635](../../src/worker/features/service.ts#L635) · [renderer/web-client.ts:283](../../src/renderer/web-client.ts#L283)

<a id="transfers-receive"></a>

## transfers.receive

`POST /api/v1/transfers/receive` · [Adaptador](../../src/server/app.ts#L668)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "transferId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "items": {
      "minItems": 1,
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "receivedBase": {
            "type": "integer",
            "minimum": 0,
            "maximum": 1000000000
          }
        },
        "required": [
          "productId",
          "receivedBase"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "transferId",
    "operationKey",
    "items"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.receive](salidas.md#src-worker-locations-service-ts-20144) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:53](../../src/renderer/features/audit/operation-labels.ts#L53) · [shared/requests.ts:445](../../src/shared/requests.ts#L445) · [worker/application.ts:1312](../../src/worker/application.ts#L1312) · [worker/features/service.ts:637](../../src/worker/features/service.ts#L637) · [renderer/web-client.ts:284](../../src/renderer/web-client.ts#L284)

<a id="transfers-request"></a>

## transfers.request

`POST /api/v1/transfers/requests` · [Adaptador](../../src/server/app.ts#L663)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "fromLocationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "toLocationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "note": {
      "default": "",
      "type": "string",
      "maxLength": 240
    },
    "items": {
      "minItems": 1,
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "quantityBase": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000000000
          }
        },
        "required": [
          "productId",
          "quantityBase"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "operationKey",
    "fromLocationId",
    "toLocationId",
    "items"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.createRequest](salidas.md#src-worker-locations-service-ts-26670) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:58](../../src/renderer/features/audit/operation-labels.ts#L58) · [shared/requests.ts:440](../../src/shared/requests.ts#L440) · [worker/application.ts:1300](../../src/worker/application.ts#L1300) · [renderer/web-client.ts:279](../../src/renderer/web-client.ts#L279)

<a id="transfers-requests"></a>

## transfers.requests

`GET /api/v1/transfers/requests` · [Adaptador](../../src/server/app.ts#L662)
```ts
() => ({})
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.listRequests](salidas.md#src-worker-locations-service-ts-28719) · [Tipos de retorno](salidas.md)

[shared/requests.ts:439](../../src/shared/requests.ts#L439) · [worker/application.ts:1298](../../src/worker/application.ts#L1298) · [worker/features/service.ts:639](../../src/worker/features/service.ts#L639) · [renderer/web-client.ts:279](../../src/renderer/web-client.ts#L279)

<a id="users-list"></a>

## users.list

`GET /api/v1/users` · [Adaptador](../../src/server/app.ts#L558)
```ts
() => null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "null"
}
```

Métodos y retornos de la rama · [AuthService.listUsers](salidas.md#src-worker-auth-service-ts-8615) · [Tipos de retorno](salidas.md)

[server/excel.ts:226](../../src/server/excel.ts#L226) · [shared/requests.ts:321](../../src/shared/requests.ts#L321) · [worker/application.ts:339](../../src/worker/application.ts#L339) · [worker/auth/service.ts:216](../../src/worker/auth/service.ts#L216) · [worker/control/workspace.ts:28](../../src/worker/control/workspace.ts#L28) · [renderer/web-client.ts:144](../../src/renderer/web-client.ts#L144)

<a id="users-save"></a>

## users.save

`POST /api/v1/users` · [Adaptador](../../src/server/app.ts#L561)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "username": {
      "type": "string",
      "minLength": 3,
      "maxLength": 40,
      "pattern": "^[a-z0-9._-]+$"
    },
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 100
    },
    "role": {
      "type": "string",
      "enum": [
        "SELLER",
        "SUPERVISOR",
        "OWNER",
        "ADMIN",
        "CONSULTANT"
      ]
    },
    "active": {
      "type": "boolean"
    },
    "password": {
      "type": "string",
      "minLength": 8,
      "maxLength": 128,
      "allOf": [
        {
          "pattern": "[A-Z]"
        },
        {
          "pattern": "[^A-Za-z0-9]"
        }
      ]
    },
    "businessUnitId": {
      "anyOf": [
        {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        {
          "type": "null"
        }
      ]
    },
    "locationIds": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    }
  },
  "required": [
    "username",
    "name",
    "role",
    "active"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [AuthService.saveUser](salidas.md#src-worker-auth-service-ts-9508) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:20](../../src/renderer/features/audit/operation-labels.ts#L20) · [shared/requests.ts:322](../../src/shared/requests.ts#L322) · [worker/application.ts:341](../../src/worker/application.ts#L341) · [worker/auth/service.ts:240](../../src/worker/auth/service.ts#L240) · [renderer/web-client.ts:144](../../src/renderer/web-client.ts#L144)
