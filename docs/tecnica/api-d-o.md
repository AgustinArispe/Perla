# Contratos D-O

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Cómo leer las entradas y respuestas](contratos.md) · [Buscar ruta](rutas.md)

<a id="dashboard-compare"></a>

## dashboard.compare

`GET /api/v1/dashboard/comparison` · [Adaptador](../../src/server/app.ts#L811)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "preset": {
      "type": "string",
      "enum": [
        "TODAY",
        "WEEK",
        "MONTH",
        "CUSTOM"
      ]
    },
    "from": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "to": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    }
  },
  "required": [
    "preset"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [MonthlyReports.compare](salidas.md#src-worker-reports-queries-ts-5909) · [Tipos de retorno](salidas.md)

[server/excel.ts:842](../../src/server/excel.ts#L842) · [shared/requests.ts:312](../../src/shared/requests.ts#L312) · [worker/application.ts:1041](../../src/worker/application.ts#L1041) · [renderer/web-client.ts:136](../../src/renderer/web-client.ts#L136)

<a id="dashboard-monthly"></a>

## dashboard.monthly

`GET /api/v1/dashboard/monthly` · [Adaptador](../../src/server/app.ts#L780)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "month": {
      "type": "string",
      "pattern": "^[1-9]\\d{3}-(0[1-9]|1[0-2])$"
    }
  },
  "required": [
    "month"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [MonthlyReports.month](salidas.md#src-worker-reports-queries-ts-6460) · [Tipos de retorno](salidas.md)

[server/excel.ts:888](../../src/server/excel.ts#L888) · [shared/requests.ts:311](../../src/shared/requests.ts#L311) · [worker/application.ts:1039](../../src/worker/application.ts#L1039) · [worker/control/workspace.ts:289](../../src/worker/control/workspace.ts#L289) · [renderer/web-client.ts:135](../../src/renderer/web-client.ts#L135)

<a id="deliverynotes-cancel"></a>

## deliveryNotes.cancel

`POST /api/v1/delivery-notes/cancel` · [Adaptador](../../src/server/app.ts#L636)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "noteId": {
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
    "noteId",
    "expectedRevision",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [DeliveryNoteService.act](salidas.md#src-worker-delivery-notes-service-ts-17746) · [Tipos de retorno](salidas.md)

[shared/requests.ts:402](../../src/shared/requests.ts#L402) · [worker/application.ts:1027](../../src/worker/application.ts#L1027) · [renderer/web-client.ts:241](../../src/renderer/web-client.ts#L241)

<a id="deliverynotes-create"></a>

## deliveryNotes.create

`POST /api/v1/delivery-notes` · [Adaptador](../../src/server/app.ts#L634)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "kind": {
      "type": "string",
      "enum": [
        "SALE",
        "PURCHASE",
        "TRANSFER"
      ]
    },
    "sourceId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "recipient": {
      "type": "string",
      "minLength": 2,
      "maxLength": 160
    },
    "address": {
      "default": "",
      "type": "string",
      "maxLength": 300
    },
    "reference": {
      "default": "",
      "type": "string",
      "maxLength": 80
    },
    "note": {
      "default": "",
      "type": "string",
      "maxLength": 1000
    }
  },
  "required": [
    "kind",
    "sourceId",
    "operationKey",
    "recipient"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [DeliveryNoteService.create](salidas.md#src-worker-delivery-notes-service-ts-14005) · [Tipos de retorno](salidas.md)

[shared/requests.ts:397](../../src/shared/requests.ts#L397) · [worker/application.ts:1016](../../src/worker/application.ts#L1016) · [renderer/web-client.ts:239](../../src/renderer/web-client.ts#L239)

<a id="deliverynotes-deliver"></a>

## deliveryNotes.deliver

`POST /api/v1/delivery-notes/deliver` · [Adaptador](../../src/server/app.ts#L635)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "noteId": {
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
    "noteId",
    "expectedRevision",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [DeliveryNoteService.act](salidas.md#src-worker-delivery-notes-service-ts-17746) · [Tipos de retorno](salidas.md)

[shared/requests.ts:401](../../src/shared/requests.ts#L401) · [worker/application.ts:1021](../../src/worker/application.ts#L1021) · [renderer/web-client.ts:240](../../src/renderer/web-client.ts#L240)

<a id="deliverynotes-detail"></a>

## deliveryNotes.detail

`GET /api/v1/delivery-notes/:id` · [Adaptador](../../src/server/app.ts#L631)
```ts
(r) => ({
    noteId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "noteId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "noteId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [DeliveryNoteService.detail](salidas.md#src-worker-delivery-notes-service-ts-8246) · [Tipos de retorno](salidas.md)

[shared/requests.ts:400](../../src/shared/requests.ts#L400) · [worker/application.ts:1011](../../src/worker/application.ts#L1011)

<a id="deliverynotes-list"></a>

## deliveryNotes.list

`GET /api/v1/delivery-notes` · [Adaptador](../../src/server/app.ts#L622)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "search": {
      "type": "string",
      "maxLength": 120
    },
    "kind": {
      "type": "string",
      "enum": [
        "SALE",
        "PURCHASE",
        "TRANSFER"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "ISSUED",
        "DELIVERED",
        "CANCELLED",
        "TO_CONFIRM",
        "TO_INVOICE",
        "INVOICED",
        "INTERNAL"
      ]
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

Métodos y retornos de la rama · [DeliveryNoteService.list](salidas.md#src-worker-delivery-notes-service-ts-11216) · [Tipos de retorno](salidas.md)

[shared/requests.ts:398](../../src/shared/requests.ts#L398) · [worker/application.ts:1001](../../src/worker/application.ts#L1001) · [renderer/web-client.ts:239](../../src/renderer/web-client.ts#L239)

<a id="deliverynotes-sources"></a>

## deliveryNotes.sources

`GET /api/v1/delivery-notes/sources` · [Adaptador](../../src/server/app.ts#L623)
```ts
(r) => {
    const input = query(r);
    return {
      ...input,
      ...(Object.hasOwn(input, 'offset') ? { offset: Number(input.offset) } : {}),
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
    "offset": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "kind": {
      "type": "string",
      "enum": [
        "SALE",
        "PURCHASE",
        "TRANSFER"
      ]
    },
    "number": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "kind"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [DeliveryNoteService.sources](salidas.md#src-worker-delivery-notes-service-ts-3371) · [Tipos de retorno](salidas.md)

[shared/requests.ts:399](../../src/shared/requests.ts#L399) · [worker/application.ts:1006](../../src/worker/application.ts#L1006) · [renderer/web-client.ts:237](../../src/renderer/web-client.ts#L237)

<a id="expenses-categories"></a>

## expenses.categories

`GET /api/v1/expenses/categories` · [Adaptador](../../src/server/app.ts#L808)
```ts
query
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

Métodos y retornos de la rama · [ExpenseService.categories](salidas.md#src-worker-expenses-service-ts-1200) · [Tipos de retorno](salidas.md)

[shared/requests.ts:307](../../src/shared/requests.ts#L307) · [worker/application.ts:966](../../src/worker/application.ts#L966) · [renderer/features/expenses/ExpensesPanel.tsx:92](../../src/renderer/features/expenses/ExpensesPanel.tsx#L92)

<a id="expenses-list"></a>

## expenses.list

`GET /api/v1/expenses` · [Adaptador](../../src/server/app.ts#L781)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "from": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "to": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "cursorDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "cursorId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "from",
    "to"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ExpenseService.list](salidas.md#src-worker-expenses-service-ts-9726) · [Tipos de retorno](salidas.md)

[shared/requests.ts:309](../../src/shared/requests.ts#L309) · [worker/application.ts:970](../../src/worker/application.ts#L970) · [worker/features/service.ts:621](../../src/worker/features/service.ts#L621) · [renderer/features/expenses/ExpensesPanel.tsx:176](../../src/renderer/features/expenses/ExpensesPanel.tsx#L176)

<a id="expenses-pay"></a>

## expenses.pay

`POST /api/v1/expenses/pay` · [Adaptador](../../src/server/app.ts#L805)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "expenseId": {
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
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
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
      "minimum": 1,
      "maximum": 9999999999
    },
    "shiftId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "expenseId",
    "operationKey",
    "expectedRevision",
    "businessDate",
    "method",
    "amountCents"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ExpenseService.pay](salidas.md#src-worker-expenses-service-ts-14389) · [Tipos de retorno](salidas.md)

[shared/requests.ts:297](../../src/shared/requests.ts#L297) · [worker/application.ts:947](../../src/worker/application.ts#L947) · [worker/expenses/service.ts:431](../../src/worker/expenses/service.ts#L431) · [worker/features/service.ts:624](../../src/worker/features/service.ts#L624) · [renderer/features/control/AgendaPanel.tsx:103](../../src/renderer/features/control/AgendaPanel.tsx#L103) · [renderer/features/expenses/ExpensesPanel.tsx:217](../../src/renderer/features/expenses/ExpensesPanel.tsx#L217)

<a id="expenses-payments"></a>

## expenses.payments

`GET /api/v1/expenses/payments` · [Adaptador](../../src/server/app.ts#L807)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "expenseId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "cursorAt": {
      "type": "string",
      "format": "date-time",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$"
    },
    "cursorId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "expenseId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ExpenseService.payments](salidas.md#src-worker-expenses-service-ts-3114) · [Tipos de retorno](salidas.md)

[shared/requests.ts:299](../../src/shared/requests.ts#L299) · [worker/application.ts:951](../../src/worker/application.ts#L951) · [worker/features/service.ts:622](../../src/worker/features/service.ts#L622)

<a id="expenses-post"></a>

## expenses.post

`POST /api/v1/expenses` · [Adaptador](../../src/server/app.ts#L804)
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
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "category": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    },
    "description": {
      "type": "string",
      "minLength": 1,
      "maxLength": 240
    },
    "amountCents": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9999999999
    },
    "partyId": {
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
    "locationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reference": {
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
    "payment": {
      "type": "object",
      "properties": {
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
          "minimum": 1,
          "maximum": 9999999999
        },
        "shiftId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        }
      },
      "required": [
        "businessDate",
        "method",
        "amountCents"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "operationKey",
    "businessDate",
    "category",
    "description",
    "amountCents"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ExpenseService.post](salidas.md#src-worker-expenses-service-ts-10440) · [Tipos de retorno](salidas.md)

[shared/requests.ts:233](../../src/shared/requests.ts#L233) · [worker/application.ts:845](../../src/worker/application.ts#L845) · [worker/expenses/service.ts:301](../../src/worker/expenses/service.ts#L301) · [renderer/features/expenses/ExpensesPanel.tsx:176](../../src/renderer/features/expenses/ExpensesPanel.tsx#L176)

<a id="expenses-refundpayment"></a>

## expenses.refundPayment

`POST /api/v1/expenses/refund-payment` · [Adaptador](../../src/server/app.ts#L806)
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
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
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
    },
    "shiftId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "paymentId",
    "operationKey",
    "expectedRevision",
    "businessDate",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ExpenseService.refundPayment](salidas.md#src-worker-expenses-service-ts-4207) · [Tipos de retorno](salidas.md)

[shared/requests.ts:298](../../src/shared/requests.ts#L298) · [worker/application.ts:949](../../src/worker/application.ts#L949) · [worker/expenses/service.ts:216](../../src/worker/expenses/service.ts#L216) · [worker/features/service.ts:623](../../src/worker/features/service.ts#L623) · [renderer/features/expenses/ExpensesPanel.tsx:142](../../src/renderer/features/expenses/ExpensesPanel.tsx#L142)

<a id="expenses-reverse"></a>

## expenses.reverse

`POST /api/v1/expenses/reverse` · [Adaptador](../../src/server/app.ts#L810)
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
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "id",
    "expectedRevision",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ExpenseService.reverse](salidas.md#src-worker-expenses-service-ts-13267) · [Tipos de retorno](salidas.md)

[shared/requests.ts:296](../../src/shared/requests.ts#L296) · [worker/application.ts:945](../../src/worker/application.ts#L945) · [worker/expenses/service.ts:337](../../src/worker/expenses/service.ts#L337) · [worker/features/service.ts:625](../../src/worker/features/service.ts#L625) · [renderer/features/expenses/ExpensesPanel.tsx:240](../../src/renderer/features/expenses/ExpensesPanel.tsx#L240)

<a id="expenses-savecategories"></a>

## expenses.saveCategories

`PUT /api/v1/expenses/categories` · [Adaptador](../../src/server/app.ts#L809)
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
    },
    "categories": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "key": {
            "type": "string",
            "pattern": "^[a-z0-9_-]{1,60}$"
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
          "key",
          "name",
          "active"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "expectedRevision",
    "categories"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ExpenseService.saveCategories](salidas.md#src-worker-expenses-service-ts-1689) · [Tipos de retorno](salidas.md)

[shared/requests.ts:308](../../src/shared/requests.ts#L308) · [worker/application.ts:968](../../src/worker/application.ts#L968) · [worker/expenses/service.ts:66](../../src/worker/expenses/service.ts#L66) · [renderer/features/expenses/ExpensesPanel.tsx:92](../../src/renderer/features/expenses/ExpensesPanel.tsx#L92)

<a id="exports-excel"></a>

## exports.excel

`POST /api/v1/exports/excel` · [Adaptador](../../src/server/app.ts#L892)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "dataset": {
      "type": "string",
      "enum": [
        "users",
        "products",
        "stock",
        "customers",
        "suppliers",
        "promotions",
        "sales",
        "purchases",
        "shifts",
        "audit",
        "inventory",
        "transfers",
        "dashboard",
        "payments",
        "ranking",
        "lowStock",
        "profitability",
        "locations",
        "comparison",
        "customerAccount",
        "supplierAccount",
        "supplierReturnPending",
        "movements",
        "lotTrace",
        "fundMovements",
        "saleDetail",
        "purchaseDetail"
      ]
    },
    "filters": {
      "default": {},
      "type": "object",
      "properties": {
        "categoryIds": {
          "minItems": 1,
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "brandIds": {
          "minItems": 1,
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "statuses": {
          "minItems": 1,
          "maxItems": 10,
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 30
          }
        },
        "stockFilters": {
          "minItems": 1,
          "maxItems": 8,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "UNKNOWN",
              "OUT",
              "LOW",
              "NEGATIVE",
              "OK",
              "DISABLED",
              "SHORTAGES"
            ]
          }
        },
        "views": {
          "minItems": 1,
          "maxItems": 3,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "CURRENT",
              "SCHEDULED",
              "OTHER"
            ]
          }
        },
        "roles": {
          "minItems": 1,
          "maxItems": 4,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "ADMIN",
              "OWNER",
              "SUPERVISOR",
              "SELLER"
            ]
          }
        },
        "terminalIds": {
          "minItems": 1,
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "locationIds": {
          "minItems": 1,
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        },
        "operations": {
          "minItems": 1,
          "maxItems": 30,
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          }
        },
        "role": {
          "type": "string",
          "enum": [
            "ADMIN",
            "OWNER",
            "SUPERVISOR",
            "SELLER",
            "CONSULTANT"
          ]
        },
        "query": {
          "type": "string",
          "maxLength": 120
        },
        "status": {
          "type": "string",
          "maxLength": 30
        },
        "filter": {
          "type": "string",
          "maxLength": 30
        },
        "view": {
          "type": "string",
          "enum": [
            "ALL",
            "CURRENT",
            "SCHEDULED",
            "OTHER"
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
        "locationId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "terminalId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "productId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "lotId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "accountId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "customerId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "supplierId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "saleId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "businessUnitId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "purchaseId": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
        },
        "month": {
          "type": "string",
          "pattern": "^[1-9]\\d{3}-(0[1-9]|1[0-2])$"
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
        "from": {
          "type": "string",
          "format": "date",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
        },
        "to": {
          "type": "string",
          "format": "date",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
        },
        "preset": {
          "type": "string",
          "enum": [
            "TODAY",
            "WEEK",
            "MONTH",
            "CUSTOM"
          ]
        },
        "rank": {
          "type": "string",
          "enum": [
            "revenue",
            "units",
            "kilos",
            "categories"
          ]
        },
        "topCount": {
          "anyOf": [
            {
              "type": "number",
              "const": 5
            },
            {
              "type": "number",
              "const": 10
            },
            {
              "type": "number",
              "const": 15
            },
            {
              "type": "number",
              "const": 25
            },
            {
              "type": "number",
              "const": 50
            }
          ]
        },
        "activeOnly": {
          "type": "boolean"
        },
        "includeInactive": {
          "type": "boolean"
        },
        "operation": {
          "type": "string",
          "maxLength": 100
        }
      },
      "additionalProperties": false
    },
    "selection": {
      "minItems": 1,
      "maxItems": 5000,
      "type": "array",
      "items": {
        "type": "string",
        "pattern": "^[a-f0-9]{64}$"
      }
    },
    "selectedIds": {
      "minItems": 1,
      "maxItems": 5000,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    }
  },
  "required": [
    "dataset"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [previewExcel](salidas.md#src-server-excel-ts-37187) · [Tipos de retorno](salidas.md)

[server/runtime.ts:366](../../src/server/runtime.ts#L366) · [renderer/web-client.ts:341](../../src/renderer/web-client.ts#L341)

<a id="exports-preview"></a>

## exports.preview

`POST /api/v1/exports/preview` · [Adaptador](../../src/server/app.ts#L893)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "request": {
      "type": "object",
      "properties": {
        "dataset": {
          "type": "string",
          "enum": [
            "users",
            "products",
            "stock",
            "customers",
            "suppliers",
            "promotions",
            "sales",
            "purchases",
            "shifts",
            "audit",
            "inventory",
            "transfers",
            "dashboard",
            "payments",
            "ranking",
            "lowStock",
            "profitability",
            "locations",
            "comparison",
            "customerAccount",
            "supplierAccount",
            "supplierReturnPending",
            "movements",
            "lotTrace",
            "fundMovements",
            "saleDetail",
            "purchaseDetail"
          ]
        },
        "filters": {
          "default": {},
          "type": "object",
          "properties": {
            "categoryIds": {
              "minItems": 1,
              "maxItems": 100,
              "type": "array",
              "items": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              }
            },
            "brandIds": {
              "minItems": 1,
              "maxItems": 100,
              "type": "array",
              "items": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              }
            },
            "statuses": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 30
              }
            },
            "stockFilters": {
              "minItems": 1,
              "maxItems": 8,
              "type": "array",
              "items": {
                "type": "string",
                "enum": [
                  "UNKNOWN",
                  "OUT",
                  "LOW",
                  "NEGATIVE",
                  "OK",
                  "DISABLED",
                  "SHORTAGES"
                ]
              }
            },
            "views": {
              "minItems": 1,
              "maxItems": 3,
              "type": "array",
              "items": {
                "type": "string",
                "enum": [
                  "CURRENT",
                  "SCHEDULED",
                  "OTHER"
                ]
              }
            },
            "roles": {
              "minItems": 1,
              "maxItems": 4,
              "type": "array",
              "items": {
                "type": "string",
                "enum": [
                  "ADMIN",
                  "OWNER",
                  "SUPERVISOR",
                  "SELLER"
                ]
              }
            },
            "terminalIds": {
              "minItems": 1,
              "maxItems": 100,
              "type": "array",
              "items": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              }
            },
            "locationIds": {
              "minItems": 1,
              "maxItems": 100,
              "type": "array",
              "items": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              }
            },
            "operations": {
              "minItems": 1,
              "maxItems": 30,
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100
              }
            },
            "role": {
              "type": "string",
              "enum": [
                "ADMIN",
                "OWNER",
                "SUPERVISOR",
                "SELLER",
                "CONSULTANT"
              ]
            },
            "query": {
              "type": "string",
              "maxLength": 120
            },
            "status": {
              "type": "string",
              "maxLength": 30
            },
            "filter": {
              "type": "string",
              "maxLength": 30
            },
            "view": {
              "type": "string",
              "enum": [
                "ALL",
                "CURRENT",
                "SCHEDULED",
                "OTHER"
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
            "locationId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "terminalId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "productId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "lotId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "accountId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "customerId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "supplierId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "saleId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "businessUnitId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "purchaseId": {
              "type": "string",
              "format": "uuid",
              "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
            },
            "month": {
              "type": "string",
              "pattern": "^[1-9]\\d{3}-(0[1-9]|1[0-2])$"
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
            "from": {
              "type": "string",
              "format": "date",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
            },
            "to": {
              "type": "string",
              "format": "date",
              "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
            },
            "preset": {
              "type": "string",
              "enum": [
                "TODAY",
                "WEEK",
                "MONTH",
                "CUSTOM"
              ]
            },
            "rank": {
              "type": "string",
              "enum": [
                "revenue",
                "units",
                "kilos",
                "categories"
              ]
            },
            "topCount": {
              "anyOf": [
                {
                  "type": "number",
                  "const": 5
                },
                {
                  "type": "number",
                  "const": 10
                },
                {
                  "type": "number",
                  "const": 15
                },
                {
                  "type": "number",
                  "const": 25
                },
                {
                  "type": "number",
                  "const": 50
                }
              ]
            },
            "activeOnly": {
              "type": "boolean"
            },
            "includeInactive": {
              "type": "boolean"
            },
            "operation": {
              "type": "string",
              "maxLength": 100
            }
          },
          "additionalProperties": false
        },
        "selection": {
          "minItems": 1,
          "maxItems": 5000,
          "type": "array",
          "items": {
            "type": "string",
            "pattern": "^[a-f0-9]{64}$"
          }
        },
        "selectedIds": {
          "minItems": 1,
          "maxItems": 5000,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          }
        }
      },
      "required": [
        "dataset"
      ],
      "additionalProperties": false
    },
    "page": {
      "default": {
        "sheet": 0,
        "offset": 0,
        "limit": 50
      },
      "type": "object",
      "properties": {
        "sheet": {
          "default": 0,
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "offset": {
          "default": 0,
          "type": "integer",
          "minimum": 0,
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
    },
    "initialIds": {
      "maxItems": 5000,
      "type": "array",
      "items": {
        "type": "string",
        "format": "uuid",
        "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
      }
    }
  },
  "required": [
    "request"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [previewExcel](salidas.md#src-server-excel-ts-37187) · [Tipos de retorno](salidas.md)

[server/runtime.ts:366](../../src/server/runtime.ts#L366) · [renderer/components/ExportButton.tsx:365](../../src/renderer/components/ExportButton.tsx#L365)

<a id="exports-products"></a>

## exports.products

`GET /api/v1/exports/products` · [Adaptador](../../src/server/app.ts#L895)
```ts
query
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
    "limit": {
      "default": 10000,
      "type": "integer",
      "minimum": 1,
      "maximum": 10000
    },
    "offset": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000
    }
  },
  "required": [
    "fromDate",
    "toDate"
  ],
  "additionalProperties": false
}
```

[shared/operations.ts:73](../../src/shared/operations.ts#L73) · [worker/operations/export.ts:14](../../src/worker/operations/export.ts#L14)

<a id="exports-purchases"></a>

## exports.purchases

`GET /api/v1/exports/purchases` · [Adaptador](../../src/server/app.ts#L895)
```ts
query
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
    "limit": {
      "default": 10000,
      "type": "integer",
      "minimum": 1,
      "maximum": 10000
    },
    "offset": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000
    }
  },
  "required": [
    "fromDate",
    "toDate"
  ],
  "additionalProperties": false
}
```

[shared/operations.ts:78](../../src/shared/operations.ts#L78) · [worker/operations/export.ts:31](../../src/worker/operations/export.ts#L31)

<a id="exports-sale-items"></a>

## exports.sale-items

`GET /api/v1/exports/sale-items` · [Adaptador](../../src/server/app.ts#L895)
```ts
query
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
    "limit": {
      "default": 10000,
      "type": "integer",
      "minimum": 1,
      "maximum": 10000
    },
    "offset": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000
    }
  },
  "required": [
    "fromDate",
    "toDate"
  ],
  "additionalProperties": false
}
```

[shared/operations.ts:76](../../src/shared/operations.ts#L76) · [worker/operations/export.ts:25](../../src/worker/operations/export.ts#L25)

<a id="exports-sales"></a>

## exports.sales

`GET /api/v1/exports/sales` · [Adaptador](../../src/server/app.ts#L895)
```ts
query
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
    "limit": {
      "default": 10000,
      "type": "integer",
      "minimum": 1,
      "maximum": 10000
    },
    "offset": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000
    }
  },
  "required": [
    "fromDate",
    "toDate"
  ],
  "additionalProperties": false
}
```

[shared/operations.ts:74](../../src/shared/operations.ts#L74) · [worker/operations/export.ts:20](../../src/worker/operations/export.ts#L20)

<a id="exports-shifts"></a>

## exports.shifts

`GET /api/v1/exports/shifts` · [Adaptador](../../src/server/app.ts#L895)
```ts
query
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
    "limit": {
      "default": 10000,
      "type": "integer",
      "minimum": 1,
      "maximum": 10000
    },
    "offset": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000
    }
  },
  "required": [
    "fromDate",
    "toDate"
  ],
  "additionalProperties": false
}
```

[shared/operations.ts:77](../../src/shared/operations.ts#L77) · [worker/operations/export.ts:28](../../src/worker/operations/export.ts#L28)

<a id="exports-stock"></a>

## exports.stock

`GET /api/v1/exports/stock` · [Adaptador](../../src/server/app.ts#L895)
```ts
query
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
    "limit": {
      "default": 10000,
      "type": "integer",
      "minimum": 1,
      "maximum": 10000
    },
    "offset": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000
    }
  },
  "required": [
    "fromDate",
    "toDate"
  ],
  "additionalProperties": false
}
```

[shared/operations.ts:75](../../src/shared/operations.ts#L75) · [worker/operations/export.ts:23](../../src/worker/operations/export.ts#L23)

<a id="fiscal-configure"></a>

## fiscal.configure

`POST /api/v1/fiscal/configure` · [Adaptador](../../src/server/app.ts#L813)
```ts
(r) => (r.body as { input?: unknown })?.input ?? {}
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "cuit": {
      "type": "string"
    },
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 100
    },
    "address": {
      "type": "string",
      "minLength": 3,
      "maxLength": 180
    },
    "iibb": {
      "type": "string",
      "minLength": 1,
      "maxLength": 60
    },
    "start": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "tax": {
      "type": "string",
      "enum": [
        "RI",
        "MONO",
        "EXENTO"
      ]
    },
    "point": {
      "type": "integer",
      "minimum": 1,
      "maximum": 99999
    },
    "environment": {
      "type": "string",
      "enum": [
        "homologacion",
        "produccion"
      ]
    },
    "enabled": {
      "type": "boolean"
    }
  },
  "required": [
    "cuit",
    "name",
    "address",
    "iibb",
    "start",
    "tax",
    "point",
    "environment",
    "enabled"
  ],
  "additionalProperties": false
}
```

[Servicio fiscal](../../src/server/fiscal/service.ts)

<a id="fiscal-draft"></a>

## fiscal.draft

`POST /api/v1/fiscal/draft` · [Adaptador](../../src/server/app.ts#L813)
```ts
(r) => (r.body as { input?: unknown })?.input ?? {}
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "sourceId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "receiver": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "address": {
          "type": "string",
          "minLength": 1,
          "maxLength": 180
        },
        "condition": {
          "anyOf": [
            {
              "type": "number",
              "const": 1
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
            }
          ]
        },
        "docType": {
          "anyOf": [
            {
              "type": "number",
              "const": 80
            },
            {
              "type": "number",
              "const": 96
            },
            {
              "type": "number",
              "const": 99
            }
          ]
        },
        "doc": {
          "type": "string",
          "maxLength": 11
        }
      },
      "required": [
        "name",
        "address",
        "condition",
        "docType",
        "doc"
      ],
      "additionalProperties": false
    },
    "rateIds": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {
        "type": "integer",
        "minimum": -9007199254740991,
        "maximum": 9007199254740991
      }
    }
  },
  "required": [
    "sourceId",
    "receiver",
    "rateIds"
  ],
  "additionalProperties": false
}
```

[Servicio fiscal](../../src/server/fiscal/service.ts)

<a id="fiscal-issue"></a>

## fiscal.issue

`POST /api/v1/fiscal/issue` · [Adaptador](../../src/server/app.ts#L813)
```ts
(r) => (r.body as { input?: unknown })?.input ?? {}
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "string",
  "format": "uuid",
  "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
}
```

[Servicio fiscal](../../src/server/fiscal/service.ts)

<a id="fiscal-lines"></a>

## fiscal.lines

`POST /api/v1/fiscal/lines` · [Adaptador](../../src/server/app.ts#L813)
```ts
(r) => (r.body as { input?: unknown })?.input ?? {}
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "string",
  "format": "uuid",
  "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
}
```

[Servicio fiscal](../../src/server/fiscal/service.ts)

<a id="fiscal-pdf"></a>

## fiscal.pdf

`POST /api/v1/fiscal/pdf` · [Adaptador](../../src/server/app.ts#L813)
```ts
(r) => (r.body as { input?: unknown })?.input ?? {}
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "string",
  "format": "uuid",
  "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
}
```

[Servicio fiscal](../../src/server/fiscal/service.ts)

<a id="fiscal-test"></a>

## fiscal.test

`POST /api/v1/fiscal/test` · [Adaptador](../../src/server/app.ts#L813)
```ts
(r) => (r.body as { input?: unknown })?.input ?? {}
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

