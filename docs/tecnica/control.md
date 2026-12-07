# Validaciones internas de Control

[Índice técnico](README.md) · Referencia generada · SQLite 64

## src/worker/control/commercial.ts

### `control` · [worker/control/commercial.ts:30](../../src/worker/control/commercial.ts#L30)
```ts
Date.parse(date + 'T12:00:00Z')
```


### `feature && (!featureAllowedByPlan(this.db, FeatureKeySchema.parse(feature)) || !( this.db .prepare('SELECT enabled FROM business_features WHERE feature_key=?') .get(feature) as { enabled: number } | undefined )?.enabled)` · [worker/control/commercial.ts:171](../../src/worker/control/commercial.ts#L171)
```ts
FeatureKeySchema.parse(feature)
```


### `action === 'options'` · [worker/control/commercial.ts:192](../../src/worker/control/commercial.ts#L192)
```ts
z.strictObject({}).parse(raw)
```


### `action === 'rotation' || action === 'prices'` · [worker/control/commercial.ts:215](../../src/worker/control/commercial.ts#L215)
```ts
CommercialFilterSchema.parse(raw)
```


### `action === 'weekly.ensure'` · [worker/control/commercial.ts:219](../../src/worker/control/commercial.ts#L219)
```ts
WeekRequestSchema.parse(raw)
```


### `action === 'weekly.get'` · [worker/control/commercial.ts:223](../../src/worker/control/commercial.ts#L223)
```ts
WeekRequestSchema.parse(raw)
```


### `action === 'weekly.recalculate'` · [worker/control/commercial.ts:229](../../src/worker/control/commercial.ts#L229)
```ts
WeekRecalculateSchema.parse(raw)
```


### `action === 'weekly.versions'` · [worker/control/commercial.ts:233](../../src/worker/control/commercial.ts#L233)
```ts
WeekRequestSchema.parse(raw)
```


### `action === 'exportWeekly'` · [worker/control/commercial.ts:241](../../src/worker/control/commercial.ts#L241)
```ts
WeekRequestSchema.parse(raw)
```


### `action === 'export'` · [worker/control/commercial.ts:289](../../src/worker/control/commercial.ts#L289)
```ts
z
        .strictObject({
          view: z.enum(['rotation', 'prices']).default('prices'),
          filters: CommercialFilterSchema.default(() => CommercialFilterSchema.parse({})),
        })
        .parse(raw)
```


### `action === 'export'` · [worker/control/commercial.ts:292](../../src/worker/control/commercial.ts#L292)
```ts
CommercialFilterSchema.parse({})
```


### `priceSummary` · [worker/control/commercial.ts:391](../../src/worker/control/commercial.ts#L391)
```ts
CommercialFilterSchema.parse({ limit: 3 })
```


### `review` · [worker/control/commercial.ts:567](../../src/worker/control/commercial.ts#L567)
```ts
PriceReviewSchema.parse(raw)
```


### `saveSettings` · [worker/control/commercial.ts:629](../../src/worker/control/commercial.ts#L629)
```ts
CommercialSettingsSchema.parse(raw)
```


### `snapshot` · [worker/control/commercial.ts:698](../../src/worker/control/commercial.ts#L698)
```ts
JSON.parse(row.body_json)
```


### `ensureWeekly` · [worker/control/commercial.ts:705](../../src/worker/control/commercial.ts#L705)
```ts
z.iso.date().parse(start)
```


### `old` · [worker/control/commercial.ts:717](../../src/worker/control/commercial.ts#L717)
```ts
JSON.parse(old.body_json)
```


### `old && !recalculate` · [worker/control/commercial.ts:725](../../src/worker/control/commercial.ts#L725)
```ts
JSON.parse(old.body_json)
```


