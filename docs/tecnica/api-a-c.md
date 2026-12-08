# Contratos A-C

[Índice técnico](README.md) · Referencia generada · SQLite 65

[Cómo leer las entradas y respuestas](contratos.md) · [Buscar ruta](rutas.md)

<a id="audit-list"></a>

## audit.list

`GET /api/v1/audit` · [Adaptador](../../src/server/app.ts#L891)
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
    "actorUserId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operation": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [OperationsService.page](salidas.md#src-worker-operations-service-ts-6892) · [Tipos de retorno](salidas.md)

[server/excel.ts:377](../../src/server/excel.ts#L377) · [shared/operations.ts:66](../../src/shared/operations.ts#L66) · [worker/control/workspace.ts:29](../../src/worker/control/workspace.ts#L29) · [worker/operations/service.ts:136](../../src/worker/operations/service.ts#L136)

<a id="auth-changepassword"></a>

## auth.changePassword

`POST /api/v1/auth/password` · [Adaptador](../../src/server/app.ts#L554)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "currentPassword": {
      "type": "string",
      "minLength": 1,
      "maxLength": 128
    },
    "newPassword": {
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
    }
  },
  "required": [
    "currentPassword",
    "newPassword"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [AuthService.changePassword](salidas.md#src-worker-auth-service-ts-14668) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:23](../../src/renderer/features/audit/operation-labels.ts#L23) · [shared/requests.ts:319](../../src/shared/requests.ts#L319) · [worker/application.ts:335](../../src/worker/application.ts#L335) · [worker/auth/service.ts:357](../../src/worker/auth/service.ts#L357) · [renderer/web-client.ts:130](../../src/renderer/web-client.ts#L130)

<a id="auth-login"></a>

## auth.login

`POST /api/v1/auth/login` · [Adaptador](../../src/server/app.ts#L551)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "username": {
      "type": "string",
      "minLength": 3,
      "maxLength": 40,
      "pattern": "^[a-z0-9._-]+$"
    },
    "password": {
      "type": "string",
      "minLength": 1,
      "maxLength": 128
    }
  },
  "required": [
    "username",
    "password"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [AuthService.login](salidas.md#src-worker-auth-service-ts-6307) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:21](../../src/renderer/features/audit/operation-labels.ts#L21) · [shared/requests.ts:317](../../src/shared/requests.ts#L317) · [worker/application.ts:331](../../src/worker/application.ts#L331) · [worker/auth/service.ts:206](../../src/worker/auth/service.ts#L206) · [renderer/web-client.ts:126](../../src/renderer/web-client.ts#L126)

<a id="auth-logout"></a>

## auth.logout

`POST /api/v1/auth/logout` · [Adaptador](../../src/server/app.ts#L553)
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

Métodos y retornos de la rama · [AuthService.logout](salidas.md#src-worker-auth-service-ts-8456) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:22](../../src/renderer/features/audit/operation-labels.ts#L22) · [shared/requests.ts:318](../../src/shared/requests.ts#L318) · [worker/application.ts:333](../../src/worker/application.ts#L333) · [renderer/web-client.ts:129](../../src/renderer/web-client.ts#L129)

<a id="auth-status"></a>

## auth.status

`GET /api/v1/auth/session` · [Adaptador](../../src/server/app.ts#L552)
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

Métodos y retornos de la rama · [AuthService.status](salidas.md#src-worker-auth-service-ts-2526) · [Tipos de retorno](salidas.md)

[server/runtime.ts:268](../../src/server/runtime.ts#L268) · [shared/requests.ts:315](../../src/shared/requests.ts#L315) · [worker/application.ts:327](../../src/worker/application.ts#L327) · [renderer/features/accounts/AdvancesPanel.tsx:61](../../src/renderer/features/accounts/AdvancesPanel.tsx#L61) · [renderer/features/accounts/CollectionsPage.tsx:226](../../src/renderer/features/accounts/CollectionsPage.tsx#L226) · [renderer/features/control/AgendaPanel.tsx:59](../../src/renderer/features/control/AgendaPanel.tsx#L59) · [renderer/features/control/OperationsPanel.tsx:71](../../src/renderer/features/control/OperationsPanel.tsx#L71) · [renderer/features/customers/CustomerPage.tsx:288](../../src/renderer/features/customers/CustomerPage.tsx#L288) · [renderer/features/expenses/ExpensesPanel.tsx:106](../../src/renderer/features/expenses/ExpensesPanel.tsx#L106) · [renderer/features/purchases/SupplierAccountDialog.tsx:66](../../src/renderer/features/purchases/SupplierAccountDialog.tsx#L66) · [renderer/features/register/RegisterGate.tsx:22](../../src/renderer/features/register/RegisterGate.tsx#L22) · [renderer/web-client.ts:116](../../src/renderer/web-client.ts#L116)

<a id="auth-terminal"></a>

## auth.terminal

`POST /api/v1/auth/terminal` · [Adaptador](../../src/server/app.ts#L556)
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
    }
  },
  "required": [
    "terminalId"
  ],
  "additionalProperties": false
}
```

[server/runtime.ts:424](../../src/server/runtime.ts#L424) · [renderer/features/register/RegisterGate.tsx:119](../../src/renderer/features/register/RegisterGate.tsx#L119)

<a id="auth-unlockuser"></a>

## auth.unlockUser

`POST /api/v1/auth/unlock-user` · [Adaptador](../../src/server/app.ts#L555)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "username": {
      "type": "string",
      "minLength": 3,
      "maxLength": 40,
      "pattern": "^[a-z0-9._-]+$"
    }
  },
  "required": [
    "username"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [AuthService.unlockUser](salidas.md#src-worker-auth-service-ts-8846) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:24](../../src/renderer/features/audit/operation-labels.ts#L24) · [shared/requests.ts:320](../../src/shared/requests.ts#L320) · [worker/application.ts:337](../../src/worker/application.ts#L337) · [worker/auth/service.ts:225](../../src/worker/auth/service.ts#L225) · [renderer/web-client.ts:145](../../src/renderer/web-client.ts#L145)

<a id="backups-create"></a>

## backups.create

`POST /api/v1/backups` · [Adaptador](../../src/server/app.ts#L897)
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

Métodos y retornos de la rama · [BackupService.create](salidas.md#src-server-backups-service-ts-11090) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:27](../../src/renderer/features/audit/operation-labels.ts#L27) · [server/runtime.ts:457](../../src/server/runtime.ts#L457) · [renderer/features/backups/BackupsPage.tsx:67](../../src/renderer/features/backups/BackupsPage.tsx#L67)

<a id="backups-download"></a>

## backups.download

`GET /api/v1/backups/:id/download` · [Adaptador](../../src/server/app.ts#L898)
```ts
(r) => ({ id: params(r).id })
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
    }
  },
  "required": [
    "id"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [BackupService.download](salidas.md#src-server-backups-service-ts-17379) · [Tipos de retorno](salidas.md)

[server/runtime.ts:494](../../src/server/runtime.ts#L494)

<a id="backups-inspect"></a>

## backups.inspect

`POST /api/v1/backups/:id/preview` · [Adaptador](../../src/server/app.ts#L899)
```ts
(r) => ({ id: params(r).id })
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
    }
  },
  "required": [
    "id"
  ],
  "additionalProperties": false
}
```

[server/runtime.ts:496](../../src/server/runtime.ts#L496)

<a id="backups-list"></a>

## backups.list

`GET /api/v1/backups` · [Adaptador](../../src/server/app.ts#L896)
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

Métodos y retornos de la rama · [BackupService.list](salidas.md#src-server-backups-service-ts-16387) · [Tipos de retorno](salidas.md)

[server/runtime.ts:451](../../src/server/runtime.ts#L451) · [renderer/features/backups/BackupsPage.tsx:67](../../src/renderer/features/backups/BackupsPage.tsx#L67)

<a id="backups-restore"></a>

## backups.restore

`POST /api/v1/backups/restore` · [Adaptador](../../src/server/app.ts#L900)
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
      "maxLength": 200
    },
    "currentPassword": {
      "type": "string",
      "minLength": 1,
      "maxLength": 128
    }
  },
  "required": [
    "previewToken",
    "currentPassword"
  ],
  "additionalProperties": false
}
```

[renderer/features/audit/operation-labels.ts:26](../../src/renderer/features/audit/operation-labels.ts#L26) · [server/runtime.ts:470](../../src/server/runtime.ts#L470) · [renderer/features/backups/BackupsPage.tsx:240](../../src/renderer/features/backups/BackupsPage.tsx#L240) · [renderer/web-client.ts:59](../../src/renderer/web-client.ts#L59)

<a id="backups-upload"></a>

## backups.upload

`POST /api/v1/backups/upload` · [Adaptador](../../src/server/app.ts#L906)
```ts
r.body ?? null
```

Archivo binario con `Content-Type: application/octet-stream`.

Métodos y retornos de la rama · [BackupService.upload](salidas.md#src-server-backups-service-ts-17590) · [Tipos de retorno](salidas.md)

[server/runtime.ts:463](../../src/server/runtime.ts#L463) · [renderer/features/backups/BackupsPage.tsx:203](../../src/renderer/features/backups/BackupsPage.tsx#L203)

<a id="businessunits-rename"></a>

## businessUnits.rename

`POST /api/v1/business-units/rename` · [Adaptador](../../src/server/app.ts#L560)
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
      "maxLength": 100
    }
  },
  "required": [
    "id",
    "expectedRevision",
    "name"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [BusinessUnitService.rename](salidas.md#src-worker-business-units-service-ts-1714) · [Tipos de retorno](salidas.md)

[shared/requests.ts:393](../../src/shared/requests.ts#L393) · [worker/application.ts:974](../../src/worker/application.ts#L974) · [worker/business-units/service.ts:71](../../src/worker/business-units/service.ts#L71) · [renderer/web-client.ts:233](../../src/renderer/web-client.ts#L233)

<a id="businessunits-status"></a>

## businessUnits.status

`GET /api/v1/business-units` · [Adaptador](../../src/server/app.ts#L559)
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

Métodos y retornos de la rama · [BusinessUnitService.status](salidas.md#src-worker-business-units-service-ts-1341) · [Tipos de retorno](salidas.md)

[shared/requests.ts:392](../../src/shared/requests.ts#L392) · [worker/application.ts:972](../../src/worker/application.ts#L972) · [renderer/web-client.ts:232](../../src/renderer/web-client.ts#L232)

<a id="cash-close"></a>

## cash.close

`POST /api/v1/cash/close` · [Adaptador](../../src/server/app.ts#L891)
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
    },
    "countedCashCents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9999999999
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "shiftId",
    "countedCashCents",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CashService.close](salidas.md#src-worker-operations-cash-ts-6428) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:6](../../src/renderer/features/audit/operation-labels.ts#L6) · [server/runtime.ts:534](../../src/server/runtime.ts#L534) · [shared/operations.ts:50](../../src/shared/operations.ts#L50) · [worker/operations/cash.ts:197](../../src/worker/operations/cash.ts#L197) · [worker/operations/service.ts:117](../../src/worker/operations/service.ts#L117) · [renderer/features/register/RegisterGate.tsx:137](../../src/renderer/features/register/RegisterGate.tsx#L137)

<a id="cash-current"></a>

## cash.current

`GET /api/v1/cash/current` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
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
    }
  },
  "required": [
    "terminalId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CashService.current](salidas.md#src-worker-operations-cash-ts-2073) · [Tipos de retorno](salidas.md)

[shared/operations.ts:48](../../src/shared/operations.ts#L48) · [worker/operations/service.ts:113](../../src/worker/operations/service.ts#L113) · [renderer/features/accounts/CollectionsPage.tsx:231](../../src/renderer/features/accounts/CollectionsPage.tsx#L231)

<a id="cash-movement"></a>

## cash.movement

`POST /api/v1/cash/movement` · [Adaptador](../../src/server/app.ts#L891)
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
    },
    "kind": {
      "type": "string",
      "enum": [
        "IN",
        "OUT"
      ]
    },
    "amountCents": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9999999999
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "shiftId",
    "kind",
    "amountCents",
    "reason",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CashService.movement](salidas.md#src-worker-operations-cash-ts-7986) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:7](../../src/renderer/features/audit/operation-labels.ts#L7) · [shared/operations.ts:51](../../src/shared/operations.ts#L51) · [worker/operations/cash.ts:239](../../src/worker/operations/cash.ts#L239) · [worker/operations/service.ts:119](../../src/worker/operations/service.ts#L119) · [renderer/features/register/RegisterGate.tsx:142](../../src/renderer/features/register/RegisterGate.tsx#L142)

<a id="cash-open"></a>

## cash.open

`POST /api/v1/cash/open` · [Adaptador](../../src/server/app.ts#L891)
```ts
(r) => (method === 'GET' ? query(r) : r.body)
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
    "openingCashCents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9999999999
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "terminalId",
    "openingCashCents",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CashService.open](salidas.md#src-worker-operations-cash-ts-4430) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:5](../../src/renderer/features/audit/operation-labels.ts#L5) · [server/runtime.ts:534](../../src/server/runtime.ts#L534) · [shared/operations.ts:49](../../src/shared/operations.ts#L49) · [worker/operations/cash.ts:140](../../src/worker/operations/cash.ts#L140) · [worker/operations/service.ts:115](../../src/worker/operations/service.ts#L115) · [renderer/features/register/RegisterGate.tsx:135](../../src/renderer/features/register/RegisterGate.tsx#L135)

<a id="checkout-calculateweight"></a>

## checkout.calculateWeight

`POST /api/v1/checkout/calculate-weight` · [Adaptador](../../src/server/app.ts#L557)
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
    "weight": {
      "type": "string",
      "minLength": 1,
      "maxLength": 32
    },
    "unit": {
      "type": "string",
      "enum": [
        "GRAM",
        "KG"
      ]
    }
  },
  "required": [
    "productId",
    "weight",
    "unit"
  ],
  "additionalProperties": false
}
```

[server/runtime.ts:287](../../src/server/runtime.ts#L287)

<a id="checkout-canceldraft"></a>

## checkout.cancelDraft

`POST /api/v1/checkout/cancel` · [Adaptador](../../src/server/app.ts#L590)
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

Métodos y retornos de la rama · [DraftRepository.cancel](salidas.md#src-worker-drafts-ts-1798) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:3](../../src/renderer/features/audit/operation-labels.ts#L3) · [shared/requests.ts:323](../../src/shared/requests.ts#L323) · [worker/application.ts:1114](../../src/worker/application.ts#L1114) · [renderer/web-client.ts:183](../../src/renderer/web-client.ts#L183)

<a id="checkout-getdraft"></a>

## checkout.getDraft

`GET /api/v1/checkout/draft` · [Adaptador](../../src/server/app.ts#L588)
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

Métodos y retornos de la rama · [DraftRepository.get](salidas.md#src-worker-drafts-ts-323) · [Tipos de retorno](salidas.md)

[shared/requests.ts:361](../../src/shared/requests.ts#L361) · [worker/application.ts:1110](../../src/worker/application.ts#L1110) · [renderer/web-client.ts:182](../../src/renderer/web-client.ts#L182)

<a id="checkout-savedraft"></a>

## checkout.saveDraft

`PUT /api/v1/checkout/draft` · [Adaptador](../../src/server/app.ts#L589)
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

Métodos y retornos de la rama · [DraftRepository.save](salidas.md#src-worker-drafts-ts-760) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:2](../../src/renderer/features/audit/operation-labels.ts#L2) · [shared/requests.ts:362](../../src/shared/requests.ts#L362) · [worker/application.ts:1112](../../src/worker/application.ts#L1112) · [renderer/web-client.ts:182](../../src/renderer/web-client.ts#L182)

<a id="commercialorders-cancel"></a>

## commercialOrders.cancel

`POST /api/v1/commercial-orders/cancel` · [Adaptador](../../src/server/app.ts#L736)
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

Métodos y retornos de la rama · [CommercialOrderService.cancelOrder](salidas.md#src-worker-commercial-orders-service-ts-20433) · [Tipos de retorno](salidas.md)

[shared/requests.ts:214](../../src/shared/requests.ts#L214) · [worker/application.ts:636](../../src/worker/application.ts#L636) · [renderer/features/commercial-orders/CommercialOrdersPanel.tsx:314](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx#L314)

<a id="commercialorders-confirm"></a>

## commercialOrders.confirm

`POST /api/v1/commercial-orders/confirm` · [Adaptador](../../src/server/app.ts#L734)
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
    "sources": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "lineId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "unitId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "locationId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "route": {
            "type": "string",
            "enum": [
              "REM",
              "RDT"
            ]
          }
        },
        "required": [
          "lineId",
          "unitId",
          "locationId",
          "route"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "id",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CommercialOrderService.confirmOrder](salidas.md#src-worker-commercial-orders-service-ts-16257) · [Tipos de retorno](salidas.md)

[shared/requests.ts:208](../../src/shared/requests.ts#L208) · [worker/application.ts:615](../../src/worker/application.ts#L615) · [renderer/features/commercial-orders/CommercialOrdersPanel.tsx:280](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx#L280)

<a id="commercialorders-convert"></a>

## commercialOrders.convert

`POST /api/v1/commercial-orders/convert` · [Adaptador](../../src/server/app.ts#L737)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "allocation": {
      "type": "object",
      "properties": {
        "revision": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "minItems": 1,
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "lineId": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              },
              "quantity": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 1000000000
              }
            },
            "required": [
              "lineId",
              "quantity"
            ]
          }
        }
      },
      "required": [
        "revision",
        "items"
      ]
    },
    "id": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "operationKey": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "customerReference": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    }
  },
  "required": [
    "id",
    "operationKey"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CommercialOrderService.allocate](salidas.md#src-worker-commercial-orders-service-ts-12232) · [CommercialOrderService.convertQuote](salidas.md#src-worker-commercial-orders-service-ts-9418) · [Tipos de retorno](salidas.md)

[shared/requests.ts:217](../../src/shared/requests.ts#L217) · [worker/application.ts:604](../../src/worker/application.ts#L604) · [renderer/features/commercial-orders/AllocateDocument.tsx:59](../../src/renderer/features/commercial-orders/AllocateDocument.tsx#L59) · [renderer/features/commercial-orders/CommercialOrdersPanel.tsx:281](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx#L281)

<a id="commercialorders-create"></a>

## commercialOrders.create

`POST /api/v1/commercial-orders` · [Adaptador](../../src/server/app.ts#L728)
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
    "conditions": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 2000
        },
        {
          "type": "null"
        }
      ]
    },
    "lines": {
      "minItems": 1,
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
          "presentation": {
            "type": "string",
            "maxLength": 160
          },
          "quantityBase": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 1000000000
          },
          "unitPriceCents": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9999999999
          }
        },
        "required": [
          "productId",
          "quantityBase",
          "unitPriceCents"
        ],
        "additionalProperties": false
      }
    },
    "customerReference": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100
    }
  },
  "required": [
    "operationKey",
    "customerId",
    "lines"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CommercialOrderService.createOrder](salidas.md#src-worker-commercial-orders-service-ts-3001) · [Tipos de retorno](salidas.md)

[shared/requests.ts:202](../../src/shared/requests.ts#L202) · [worker/application.ts:602](../../src/worker/application.ts#L602) · [renderer/features/commercial-orders/CommercialOrdersPanel.tsx:211](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx#L211)

<a id="commercialorders-deliver"></a>

## commercialOrders.deliver

`POST /api/v1/commercial-orders/deliver` · [Adaptador](../../src/server/app.ts#L740)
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
    "locationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "address": {
      "type": "string",
      "maxLength": 300
    },
    "recipient": {
      "type": "string",
      "minLength": 2,
      "maxLength": 160
    },
    "items": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "lineId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "quantityBase": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 1000000000
          }
        },
        "required": [
          "lineId",
          "quantityBase"
        ],
        "additionalProperties": false
      }
    },
    "customerId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "payments": {
      "default": [],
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
    "onAccountCents": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 9999999999
    },
    "advance": {
      "type": "object",
      "properties": {
        "paymentId": {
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
        "paymentId",
        "amountCents"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "orderId",
    "expectedRevision",
    "operationKey",
    "locationId",
    "recipient",
    "items"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [Application.dispatch](salidas.md#src-worker-application-ts-10858) · [CommercialDeliveryService.deliver](salidas.md#src-worker-commercial-orders-delivery-ts-1074) · [Tipos de retorno](salidas.md)

[server/runtime.ts:550](../../src/server/runtime.ts#L550) · [shared/requests.ts:203](../../src/shared/requests.ts#L203) · [worker/application.ts:473](../../src/worker/application.ts#L473) · [renderer/features/commercial-orders/DispatchOrder.tsx:108](../../src/renderer/features/commercial-orders/DispatchOrder.tsx#L108)

<a id="commercialorders-detail"></a>

## commercialOrders.detail

`GET /api/v1/commercial-orders/:id` · [Adaptador](../../src/server/app.ts#L730)
```ts
(r) => ({
    id: params(r).id,
  })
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
    }
  },
  "required": [
    "id"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CommercialOrderQueries.detail](salidas.md#src-worker-commercial-orders-queries-ts-534) · [Tipos de retorno](salidas.md)

[shared/requests.ts:201](../../src/shared/requests.ts#L201) · [worker/application.ts:496](../../src/worker/application.ts#L496) · [worker/features/service.ts:536](../../src/worker/features/service.ts#L536)

<a id="commercialorders-list"></a>

## commercialOrders.list

`GET /api/v1/commercial-orders` · [Adaptador](../../src/server/app.ts#L724)
```ts
(r) => ({
    ...query(r),
    kind: 'ORDER',
  })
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
        "QUOTE",
        "ORDER"
      ]
    },
    "search": {
      "type": "string",
      "maxLength": 120
    },
    "status": {
      "type": "string",
      "enum": [
        "DRAFT",
        "SENT",
        "ACCEPTED",
        "EXPIRED",
        "REJECTED",
        "CANCELLED",
        "CONFIRMED",
        "PARTIAL",
        "FULFILLED",
        "UNALLOCATED",
        "ALLOCATED",
        "TO_DISPATCH",
        "DISPATCHED"
      ]
    },
    "referenced": {
      "type": "string",
      "const": "1"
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
    "kind"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CommercialOrderQueries.list](salidas.md#src-worker-commercial-orders-queries-ts-3632) · [Tipos de retorno](salidas.md)

[shared/requests.ts:198](../../src/shared/requests.ts#L198) · [worker/application.ts:519](../../src/worker/application.ts#L519) · [worker/features/service.ts:536](../../src/worker/features/service.ts#L536) · [renderer/features/commercial-orders/CommercialOrdersPanel.tsx:211](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx#L211)

<a id="commercialorders-locations"></a>

## commercialOrders.locations

`GET /api/v1/commercial-orders/locations` · [Adaptador](../../src/server/app.ts#L729)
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

[shared/requests.ts:199](../../src/shared/requests.ts#L199) · [worker/application.ts:464](../../src/worker/application.ts#L464) · [renderer/features/commercial-orders/OrderLineActions.tsx:40](../../src/renderer/features/commercial-orders/OrderLineActions.tsx#L40)

<a id="commercialorders-reduceline"></a>

## commercialOrders.reduceLine

`POST /api/v1/commercial-orders/reduce-line` · [Adaptador](../../src/server/app.ts#L735)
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
    "lineId": {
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
    "id",
    "expectedRevision",
    "lineId",
    "quantityBase",
    "reason"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CommercialOrderService.reduceLine](salidas.md#src-worker-commercial-orders-service-ts-17080) · [Tipos de retorno](salidas.md)

[shared/requests.ts:209](../../src/shared/requests.ts#L209) · [worker/application.ts:625](../../src/worker/application.ts#L625)

<a id="commercialorders-release"></a>

## commercialOrders.release

`POST /api/v1/commercial-orders/release` · [Adaptador](../../src/server/app.ts#L739)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "lineId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "locationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "reason": {
      "type": "string",
      "minLength": 3,
      "maxLength": 240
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
    }
  },
  "required": [
    "lineId",
    "locationId",
    "reason",
    "operationKey",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [DraftReservations.reserve](salidas.md#src-worker-commercial-orders-reservations-ts-5259) · [DraftReservations.release](salidas.md#src-worker-commercial-orders-reservations-ts-1575) · [Tipos de retorno](salidas.md)

[shared/requests.ts:226](../../src/shared/requests.ts#L226) · [worker/application.ts:537](../../src/worker/application.ts#L537)

<a id="commercialorders-reserve"></a>

## commercialOrders.reserve

`POST /api/v1/commercial-orders/reserve` · [Adaptador](../../src/server/app.ts#L738)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "lineId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "locationId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "quantityBase": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 1000000000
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
    "lotId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    }
  },
  "required": [
    "lineId",
    "locationId",
    "quantityBase",
    "operationKey",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [DraftReservations.reserve](salidas.md#src-worker-commercial-orders-reservations-ts-5259) · [Tipos de retorno](salidas.md)

[shared/requests.ts:218](../../src/shared/requests.ts#L218) · [worker/application.ts:550](../../src/worker/application.ts#L550)

<a id="commercialorders-sources"></a>

## commercialOrders.sources

`POST /api/v1/commercial-orders/sources` · [Adaptador](../../src/server/app.ts#L733)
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
    "sources": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "lineId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "unitId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "locationId": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "route": {
            "type": "string",
            "enum": [
              "REM",
              "RDT"
            ]
          }
        },
        "required": [
          "lineId",
          "unitId",
          "locationId",
          "route"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "id",
    "expectedRevision",
    "sources"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [setSources](salidas.md#src-worker-commercial-orders-sources-ts-2540) · [Tipos de retorno](salidas.md)

[shared/requests.ts:207](../../src/shared/requests.ts#L207) · [worker/application.ts:458](../../src/worker/application.ts#L458) · [renderer/features/commercial-orders/StockOrigin.tsx:74](../../src/renderer/features/commercial-orders/StockOrigin.tsx#L74)

<a id="commercialquotes-accept"></a>

## commercialQuotes.accept

`POST /api/v1/commercial-quotes/accept` · [Adaptador](../../src/server/app.ts#L722)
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
    }
  },
  "required": [
    "id",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:197](../../src/shared/requests.ts#L197) · [worker/application.ts:576](../../src/worker/application.ts#L576) · [renderer/features/commercial-orders/CommercialOrdersPanel.tsx:278](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx#L278)

<a id="commercialquotes-create"></a>

## commercialQuotes.create

`POST /api/v1/commercial-quotes` · [Adaptador](../../src/server/app.ts#L717)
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
    "validUntil": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "conditions": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 2000
        },
        {
          "type": "null"
        }
      ]
    },
    "lines": {
      "minItems": 1,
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
          "presentation": {
            "type": "string",
            "maxLength": 160
          },
          "quantityBase": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 1000000000
          },
          "unitPriceCents": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9999999999
          }
        },
        "required": [
          "productId",
          "quantityBase",
          "unitPriceCents"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "operationKey",
    "customerId",
    "validUntil",
    "lines"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CommercialOrderService.createQuote](salidas.md#src-worker-commercial-orders-service-ts-2879) · [Tipos de retorno](salidas.md)

[shared/requests.ts:192](../../src/shared/requests.ts#L192) · [worker/application.ts:595](../../src/worker/application.ts#L595) · [renderer/features/commercial-orders/CommercialOrdersPanel.tsx:211](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx#L211)

<a id="commercialquotes-detail"></a>

## commercialQuotes.detail

`GET /api/v1/commercial-quotes/:id` · [Adaptador](../../src/server/app.ts#L719)
```ts
(r) => ({
    id: params(r).id,
  })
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
    }
  },
  "required": [
    "id"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:200](../../src/shared/requests.ts#L200) · [worker/application.ts:509](../../src/worker/application.ts#L509) · [worker/features/service.ts:536](../../src/worker/features/service.ts#L536)

<a id="commercialquotes-list"></a>

## commercialQuotes.list

`GET /api/v1/commercial-quotes` · [Adaptador](../../src/server/app.ts#L713)
```ts
(r) => ({
    ...query(r),
    kind: 'QUOTE',
  })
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
        "QUOTE",
        "ORDER"
      ]
    },
    "search": {
      "type": "string",
      "maxLength": 120
    },
    "status": {
      "type": "string",
      "enum": [
        "DRAFT",
        "SENT",
        "ACCEPTED",
        "EXPIRED",
        "REJECTED",
        "CANCELLED",
        "CONFIRMED",
        "PARTIAL",
        "FULFILLED",
        "UNALLOCATED",
        "ALLOCATED",
        "TO_DISPATCH",
        "DISPATCHED"
      ]
    },
    "referenced": {
      "type": "string",
      "const": "1"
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
    "kind"
  ],
  "additionalProperties": false
}
```

[shared/requests.ts:191](../../src/shared/requests.ts#L191) · [worker/application.ts:532](../../src/worker/application.ts#L532) · [worker/features/service.ts:536](../../src/worker/features/service.ts#L536) · [renderer/features/commercial-orders/CommercialOrdersPanel.tsx:211](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx#L211)

<a id="commercialquotes-newversion"></a>

## commercialQuotes.newVersion

`POST /api/v1/commercial-quotes/new-version` · [Adaptador](../../src/server/app.ts#L718)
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
    "validUntil": {
      "type": "string",
      "format": "date",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
    },
    "conditions": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 2000
        },
        {
          "type": "null"
        }
      ]
    },
    "lines": {
      "minItems": 1,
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
          "presentation": {
            "type": "string",
            "maxLength": 160
          },
          "quantityBase": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 1000000000
          },
          "unitPriceCents": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9999999999
          }
        },
        "required": [
          "productId",
          "quantityBase",
          "unitPriceCents"
        ],
        "additionalProperties": false
      }
    },
    "sourceId": {
      "type": "string",
      "format": "uuid",
      "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
    },
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "operationKey",
    "customerId",
    "validUntil",
    "lines",
    "sourceId",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CommercialOrderService.newQuoteVersion](salidas.md#src-worker-commercial-orders-service-ts-6061) · [Tipos de retorno](salidas.md)

[shared/requests.ts:193](../../src/shared/requests.ts#L193) · [worker/application.ts:597](../../src/worker/application.ts#L597)

<a id="commercialquotes-transition"></a>

## commercialQuotes.transition

`POST /api/v1/commercial-quotes/transition` · [Adaptador](../../src/server/app.ts#L723)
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
    "target": {
      "type": "string",
      "enum": [
        "SENT",
        "REJECTED",
        "CANCELLED"
      ]
    }
  },
  "required": [
    "id",
    "expectedRevision",
    "target"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CommercialOrderService.transitionQuote](salidas.md#src-worker-commercial-orders-service-ts-8269) · [Tipos de retorno](salidas.md)

[shared/requests.ts:204](../../src/shared/requests.ts#L204) · [worker/application.ts:611](../../src/worker/application.ts#L611) · [renderer/features/commercial-orders/CommercialOrdersPanel.tsx:320](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx#L320)

<a id="control-execute"></a>

## control.execute

`POST /api/v1/control` · [Adaptador](../../src/server/app.ts#L819)
```ts
r.body ?? null
```

`POST /api/v1/openings/import/commit` · [Adaptador](../../src/server/app.ts#L822)
```ts
(r) => ({
    area: 'operations',
    action: 'openingImportCommit',
    input: r.body,
  })
```

`POST /api/v1/parties/import/preview` · [Adaptador](../../src/server/app.ts#L827)
```ts
(r) => ({
    area: 'operations',
    action: 'partyImportPreview',
    input: r.body,
  })
```

`POST /api/v1/parties/import/commit` · [Adaptador](../../src/server/app.ts#L832)
```ts
(r) => ({
    area: 'operations',
    action: 'partyImportCommit',
    input: r.body,
  })
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "area": {
      "type": "string",
      "enum": [
        "workspace",
        "replenishment",
        "commercial",
        "operations"
      ]
    },
    "action": {
      "type": "string",
      "minLength": 1,
      "maxLength": 50
    },
    "input": {
      "default": {}
    }
  },
  "required": [
    "area",
    "action"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [ControlService.execute](salidas.md#src-worker-control-service-ts-3867) · [Tipos de retorno](salidas.md)

[server/runtime.ts:343](../../src/server/runtime.ts#L343) · [shared/requests.ts:310](../../src/shared/requests.ts#L310) · [worker/application.ts:999](../../src/worker/application.ts#L999) · [worker/imports/session-fair-scheduler.ts:7](../../src/worker/imports/session-fair-scheduler.ts#L7) · [renderer/features/accounts/OpeningCreditsPanel.tsx:67](../../src/renderer/features/accounts/OpeningCreditsPanel.tsx#L67) · [renderer/features/control/AgendaPanel.tsx:21](../../src/renderer/features/control/AgendaPanel.tsx#L21) · [renderer/features/control/OperationsPanel.tsx:24](../../src/renderer/features/control/OperationsPanel.tsx#L24) · [renderer/features/control/client.ts:3](../../src/renderer/features/control/client.ts#L3) · [renderer/features/settings/SettingsPage.tsx:72](../../src/renderer/features/settings/SettingsPage.tsx#L72) · [renderer/features/settings/OpeningImport.tsx:105](../../src/renderer/features/settings/OpeningImport.tsx#L105) · [renderer/features/settings/PartyImport.tsx:40](../../src/renderer/features/settings/PartyImport.tsx#L40) · [renderer/features/settings/PartyImport.tsx:77](../../src/renderer/features/settings/PartyImport.tsx#L77)

<a id="control-export"></a>

## control.export

`POST /api/v1/control/export` · [Adaptador](../../src/server/app.ts#L837)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "area": {
      "type": "string",
      "enum": [
        "workspace",
        "replenishment",
        "commercial",
        "operations"
      ]
    },
    "action": {
      "type": "string",
      "minLength": 1,
      "maxLength": 50
    },
    "input": {
      "default": {}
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
    "page": {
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
    }
  },
  "required": [
    "area",
    "action"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [previewControlExcel](salidas.md#src-server-control-export-ts-314) · [Tipos de retorno](salidas.md)

[server/runtime.ts:332](../../src/server/runtime.ts#L332) · [renderer/features/control/client.ts:19](../../src/renderer/features/control/client.ts#L19)

<a id="control-exportpreview"></a>

## control.exportPreview

`POST /api/v1/control/export-preview` · [Adaptador](../../src/server/app.ts#L838)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "area": {
      "type": "string",
      "enum": [
        "workspace",
        "replenishment",
        "commercial",
        "operations"
      ]
    },
    "action": {
      "type": "string",
      "minLength": 1,
      "maxLength": 50
    },
    "input": {
      "default": {}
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
    "page": {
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
    }
  },
  "required": [
    "area",
    "action"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [previewControlExcel](salidas.md#src-server-control-export-ts-314) · [Tipos de retorno](salidas.md)

[server/runtime.ts:332](../../src/server/runtime.ts#L332) · [renderer/components/ControlExportHost.tsx:89](../../src/renderer/components/ControlExportHost.tsx#L89)

<a id="costs-get"></a>

## costs.get

`GET /api/v1/products/:id/cost` · [Adaptador](../../src/server/app.ts#L773)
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

Métodos y retornos de la rama · [CostService.get](salidas.md#src-worker-costs-service-ts-822) · [Tipos de retorno](salidas.md)

[server/excel.ts:996](../../src/server/excel.ts#L996) · [shared/requests.ts:432](../../src/shared/requests.ts#L432) · [worker/application.ts:1351](../../src/worker/application.ts#L1351) · [worker/control/workspace.ts:102](../../src/worker/control/workspace.ts#L102)

<a id="costs-setreference"></a>

## costs.setReference

`PUT /api/v1/products/:id/cost` · [Adaptador](../../src/server/app.ts#L776)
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
    "unitCostCents": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9999999999
    },
    "expectedRevision": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "productId",
    "unitCostCents",
    "expectedRevision"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CostService.setReference](salidas.md#src-worker-costs-service-ts-1995) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:34](../../src/renderer/features/audit/operation-labels.ts#L34) · [shared/requests.ts:433](../../src/shared/requests.ts#L433) · [worker/application.ts:1353](../../src/worker/application.ts#L1353)

<a id="customeraccounts-collect"></a>

## customerAccounts.collect

`POST /api/v1/customer-collections` · [Adaptador](../../src/server/app.ts#L656)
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
    "customerId": {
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
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "saleId": {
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
          "saleId",
          "amountCents"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "operationKey",
    "customerId",
    "amountCents",
    "businessDate",
    "method"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CustomerService.collect](salidas.md#src-worker-customers-service-ts-14712) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:39](../../src/renderer/features/audit/operation-labels.ts#L39) · [shared/requests.ts:418](../../src/shared/requests.ts#L418) · [worker/application.ts:1286](../../src/worker/application.ts#L1286) · [worker/customers/service.ts:561](../../src/worker/customers/service.ts#L561) · [renderer/web-client.ts:268](../../src/renderer/web-client.ts#L268)

<a id="customeraccounts-detail"></a>

## customerAccounts.detail

`GET /api/v1/customers/:id/account` · [Adaptador](../../src/server/app.ts#L652)
```ts
(r) => ({
    customerId: params(r).id,
  })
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
    }
  },
  "required": [
    "customerId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CustomerService.detail](salidas.md#src-worker-customers-service-ts-24099) · [Tipos de retorno](salidas.md)

[server/excel.ts:513](../../src/server/excel.ts#L513) · [shared/requests.ts:417](../../src/shared/requests.ts#L417) · [worker/application.ts:1282](../../src/worker/application.ts#L1282) · [worker/control/workspace.ts:24](../../src/worker/control/workspace.ts#L24)

<a id="customeraccounts-register"></a>

## customerAccounts.register

`POST /api/v1/customer-collections/list` · [Adaptador](../../src/server/app.ts#L655)
```ts
r.body ?? null
```

**Entrada**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "filter": {
      "type": "string",
      "enum": [
        "OVERDUE",
        "DUE",
        "PARTIAL",
        "TRANSFER",
        "CASH",
        "DEBIT",
        "CREDIT",
        "OTHER"
      ]
    },
    "view": {
      "type": "string",
      "enum": [
        "pending",
        "receipts"
      ]
    },
    "query": {
      "type": "string",
      "maxLength": 120
    },
    "offset": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "view",
    "query",
    "offset"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CustomerService.register](salidas.md#src-worker-customers-service-ts-22402) · [Tipos de retorno](salidas.md)

[shared/requests.ts:416](../../src/shared/requests.ts#L416) · [worker/application.ts:1281](../../src/worker/application.ts#L1281) · [renderer/web-client.ts:266](../../src/renderer/web-client.ts#L266)

<a id="customeradvances-apply"></a>

## customerAdvances.apply

`POST /api/v1/customer-advances/apply` · [Adaptador](../../src/server/app.ts#L791)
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

[shared/requests.ts:164](../../src/shared/requests.ts#L164) · [worker/application.ts:381](../../src/worker/application.ts#L381)

<a id="customeradvances-history"></a>

## customerAdvances.history

`POST /api/v1/customer-advances/history` · [Adaptador](../../src/server/app.ts#L796)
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

[shared/requests.ts:168](../../src/shared/requests.ts#L168) · [worker/application.ts:388](../../src/worker/application.ts#L388)

<a id="customeradvances-list"></a>

## customerAdvances.list

`POST /api/v1/customer-advances/list` · [Adaptador](../../src/server/app.ts#L795)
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

[shared/requests.ts:173](../../src/shared/requests.ts#L173) · [worker/application.ts:390](../../src/worker/application.ts#L390)

<a id="customeradvances-receive"></a>

## customerAdvances.receive

`POST /api/v1/customer-advances/receive` · [Adaptador](../../src/server/app.ts#L790)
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

[shared/requests.ts:163](../../src/shared/requests.ts#L163) · [worker/application.ts:379](../../src/worker/application.ts#L379)

<a id="customeradvances-refund"></a>

## customerAdvances.refund

`POST /api/v1/customer-advances/refund` · [Adaptador](../../src/server/app.ts#L792)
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

[shared/requests.ts:165](../../src/shared/requests.ts#L165) · [worker/application.ts:383](../../src/worker/application.ts#L383)

<a id="customeradvances-reverse"></a>

## customerAdvances.reverse

`POST /api/v1/customer-advances/reverse` · [Adaptador](../../src/server/app.ts#L793)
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

[shared/requests.ts:166](../../src/shared/requests.ts#L166) · [worker/application.ts:385](../../src/worker/application.ts#L385)

<a id="customeradvances-summary"></a>

## customerAdvances.summary

`POST /api/v1/customer-advances/summary` · [Adaptador](../../src/server/app.ts#L794)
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

[shared/requests.ts:167](../../src/shared/requests.ts#L167) · [worker/application.ts:387](../../src/worker/application.ts#L387)

<a id="customers-get"></a>

## customers.get

`GET /api/v1/customers/:id` · [Adaptador](../../src/server/app.ts#L648)
```ts
(r) => ({ customerId: params(r).id })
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
    }
  },
  "required": [
    "customerId"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CustomerService.get](salidas.md#src-worker-customers-service-ts-4934) · [Tipos de retorno](salidas.md)

[server/excel.ts:313](../../src/server/excel.ts#L313) · [shared/requests.ts:412](../../src/shared/requests.ts#L412) · [worker/application.ts:1264](../../src/worker/application.ts#L1264)

<a id="customers-save"></a>

## customers.save

`POST /api/v1/customers` · [Adaptador](../../src/server/app.ts#L649)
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
          "maxLength": 40
        },
        {
          "type": "null"
        }
      ]
    },
    "email": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 180,
          "format": "email",
          "pattern": "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$"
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
          "maxLength": 500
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

Métodos y retornos de la rama · [CustomerService.save](salidas.md#src-worker-customers-service-ts-3339) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:37](../../src/renderer/features/audit/operation-labels.ts#L37) · [shared/requests.ts:413](../../src/shared/requests.ts#L413) · [worker/application.ts:1268](../../src/worker/application.ts#L1268) · [renderer/web-client.ts:261](../../src/renderer/web-client.ts#L261)

<a id="customers-search"></a>

## customers.search

`GET /api/v1/customers` · [Adaptador](../../src/server/app.ts#L647)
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
    "activeOnly": {
      "default": true,
      "type": "boolean"
    },
    "limit": {
      "default": 30,
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "cursor": {
      "type": "string",
      "maxLength": 1200
    }
  },
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CustomerService.search](salidas.md#src-worker-customers-service-ts-5713) · [Tipos de retorno](salidas.md)

[server/excel.ts:285](../../src/server/excel.ts#L285) · [shared/requests.ts:411](../../src/shared/requests.ts#L411) · [worker/application.ts:1262](../../src/worker/application.ts#L1262) · [renderer/web-client.ts:261](../../src/renderer/web-client.ts#L261)

<a id="customers-setactive"></a>

## customers.setActive

`POST /api/v1/customers/active` · [Adaptador](../../src/server/app.ts#L650)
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
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "active": {
      "type": "boolean"
    }
  },
  "required": [
    "customerId",
    "expectedRevision",
    "active"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CustomerService.setActive](salidas.md#src-worker-customers-service-ts-9329) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:62](../../src/renderer/features/audit/operation-labels.ts#L62) · [shared/requests.ts:415](../../src/shared/requests.ts#L415) · [worker/application.ts:1279](../../src/worker/application.ts#L1279) · [renderer/web-client.ts:262](../../src/renderer/web-client.ts#L262)

<a id="customers-setcredit"></a>

## customers.setCredit

`POST /api/v1/customers/credit` · [Adaptador](../../src/server/app.ts#L651)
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
    "expectedRevision": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "creditEnabled": {
      "type": "boolean"
    },
    "creditLimitCents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9999999999
    }
  },
  "required": [
    "customerId",
    "expectedRevision",
    "creditEnabled",
    "creditLimitCents"
  ],
  "additionalProperties": false
}
```

Métodos y retornos de la rama · [CustomerService.setCredit](salidas.md#src-worker-customers-service-ts-8369) · [Tipos de retorno](salidas.md)

[renderer/features/audit/operation-labels.ts:38](../../src/renderer/features/audit/operation-labels.ts#L38) · [shared/requests.ts:414](../../src/shared/requests.ts#L414) · [worker/application.ts:1277](../../src/worker/application.ts#L1277) · [renderer/web-client.ts:263](../../src/renderer/web-client.ts#L263)