[Servicio fiscal](../../src/server/fiscal/service.ts)

<a id="fiscal-view"></a>

## fiscal.view

`POST /api/v1/fiscal/view` · [Adaptador](../../src/server/app.ts#L813)
```ts
(r) => (r.body as { input?: unknown })?.input ?? {}
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "state": {
      "type": "string",
      "enum": [
        "BORRADOR",
        "PENDIENTE",
        "AUTORIZADA",
        "RECHAZADA"
      ]
    },
    "documentKind": {
      "default": "ALL",
      "type": "string",
      "enum": [
        "ALL",
        "INVOICE",
        "CREDIT"
      ]
    },
    "query": {
      "default": "",
      "type": "string",
      "maxLength": 100
    },
    "page": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 100000
    }
  }
}
```

[Servicio fiscal](../../src/server/fiscal/service.ts)

<a id="funds-accounts"></a>

## funds.accounts

`POST /api/v1/funds/accounts/list` · [Adaptador](../../src/server/app.ts#L670)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "cursor": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string",
          "maxLength": 120
        },
        "id": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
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

Métodos y retornos de la rama · [FundsService.accounts](salidas.md#src-worker-funds-service-ts-16871) · [Tipos de retorno](salidas.md)

[shared/requests.ts:234](../../src/shared/requests.ts#L234) · [worker/application.ts:663](../../src/worker/application.ts#L663) · [worker/features/service.ts:560](../../src/worker/features/service.ts#L560) · [renderer/features/funds/FundsHistory.tsx:35](../../src/renderer/features/funds/FundsHistory.tsx#L35) · [renderer/features/funds/FundsPanel.tsx:64](../../src/renderer/features/funds/FundsPanel.tsx#L64)

<a id="funds-charge"></a>

## funds.charge

`POST /api/v1/funds/charge` · [Adaptador](../../src/server/app.ts#L679)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "accountId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "amountCents": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9999999999
    },
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "category": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    },
    "description": {
      "type": "string",
      "minLength": 1,
      "maxLength": 240
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "accountId",
    "amountCents",
    "businessDate",
    "category",
    "description",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.charge](salidas.md#src-worker-funds-service-ts-13700) · [FundsService.refundCharge](salidas.md#src-worker-funds-service-ts-10086) · [Tipos de retorno](salidas.md)

[shared/requests.ts:253](../../src/shared/requests.ts#L253) · [worker/application.ts:698](../../src/worker/application.ts#L698) · [worker/funds/service.ts:401](../../src/worker/funds/service.ts#L401) · [renderer/features/funds/FundsPanel.tsx:403](../../src/renderer/features/funds/FundsPanel.tsx#L403)

<a id="funds-depositfromcash"></a>

## funds.depositFromCash

`POST /api/v1/funds/deposit-from-cash` · [Adaptador](../../src/server/app.ts#L675)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "accountId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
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
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    }
  },
  "required": [
    "accountId",
    "amountCents",
    "operationKey",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [Application.dispatch](salidas.md#src-worker-application-ts-10858) · [FundsService.depositFromCash](salidas.md#src-worker-funds-service-ts-6657) · [Tipos de retorno](salidas.md)

[server/runtime.ts:546](../../src/server/runtime.ts#L546) · [shared/requests.ts:250](../../src/shared/requests.ts#L250) · [worker/application.ts:677](../../src/worker/application.ts#L677) · [worker/funds/service.ts:242](../../src/worker/funds/service.ts#L242) · [renderer/features/funds/FundsPanel.tsx:380](../../src/renderer/features/funds/FundsPanel.tsx#L380)

<a id="funds-linkpayment"></a>

## funds.linkPayment

`POST /api/v1/funds/link-payment` · [Adaptador](../../src/server/app.ts#L676)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "accountId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "paymentId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "accountId",
    "paymentId",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.linkPayment](salidas.md#src-worker-funds-service-ts-2385) · [Tipos de retorno](salidas.md)

[shared/requests.ts:249](../../src/shared/requests.ts#L249) · [worker/application.ts:675](../../src/worker/application.ts#L675) · [worker/funds/service.ts:161](../../src/worker/funds/service.ts#L161) · [renderer/features/funds/FundsPanel.tsx:89](../../src/renderer/features/funds/FundsPanel.tsx#L89)

<a id="funds-movements"></a>

## funds.movements

`POST /api/v1/funds/movements/list` · [Adaptador](../../src/server/app.ts#L673)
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
      "minLength": 1,
      "maxLength": 200
    },
    "cursor": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "format": "date",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
        },
        "id": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        }
      },
      "required": [
        "date",
        "id"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "id"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.movements](salidas.md#src-worker-funds-service-ts-18479) · [Tipos de retorno](salidas.md)

[server/excel.ts:721](../../src/server/excel.ts#L721) · [shared/requests.ts:239](../../src/shared/requests.ts#L239) · [worker/application.ts:669](../../src/worker/application.ts#L669) · [worker/features/service.ts:560](../../src/worker/features/service.ts#L560) · [renderer/features/funds/FundsHistory.tsx:45](../../src/renderer/features/funds/FundsHistory.tsx#L45) · [renderer/features/funds/FundsPanel.tsx:70](../../src/renderer/features/funds/FundsPanel.tsx#L70)

<a id="funds-open"></a>

## funds.open

`POST /api/v1/funds/open` · [Adaptador](../../src/server/app.ts#L674)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 120
    },
    "openingCents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9999999999
    },
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    }
  },
  "required": [
    "name",
    "openingCents",
    "businessDate",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.open](salidas.md#src-worker-funds-service-ts-26350) · [Tipos de retorno](salidas.md)

[shared/requests.ts:248](../../src/shared/requests.ts#L248) · [worker/application.ts:673](../../src/worker/application.ts#L673) · [worker/funds/service.ts:662](../../src/worker/funds/service.ts#L662) · [renderer/features/funds/FundsPanel.tsx:229](../../src/renderer/features/funds/FundsPanel.tsx#L229)

<a id="funds-paymentaccounts"></a>

## funds.paymentAccounts

`POST /api/v1/funds/payment-accounts` · [Adaptador](../../src/server/app.ts#L671)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "cursor": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string",
          "maxLength": 120
        },
        "id": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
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

Métodos y retornos de la rama · [FundsService.paymentAccounts](salidas.md#src-worker-funds-service-ts-17814) · [Tipos de retorno](salidas.md)

[shared/requests.ts:240](../../src/shared/requests.ts#L240) · [worker/application.ts:665](../../src/worker/application.ts#L665) · [worker/features/service.ts:552](../../src/worker/features/service.ts#L552) · [renderer/features/funds/PaymentAccountSelector.tsx:33](../../src/renderer/features/funds/PaymentAccountSelector.tsx#L33)

<a id="funds-reconcile"></a>

## funds.reconcile

`POST /api/v1/funds/reconcile` · [Adaptador](../../src/server/app.ts#L681)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "movementId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "reference": {
      "type": "string",
      "minLength": 1,
      "maxLength": 160
    },
    "externalDate": {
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
    "movementId",
    "reference",
    "externalDate",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.reconcile](salidas.md#src-worker-funds-service-ts-21385) · [Tipos de retorno](salidas.md)

[shared/requests.ts:255](../../src/shared/requests.ts#L255) · [worker/application.ts:704](../../src/worker/application.ts#L704) · [renderer/features/funds/FundsPanel.tsx:111](../../src/renderer/features/funds/FundsPanel.tsx#L111)

<a id="funds-record"></a>

## funds.record

`POST /api/v1/funds/record` · [Adaptador](../../src/server/app.ts#L678)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "accountId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "kind": {
      "type": "string",
      "enum": [
        "MANUAL_IN",
        "MANUAL_OUT"
      ]
    },
    "amountCents": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9999999999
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
    },
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    }
  },
  "required": [
    "accountId",
    "kind",
    "amountCents",
    "businessDate",
    "reason",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.record](salidas.md#src-worker-funds-service-ts-23904) · [Tipos de retorno](salidas.md)

[shared/requests.ts:252](../../src/shared/requests.ts#L252) · [worker/application.ts:696](../../src/worker/application.ts#L696) · [worker/funds/service.ts:617](../../src/worker/funds/service.ts#L617) · [renderer/features/funds/FundsPanel.tsx:425](../../src/renderer/features/funds/FundsPanel.tsx#L425)

<a id="funds-refundcharge"></a>

## funds.refundCharge

`POST /api/v1/funds/refund-charge` · [Adaptador](../../src/server/app.ts#L680)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "movementId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedExpenseRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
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
    "movementId",
    "operationKey",
    "expectedExpenseRevision",
    "businessDate",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.charge](salidas.md#src-worker-funds-service-ts-13700) · [FundsService.refundCharge](salidas.md#src-worker-funds-service-ts-10086) · [Tipos de retorno](salidas.md)

[shared/requests.ts:254](../../src/shared/requests.ts#L254) · [worker/application.ts:698](../../src/worker/application.ts#L698) · [worker/funds/service.ts:325](../../src/worker/funds/service.ts#L325) · [renderer/features/funds/FundsPanel.tsx:339](../../src/renderer/features/funds/FundsPanel.tsx#L339)

<a id="funds-transfer"></a>

## funds.transfer

`POST /api/v1/funds/transfer` · [Adaptador](../../src/server/app.ts#L677)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fromId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "toId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "amountCents": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9999999999
    },
    "businessDate": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "operationKey": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    }
  },
  "required": [
    "fromId",
    "toId",
    "amountCents",
    "businessDate",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.transfer](salidas.md#src-worker-funds-service-ts-28150) · [Tipos de retorno](salidas.md)

[shared/requests.ts:251](../../src/shared/requests.ts#L251) · [worker/application.ts:694](../../src/worker/application.ts#L694) · [worker/funds/service.ts:736](../../src/worker/funds/service.ts#L736) · [renderer/features/funds/FundsPanel.tsx:458](../../src/renderer/features/funds/FundsPanel.tsx#L458)

<a id="funds-unlinkedpayments"></a>

## funds.unlinkedPayments

`POST /api/v1/funds/unlinked-payments` · [Adaptador](../../src/server/app.ts#L672)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "cursor": {
      "type": "object",
      "properties": {
        "date": {
          "type": "string",
          "format": "date",
          "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
        },
        "id": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        }
      },
      "required": [
        "date",
        "id"
      ],
      "additionalProperties": false
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.unlinkedPayments](salidas.md#src-worker-funds-service-ts-869) · [Tipos de retorno](salidas.md)

[shared/requests.ts:245](../../src/shared/requests.ts#L245) · [worker/application.ts:667](../../src/worker/application.ts#L667) · [renderer/features/funds/FundsPanel.tsx:80](../../src/renderer/features/funds/FundsPanel.tsx#L80)

<a id="funds-unreconcile"></a>

## funds.unreconcile

`POST /api/v1/funds/unreconcile` · [Adaptador](../../src/server/app.ts#L682)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "movementId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "movementId",
    "reason",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [FundsService.accounts](salidas.md#src-worker-funds-service-ts-16871) · [FundsService.paymentAccounts](salidas.md#src-worker-funds-service-ts-17814) · [FundsService.unlinkedPayments](salidas.md#src-worker-funds-service-ts-869) · [FundsService.movements](salidas.md#src-worker-funds-service-ts-18479) · [FundsService.open](salidas.md#src-worker-funds-service-ts-26350) · [FundsService.linkPayment](salidas.md#src-worker-funds-service-ts-2385) · [FundsService.depositFromCash](salidas.md#src-worker-funds-service-ts-6657) · [FundsService.transfer](salidas.md#src-worker-funds-service-ts-28150) · [FundsService.record](salidas.md#src-worker-funds-service-ts-23904) · [FundsService.charge](salidas.md#src-worker-funds-service-ts-13700) · [FundsService.refundCharge](salidas.md#src-worker-funds-service-ts-10086) · [FundsService.reconcile](salidas.md#src-worker-funds-service-ts-21385) · [FundsService.unreconcile](salidas.md#src-worker-funds-service-ts-19655) · [Tipos de retorno](salidas.md)

[shared/requests.ts:256](../../src/shared/requests.ts#L256) · [worker/application.ts:655](../../src/worker/application.ts#L655) · [renderer/features/funds/FundsPanel.tsx:111](../../src/renderer/features/funds/FundsPanel.tsx#L111)

<a id="installments-list"></a>

## installments.list

`POST /api/v1/installments/list` · [Adaptador](../../src/server/app.ts#L789)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "kind": {
      "type": "string",
      "enum": [
        "SALE",
        "INVOICE",
        "EXPENSE"
      ]
    },
    "obligationId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    }
  },
  "required": [
    "kind",
    "obligationId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [InstallmentService.list](salidas.md#src-worker-accounts-installments-ts-1298) · [Tipos de retorno](salidas.md)

[shared/requests.ts:162](../../src/shared/requests.ts#L162) · [worker/application.ts:935](../../src/worker/application.ts#L935) · [renderer/features/control/InstallmentsDialog.tsx:26](../../src/renderer/features/control/InstallmentsDialog.tsx#L26)

<a id="installments-schedule"></a>

## installments.schedule

`POST /api/v1/installments/schedule` · [Adaptador](../../src/server/app.ts#L782)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "kind": {
      "type": "string",
      "enum": [
        "SALE",
        "INVOICE",
        "EXPENSE"
      ]
    },
    "obligationId": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    },
    "dueDates": {
      "minItems": 1,
      "maxItems": 120,
      "type": "array",
      "items": {
        "type": "string",
        "format": "date",
        "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
      }
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "kind",
    "obligationId",
    "dueDates",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [InstallmentService.schedule](salidas.md#src-worker-accounts-installments-ts-17309) · [Tipos de retorno](salidas.md)

[shared/requests.ts:161](../../src/shared/requests.ts#L161) · [worker/accounts/installments.ts:474](../../src/worker/accounts/installments.ts#L474) · [worker/application.ts:922](../../src/worker/application.ts#L922) · [renderer/features/control/InstallmentsDialog.tsx:32](../../src/renderer/features/control/InstallmentsDialog.tsx#L32)

<a id="internal-health"></a>

## internal.health

`GET /api/v1/health` · [Adaptador](../../src/server/app.ts#L550)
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

[server/runtime.ts:239](../../src/server/runtime.ts#L239) · [renderer/web-client.ts:113](../../src/renderer/web-client.ts#L113)

<a id="internal-importpreview"></a>

## internal.importPreview

`POST /api/v1/products/import/preview` · [Adaptador](../../src/server/app.ts#L581)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "content": {
      "type": "string",
      "maxLength": 10485760
    },
    "sourceName": {
      "type": "string",
      "maxLength": 180
    }
  },
  "required": [
    "content",
    "sourceName"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CatalogImporter.preview](salidas.md#src-worker-products-import-ts-1591) · [Tipos de retorno](salidas.md)

[worker/application.ts:314](../../src/worker/application.ts#L314) · [renderer/web-client.ts:164](../../src/renderer/web-client.ts#L164)

<a id="internal-openingcsv"></a>

## internal.openingCsv

`POST /api/v1/openings/import/preview` · [Adaptador](../../src/server/app.ts#L821)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "contentBase64": {
      "type": "string",
      "maxLength": 29360128,
      "pattern": "^[A-Za-z0-9+/]*={0,2}$"
    },
    "mapping": {
      "type": "object",
      "properties": {
        "externalId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "name": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "direction": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "amount": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        }
      },
      "required": [
        "externalId",
        "name",
        "direction",
        "amount"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "contentBase64",
    "mapping"
  ],
  "additionalProperties": false
}
```

[renderer/features/settings/OpeningImport.tsx:63](../../src/renderer/features/settings/OpeningImport.tsx#L63)

<a id="internal-xlsxprepared"></a>

## internal.xlsxPrepared

`POST /api/v1/import/xlsx/preview` · [Adaptador](../../src/server/app.ts#L820)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "contentBase64": {
      "type": "string",
      "maxLength": 29360128,
      "pattern": "^[A-Za-z0-9+/]*={0,2}$"
    },
    "kind": {
      "type": "string",
      "enum": [
        "parties",
        "openings"
      ]
    },
    "mapping": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {
        "type": "string"
      }
    }
  },
  "required": [
    "contentBase64",
    "kind",
    "mapping"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ControlService.previewPreparedXlsx](salidas.md#src-worker-control-service-ts-2152) · [Tipos de retorno](salidas.md)

[server/runtime.ts:249](../../src/server/runtime.ts#L249) · [renderer/features/settings/OpeningImport.tsx:63](../../src/renderer/features/settings/OpeningImport.tsx#L63) · [renderer/features/settings/PartyImport.tsx:40](../../src/renderer/features/settings/PartyImport.tsx#L40)

<a id="locations-assignterminal"></a>

## locations.assignTerminal

`POST /api/v1/locations/terminal` · [Adaptador](../../src/server/app.ts#L660)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "terminalId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "locationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "terminalId",
    "locationId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.assignTerminal](salidas.md#src-worker-locations-service-ts-14374) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:61](../../src/renderer/features/audit/operation-labels.ts#L61) · [shared/requests.ts:437](../../src/shared/requests.ts#L437) · [worker/application.ts:1294](../../src/worker/application.ts#L1294) · [renderer/web-client.ts:273](../../src/renderer/web-client.ts#L273)

<a id="locations-inventory"></a>

## locations.inventory

`GET /api/v1/locations/inventory` · [Adaptador](../../src/server/app.ts#L657)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "locationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "query": {
      "default": "",
      "type": "string",
      "maxLength": 120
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
      "maximum": 9007199254740991
    }
  },
  "required": [
    "locationId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.inventory](salidas.md#src-worker-locations-service-ts-2258) · [Tipos de retorno](salidas.md)

[server/excel.ts:389](../../src/server/excel.ts#L389) · [shared/requests.ts:434](../../src/shared/requests.ts#L434) · [worker/application.ts:1288](../../src/worker/application.ts#L1288) · [worker/control/workspace.ts:22](../../src/worker/control/workspace.ts#L22) · [worker/features/service.ts:642](../../src/worker/features/service.ts#L642) · [renderer/web-client.ts:274](../../src/renderer/web-client.ts#L274)

<a id="locations-list"></a>

## locations.list

`GET /api/v1/locations` · [Adaptador](../../src/server/app.ts#L658)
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

[shared/requests.ts:435](../../src/shared/requests.ts#L435) · [worker/application.ts:1290](../../src/worker/application.ts#L1290) · [worker/features/service.ts:641](../../src/worker/features/service.ts#L641) · [renderer/features/expenses/ExpensesPanel.tsx:29](../../src/renderer/features/expenses/ExpensesPanel.tsx#L29) · [renderer/web-client.ts:272](../../src/renderer/web-client.ts#L272)

<a id="locations-save"></a>

## locations.save

`POST /api/v1/locations` · [Adaptador](../../src/server/app.ts#L659)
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
      "maxLength": 80
    },
    "code": {
      "type": "string",
      "minLength": 2,
      "maxLength": 24
    },
    "active": {
      "default": true,
      "type": "boolean"
    },
    "kind": {
      "type": "string",
      "enum": [
        "STORE",
        "WAREHOUSE"
      ]
    },
    "requestsEnabled": {
      "type": "boolean"
    }
  },
  "required": [
    "name",
    "code"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.saveLocation](salidas.md#src-worker-locations-service-ts-11502) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:50](../../src/renderer/features/audit/operation-labels.ts#L50) · [shared/requests.ts:436](../../src/shared/requests.ts#L436) · [worker/application.ts:1292](../../src/worker/application.ts#L1292) · [renderer/features/expenses/ExpensesPanel.tsx:29](../../src/renderer/features/expenses/ExpensesPanel.tsx#L29) · [renderer/web-client.ts:272](../../src/renderer/web-client.ts#L272)

<a id="locations-summary"></a>

## locations.summary

`GET /api/v1/locations/summary` · [Adaptador](../../src/server/app.ts#L661)
```ts
query
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "month": {
      "type": "string",
      "pattern": "^[1-9]\\d{3}-(0[1-9]|1[0-2])$"
    }
  },
  "required": [
    "month"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LocationTransferService.summary](salidas.md#src-worker-locations-service-ts-4331) · [Tipos de retorno](salidas.md)

[server/excel.ts:885](../../src/server/excel.ts#L885) · [shared/requests.ts:438](../../src/shared/requests.ts#L438) · [worker/application.ts:1296](../../src/worker/application.ts#L1296) · [worker/features/service.ts:643](../../src/worker/features/service.ts#L643) · [renderer/web-client.ts:275](../../src/renderer/web-client.ts#L275)

<a id="lots-enable"></a>

## lots.enable

`POST /api/v1/products/:id/lots/enable` · [Adaptador](../../src/server/app.ts#L863)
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

Métodos y retornos de la rama · [LotService.status](salidas.md#src-worker-lots-service-ts-5831) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:55](../../src/renderer/features/audit/operation-labels.ts#L55) · [shared/requests.ts:387](../../src/shared/requests.ts#L387) · [worker/application.ts:1153](../../src/worker/application.ts#L1153)

<a id="lots-reconcile"></a>

## lots.reconcile

`POST /api/v1/products/:id/lots/reconcile` · [Adaptador](../../src/server/app.ts#L866)
```ts
(r) => ({
    ...(r.body as object),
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
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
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
    "productId",
    "operationKey",
    "lots"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LotService.status](salidas.md#src-worker-lots-service-ts-5831) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:56](../../src/renderer/features/audit/operation-labels.ts#L56) · [shared/requests.ts:388](../../src/shared/requests.ts#L388) · [worker/application.ts:1158](../../src/worker/application.ts#L1158)

<a id="lots-setblocked"></a>

## lots.setBlocked

`POST /api/v1/lots/:id/status` · [Adaptador](../../src/server/app.ts#L870)
```ts
(r) => ({
    ...(r.body as object),
    lotId: params(r).id,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "lotId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "blocked": {
      "type": "boolean"
    }
  },
  "required": [
    "lotId",
    "blocked"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [LotService.setBlocked](salidas.md#src-worker-lots-service-ts-20568) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:57](../../src/renderer/features/audit/operation-labels.ts#L57) · [shared/requests.ts:389](../../src/shared/requests.ts#L389) · [worker/application.ts:1164](../../src/worker/application.ts#L1164)

<a id="lots-status"></a>

## lots.status

`GET /api/v1/products/:id/lots` · [Adaptador](../../src/server/app.ts#L855)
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

Métodos y retornos de la rama · [LotService.status](salidas.md#src-worker-lots-service-ts-5831) · [Tipos de retorno](salidas.md)

[shared/requests.ts:374](../../src/shared/requests.ts#L374) · [worker/application.ts:1148](../../src/worker/application.ts#L1148)

<a id="lots-trace"></a>

## lots.trace

`GET /api/v1/lots/:id/trace` · [Adaptador](../../src/server/app.ts#L858)
```ts
(r) => ({
    ...query(r),
    lotId: params(r).id,
    limit: Number(query(r).limit ?? 50),
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "lotId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "before": {
      "type": "string",
      "maxLength": 120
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
    "locationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "lotId",
    "limit"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [traceLot](salidas.md#src-worker-lots-trace-ts-219) · [Tipos de retorno](salidas.md)

[server/excel.ts:749](../../src/server/excel.ts#L749) · [shared/requests.ts:375](../../src/shared/requests.ts#L375) · [worker/application.ts:1150](../../src/worker/application.ts#L1150)

<a id="notifications-list"></a>

## notifications.list

`GET /api/v1/notifications` · [Adaptador](../../src/server/app.ts#L839)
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

Métodos y retornos de la rama · [NotificationService.list](salidas.md#src-worker-notifications-service-ts-1281) · [Tipos de retorno](salidas.md)

[shared/requests.ts:313](../../src/shared/requests.ts#L313) · [worker/application.ts:1043](../../src/worker/application.ts#L1043) · [renderer/web-client.ts:139](../../src/renderer/web-client.ts#L139)

<a id="notifications-markread"></a>

## notifications.markRead

`POST /api/v1/notifications/read` · [Adaptador](../../src/server/app.ts#L840)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "key": {
      "type": "string",
      "minLength": 1,
      "maxLength": 180
    },
    "signature": {
      "type": "string",
      "minLength": 1,
      "maxLength": 180
    }
  },
  "required": [
    "key",
    "signature"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [NotificationService.markRead](salidas.md#src-worker-notifications-service-ts-6409) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:70](../../src/renderer/features/audit/operation-labels.ts#L70) · [shared/requests.ts:314](../../src/shared/requests.ts#L314) · [worker/application.ts:1045](../../src/worker/application.ts#L1045) · [renderer/web-client.ts:140](../../src/renderer/web-client.ts#L140)