### `activity` · [worker/control/commercial.ts:760](../../src/worker/control/commercial.ts#L760)
```ts
z
      .strictObject({
        entityType: z.enum(['product', 'stock', 'sale', 'shift', 'price', 'settings']).optional(),
        entityId: z.string().max(100).optional(),
        entityQuery: z.string().trim().max(100).optional(),
        actorId: z.uuid().optional(),
        operation: z.string().max(100).optional(),
        from: z.iso.date().optional(),
        to: z.iso.date().optional(),
        page: z.number().int().positive().default(1),
        limit: z.number().int().min(1).max(100).default(25),
      })
      .parse(raw)
```


## src/worker/control/operations.ts

### `'countSessions'` · [worker/control/operations.ts:79](../../src/worker/control/operations.ts#L79)
```ts
ControlPageSchema.parse(raw)
```


### `'countGet'` · [worker/control/operations.ts:87](../../src/worker/control/operations.ts#L87)
```ts
z.object({ sessionId: id }).parse(raw)
```


### `'agendaSettlement'` · [worker/control/operations.ts:114](../../src/worker/control/operations.ts#L114)
```ts
z
          .strictObject({
            openingId: id,
            operationKey: id,
            businessDate: z.iso.date(),
            method: z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']),
            amountCents: z.number().int().positive().max(9999999999),
            shiftId: id.optional(),
            fundAccountId: id.optional(),
          })
          .parse(raw)
```


### `'agendaHistory'` · [worker/control/operations.ts:128](../../src/worker/control/operations.ts#L128)
```ts
z
          .object({
            kind: z.enum(['CUSTOMER', 'SUPPLIER', 'EXPENSE']),
            obligationId: id,
            source: z.literal('OPENING').optional(),
          })
          .parse(raw)
```


### `start` · [worker/control/operations.ts:191](../../src/worker/control/operations.ts#L191)
```ts
z.object({ locationId: id, categoryId: id.optional() }).parse(raw)
```


### `get` · [worker/control/operations.ts:252](../../src/worker/control/operations.ts#L252)
```ts
JSON.parse(r.lot_counts_json)
```


### `line` · [worker/control/operations.ts:300](../../src/worker/control/operations.ts#L300)
```ts
z
      .object({
        sessionId: id,
        expectedRevision: z.number().int().positive(),
        productId: id,
        countedBase: quantity.nullable(),
        lots: z
          .array(
            z.object({
              lotId: id,
              countedBase: quantity,
              expectedRevision: z.number().int().positive(),
            }),
          )
          .max(500)
          .optional(),
      })
      .parse(raw)
```


### `apply` · [worker/control/operations.ts:363](../../src/worker/control/operations.ts#L363)
```ts
z
        .object({
          sessionId: id,
          expectedRevision: z.number().int().positive(),
          productIds: z.array(id).min(1).max(100),
          reason,
          operationKey: id,
        })
        .parse(raw)
```


### `replay` · [worker/control/operations.ts:383](../../src/worker/control/operations.ts#L383)
```ts
JSON.parse(replay.result_json)
```


### `reconcileLots` · [worker/control/operations.ts:498](../../src/worker/control/operations.ts#L498)
```ts
JSON.parse(saved.lot_counts_json)
```


### `expiries` · [worker/control/operations.ts:563](../../src/worker/control/operations.ts#L563)
```ts
ControlPageSchema.extend({
        bucket: z.enum(['EXPIRED', 'WEEK', 'MONTH', 'ALL']).default('WEEK'),
        locationId: id.optional(),
        lotId: id.optional(),
        today: z.iso.date().optional(),
      }).parse(raw)
```


### `expiries` · [worker/control/operations.ts:624](../../src/worker/control/operations.ts#L624)
```ts
Date.parse(row.expiresOn)
```


### `expiries` · [worker/control/operations.ts:624](../../src/worker/control/operations.ts#L624)
```ts
Date.parse(today)
```


### `cash` · [worker/control/operations.ts:636](../../src/worker/control/operations.ts#L636)
```ts
ControlPageSchema.extend({
        status: z.enum(['PENDING', 'REVIEWED', 'ALL']).default('PENDING'),
        terminalId: id.optional(),
        shiftId: id.optional(),
        fromDate: z.iso.date().optional(),
        toDate: z.iso.date().optional(),
      }).parse(raw)
```


### `review` · [worker/control/operations.ts:683](../../src/worker/control/operations.ts#L683)
```ts
z
      .object({ shiftId: id, expectedRevision: z.number().int().min(0), note: reason })
      .parse(raw)
```


### `agenda` · [worker/control/operations.ts:755](../../src/worker/control/operations.ts#L755)
```ts
ControlPageSchema.extend({
        kind: z.enum(['CUSTOMER', 'SUPPLIER', 'ALL']).default('ALL'),
        bucket: z.enum(['OVERDUE', 'WEEK', 'NEXT', 'NO_DATE', 'ALL']).default('ALL'),
        today: z.iso.date().optional(),
        partyId: id.optional(),
      }).parse(raw)
```


### `due` · [worker/control/operations.ts:814](../../src/worker/control/operations.ts#L814)
```ts
z
      .object({
        kind: z.enum(['CUSTOMER', 'SUPPLIER', 'EXPENSE']),
        source: z.literal('OPENING').optional(),
        obligationId: id,
        expectedRevision: z.number().int().positive(),
        expectedBalanceCents: z.number().int().min(0),
        dueOn: z.iso.date().nullable(),
        reason,
      })
      .parse(raw)
```


### `export` · [worker/control/operations.ts:910](../../src/worker/control/operations.ts#L910)
```ts
z
      .object({
        dataset: z.enum(['counts', 'expiries', 'cashDifferences', 'agenda']),
        filters: z.record(z.string(), z.unknown()).default({}),
      })
      .parse(raw)
```


### `p.dataset === 'counts'` · [worker/control/operations.ts:922](../../src/worker/control/operations.ts#L922)
```ts
z.object({ sessionId: id }).parse(p.filters)
```


## src/worker/control/replenishment.ts

### `enabled` · [worker/control/replenishment.ts:105](../../src/worker/control/replenishment.ts#L105)
```ts
FeatureKeySchema.parse(key)
```


### `'suggest'` · [worker/control/replenishment.ts:137](../../src/worker/control/replenishment.ts#L137)
```ts
SuggestionQuerySchema.parse(input)
```


### `'list'` · [worker/control/replenishment.ts:140](../../src/worker/control/replenishment.ts#L140)
```ts
OrderListSchema.parse(input)
```


### `'detail'` · [worker/control/replenishment.ts:143](../../src/worker/control/replenishment.ts#L143)
```ts
z.strictObject({ orderId: IdSchema }).parse(input)
```


### `'observed'` · [worker/control/replenishment.ts:150](../../src/worker/control/replenishment.ts#L150)
```ts
z.strictObject({}).parse(input)
```


### `'locations'` · [worker/control/replenishment.ts:162](../../src/worker/control/replenishment.ts#L162)
```ts
z.strictObject({}).parse(input)
```


### `'suppliers'` · [worker/control/replenishment.ts:168](../../src/worker/control/replenishment.ts#L168)
```ts
z.strictObject({}).parse(input)
```


### `'calendar'` · [worker/control/replenishment.ts:174](../../src/worker/control/replenishment.ts#L174)
```ts
z.strictObject({ locationId: IdSchema }).parse(input)
```


### `'saveCalendar'` · [worker/control/replenishment.ts:177](../../src/worker/control/replenishment.ts#L177)
```ts
CalendarSchema.parse(input)
```


### `'saveProductRule'` · [worker/control/replenishment.ts:180](../../src/worker/control/replenishment.ts#L180)
```ts
ProductRuleSchema.parse(input)
```


### `'create'` · [worker/control/replenishment.ts:200](../../src/worker/control/replenishment.ts#L200)
```ts
OrderCreateSchema.parse(input)
```


### `'confirm'` · [worker/control/replenishment.ts:205](../../src/worker/control/replenishment.ts#L205)
```ts
OrderConfirmSchema.parse(input)
```


### `'confirm'` · [worker/control/replenishment.ts:235](../../src/worker/control/replenishment.ts#L235)
```ts
SuggestionQuerySchema.parse({ locationId: order.locationId })
```


### `'cancel'` · [worker/control/replenishment.ts:248](../../src/worker/control/replenishment.ts#L248)
```ts
OrderCancelSchema.parse(input)
```


### `'receive'` · [worker/control/replenishment.ts:270](../../src/worker/control/replenishment.ts#L270)
```ts
OrderReceiveSchema.parse(input)
```


### `'resolveObservation'` · [worker/control/replenishment.ts:275](../../src/worker/control/replenishment.ts#L275)
```ts
OrderResolveObservationSchema.parse(input)
```


### `'reschedule'` · [worker/control/replenishment.ts:280](../../src/worker/control/replenishment.ts#L280)
```ts
OrderRescheduleSchema.parse(input)
```


### `'export'` · [worker/control/replenishment.ts:295](../../src/worker/control/replenishment.ts#L295)
```ts
z
          .strictObject({
            dataset: z.enum(['suggestions', 'orders']).default('suggestions'),
            filters: z.unknown(),
            selectedIds: z.array(IdSchema).max(50000).optional(),
          })
          .parse(input)
```


### `v.dataset === 'suggestions'` · [worker/control/replenishment.ts:304](../../src/worker/control/replenishment.ts#L304)
```ts
SuggestionQuerySchema.parse(v.filters)
```


### `v.dataset === 'suggestions'` · [worker/control/replenishment.ts:310](../../src/worker/control/replenishment.ts#L310)
```ts
OrderListSchema.parse(v.filters)
```


### `actor.role === 'SUPERVISOR'` · [worker/control/replenishment.ts:340](../../src/worker/control/replenishment.ts#L340)
```ts
JSON.parse(
        JSON.stringify(result, (key, value) => (key === 'estimatedCostCents' ? null : value)),
      )
```


### `calendar` · [worker/control/replenishment.ts:355](../../src/worker/control/replenishment.ts#L355)
```ts
JSON.parse(row.weekdays_json)
```


### `calendar` · [worker/control/replenishment.ts:356](../../src/worker/control/replenishment.ts#L356)
```ts
JSON.parse(row.closed_dates_json)
```


### `replay` · [worker/control/replenishment.ts:398](../../src/worker/control/replenishment.ts#L398)
```ts
JSON.parse(replay.result_json)
```


## src/worker/control/service.ts

### `kind === 'parties'` · [worker/control/service.ts:60](../../src/worker/control/service.ts#L60)
```ts
z
        .strictObject({
          externalId: z.string().min(1).max(200),
          name: z.string().min(1).max(200),
          role: z.string().min(1).max(200),
        })
        .parse(rawMapping)
```


### `previewPreparedXlsx` · [worker/control/service.ts:80](../../src/worker/control/service.ts#L80)
```ts
z
      .strictObject({
        externalId: z.string().min(1).max(200),
        name: z.string().min(1).max(200),
        direction: z.string().min(1).max(200),
        amount: z.string().min(1).max(200),
      })
      .parse(rawMapping)
```


### `execute` · [worker/control/service.ts:96](../../src/worker/control/service.ts#L96)
```ts
ControlRequestSchema.parse(raw)
```


### `v.action === 'openingCreditHistory'` · [worker/control/service.ts:115](../../src/worker/control/service.ts#L115)
```ts
z
          .strictObject({
            creditId: z.uuid(),
            cursor: z.object({ createdAt: z.iso.datetime(), id: z.uuid() }).optional(),
            limit: z.number().int().min(1).max(100).default(50),
          })
          .parse(v.input)
```


### `v.action === 'openingCreditApply'` · [worker/control/service.ts:142](../../src/worker/control/service.ts#L142)
```ts
z
          .strictObject({
            creditId: z.uuid(),
            targetKind: z.enum(['OPENING', 'INVOICE', 'SALE']),
            targetId: z.uuid(),
            operationKey: z.uuid(),
            amountCents: z.number().int().positive().max(9999999999),
          })
          .parse(v.input)
```


### `v.area === 'operations' && (v.action === 'openingCreditApply' || v.action === 'openingCreditReverse' || v.action === 'openingCreditHistory')` · [worker/control/service.ts:153](../../src/worker/control/service.ts#L153)
```ts
z
        .strictObject({
          allocationId: z.uuid(),
          operationKey: z.uuid(),
          reason: z.string().trim().min(3).max(240),
        })
        .parse(v.input)
```


### `v.action === 'partyImportPreview'` · [worker/control/service.ts:180](../../src/worker/control/service.ts#L180)
```ts
z
          .strictObject({
            contentBase64: z
              .string()
              .max(28 * 1024 * 1024)
              .regex(/^[A-Za-z0-9+/]*={0,2}$/)
              .refine((value) => value.length % 4 === 0, 'Archivo inválido.'),
            mapping: z.strictObject({
              externalId: z.string().min(1).max(200),
              name: z.string().min(1).max(200),
              role: z.string().min(1).max(200),
            }),
          })
          .parse(v.input)
```


### `v.area === 'operations' && (v.action === 'partyImportPreview' || v.action === 'partyImportCommit')` · [worker/control/service.ts:196](../../src/worker/control/service.ts#L196)
```ts
z
        .strictObject({
          token: z.uuid(),
          sourceName: z.string().min(1).max(180),
          links: z.record(z.string().min(1).max(200), z.uuid().nullable()),
        })
        .parse(v.input)
```


### `v.action === 'openingImportPreview'` · [worker/control/service.ts:234](../../src/worker/control/service.ts#L234)
```ts
z
          .strictObject({
            contentBase64: z
              .string()
              .max(28 * 1024 * 1024)
              .regex(/^[A-Za-z0-9+/]*={0,2}$/)
              .refine((value) => value.length % 4 === 0, 'Archivo inválido.'),
            mapping: z.strictObject({
              externalId: z.string().min(1).max(200),
              name: z.string().min(1).max(200),
              direction: z.string().min(1).max(200),
              amount: z.string().min(1).max(200),
            }),
          })
          .parse(v.input)
```


### `v.area === 'operations' && (v.action === 'openingImportStatus' || v.action === 'openingImportPreview' || v.action === 'openingImportCommit')` · [worker/control/service.ts:251](../../src/worker/control/service.ts#L251)
```ts
z
        .strictObject({
          token: z.uuid(),
          sourceName: z.string().min(1).max(180),
          businessDate: z.iso.date(),
          parties: z.record(z.string().min(1).max(200), z.uuid()).optional(),
        })
        .parse(v.input)
```


## src/worker/control/workspace.ts

### `row` · [worker/control/workspace.ts:58](../../src/worker/control/workspace.ts#L58)
```ts
JSON.parse(row.filters_json)
```


### `action === 'preference'` · [worker/control/workspace.ts:66](../../src/worker/control/workspace.ts#L66)
```ts
z.strictObject({}).parse(raw)
```


### `action === 'savePreference'` · [worker/control/workspace.ts:74](../../src/worker/control/workspace.ts#L74)
```ts
z
        .strictObject({
          start: z.enum(['Inicio', 'Caja', 'Productos', 'Stock', 'Compras', 'Resumen mensual']),
        })
        .parse(raw)
```


### `action === 'home'` · [worker/control/workspace.ts:85](../../src/worker/control/workspace.ts#L85)
```ts
z.strictObject({}).parse(raw)
```


### `action === 'views'` · [worker/control/workspace.ts:89](../../src/worker/control/workspace.ts#L89)
```ts
z.strictObject({ module: z.string().max(40) }).parse(raw)
```


### `action === 'saveView'` · [worker/control/workspace.ts:98](../../src/worker/control/workspace.ts#L98)
```ts
SavedViewSchema.parse(raw)
```


### `action === 'deleteView'` · [worker/control/workspace.ts:159](../../src/worker/control/workspace.ts#L159)
```ts
idSchema.parse(raw)
```


### `action === 'applyView'` · [worker/control/workspace.ts:173](../../src/worker/control/workspace.ts#L173)
```ts
z.strictObject({ id: z.uuid() }).parse(raw)
```
