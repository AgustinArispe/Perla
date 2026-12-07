# Esquemas y reglas compartidas

[Índice técnico](README.md) · Referencia generada · SQLite 64

## advances

[uuid](../../src/shared/advances.ts#L3)
```ts
const uuid = z.uuid();
```


[amount](../../src/shared/advances.ts#L4)
```ts
const amount = z.number().int().positive().max(9_999_999_999);
```


[method](../../src/shared/advances.ts#L5)
```ts
const method = z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']);
```


[AdvanceReceiveSchema](../../src/shared/advances.ts#L9)
```ts
export const AdvanceReceiveSchema = z
  .strictObject({
    operationKey: uuid,
    partyId: uuid,
    businessDate: z.iso.date(),
    direction: z.enum(['IN', 'OUT']),
    method,
    amountCents: amount,
    shiftId: uuid.optional(),
    fundAccountId: uuid.optional(),
    note: z.string().trim().min(1).max(240).optional(),
  })
  .refine(cashRule, { message: 'El efectivo requiere caja abierta; otros medios no usan caja.' });
```


[AdvanceApplySchema](../../src/shared/advances.ts#L23)
```ts
export const AdvanceApplySchema = z.strictObject({
  operationKey: uuid,
  paymentId: uuid,
  targetKind: z.enum(['SALE', 'INVOICE']),
  targetId: uuid,
  amountCents: amount,
});
```


[AdvanceReversalSchema](../../src/shared/advances.ts#L31)
```ts
export const AdvanceReversalSchema = z.strictObject({
  operationKey: uuid,
  allocationId: z.number().int().positive(),
  reason: z.string().trim().min(3).max(240),
});
```


[AdvanceRefundSchema](../../src/shared/advances.ts#L37)
```ts
export const AdvanceRefundSchema = z
  .strictObject({
    operationKey: uuid,
    paymentId: uuid,
    businessDate: z.iso.date(),
    method,
    amountCents: amount,
    shiftId: uuid.optional(),
    fundAccountId: uuid.optional(),
    reason: z.string().trim().min(3).max(240),
  })
  .refine(cashRule, { message: 'El efectivo requiere caja abierta; otros medios no usan caja.' });
```


## auth

[RoleSchema](../../src/shared/auth.ts#L2)
```ts
export const RoleSchema = z.enum(['SELLER', 'SUPERVISOR', 'OWNER', 'ADMIN', 'CONSULTANT']);
```


[username](../../src/shared/auth.ts#L4)
```ts
const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(40)
  .regex(/^[a-z0-9._-]+$/, 'Usá letras, números, punto o guion para el usuario.');
```


[PasswordSchema](../../src/shared/auth.ts#L11)
```ts
export const PasswordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres.')
  .max(128)
  .regex(/[A-Z]/, 'La contraseña debe incluir una mayúscula.')
  .regex(/[^A-Za-z0-9]/, 'La contraseña debe incluir un carácter especial.')
  .refine((value) => !/(.)\1{7,}/.test(value), {
    message: 'Elegí una contraseña que no repita el mismo carácter muchas veces.',
  });
```


[AdminPasswordSchema](../../src/shared/auth.ts#L20)
```ts
export const AdminPasswordSchema = z
  .string()
  .min(16, 'La contraseña del administrador debe tener al menos 16 caracteres.')
  .max(128)
  .regex(/[A-Z]/, 'La contraseña debe incluir una mayúscula.')
  .regex(/[a-z]/, 'La contraseña debe incluir una minúscula.')
  .regex(/[0-9]/, 'La contraseña debe incluir un número.')
  .regex(/[^A-Za-z0-9]/, 'La contraseña debe incluir un carácter especial.')
  .refine((value) => !/(.)\1{7,}/.test(value), {
    message: 'Elegí una contraseña que no repita el mismo carácter muchas veces.',
  });
```


[BootstrapSchema](../../src/shared/auth.ts#L31)
```ts
export const BootstrapSchema = z.strictObject({
  username,
  name: z.string().trim().min(2).max(100),
  password: PasswordSchema,
});
```


[LoginSchema](../../src/shared/auth.ts#L36)
```ts
export const LoginSchema = z.strictObject({ username, password: z.string().min(1).max(128) });
```


[UserSaveSchema](../../src/shared/auth.ts#L37)
```ts
export const UserSaveSchema = z
  .strictObject({
    id: z.uuid().optional(),
    expectedRevision: z.number().int().positive().optional(),
    username,
    name: z.string().trim().min(2).max(100),
    role: RoleSchema,
    active: z.boolean(),
    password: PasswordSchema.optional(),
    businessUnitId: z.uuid().nullable().optional(),
    locationIds: z.array(z.uuid()).max(100).optional(),
  })
  .refine(
    (v) => Boolean(v.id) === Boolean(v.expectedRevision) && (Boolean(v.id) || Boolean(v.password)),
    { message: 'Una cuenta nueva requiere contraseña; una edición requiere revisión.' },
  );
```


[ChangePasswordSchema](../../src/shared/auth.ts#L53)
```ts
export const ChangePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1).max(128),
  newPassword: PasswordSchema,
});
```


[UnlockUserSchema](../../src/shared/auth.ts#L57)
```ts
export const UnlockUserSchema = z.strictObject({ username });
```


[UserSchema](../../src/shared/auth.ts#L79)
```ts
export const UserSchema = z.strictObject({
  locationIds: z.array(z.uuid()).optional(),
  businessUnitId: z.uuid().nullable().optional(),
  id: z.uuid(),
  username: z.string(),
  name: z.string(),
  role: RoleSchema,
  active: z.boolean(),
  revision: z.number().int().positive(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
```


## business-units

[BusinessUnitRenameSchema](../../src/shared/business-units.ts#L16)
```ts
export const BusinessUnitRenameSchema = z.strictObject({
  id: z.uuid(),
  expectedRevision: z.number().int().positive(),
  name: z.string().trim().min(2).max(100),
});
```


## catalog

[IdSchema](../../src/shared/catalog.ts#L4)
```ts
export const IdSchema = z.uuid();
```


[code](../../src/shared/catalog.ts#L5)
```ts
const code = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[\p{L}\p{N}._/-]+$/u, 'El código no puede contener espacios.');
```


[ProductInputSchema](../../src/shared/catalog.ts#L11)
```ts
export const ProductInputSchema = z.strictObject({
  sku: code.transform((value) => value.toUpperCase()),
  barcode: code.nullable(),
  internalBarcode: code.nullable().optional(),
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres.').max(140),
  category: z.string().trim().min(1).max(80).nullable(),
  categoryId: IdSchema.nullable().optional(),
  brand: z.string().trim().min(1).max(80).nullable().optional(),
  brandId: IdSchema.nullable().optional(),
  saleUnit: z.enum(['UNIT', 'KG']),
  vatRateId: z.union([z.literal(3),z.literal(4),z.literal(5),z.literal(6),z.literal(8),z.literal(9)]).nullable().optional(),
  priceCents: z.number().int().min(1, 'El precio debe ser mayor a cero.').max(MAX_MONEY),
  active: z.boolean(),
  trackStock: z.boolean(),
  minStockBase: z.number().int().min(0).max(MAX_QUANTITY),
});
```


[ProductSaveSchema](../../src/shared/catalog.ts#L27)
```ts
export const ProductSaveSchema = ProductInputSchema.extend({
  id: IdSchema.optional(),
  expectedRevision: z.number().int().min(1).optional(),
  generateInternalBarcode: z.boolean().optional(),
}).refine((value) => Boolean(value.id) === Boolean(value.expectedRevision), {
  message: 'Para editar un producto se requiere su revisión actual.',
});
```


[LabelStatusSchema](../../src/shared/catalog.ts#L44)
```ts
export const LabelStatusSchema = z.enum(['PENDING', 'PRINTED']);
```


[ProductLabelListSchema](../../src/shared/catalog.ts#L58)
```ts
export const ProductLabelListSchema = z.strictObject({ status: LabelStatusSchema.optional() });
```


[ProductLabelCreateSchema](../../src/shared/catalog.ts#L59)
```ts
export const ProductLabelCreateSchema = z.strictObject({ productId: IdSchema });
```


[ProductLabelPrintSchema](../../src/shared/catalog.ts#L60)
```ts
export const ProductLabelPrintSchema = z.strictObject({ labelId: IdSchema });
```


[TaxonomyItemSchema](../../src/shared/catalog.ts#L61)
```ts
export const TaxonomyItemSchema = z.strictObject({
  id: IdSchema,
  name: z.string().min(1).max(80),
  active: z.boolean(),
  revision: z.number().int().min(1),
  createdAt: z.string(),
  updatedAt: z.string(),
});
```


[TaxonomySaveSchema](../../src/shared/catalog.ts#L74)
```ts
export const TaxonomySaveSchema = z
  .strictObject({
    id: IdSchema.optional(),
    expectedRevision: z.number().int().min(1).optional(),
    name: z.string().trim().min(2).max(80),
    active: z.boolean(),
  })
  .refine((value) => Boolean(value.id) === Boolean(value.expectedRevision), {
    message: 'Para editar se requiere la revisión actual.',
  });
```


[ProductSearchSchema](../../src/shared/catalog.ts#L85)
```ts
export const ProductSearchSchema = z.strictObject({
  saleUnit: z.enum(['UNIT', 'KG']).optional(),
  query: z.string().trim().max(120),
  activeOnly: z.boolean(),
  status: z.enum(['ALL', 'ACTIVE', 'INACTIVE']).default('ALL'),
  categoryId: IdSchema.optional(),
  brandId: IdSchema.optional(),
  limit: z.number().int().min(1).max(100),
  cursor: z.string().max(1000).optional(),
});
```


[SetActiveSchema](../../src/shared/catalog.ts#L96)
```ts
export const SetActiveSchema = z.strictObject({
  productId: IdSchema,
  active: z.boolean(),
  expectedRevision: z.number().int().min(1),
});
```


[ApplyImportSchema](../../src/shared/catalog.ts#L130)
```ts
export const ApplyImportSchema = z.strictObject({
  previewToken: IdSchema,
  operationKey: IdSchema,
  confirmPriceChanges: z.boolean(),
  confirmStockCounts: z.boolean().optional(),
});
```


[DraftBodySchema](../../src/shared/catalog.ts#L143)
```ts
export const DraftBodySchema = z.strictObject({
  checkoutKey: IdSchema,
  lines: z
    .array(
      z.strictObject({
        lineId: IdSchema,
        productId: IdSchema,
        quantityBase: z.number().int().min(1).max(MAX_QUANTITY),
        expectedProductRevision: z.number().int().min(1),
        expectedPriceCents: z.number().int().min(1).max(MAX_MONEY),
        presentation: z
          .strictObject({
            id: IdSchema,
            expectedRevision: z.number().int().positive(),
            count: z.number().int().min(1).max(MAX_QUANTITY),
          })
          .optional(),
        nameSnapshot: z.string().min(2).max(140).optional(),
        unitSnapshot: z.enum(['UNIT', 'KG']).optional(),
      }),
    )
    .max(200),
  discount: z.discriminatedUnion('type', [
    z.strictObject({ type: z.literal('NONE') }),
    z.strictObject({ type: z.literal('PERCENT'), basisPoints: z.number().int().min(0).max(10000) }),
    z.strictObject({
      type: z.literal('FIXED'),
      amountCents: z.number().int().min(0).max(MAX_MONEY),
    }),
  ]),
});
```


[SaveDraftSchema](../../src/shared/catalog.ts#L174)
```ts
export const SaveDraftSchema = z.strictObject({
  body: DraftBodySchema,
  expectedRevision: z.number().int().min(0),
});
```


## commercial-control

[CommercialFilterSchema](../../src/shared/commercial-control.ts#L3)
```ts
export const CommercialFilterSchema = z.strictObject({
  days: z.union([z.literal(30), z.literal(60), z.literal(90)]).default(60),
  productIds: z.array(z.uuid()).max(500).default([]),
  categoryIds: z.array(z.uuid()).max(100).default([]),
  brandIds: z.array(z.uuid()).max(100).default([]),
  locationId: z.uuid().optional(),
  includeEmpty: z.boolean().default(false),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(25),
});
```


[PriceReviewSchema](../../src/shared/commercial-control.ts#L14)
```ts
export const PriceReviewSchema = z.strictObject({
  operationKey: z.uuid(),
  items: z
    .array(
      z.strictObject({
        productId: z.uuid(),
        priceCents: z.number().int().positive(),
        priceVersion: z.number().int().nonnegative().default(0),
        costRevision: z.number().int().positive().nullable(),
      }),
    )
    .min(1)
    .max(500),
});
```


[CommercialSettingsSchema](../../src/shared/commercial-control.ts#L28)
```ts
export const CommercialSettingsSchema = z.strictObject({
  expectedRevision: z.number().int().positive(),
  marginBasisPoints: z.number().int().min(0).max(10000),
  staleDays: z.number().int().min(1).max(3650),
});
```


[WeekRequestSchema](../../src/shared/commercial-control.ts#L33)
```ts
export const WeekRequestSchema = z.strictObject({
  weekStart: z.iso.date().optional(),
  version: z.number().int().positive().optional(),
  live: z.boolean().default(false),
});
```


[WeekRecalculateSchema](../../src/shared/commercial-control.ts#L38)
```ts
export const WeekRecalculateSchema = z.strictObject({
  weekStart: z.iso.date(),
  operationKey: z.uuid(),
});
```


## commercial-orders

[CommercialLineSchema](../../src/shared/commercial-orders.ts#L4)
```ts
export const CommercialLineSchema = z.strictObject({
  productId: z.uuid(),presentation:z.string().trim().max(160).optional(),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  unitPriceCents: z.number().int().nonnegative().max(9_999_999_999),
});
```


[CommercialQuoteSchema](../../src/shared/commercial-orders.ts#L9)
```ts
export const CommercialQuoteSchema = z.strictObject({
  operationKey: z.uuid(),
  customerId: z.uuid().nullable(),
  validUntil: z.iso.date(),
  conditions: z.string().trim().max(2000).nullable().optional(),
  lines: z.array(CommercialLineSchema).min(1).max(100),
});
```


[CommercialOrderSchema](../../src/shared/commercial-orders.ts#L16)
```ts
export const CommercialOrderSchema = CommercialQuoteSchema.omit({ validUntil: true }).extend({ customerReference: z.string().trim().min(1).max(100).optional() });
```


[CommercialListSchema](../../src/shared/commercial-orders.ts#L17)
```ts
export const CommercialListSchema = z.strictObject({
  kind: z.enum(['QUOTE', 'ORDER']),
  search: z.string().trim().max(120).optional(),
  status: z.enum(["DRAFT","SENT","ACCEPTED","EXPIRED","REJECTED","CANCELLED","CONFIRMED","PARTIAL","FULFILLED","UNALLOCATED","ALLOCATED","TO_DISPATCH","DISPATCHED"]).optional(),
  referenced: z.literal("1").optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().max(1000).optional(),
});
```


[CommercialDocumentRevisionSchema](../../src/shared/commercial-orders.ts#L25)
```ts
export const CommercialDocumentRevisionSchema = z.strictObject({
  id: z.uuid(),
  expectedRevision: z.number().int().positive(),
});
```


[CommercialDeliverySchema](../../src/shared/commercial-orders.ts#L29)
```ts
export const CommercialDeliverySchema = z.strictObject({
  orderId: z.uuid(),
  expectedRevision: z.number().int().positive(),
  operationKey: z.uuid(),
  locationId: z.uuid(),
  address: z.string().trim().max(300).optional(),
  recipient: z.string().trim().min(2).max(160),
  items: z
    .array(
      z.strictObject({
        lineId: z.uuid(),
        quantityBase: z.number().int().positive().max(1_000_000_000),
      }),
    )
    .min(1)
    .max(100),
  customerId: z.uuid().optional(),
  payments: z.array(PaymentSchema).max(20).default([]),
  onAccountCents: z.number().int().nonnegative().max(9_999_999_999).default(0),
  advance: z.strictObject({ paymentId: z.uuid(), amountCents: z.number().int().positive().max(9_999_999_999) }).optional(),
});
```


## contracts

[SystemStatusSchema](../../src/shared/contracts.ts#L94)
```ts
export const SystemStatusSchema = z.object({
  applicationVersion: z.string(),
  database: z.literal('ready'),
  schemaVersion: z.number().int().nonnegative(),
  sqliteVersion: z.string(),
  environment: z.enum(['development', 'production', 'test']),
});
```


[AppErrorSchema](../../src/shared/contracts.ts#L102)
```ts
export const AppErrorSchema = z.object({
  code: z.enum([
    'VALIDATION',
    'UNAUTHENTICATED',
    'FORBIDDEN',
    'AUTH_THROTTLED',
    'NOT_FOUND',
    'INACTIVE',
    'REVISION_CONFLICT',
    'INSUFFICIENT_STOCK',
    'IDEMPOTENCY_CONFLICT',
    'DB_BUSY',
    'DISK_FULL',
    'BACKUP_INVALID',
    'SCHEMA_TOO_NEW',
    'INTERNAL',
  ]),
  message: z.string(),
  retryable: z.boolean(),
});
```


[SystemHealthResultSchema](../../src/shared/contracts.ts#L124)
```ts
export const SystemHealthResultSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), value: SystemStatusSchema }),
  z.object({ ok: z.literal(false), error: AppErrorSchema }),
]);
```


## control

[ControlRequestSchema](../../src/shared/control.ts#L10)
```ts
export const ControlRequestSchema = z.strictObject({
  area: z.enum(['workspace', 'replenishment', 'commercial', 'operations']),
  action: z.string().min(1).max(50),
  input: z.unknown().default({}),
});
```


[ControlExportRequestSchema](../../src/shared/control.ts#L16)
```ts
export const ControlExportRequestSchema = ControlRequestSchema.extend({
  selection: ExcelSelectionSchema.optional(),
  page: ExcelPageSchema.optional(),
});
```


[SavedViewSchema](../../src/shared/control.ts#L21)
```ts
export const SavedViewSchema = z
  .strictObject({
    id: z.uuid().optional(),
    expectedRevision: z.number().int().positive().optional(),
    module: z.enum([
      'products',
      'stock',
      'purchases',
      'suppliers',
      'inventory',
      'transfers',
      'customers',
      'promotions',
      'sales',
      'shifts',
      'users',
      'audit',
      'commercial',
      'agenda',
    ]),
    name: z.string().trim().min(1).max(60),
    filters: z.record(z.string(), z.unknown()),
    dates: z.enum(['FIXED', 'WEEK', 'MONTH']).default('FIXED'),
  })
  .superRefine((v, c) => {
    const result =
      v.module === 'agenda'
        ? z
            .strictObject({
              kind: z.enum(['ALL', 'CUSTOMER', 'SUPPLIER']),
              bucket: z.enum(['ALL', 'OVERDUE', 'WEEK', 'NEXT', 'NO_DATE']),
            })
            .safeParse(v.filters)
        : v.module === 'commercial'
          ? CommercialFilterSchema.extend({ view: z.enum(['prices', 'rotation']) }).safeParse(
              v.filters,
            )
          : ExcelRequestSchema.safeParse({ dataset: v.module, filters: v.filters });
    if (!result.success) c.addIssue({ code: 'custom', message: 'Revisá los filtros de la vista.' });
    if (Boolean(v.id) !== Boolean(v.expectedRevision))
      c.addIssue({ code: 'custom', message: 'Revisá la versión de la vista.' });
  });
```


## costs

[CostReferenceSchema](../../src/shared/costs.ts#L5)
```ts
export const CostReferenceSchema = z.strictObject({
  productId: IdSchema,
  unitCostCents: z.number().int().min(1).max(MAX_MONEY),
  expectedRevision: z.number().int().min(0),
});
```


## customers

[CustomerSaveSchema](../../src/shared/customers.ts#L5)
```ts
export const CustomerSaveSchema = z
  .strictObject({
    id: IdSchema.optional(),
    expectedRevision: z.number().int().positive().optional(),
    name: z.string().trim().min(2).max(140),
    phone: z.string().trim().max(40).nullable().optional(),
    email: z.string().trim().email().max(180).nullable().optional(),
    notes: z.string().trim().max(500).nullable().optional(),
  })
  .refine((v) => Boolean(v.id) === Boolean(v.expectedRevision), {
    message: 'Para editar se requiere la revisión actual.',
  });
```


[CustomerSearchSchema](../../src/shared/customers.ts#L17)
```ts
export const CustomerSearchSchema = z.strictObject({
  query: z.string().trim().max(120).default(''),
  activeOnly: z.boolean().default(true),
  limit: z.number().int().min(1).max(100).default(30),
  cursor: z.string().max(1200).optional(),
});
```


[CustomerCreditSchema](../../src/shared/customers.ts#L23)
```ts
export const CustomerCreditSchema = z.strictObject({
  customerId: IdSchema,
  expectedRevision: z.number().int().positive(),
  creditEnabled: z.boolean(),
  creditLimitCents: z.number().int().min(0).max(MAX_MONEY),
});
```


[CustomerSetActiveSchema](../../src/shared/customers.ts#L29)
```ts
export const CustomerSetActiveSchema = z.strictObject({
  customerId: IdSchema,
  expectedRevision: z.number().int().positive(),
  active: z.boolean(),
});
```


[CustomerCollectionMethodSchema](../../src/shared/customers.ts#L34)
```ts
export const CustomerCollectionMethodSchema = z.enum([
  'CASH',
  'DEBIT',
  'CREDIT',
  'TRANSFER',
  'OTHER',
]);
```


[CustomerCollectionInputSchema](../../src/shared/customers.ts#L41)
```ts
export const CustomerCollectionInputSchema = z
  .strictObject({
    operationKey: IdSchema,
    customerId: IdSchema,
    amountCents: z.number().int().min(1).max(MAX_MONEY),
    businessDate: z.iso.date(),
    method: CustomerCollectionMethodSchema,
    fundAccountId: IdSchema.optional(),
    shiftId: IdSchema.nullable().optional(),
    note: z.string().trim().min(1).max(240).nullable().optional(),
    allocations: z
      .array(
        z.strictObject({
          saleId: IdSchema,
          amountCents: z.number().int().min(1).max(MAX_MONEY),
          expectedBalanceCents: z.number().int().min(1).max(MAX_MONEY).optional(),
        }),
      )
      .min(1)
      .max(100)
      .optional(),
  })
  .superRefine((v, c) => {
    if (v.method === 'CASH' && !v.shiftId)
      c.addIssue({
        code: 'custom',
        path: ['shiftId'],
        message: 'Elegí una caja abierta para el cobro en efectivo.',
      });
    if (v.method !== 'CASH' && v.shiftId)
      c.addIssue({
        code: 'custom',
        path: ['shiftId'],
        message: 'La caja sólo corresponde a cobros en efectivo.',
      });
  });
```


## delivery-notes

[DeliveryNoteKindSchema](../../src/shared/delivery-notes.ts#L3)
```ts
export const DeliveryNoteKindSchema = z.enum(['SALE', 'PURCHASE', 'TRANSFER']);
```


[DeliveryNoteCreateSchema](../../src/shared/delivery-notes.ts#L15)
```ts
export const DeliveryNoteCreateSchema = z.strictObject({
  kind: DeliveryNoteKindSchema,
  sourceId: z.uuid(),
  operationKey: z.uuid(),
  recipient: z.string().trim().min(2).max(160),
  address: z.string().trim().max(300).default(''),
  reference: z.string().trim().max(80).default(''),
  note: z.string().trim().max(1000).default(''),
});
```


[DeliveryNoteListSchema](../../src/shared/delivery-notes.ts#L24)
```ts
export const DeliveryNoteListSchema = z.strictObject({
  search: z.string().trim().max(120).optional(),
  kind: DeliveryNoteKindSchema.optional(),
  status: z.enum(['ISSUED', 'DELIVERED', 'CANCELLED','TO_CONFIRM','TO_INVOICE','INVOICED','INTERNAL']).optional(),
  limit: z.number().int().min(1).max(100).default(30),
  offset: z.number().int().min(0).max(1000000).default(0),
});
```


[DeliveryNoteSourcesSchema](../../src/shared/delivery-notes.ts#L31)
```ts
export const DeliveryNoteSourcesSchema = z.strictObject({
  offset: z.number().int().nonnegative().optional(),
  kind: DeliveryNoteKindSchema,
  number: z.number().int().positive().optional(),
});
```


[DeliveryNoteIdSchema](../../src/shared/delivery-notes.ts#L36)
```ts
export const DeliveryNoteIdSchema = z.strictObject({ noteId: z.uuid() });
```


[DeliveryNoteActionSchema](../../src/shared/delivery-notes.ts#L37)
```ts
export const DeliveryNoteActionSchema = DeliveryNoteIdSchema.extend({
  expectedRevision: z.number().int().positive(),
  operationKey: z.uuid(),
  reason: z.string().trim().min(3).max(240),
});
```


## excel

[ExcelFiltersSchema](../../src/shared/excel.ts#L72)
```ts
export const ExcelFiltersSchema = z.strictObject({
  categoryIds: z.array(z.uuid()).min(1).max(100).optional(),
  brandIds: z.array(z.uuid()).min(1).max(100).optional(),
  statuses: z.array(z.string().min(1).max(30)).min(1).max(10).optional(),
  stockFilters: z
    .array(z.enum(['UNKNOWN', 'OUT', 'LOW', 'NEGATIVE', 'OK', 'DISABLED', 'SHORTAGES']))
    .min(1)
    .max(8)
    .optional(),
  views: z
    .array(z.enum(['CURRENT', 'SCHEDULED', 'OTHER']))
    .min(1)
    .max(3)
    .optional(),
  roles: z
    .array(z.enum(['ADMIN', 'OWNER', 'SUPERVISOR', 'SELLER']))
    .min(1)
    .max(4)
    .optional(),
  terminalIds: z.array(z.uuid()).min(1).max(100).optional(),
  locationIds: z.array(z.uuid()).min(1).max(100).optional(),
  operations: z.array(z.string().min(1).max(100)).min(1).max(30).optional(),
  role: z.enum(['ADMIN', 'OWNER', 'SUPERVISOR', 'SELLER', 'CONSULTANT']).optional(),
  query: z.string().trim().max(120).optional(),
  status: z.string().max(30).optional(),
  filter: z.string().max(30).optional(),
  view: z.enum(['ALL', 'CURRENT', 'SCHEDULED', 'OTHER']).optional(),
  categoryId: z.uuid().optional(),
  brandId: z.uuid().optional(),
  locationId: z.uuid().optional(),
  terminalId: z.uuid().optional(),
  productId: z.uuid().optional(),
  lotId: z.uuid().optional(),
  accountId: z.uuid().optional(),
  customerId: z.uuid().optional(),
  supplierId: z.uuid().optional(),
  saleId: z.uuid().optional(),
  businessUnitId: z.uuid().optional(),
  purchaseId: z.uuid().optional(),
  month: z
    .string()
    .regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/)
    .optional(),
  fromDate: z.iso.date().optional(),
  toDate: z.iso.date().optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  preset: z.enum(['TODAY', 'WEEK', 'MONTH', 'CUSTOM']).optional(),
  rank: z.enum(['revenue', 'units', 'kilos', 'categories']).optional(),
  topCount: z
    .union([z.literal(5), z.literal(10), z.literal(15), z.literal(25), z.literal(50)])
    .optional(),
  activeOnly: z.boolean().optional(),
  includeInactive: z.boolean().optional(),
  operation: z.string().max(100).optional(),
});
```


[ExcelSelectionSchema](../../src/shared/excel.ts#L134)
```ts
export const ExcelSelectionSchema = z
  .array(z.string().regex(/^[a-f0-9]{64}$/))
  .min(1)
  .max(5000)
  .refine((keys) => new Set(keys).size === keys.length, 'No repitas filas en la selección.');
```


[ExcelPageSchema](../../src/shared/excel.ts#L139)
```ts
export const ExcelPageSchema = z.strictObject({
  sheet: z.number().int().min(0).default(0),
  offset: z.number().int().min(0).default(0),
  limit: z.number().int().min(1).max(100).default(50),
});
```


[ExcelRequestSchema](../../src/shared/excel.ts#L152)
```ts
export const ExcelRequestSchema = z
  .strictObject({
    dataset: z.enum(Object.keys(excelTitles) as [ExcelDataset, ...ExcelDataset[]]),
    filters: ExcelFiltersSchema.default({}),
    selection: ExcelSelectionSchema.optional(),
    selectedIds: z
      .array(z.uuid())
      .min(1)
      .max(5000)
      .refine((ids) => new Set(ids).size === ids.length, 'No repitas filas.')
      .optional(),
  })
  .superRefine((v, c) => {
    if (
      v.selectedIds &&
      (v.selection ||
        !(
          (v.dataset === 'products' && Object.keys(v.filters).length === 0) ||
          (v.dataset === 'fundMovements' &&
            Object.keys(v.filters).length === 1 &&
            Boolean(v.filters.accountId))
        ))
    )
      c.addIssue({
        code: 'custom',
        message: 'La selección del catálogo se exporta por sus productos, sin filtros adicionales.',
      });
    for (const k of Object.keys(v.filters))
      if (
        !excelFilterKeys[v.dataset].includes(k) &&
        !(v.dataset === 'customers' && k === 'statuses') &&
        !Object.entries(excelMultipleKeys).some(
          ([single, multi]) => multi === k && excelFilterKeys[v.dataset].includes(single),
        )
      )
        c.addIssue({ code: 'custom', message: 'El filtro no corresponde al módulo.' });
    for (const [key, value] of Object.entries(v.filters))
      if (Array.isArray(value) && new Set(value).size !== value.length)
        c.addIssue({
          code: 'custom',
          message: 'No repitas opciones en un filtro.',
          path: ['filters', key],
        });
    const states: Record<string, string[]> = {
      products: ['ACTIVE', 'INACTIVE'],
      users: ['ACTIVE', 'INACTIVE'],
      customers: ['ACTIVE', 'INACTIVE'],
      suppliers: ['ACTIVE', 'INACTIVE'],
      sales: ['COMPLETED', 'VOIDED'],
      purchases: ['RECEIVED', 'VOIDED'],
      shifts: ['OPEN', 'CLOSED'],
      transfers: ['IN_TRANSIT', 'RECEIVED', 'CANCELLED'],
    };
    if (v.filters.statuses?.some((status) => !states[v.dataset]?.includes(status)))
      c.addIssue({ code: 'custom', message: 'El estado no corresponde al módulo.' });
    for (const [single, multiple] of Object.entries(excelMultipleKeys))
      if (single in v.filters && multiple in v.filters)
        c.addIssue({ code: 'custom', message: 'Usá una sola selección por filtro.' });
    if (v.filters.fromDate && v.filters.toDate && v.filters.fromDate > v.filters.toDate)
      c.addIssue({ code: 'custom', message: 'Revisá las fechas.' });
  });
```


[ExcelPreviewRequestSchema](../../src/shared/excel.ts#L213)
```ts
export const ExcelPreviewRequestSchema = z.strictObject({
  request: ExcelRequestSchema,
  page: ExcelPageSchema.default({ sheet: 0, offset: 0, limit: 50 }),
  initialIds: z.array(z.uuid()).max(5000).optional(),
});
```


## expenses

[ExpenseCategoriesSaveSchema](../../src/shared/expenses.ts#L3)
```ts
export const ExpenseCategoriesSaveSchema = z
  .strictObject({
    expectedRevision: z.number().int().min(0),
    categories: z
      .array(
        z.strictObject({
          key: z.string().regex(/^[a-z0-9_-]{1,60}$/),
          name: z.string().trim().min(1).max(100),
          active: z.boolean(),
        }),
      )
      .max(100),
  })
  .refine(
    (v) => new Set(v.categories.map((c) => c.key)).size === v.categories.length,
    'Claves repetidas',
  );
```


[ExpensePostSchema](../../src/shared/expenses.ts#L21)
```ts
export const ExpensePostSchema = z.strictObject({
  operationKey: z.uuid(),
  businessDate: z.iso.date(),
  category: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(240),
  amountCents: z.number().int().min(1).max(9999999999),
  partyId: z.uuid().nullable().optional(),
  locationId: z.uuid().optional(),
  reference: z.string().trim().min(1).max(240).nullable().optional(),
  payment: z
    .strictObject({
      businessDate: z.iso.date(),
      method: z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']),
      amountCents: z.number().int().min(1).max(9999999999),
      shiftId: z.uuid().optional(),
    })
    .refine((v) => (v.method === 'CASH') === Boolean(v.shiftId), {
      message: 'El pago en efectivo requiere caja abierta.',
    })
    .optional(),
});
```


[ExpenseReverseSchema](../../src/shared/expenses.ts#L42)
```ts
export const ExpenseReverseSchema = z.strictObject({
  id: z.uuid(),
  expectedRevision: z.number().int().positive(),
  reason: z.string().trim().min(3).max(240),
});
```


[ExpensePaymentRefundSchema](../../src/shared/expenses.ts#L47)
```ts
export const ExpensePaymentRefundSchema = z.strictObject({
  paymentId: z.uuid(),
  operationKey: z.uuid(),
  expectedRevision: z.number().int().positive(),
  businessDate: z.iso.date(),
  reason: z.string().trim().min(3).max(240),
  shiftId: z.uuid().optional(),
});
```


[ExpenseListSchema](../../src/shared/expenses.ts#L55)
```ts
export const ExpenseListSchema = z
  .strictObject({
    from: z.iso.date(),
    to: z.iso.date(),
    cursorDate: z.iso.date().optional(),
    cursorId: z.uuid().optional(),
  })
  .refine((v) => v.from <= v.to && Boolean(v.cursorDate) === Boolean(v.cursorId));
```


[ExpensePaySchema](../../src/shared/expenses.ts#L63)
```ts
export const ExpensePaySchema = z
  .strictObject({
    expenseId: z.uuid(),
    operationKey: z.uuid(),
    expectedRevision: z.number().int().positive(),
    businessDate: z.iso.date(),
    method: z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']),
    amountCents: z.number().int().min(1).max(9999999999),
    shiftId: z.uuid().optional(),
  })
  .refine((v) => (v.method === 'CASH') === Boolean(v.shiftId), {
    message: 'El pago en efectivo requiere caja abierta.',
  });
```


## features

[FeatureKeySchema](../../src/shared/features.ts#L3)
```ts
export const FeatureKeySchema = z.enum([
  'REPLENISHMENT',
  'STOCK_CONTROL',
  'MONTHLY_DASHBOARD',
  'RECEIPTS',
  'PRODUCT_LABELS',
  'SUPPLIERS_PURCHASES',
  'COSTS_MARGIN',
  'RETURNS',
  'LOTS',
  'PROMOTIONS',
  'NOTIFICATIONS',
  'SUPPLIER_ACCOUNTS',
  'CUSTOMERS',
  'CUSTOMER_CREDIT',
  'LOCATIONS_TRANSFERS',
  'DELIVERY_NOTES_SALES',
  'DELIVERY_NOTES_PURCHASES',
  'DELIVERY_NOTES_INTERNAL',
  'PREPARED_ORDERS',
  'BUSINESS_UNITS',
  'EXPENSES',
  'PURCHASE_INVOICING',
  'QUOTATIONS',
  'CUSTOMER_ORDERS',
  'STOCK_RESERVATIONS',
  'PARTIAL_DELIVERIES',
  'CUSTOMER_ADVANCES',
  'SUPPLIER_ADVANCES',
  'OPENING_IMPORTS',
  'SUPPLIER_RETURNS',
  'MANUAL_TREASURY',
  'PERIOD_LOCKS',
  'PRODUCT_PRESENTATIONS',
  'CUSTOMER_PRICE_LISTS',
  'PAYMENT_TERMS',
]);
```


[FeatureStateSchema](../../src/shared/features.ts#L43)
```ts
export const FeatureStateSchema = z.object({
  key: FeatureKeySchema,
  name: z.string(),
  description: z.string(),
  enabled: z.boolean(),
  mode: z.enum(['ACTIVE', 'CLOSING', 'OFF']).optional(),
  previouslyConfigured: z.boolean().optional(),
  entitled: z.boolean().optional(),
  available: z.boolean().optional(),
  minimumPlan: z.enum(['NEGRA', 'NACAR', 'DORADA']).optional(),
});
```


[FeatureFlagsSchema](../../src/shared/features.ts#L57)
```ts
export const FeatureFlagsSchema = z.object({
  REPLENISHMENT: z.boolean().default(false),
  STOCK_CONTROL: z.boolean(),
  MONTHLY_DASHBOARD: z.boolean(),
  RECEIPTS: z.boolean(),
  PRODUCT_LABELS: z.boolean(),
  SUPPLIERS_PURCHASES: z.boolean(),
  COSTS_MARGIN: z.boolean(),
  RETURNS: z.boolean(),
  LOTS: z.boolean(),
  PROMOTIONS: z.boolean(),
  NOTIFICATIONS: z.boolean(),
  SUPPLIER_ACCOUNTS: z.boolean(),
  CUSTOMERS: z.boolean(),
  CUSTOMER_CREDIT: z.boolean(),
  LOCATIONS_TRANSFERS: z.boolean(),
  DELIVERY_NOTES_SALES: z.boolean().default(false),
  DELIVERY_NOTES_PURCHASES: z.boolean().default(false),
  DELIVERY_NOTES_INTERNAL: z.boolean().default(false),
  PREPARED_ORDERS: z.boolean().default(false),
  BUSINESS_UNITS: z.boolean().default(false),
  EXPENSES: z.boolean().default(false),
  PURCHASE_INVOICING: z.boolean().default(false),
  QUOTATIONS: z.boolean().default(false),
  CUSTOMER_ORDERS: z.boolean().default(false),
  STOCK_RESERVATIONS: z.boolean().default(false),
  PARTIAL_DELIVERIES: z.boolean().default(false),
  CUSTOMER_ADVANCES: z.boolean().default(false),
  SUPPLIER_ADVANCES: z.boolean().default(false),
  OPENING_IMPORTS: z.boolean().default(false),
  SUPPLIER_RETURNS: z.boolean().default(false),
  MANUAL_TREASURY: z.boolean().default(false),
  PERIOD_LOCKS: z.boolean().default(false),
  PRODUCT_PRESENTATIONS: z.boolean().default(false),
  CUSTOMER_PRICE_LISTS: z.boolean().default(false),
  PAYMENT_TERMS: z.boolean().default(false),
});
```


[FeatureStatusSchema](../../src/shared/features.ts#L97)
```ts
export const FeatureStatusSchema = z.object({
  plan: z.object({ code: z.enum(['LEGACY', 'NEGRA', 'NACAR', 'DORADA']), label: z.string(), revision: z.number().int().nonnegative() }).optional(),
  revision: z.number().int().positive(),
  enabled: FeatureFlagsSchema,
  features: z.array(FeatureStateSchema),
});
```


[FeatureSelectionSchema](../../src/shared/features.ts#L106)
```ts
export const FeatureSelectionSchema = FeatureFlagsSchema.partial().extend({
  DELIVERY_NOTES_SALES: z.boolean().optional(),
  DELIVERY_NOTES_PURCHASES: z.boolean().optional(),
  DELIVERY_NOTES_INTERNAL: z.boolean().optional(),
  PREPARED_ORDERS: z.boolean().optional(),
  BUSINESS_UNITS: z.boolean().optional(),
  REPLENISHMENT: z.boolean().optional(),
  EXPENSES: z.boolean().optional(),
  PURCHASE_INVOICING: z.boolean().optional(),
  QUOTATIONS: z.boolean().optional(),
  CUSTOMER_ORDERS: z.boolean().optional(),
  STOCK_RESERVATIONS: z.boolean().optional(),
  PARTIAL_DELIVERIES: z.boolean().optional(),
  CUSTOMER_ADVANCES: z.boolean().optional(),
  SUPPLIER_ADVANCES: z.boolean().optional(),
  OPENING_IMPORTS: z.boolean().optional(),
  SUPPLIER_RETURNS: z.boolean().optional(),
  MANUAL_TREASURY: z.boolean().optional(),
  PERIOD_LOCKS: z.boolean().optional(),
  PRODUCT_PRESENTATIONS: z.boolean().optional(),
  CUSTOMER_PRICE_LISTS: z.boolean().optional(),
  PAYMENT_TERMS: z.boolean().optional(),
});
```


[FeatureChangeInputSchema](../../src/shared/features.ts#L132)
```ts
export const FeatureChangeInputSchema = z.object({
  expectedRevision: z.number().int().min(0),
  enabled: FeatureSelectionSchema,
  modes: z
    .object({
      REPLENISHMENT: z.enum(['ACTIVE', 'CLOSING', 'OFF']).optional(),
      LOCATIONS_TRANSFERS: z.enum(['ACTIVE', 'CLOSING', 'OFF']).optional(),
      CUSTOMER_ADVANCES: z.enum(['ACTIVE', 'CLOSING', 'OFF']).optional(),
      SUPPLIER_ADVANCES: z.enum(['ACTIVE', 'CLOSING', 'OFF']).optional(),
      SUPPLIER_RETURNS: z.enum(['ACTIVE', 'CLOSING', 'OFF']).optional(),
      PURCHASE_INVOICING: z.enum(['ACTIVE', 'CLOSING', 'OFF']).optional(),
    })
    .optional(),
});
```


## fiscal

[profileSchema](../../src/shared/fiscal.ts#L13)
```ts
export const profileSchema = z.strictObject({
  cuit: z.string().refine(validCuit, 'Revisá el CUIT del emisor.'),
  name: z.string().trim().min(2).max(100),
  address: z.string().trim().min(3).max(180),
  iibb: z.string().trim().min(1).max(60),
  start: z.iso.date(),
  tax: z.enum(['RI', 'MONO', 'EXENTO']),
  point: z.number().int().min(1).max(99999),
  environment: z.enum(['homologacion', 'produccion']),
  enabled: z.boolean(),
});
```


[receiverSchema](../../src/shared/fiscal.ts#L25)
```ts
export const receiverSchema = z
  .strictObject({
    name: z.string().trim().min(1).max(100),
    address: z.string().trim().min(1).max(180),
    condition: z.union([z.literal(1), z.literal(4), z.literal(5), z.literal(6)]),
    docType: z.union([z.literal(80), z.literal(96), z.literal(99)]),
    doc: z.string().max(11),
  })
  .refine(
    (r) =>
      r.docType === 80
        ? validCuit(r.doc)
        : r.condition === 5 && (r.docType === 99 ? r.doc === '0' : /^\d{7,8}$/.test(r.doc)),
    'Revisá el documento y la condición de IVA del receptor.',
  );
```


## funds

[date](../../src/shared/funds.ts#L3)
```ts
const date = z.iso.date();
```


[key](../../src/shared/funds.ts#L4)
```ts
const key = z.string().min(1).max(200);
```


[FundLinkPaymentSchema](../../src/shared/funds.ts#L5)
```ts
export const FundLinkPaymentSchema = z.strictObject({
  accountId: key,
  paymentId: key,
  operationKey: z.uuid(),
});
```


[FundDepositSchema](../../src/shared/funds.ts#L10)
```ts
export const FundDepositSchema = z.strictObject({
  accountId: key,
  amountCents: z.number().int().positive().max(9999999999),
  operationKey: z.uuid(),
  reason: z.string().trim().min(3).max(240),
});
```


[FundOpenSchema](../../src/shared/funds.ts#L16)
```ts
export const FundOpenSchema = z.strictObject({
  name: z.string().trim().min(2).max(120),
  openingCents: z.number().int().min(0).max(9999999999),
  businessDate: date,
  operationKey: key,
});
```


[FundTransferSchema](../../src/shared/funds.ts#L22)
```ts
export const FundTransferSchema = z.strictObject({
  fromId: key,
  toId: key,
  amountCents: z.number().int().positive().max(9999999999),
  businessDate: date,
  operationKey: key,
});
```


[FundManualSchema](../../src/shared/funds.ts#L29)
```ts
export const FundManualSchema = z.strictObject({
  accountId: key,
  kind: z.enum(['MANUAL_IN', 'MANUAL_OUT']),
  amountCents: z.number().int().positive().max(9999999999),
  businessDate: date,
  reason: z.string().trim().min(3).max(240),
  operationKey: key,
});
```


[FundChargeSchema](../../src/shared/funds.ts#L37)
```ts
export const FundChargeSchema = z.strictObject({
  accountId: key,
  amountCents: z.number().int().positive().max(9999999999),
  businessDate: date,
  category: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(240),
  operationKey: z.uuid(),
});
```


[FundChargeRefundSchema](../../src/shared/funds.ts#L45)
```ts
export const FundChargeRefundSchema = z.strictObject({
  movementId: z.uuid(),
  operationKey: z.uuid(),
  expectedExpenseRevision: z.number().int().positive(),
  businessDate: date,
  reason: z.string().trim().min(3).max(240),
});
```


[FundCursorSchema](../../src/shared/funds.ts#L52)
```ts
export const FundCursorSchema = z.strictObject({ name: z.string().max(120), id: key }).optional();
```


[FundMovementListSchema](../../src/shared/funds.ts#L53)
```ts
export const FundMovementListSchema = z.strictObject({
  id: key,
  cursor: z.strictObject({ date, id: key }).optional(),
});
```


[FundReconcileSchema](../../src/shared/funds.ts#L57)
```ts
export const FundReconcileSchema = z.strictObject({
  movementId: key,
  reference: z.string().trim().min(1).max(160),
  externalDate: date,
  expectedRevision: z.number().int().nonnegative(),
});
```


[FundUnreconcileSchema](../../src/shared/funds.ts#L63)
```ts
export const FundUnreconcileSchema = z.strictObject({
  movementId: key,
  reason: z.string().trim().min(3).max(240),
  expectedRevision: z.number().int().positive(),
});
```


[PeriodCloseSchema](../../src/shared/funds.ts#L68)
```ts
export const PeriodCloseSchema = z.strictObject({
  through: date,
  expectedRevision: z.number().int().nonnegative(),
});
```


[PeriodReopenSchema](../../src/shared/funds.ts#L72)
```ts
export const PeriodReopenSchema = z.strictObject({
  expectedRevision: z.number().int().positive(),
  reason: z.string().trim().min(3).max(240),
});
```


## location-reports

[LocationSummaryRequestSchema](../../src/shared/location-reports.ts#L4)
```ts
export const LocationSummaryRequestSchema = z.strictObject({
  month: MonthSchema,
});
```


## locations

[LocationKindSchema](../../src/shared/locations.ts#L5)
```ts
export const LocationKindSchema = z.enum(["STORE", "WAREHOUSE"]);
```


[LocationSaveSchema](../../src/shared/locations.ts#L8)
```ts
export const LocationSaveSchema = z.strictObject({
  id: IdSchema.optional(),
  expectedRevision: z.number().int().positive().optional(),
  name: z.string().trim().min(2).max(80),
  code: z
    .string()
    .trim()
    .min(2)
    .max(24)
    .transform((value) => value.toUpperCase()),
  active: z.boolean().default(true),
  kind: LocationKindSchema.optional(),
  requestsEnabled: z.boolean().optional(),
});
```


[LocationInventorySchema](../../src/shared/locations.ts#L22)
```ts
export const LocationInventorySchema = z.strictObject({
  locationId: IdSchema,
  query: z.string().trim().max(120).default(""),
  limit: z.number().int().min(1).max(100).default(30),
  offset: z.number().int().min(0).default(0),
});
```


[TerminalLocationSchema](../../src/shared/locations.ts#L39)
```ts
export const TerminalLocationSchema = z.strictObject({
  terminalId: IdSchema,
  locationId: IdSchema,
});
```


[transferItem](../../src/shared/locations.ts#L43)
```ts
const transferItem = z.strictObject({
  productId: IdSchema,
  quantityBase: z.number().int().min(1).max(MAX_QUANTITY),
});
```


[transferRoute](../../src/shared/locations.ts#L47)
```ts
const transferRoute = z
  .strictObject({
    operationKey: IdSchema,
    fromLocationId: IdSchema,
    toLocationId: IdSchema,
    note: z.string().trim().max(240).default(""),
    items: z.array(transferItem).min(1).max(200),
  })
  .superRefine((value, ctx) => {
    if (value.fromLocationId === value.toLocationId)
      ctx.addIssue({
        code: "custom",
        message: "Elegí dos ubicaciones diferentes.",
      });
    if (
      new Set(value.items.map((item) => item.productId)).size !==
      value.items.length
    )
      ctx.addIssue({
        code: "custom",
        message: "Cada producto debe aparecer una sola vez.",
      });
  });
```


[TransferDispatchSchema](../../src/shared/locations.ts#L70)
```ts
export const TransferDispatchSchema = transferRoute.safeExtend({ requestId: IdSchema.optional() });
```


[TransferRequestSchema](../../src/shared/locations.ts#L71)
```ts
export const TransferRequestSchema = transferRoute;
```


[TransferRequestCloseSchema](../../src/shared/locations.ts#L72)
```ts
export const TransferRequestCloseSchema = z.strictObject({
  requestId: IdSchema,
  reason: z.string().trim().min(3).max(240),
});
```


[TransferReceiveSchema](../../src/shared/locations.ts#L93)
```ts
export const TransferReceiveSchema = z.strictObject({
  transferId: IdSchema,
  operationKey: IdSchema,
  items: z
    .array(
      z.strictObject({
        productId: IdSchema,
        receivedBase: z.number().int().min(0).max(MAX_QUANTITY),
      }),
    )
    .min(1)
    .max(200),
});
```


[TransferCancelSchema](../../src/shared/locations.ts#L106)
```ts
export const TransferCancelSchema = z.strictObject({
  transferId: IdSchema,
  operationKey: IdSchema,
  reason: z.string().trim().min(3).max(240),
});
```


[TransferListSchema](../../src/shared/locations.ts#L111)
```ts
export const TransferListSchema = z.strictObject({
  status: z.enum(["ALL", "IN_TRANSIT", "RECEIVED", "CANCELLED"]).default("ALL"),
  limit: z.number().int().min(1).max(100).default(30),
});
```


## lots

[LotReconcileSchema](../../src/shared/lots.ts#L26)
```ts
export const LotReconcileSchema = z.strictObject({
  productId: IdSchema,
  operationKey: IdSchema,
  lots: z
    .array(
      z.strictObject({
        code: z.string().trim().min(1).max(80),
        expiresOn: z.iso.date().nullable(),
        quantityBase: z.number().int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1)
    .max(100),
});
```


[LotSetBlockedSchema](../../src/shared/lots.ts#L41)
```ts
export const LotSetBlockedSchema = z.strictObject({
  lotId: IdSchema,
  blocked: z.boolean(),
});
```


## notifications

[NotificationDestinationSchema](../../src/shared/notifications.ts#L3)
```ts
export const NotificationDestinationSchema = z.enum(['STOCK', 'LOTS', 'SHIFTS', 'DASHBOARD']);
```


[NotificationMarkReadSchema](../../src/shared/notifications.ts#L4)
```ts
export const NotificationMarkReadSchema = z.strictObject({
  key: z.string().min(1).max(180),
  signature: z.string().min(1).max(180),
});
```


## operational-control

[ControlPageSchema](../../src/shared/operational-control.ts#L2)
```ts
export const ControlPageSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(25),
});
```


## operations

[id](../../src/shared/operations.ts#L3)
```ts
const id = z.uuid(),
  money = z.number().int().min(0).max(9999999999),
  empty = z.strictObject({});
```


[page](../../src/shared/operations.ts#L6)
```ts
const page = {
  limit: z.number().int().min(1).max(100).default(50),
  cursor: z.string().max(2000).optional(),
};
```


[range](../../src/shared/operations.ts#L10)
```ts
const range = { fromDate: z.iso.date(), toDate: z.iso.date() };
```


[exportSchema](../../src/shared/operations.ts#L11)
```ts
const exportSchema = z
  .strictObject({
    ...range,
    limit: z.number().int().min(1).max(10000).default(10000),
    offset: z.number().int().min(0).max(1000000).default(0),
  })
  .refine(
    (v) =>
      v.fromDate <= v.toDate && Date.parse(v.toDate) - Date.parse(v.fromDate) <= 366 * 86400000,
    { message: 'El rango debe ser de hasta 366 días.' },
  );
```


[OperationSchemas](../../src/shared/operations.ts#L22)
```ts
export const OperationSchemas = {
  'settings.get': empty,
  'settings.features.get': empty,
  'settings.features.preview': FeatureChangeInputSchema,
  'settings.features.save': FeatureChangeInputSchema,
  'settings.save': z
    .strictObject({
      expectedRevision: z.number().int().positive(),
      businessName: z.string().trim().min(1).max(120),
      currency: z.literal('ARS'),
      paymentMethods: z
        .array(z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']))
        .min(1)
        .max(5),
    })
    .refine((v) => new Set(v.paymentMethods).size === v.paymentMethods.length),
  'terminals.active': empty,
  'terminals.list': empty,
  'terminals.save': z
    .strictObject({
      id: id.optional(),
      expectedRevision: z.number().int().positive().optional(),
      name: z.string().trim().min(1).max(100),
      active: z.boolean(),
    })
    .refine((v) => Boolean(v.id) === Boolean(v.expectedRevision)),
  'cash.current': z.strictObject({ terminalId: id }),
  'cash.open': z.strictObject({ terminalId: id, openingCashCents: money, operationKey: id }),
  'cash.close': z.strictObject({ shiftId: id, countedCashCents: money, operationKey: id }),
  'cash.movement': z.strictObject({
    shiftId: id,
    kind: z.enum(['IN', 'OUT']),
    amountCents: money.min(1),
    reason: z.string().trim().min(3).max(240),
    operationKey: id,
  }),
  'shifts.details': z.strictObject({ shiftId: id }),
  'shifts.list': z.strictObject({
    ...page,
    fromDate: z.iso.date().optional(),
    toDate: z.iso.date().optional(),
    terminalId: id.optional(),
    status: z.enum(['OPEN', 'CLOSED', 'ALL']).default('ALL'),
  }),
  'audit.list': z.strictObject({
    ...page,
    fromDate: z.iso.date().optional(),
    toDate: z.iso.date().optional(),
    actorUserId: id.optional(),
    operation: z.string().min(1).max(100).optional(),
  }),
  'exports.products': exportSchema,
  'exports.sales': exportSchema,
  'exports.stock': exportSchema,
  'exports.sale-items': exportSchema,
  'exports.shifts': exportSchema,
  'exports.purchases': exportSchema,
} satisfies Record<string, z.ZodType>;
```


## order-sources

[OrderSource](../../src/shared/order-sources.ts#L2)
```ts
export const OrderSource = z.strictObject({
  lineId: z.uuid(),
  unitId: z.uuid(),
  locationId: z.uuid(),
  route: z.enum(['REM', 'RDT']),
});
```


[SetOrderSources](../../src/shared/order-sources.ts#L9)
```ts
export const SetOrderSources = z.strictObject({
  id: z.uuid(),
  expectedRevision: z.number().int().positive(),
  sources: z.array(OrderSource).min(1).max(100),
});
```


## payment-terms

[InstallmentScheduleSchema](../../src/shared/payment-terms.ts#L4)
```ts
export const InstallmentScheduleSchema = z
  .strictObject({
    totalCents: z.number().int().min(1).max(MAX_MONEY),
    dueDates: z.array(z.iso.date()).min(1).max(120),
  })
  .refine((value) => value.dueDates.length <= value.totalCents, {
    message: 'Cada cuota debe ser de al menos un centavo.',
  });
```


[ObligationInstallmentsSchema](../../src/shared/payment-terms.ts#L14)
```ts
export const ObligationInstallmentsSchema = z.strictObject({
  kind: z.enum(['SALE', 'INVOICE', 'EXPENSE']),
  obligationId: z.string().min(1).max(100),
});
```


[InstallmentScheduleCommandSchema](../../src/shared/payment-terms.ts#L19)
```ts
export const InstallmentScheduleCommandSchema = ObligationInstallmentsSchema.extend({
  dueDates: z.array(z.iso.date()).min(1).max(120),
  operationKey: z.uuid(),
}).refine((value) => value.dueDates.every((date, i) => i === 0 || date >= value.dueDates[i - 1]!), {
  message: 'Las fechas deben estar ordenadas.',
});
```


## prepared-orders

[PreparedOrderCreateSchema](../../src/shared/prepared-orders.ts#L4)
```ts
export const PreparedOrderCreateSchema = z.strictObject({
  operationKey: z.uuid(),
  customerName: z.string().trim().min(2).max(160),
  note: z.string().trim().max(1000).default(''),
  body: DraftBodySchema.refine((v) => v.lines.length > 0, 'Agregá productos a la orden.'),
});
```


[PreparedOrderListSchema](../../src/shared/prepared-orders.ts#L10)
```ts
export const PreparedOrderListSchema = z.strictObject({
  status: z.enum(['READY', 'PAID', 'CANCELLED']).optional(),
  number: z.number().int().positive().optional(),
  limit: z.number().int().min(1).max(100).default(30),
  offset: z.number().int().min(0).max(1000000).default(0),
});
```


[PreparedOrderNumberSchema](../../src/shared/prepared-orders.ts#L16)
```ts
export const PreparedOrderNumberSchema = z.strictObject({ number: z.number().int().positive() });
```


[PreparedOrderCancelSchema](../../src/shared/prepared-orders.ts#L17)
```ts
export const PreparedOrderCancelSchema = z.strictObject({
  orderId: z.uuid(),
  expectedRevision: z.number().int().positive(),
  operationKey: z.uuid(),
  reason: z.string().trim().min(3).max(240),
});
```


## presentations

[PresentationSaveSchema](../../src/shared/presentations.ts#L4)
```ts
export const PresentationSaveSchema = z
  .strictObject({
    id: z.uuid().optional(),
    expectedRevision: z.number().int().positive().optional(),
    productId: z.uuid(),
    name: z.string().trim().min(1).max(100),
    barcode: z
      .string()
      .trim()
      .min(1)
      .max(64)
      .regex(/^[\p{L}\p{N}._/-]+$/u)
      .nullable(),
    factorBase: z.number().int().min(1).max(MAX_QUANTITY),
    priceCents: z.number().int().min(1).max(MAX_MONEY).nullable(),
    active: z.boolean(),
  })
  .refine((value) => Boolean(value.id) === Boolean(value.expectedRevision), {
    message: 'Para editar una presentación se requiere su revisión.',
  });
```


## price-lists

[PriceListSaveSchema](../../src/shared/price-lists.ts#L4)
```ts
export const PriceListSaveSchema = z
  .strictObject({
    id: z.uuid().optional(),
    expectedRevision: z.number().int().positive().optional(),
    name: z.string().trim().min(1).max(100),
    active: z.boolean(),
    validFrom: z.iso.date().nullable(),
    validUntil: z.iso.date().nullable(),
    allowPromotion: z.boolean().default(false),
  })
  .refine((value) => Boolean(value.id) === Boolean(value.expectedRevision), {
    message: 'Para editar una lista se requiere su revisión.',
  })
  .refine((value) => !value.validFrom || !value.validUntil || value.validFrom <= value.validUntil, {
    message: 'La fecha final debe ser posterior o igual a la inicial.',
  });
```


[PriceListItemSchema](../../src/shared/price-lists.ts#L21)
```ts
export const PriceListItemSchema = z.strictObject({
  productId: z.uuid(),
  presentationId: z.uuid().nullable(),
  priceCents: z.number().int().min(1).max(MAX_MONEY),
});
```


[PriceListPatchSchema](../../src/shared/price-lists.ts#L27)
```ts
export const PriceListPatchSchema = z
  .strictObject({
    mode: z.literal('PATCH').default('PATCH'),
    id: z.uuid(),
    expectedRevision: z.number().int().positive(),
    name: z.string().trim().min(1).max(100),
    active: z.boolean(),
    validFrom: z.iso.date().nullable(),
    validUntil: z.iso.date().nullable(),
    allowPromotion: z.boolean(),
    upsert: z.array(PriceListItemSchema).max(100),
    remove: z.array(z.uuid()).max(100),
  })
  .refine((v) => !v.validFrom || !v.validUntil || v.validFrom <= v.validUntil, {
    message: 'El período no es válido.',
  })
  .refine(
    (v) =>
      new Set(v.upsert.map((item) => `${item.productId}:${item.presentationId ?? ''}`)).size ===
        v.upsert.length && new Set(v.remove).size === v.remove.length,
    { message: 'La lista contiene cambios repetidos.' },
  );
```


[PriceListDocumentSaveSchema](../../src/shared/price-lists.ts#L52)
```ts
export const PriceListDocumentSaveSchema = z
  .strictObject({
    id: z.uuid().optional(),
    expectedRevision: z.number().int().positive().optional(),
    name: z.string().trim().min(1).max(100),
    active: z.boolean(),
    validFrom: z.iso.date().nullable(),
    validUntil: z.iso.date().nullable(),
    allowPromotion: z.boolean(),
    items: z.array(PriceListItemSchema).max(10000),
  })
  .refine((v) => Boolean(v.id) === Boolean(v.expectedRevision), {
    message: 'La edición requiere revisión.',
  })
  .refine((v) => !v.validFrom || !v.validUntil || v.validFrom <= v.validUntil, {
    message: 'El período no es válido.',
  })
  .refine(
    (v) =>
      new Set(v.items.map((item) => `${item.productId}:${item.presentationId ?? ''}`)).size ===
      v.items.length,
    { message: 'La lista contiene artículos repetidos.' },
  );
```


## pricing

[PriceChangeSchema](../../src/shared/pricing.ts#L5)
```ts
export const PriceChangeSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('PERCENT'), basisPoints: z.number().int().min(-9900).max(100000) }),
  z.strictObject({ type: z.literal('FIXED'), priceCents: z.number().int().min(1).max(MAX_MONEY) }),
]);
```


[PricePreviewSchema](../../src/shared/pricing.ts#L9)
```ts
export const PricePreviewSchema = z.strictObject({
  productIds: z.array(IdSchema).min(1).max(1000).refine((ids) => new Set(ids).size === ids.length, 'No repitas productos.'),
  change: PriceChangeSchema,
});
```


[PriceConfirmSchema](../../src/shared/pricing.ts#L13)
```ts
export const PriceConfirmSchema = z.strictObject({ previewToken: IdSchema, operationKey: IdSchema });
```


## promotions

[base](../../src/shared/promotions.ts#L5)
```ts
const base = {
  id: IdSchema.optional(),
  expectedRevision: z.number().int().positive().optional(),
  name: z.string().trim().min(2).max(100),
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED']),
  priority: z.number().int().min(0).max(100).default(10),
  startsAt: z.iso.datetime().nullable(),
  endsAt: z.iso.datetime().nullable(),
  productIds: z.array(IdSchema).max(1000).default([]),
  categoryIds: z.array(IdSchema).max(100).default([]),
  brandIds: z.array(IdSchema).max(100).default([]),
};
```


[PromotionSaveSchema](../../src/shared/promotions.ts#L17)
```ts
export const PromotionSaveSchema = z
  .discriminatedUnion('type', [
    z.strictObject({
      ...base,
      type: z.literal('PERCENT'),
      basisPoints: z.number().int().min(1).max(10000),
    }),
    z.strictObject({
      ...base,
      type: z.literal('X_FOR_Y'),
      buyQuantity: z.number().int().min(2).max(100),
      payQuantity: z.number().int().min(1).max(99),
      appliesToPresentations: z.boolean().optional(),
    }),
    z.strictObject({
      ...base,
      type: z.literal('QUANTITY_PRICE'),
      thresholdBase: z.number().int().min(1).max(MAX_QUANTITY),
      specialPriceCents: z.number().int().min(1).max(MAX_MONEY),
      presentationThreshold: z.number().int().min(1).max(MAX_QUANTITY).optional(),
      presentationSpecialPriceCents: z.number().int().min(1).max(MAX_MONEY).optional(),
    }),
    z.strictObject({
      ...base,
      type: z.literal('COMBO_PRICE'),
      comboPriceCents: z.number().int().min(1).max(MAX_MONEY),
      appliesToPresentations: z.boolean().optional(),
      components: z
        .array(
          z.strictObject({
            productId: IdSchema,
            quantityBase: z.number().int().min(1).max(MAX_QUANTITY),
          }),
        )
        .min(2)
        .max(20),
    }),
  ])
  .superRefine((value, context) => {
    if (
      value.type === 'QUANTITY_PRICE' &&
      Boolean(value.presentationThreshold) !== Boolean(value.presentationSpecialPriceCents)
    )
      context.addIssue({
        code: 'custom',
        message: 'Ingresá tanto la cantidad mínima como el precio por paquete.',
      });
    if (Boolean(value.id) !== Boolean(value.expectedRevision))
      context.addIssue({ code: 'custom', message: 'Para editar se requiere la revisión actual.' });
    if (value.startsAt && value.endsAt && value.endsAt <= value.startsAt)
      context.addIssue({
        code: 'custom',
        path: ['endsAt'],
        message: 'La finalización debe ser posterior al inicio.',
      });
    if (value.type === 'X_FOR_Y' && value.payQuantity >= value.buyQuantity)
      context.addIssue({
        code: 'custom',
        message: 'La cantidad a pagar debe ser menor que la cantidad ofrecida.',
      });
    if (
      value.type === 'COMBO_PRICE' &&
      new Set(value.components.map((component) => component.productId)).size !==
        value.components.length
    )
      context.addIssue({
        code: 'custom',
        path: ['components'],
        message: 'Cada producto puede aparecer una sola vez en el combo.',
      });
    if (
      value.type !== 'COMBO_PRICE' &&
      !value.productIds.length &&
      !value.categoryIds.length &&
      !value.brandIds.length
    )
      context.addIssue({
        code: 'custom',
        message: 'Elegí al menos un producto, categoría o marca.',
      });
  });
```


## purchases

[optionalText](../../src/shared/purchases.ts#L5)
```ts
const optionalText = (max: number) => z.string().trim().min(1).max(max).nullable().optional();
```


[SupplierSaveSchema](../../src/shared/purchases.ts#L7)
```ts
export const SupplierSaveSchema = z
  .strictObject({
    id: IdSchema.optional(),
    expectedRevision: z.number().int().positive().optional(),
    name: z.string().trim().min(2).max(140),
    phone: optionalText(40),
    contactName: optionalText(120),
    address: optionalText(240),
    notes: optionalText(1000),
  })
  .refine((value) => Boolean(value.id) === Boolean(value.expectedRevision), {
    message: 'Para editar un proveedor se requiere su revisión actual.',
  });
```


[SupplierSetActiveSchema](../../src/shared/purchases.ts#L21)
```ts
export const SupplierSetActiveSchema = z.strictObject({
  supplierId: IdSchema,
  active: z.boolean(),
  expectedRevision: z.number().int().positive(),
});
```


[SupplierSearchSchema](../../src/shared/purchases.ts#L27)
```ts
export const SupplierSearchSchema = z.strictObject({
  query: z.string().trim().max(120).default(''),
  status: z.enum(['ALL', 'ACTIVE', 'INACTIVE']).default('ACTIVE'),
  limit: z.number().int().min(1).max(100),
  cursor: z.string().max(1200).optional(),
});
```


[PurchaseDraftLineSchema](../../src/shared/purchases.ts#L34)
```ts
export const PurchaseDraftLineSchema = z.strictObject({
  lineId: IdSchema,
  productId: IdSchema,
  quantityBase: z.number().int().min(1).max(MAX_QUANTITY),
  unitCostCents: z.number().int().min(0).max(MAX_MONEY),
  expectedProductRevision: z.number().int().positive(),
  presentation: z
    .strictObject({
      id: IdSchema,
      expectedRevision: z.number().int().positive(),
      count: z.number().int().min(1).max(MAX_QUANTITY),
      costCents: z.number().int().min(1).max(MAX_MONEY),
    })
    .optional(),
  lotCode: z.string().trim().min(1).max(80).optional(),
  expiresOn: z.iso.date().nullable().optional(),
  lots: z
    .array(
      z.strictObject({
        code: z.string().trim().min(1).max(80),
        expiresOn: z.iso.date().nullable(),
        quantityBase: z.number().int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1)
    .max(100)
    .optional(),
});
```


[PurchaseDraftBodySchema](../../src/shared/purchases.ts#L63)
```ts
export const PurchaseDraftBodySchema = z
  .strictObject({
    receiptKey: IdSchema,
    supplierId: IdSchema.nullable(),
    businessDate: z.iso.date(),
    lines: z.array(PurchaseDraftLineSchema).max(200),
  })
  .superRefine((value, context) => {
    const products = new Set<string>();
    const lineIds = new Set<string>();
    value.lines.forEach((line, index) => {
      if (products.has(line.productId))
        context.addIssue({
          code: 'custom',
          path: ['lines', index, 'productId'],
          message: 'Cada producto puede aparecer una sola vez en la compra.',
        });
      if (lineIds.has(line.lineId))
        context.addIssue({
          code: 'custom',
          path: ['lines', index, 'lineId'],
          message: 'Cada renglón necesita un identificador único.',
        });
      products.add(line.productId);
      lineIds.add(line.lineId);
    });
  });
```


[PurchaseDraftSaveSchema](../../src/shared/purchases.ts#L91)
```ts
export const PurchaseDraftSaveSchema = z.strictObject({
  body: PurchaseDraftBodySchema,
  expectedRevision: z.number().int().min(0),
});
```


[PurchaseReceiveSchema](../../src/shared/purchases.ts#L96)
```ts
export const PurchaseReceiveSchema = PurchaseDraftBodySchema.extend({
  expectedDraftRevision: z.number().int().positive().optional(),
}).superRefine((value, context) => {
  if (value.supplierId === null || value.lines.length === 0)
    context.addIssue({
      code: 'custom',
      message: 'Elegí un proveedor y agregá al menos un producto.',
    });
  value.lines.forEach((line, index) => {
    if (line.lots && (line.lotCode || line.expiresOn))
      context.addIssue({
        code: 'custom',
        path: ['lines', index, 'lots'],
        message: 'Usá un lote o una distribución, no ambos.',
      });
    if (
      line.lots &&
      line.lots.reduce((sum, lot) => sum + lot.quantityBase, 0) !== line.quantityBase
    )
      context.addIssue({
        code: 'custom',
        path: ['lines', index, 'lots'],
        message: 'La suma de lotes debe coincidir con la cantidad recibida.',
      });
    if (
      line.lots &&
      new Set(line.lots.map((lot) => lot.code.trim().toUpperCase())).size !== line.lots.length
    )
      context.addIssue({
        code: 'custom',
        path: ['lines', index, 'lots'],
        message: 'Cada código de lote debe aparecer una sola vez.',
      });
    if (line.unitCostCents <= 0)
      context.addIssue({
        code: 'custom',
        path: ['lines', index, 'unitCostCents'],
        message: 'Ingresá el costo del producto.',
      });
  });
});
```


[PurchaseSearchSchema](../../src/shared/purchases.ts#L138)
```ts
export const PurchaseSearchSchema = z
  .strictObject({
    fromDate: z.iso.date().optional(),
    toDate: z.iso.date().optional(),
    supplierId: IdSchema.optional(),
    status: z.enum(['ALL', 'RECEIVED', 'VOIDED']).default('ALL'),
    limit: z.number().int().min(1).max(100),
    cursor: z.string().max(1200).optional(),
  })
  .refine((value) => !value.fromDate || !value.toDate || value.fromDate <= value.toDate, {
    message: 'El rango de fechas no es válido.',
  });
```


[PurchaseVoidSchema](../../src/shared/purchases.ts#L151)
```ts
export const PurchaseVoidSchema = z.strictObject({
  purchaseId: IdSchema,
  operationKey: IdSchema,
  reason: z.string().trim().min(3).max(240),
});
```


## receipts

[ReceiptFormatSchema](../../src/shared/receipts.ts#L5)
```ts
export const ReceiptFormatSchema = z.enum(['THERMAL_58', 'THERMAL_80', 'A4']);
```


[ReceiptStatusSchema](../../src/shared/receipts.ts#L6)
```ts
export const ReceiptStatusSchema = z.enum(['PENDING', 'PRINTED']);
```


[ReceiptCreateSchema](../../src/shared/receipts.ts#L7)
```ts
export const ReceiptCreateSchema = z.strictObject({
  saleId: IdSchema,
  format: ReceiptFormatSchema.default('THERMAL_80'),
  reprintReason: z.string().trim().min(2).max(160).optional(),
});
```


[ReceiptListSchema](../../src/shared/receipts.ts#L12)
```ts
export const ReceiptListSchema = z.strictObject({ status: ReceiptStatusSchema.optional() });
```


[ReceiptMarkPrintedSchema](../../src/shared/receipts.ts#L13)
```ts
export const ReceiptMarkPrintedSchema = z.strictObject({ receiptId: IdSchema });
```


## replenishment

[quantity](../../src/shared/replenishment.ts#L5)
```ts
const quantity = z.number().int().min(1).max(MAX_QUANTITY);
```


[revision](../../src/shared/replenishment.ts#L6)
```ts
const revision = z.number().int().positive();
```


[SuggestionQuerySchema](../../src/shared/replenishment.ts#L7)
```ts
export const SuggestionQuerySchema = z.strictObject({
  locationId: IdSchema,
  productIds: z.array(IdSchema).max(200).default([]),
  onlyNeeded: z.boolean().default(false),
  asOf: z.iso.date().optional(),
  referenceDays: z.number().int().min(1).max(365).default(28),
  coverageDays: z.number().int().min(1).max(90).default(7),
  query: z.string().trim().max(120).default(''),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});
```


[OrderCreateSchema](../../src/shared/replenishment.ts#L18)
```ts
export const OrderCreateSchema = z
  .strictObject({
    quoteReference: z.string().trim().min(1).max(80).optional(),
    operationKey: IdSchema,
    supplierId: IdSchema,
    locationId: IdSchema,
    expectedDate: z.iso.date().nullable().optional(),
    lines: z
      .array(
        z.strictObject({
          productId: IdSchema,
          quantityBase: quantity,
          estimatedCostCents: z.number().int().min(0).max(MAX_MONEY).nullable().optional(),
          expectedProductRevision: revision,
        }),
      )
      .min(1)
      .max(200),
  })
  .refine(
    (v) => new Set(v.lines.map((l) => l.productId)).size === v.lines.length,
    'No repitas productos.',
  );
```


[OrderChangeSchema](../../src/shared/replenishment.ts#L41)
```ts
export const OrderChangeSchema = z.strictObject({
  orderId: IdSchema,
  expectedRevision: revision,
  operationKey: IdSchema,
});
```


[OrderConfirmSchema](../../src/shared/replenishment.ts#L46)
```ts
export const OrderConfirmSchema = OrderChangeSchema.extend({
  expectedDate: z.iso.date().nullable().optional(),
  acceptChangedStock: z.boolean().default(false),
});
```


[OrderCancelSchema](../../src/shared/replenishment.ts#L50)
```ts
export const OrderCancelSchema = OrderChangeSchema.extend({
  reason: z.string().trim().min(3).max(240),
});
```


[OrderRescheduleSchema](../../src/shared/replenishment.ts#L53)
```ts
export const OrderRescheduleSchema = OrderChangeSchema.extend({
  expectedDate: z.iso.date().nullable(),
});
```


[OrderReceiveSchema](../../src/shared/replenishment.ts#L56)
```ts
export const OrderReceiveSchema = OrderChangeSchema.extend({
  businessDate: z.iso.date(),
  allowOverReceipt: z.boolean().default(false),
  lines: z
    .array(
      z.strictObject({
        lineId: IdSchema,
        quantityBase: quantity.min(0),
        unitCostCents: z.number().int().min(1).max(MAX_MONEY),
        expectedProductRevision: revision,
        lotCode: z.string().trim().min(1).max(80).optional(),
        expiresOn: z.iso.date().nullable().optional(),
        observed: z.strictObject({
          quantityBase: quantity,
          lotCode: z.string().trim().min(1).max(80),
          expiresOn: z.iso.date().nullable().optional(),
          reason: z.string().trim().min(3).max(240),
        }).optional(),
      }),
    )
    .min(1)
    .max(200),
}).refine(
  (v) => new Set(v.lines.map((l) => l.lineId)).size === v.lines.length,
  'No repitas renglones.',
).refine(
  (v) => v.lines.every((line) => line.quantityBase > 0 || line.observed),
  'Ingresá una cantidad aceptada u observada.',
);
```


[OrderResolveObservationSchema](../../src/shared/replenishment.ts#L85)
```ts
export const OrderResolveObservationSchema = OrderChangeSchema.extend({
  observationId: IdSchema,
  disposition: z.enum(['ACCEPTED', 'REJECTED']),
  reason: z.string().trim().min(3).max(240),
  businessDate: z.iso.date(),
});
```


[OrderListSchema](../../src/shared/replenishment.ts#L91)
```ts
export const OrderListSchema = z.strictObject({
  quotationsOnly: z.boolean().optional(),
  locationId: IdSchema.optional(),
  supplierId: IdSchema.optional(),
  status: z.enum(['ALL', 'DRAFT', 'ORDERED', 'PARTIAL', 'RECEIVED', 'CANCELLED']).default('ALL'),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});
```


[CalendarSchema](../../src/shared/replenishment.ts#L99)
```ts
export const CalendarSchema = z
  .strictObject({
    locationId: IdSchema,
    expectedRevision: z.number().int().min(0),
    openWeekdays: z.array(z.number().int().min(0).max(6)).min(1).max(7),
    closedDates: z.array(z.iso.date()).max(366).default([]),
  })
  .refine((v) => new Set(v.openWeekdays).size === v.openWeekdays.length, 'No repitas días.');
```


[ProductRuleSchema](../../src/shared/replenishment.ts#L107)
```ts
export const ProductRuleSchema = z.strictObject({
  productId: IdSchema,
  expectedRevision: z.number().int().min(0),
  purchaseMultipleBase: quantity,
});
```


## reports

[MonthSchema](../../src/shared/reports.ts#L3)
```ts
export const MonthSchema = z.string().regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/);
```


[MonthlyRequestSchema](../../src/shared/reports.ts#L4)
```ts
export const MonthlyRequestSchema = z.strictObject({ month: MonthSchema });
```


[ComparisonRequestSchema](../../src/shared/reports.ts#L5)
```ts
export const ComparisonRequestSchema = z
  .strictObject({
    preset: z.enum(['TODAY', 'WEEK', 'MONTH', 'CUSTOM']),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
  })
  .superRefine((value, context) => {
    if (value.preset === 'CUSTOM' && (!value.from || !value.to))
      context.addIssue({ code: 'custom', message: 'Elegí las fechas del rango.' });
    if (value.preset !== 'CUSTOM' && (value.from || value.to))
      context.addIssue({ code: 'custom', message: 'Las fechas sólo corresponden al rango.' });
  });
```


## requests

[RequestSchemas](../../src/shared/requests.ts#L144)
```ts
export const RequestSchemas = {
  'presentations.list': z.strictObject({
    productId: z.uuid(),
    after: z.strictObject({ name: z.string().max(100), id: z.uuid() }).optional(),
  }),
  'presentations.save': PresentationSaveSchema,
  'priceLists.list': z.strictObject({
    limit: z.number().int().min(1).max(100).default(50),
    after: z.strictObject({ name: z.string().max(100), id: z.uuid() }).optional(),
  }),
  'priceLists.detail': z.strictObject({ id: z.uuid(), afterId: z.uuid().optional() }),
  'priceLists.save': z.union([PriceListDocumentSaveSchema, PriceListPatchSchema]),
  'priceLists.assign': z.strictObject({
    customerId: z.uuid(),
    listId: z.uuid().nullable(),
    expectedRevision: z.number().int().positive(),
  }),
  'installments.schedule': InstallmentScheduleCommandSchema,
  'installments.list': ObligationInstallmentsSchema,
  'customerAdvances.receive': AdvanceReceiveSchema,
  'customerAdvances.apply': AdvanceApplySchema,
  'customerAdvances.refund': AdvanceRefundSchema,
  'customerAdvances.reverse': AdvanceReversalSchema,
  'customerAdvances.summary': z.strictObject({ partyId: z.uuid() }),
  'customerAdvances.history': z.strictObject({
    paymentId: z.uuid(),
    afterId: z.number().int().min(0).optional(),
    refundCursor: z.strictObject({ createdAt: z.iso.datetime(), id: z.uuid() }).optional(),
  }),
  'customerAdvances.list': z.strictObject({
    partyId: z.uuid(),
    cursor: z.strictObject({ createdAt: z.iso.datetime(), id: z.uuid() }).optional(),
  }),
  'supplierAdvances.receive': AdvanceReceiveSchema,
  'supplierAdvances.apply': AdvanceApplySchema,
  'supplierAdvances.refund': AdvanceRefundSchema,
  'supplierAdvances.reverse': AdvanceReversalSchema,
  'supplierAdvances.summary': z.strictObject({ partyId: z.uuid() }),
  'supplierAdvances.history': z.strictObject({
    paymentId: z.uuid(),
    afterId: z.number().int().min(0).optional(),
    refundCursor: z.strictObject({ createdAt: z.iso.datetime(), id: z.uuid() }).optional(),
  }),
  'supplierAdvances.list': z.strictObject({
    partyId: z.uuid(),
    cursor: z.strictObject({ createdAt: z.iso.datetime(), id: z.uuid() }).optional(),
  }),
  'commercialQuotes.list': CommercialListSchema,
  'commercialQuotes.create': CommercialQuoteSchema,
  'commercialQuotes.newVersion': CommercialQuoteSchema.extend({
    sourceId: z.uuid(),
    expectedRevision: z.number().int().positive(),
  }),
  'commercialQuotes.accept': CommercialDocumentRevisionSchema,
  'commercialOrders.list': CommercialListSchema,
  'commercialOrders.locations': z.strictObject({}),
  'commercialQuotes.detail': z.strictObject({ id: z.uuid() }),
  'commercialOrders.detail': z.strictObject({ id: z.uuid() }),
  'commercialOrders.create': CommercialOrderSchema,
  'commercialOrders.deliver': CommercialDeliverySchema,
  'commercialQuotes.transition': CommercialDocumentRevisionSchema.extend({
    target: z.enum(['SENT', 'REJECTED', 'CANCELLED']),
  }),
  'commercialOrders.sources': SetOrderSources,
  'commercialOrders.confirm': CommercialDocumentRevisionSchema.extend({sources:SetOrderSources.shape.sources.optional()}),
  'commercialOrders.reduceLine': CommercialDocumentRevisionSchema.extend({
    lineId: z.uuid(),
    quantityBase: z.number().int().positive().max(1_000_000_000),
    reason: z.string().trim().min(3).max(240),
  }),
  'commercialOrders.cancel': CommercialDocumentRevisionSchema.extend({
    reason: z.string().trim().min(3).max(240),
  }),
  'commercialOrders.convert': z.strictObject({ allocation:z.object({revision:z.number().int().positive(),items:z.array(z.object({lineId:z.uuid(),quantity:z.number().int().positive().max(1000000000)})).min(1).max(100)}).optional(), id: z.uuid(), operationKey: z.uuid(), customerReference: z.string().trim().min(1).max(100).optional() }),
  'commercialOrders.reserve': z.strictObject({
    lineId: z.uuid(),
    locationId: z.uuid(),
    quantityBase: z.number().int().positive().max(1_000_000_000),
    operationKey: z.uuid(),
    expectedRevision: z.number().int().positive(),
    lotId: z.uuid().optional(),
  }),
  'commercialOrders.release': z.strictObject({
    lineId: z.uuid(),
    locationId: z.uuid(),
    reason: z.string().trim().min(3).max(240),
    operationKey: z.uuid(),
    expectedRevision: z.number().int().positive(),
  }),
  'expenses.post': ExpensePostSchema,
  'funds.accounts': z.strictObject({
    cursor: z
      .strictObject({ name: z.string().max(120), id: z.string().min(1).max(200) })
      .optional(),
  }),
  'funds.movements': FundMovementListSchema,
  'funds.paymentAccounts': z.strictObject({
    cursor: z
      .strictObject({ name: z.string().max(120), id: z.string().min(1).max(200) })
      .optional(),
  }),
  'funds.unlinkedPayments': z.strictObject({
    cursor: z.strictObject({ date: z.iso.date(), id: z.string().min(1).max(200) }).optional(),
  }),
  'funds.open': FundOpenSchema,
  'funds.linkPayment': FundLinkPaymentSchema,
  'funds.depositFromCash': FundDepositSchema,
  'funds.transfer': FundTransferSchema,
  'funds.record': FundManualSchema,
  'funds.charge': FundChargeSchema,
  'funds.refundCharge': FundChargeRefundSchema,
  'funds.reconcile': FundReconcileSchema,
  'funds.unreconcile': FundUnreconcileSchema,
  'periodLocks.status': z.strictObject({}),
  'periodLocks.close': PeriodCloseSchema,
  'periodLocks.reopen': PeriodReopenSchema,
  'supplierReturns.list': SupplierReturnListSchema,
  'supplierReturns.locations': z.strictObject({}),
  'supplierReturns.detail': SupplierReturnDetailSchema,
  'supplierReturns.create': SupplierReturnDraftSchema,
  'supplierReturns.cancel': SupplierReturnCancelSchema,
  'supplierReturns.send': SupplierReturnSendSchema,
  'supplierReturns.credit': SupplierReturnCreditSchema,
  'supplierReturns.creditBalance': SupplierReturnCreditBalanceSchema,
  'supplierReturns.applyCreditBalance': SupplierReturnCreditApplySchema,
  'supplierReturns.reverseCreditApplication': SupplierReturnCreditReverseSchema,
  'supplierReturns.creditHistory': SupplierReturnCreditHistorySchema,
  'supplierReturns.replacement': SupplierReturnReplacementSchema,
  'supplierReturns.nonfinancial': SupplierReturnNonfinancialSchema,
  'supplierReturns.returnPhysical': SupplierReturnPhysicalSchema,
  'supplierInvoices.create': SupplierInvoiceCreateSchema,
  'supplierInvoices.list': z.strictObject({
    status:z.enum(['OPEN','PAID','REVERSED']).optional(),
    supplierId: z.uuid().optional(),
    cursor: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
  'supplierInvoices.detail': z.strictObject({
    invoiceId: z.uuid(),
    afterPosition: z.coerce.number().int().min(-1).default(-1),
  }),
  'supplierInvoices.match': SupplierInvoiceMatchSchema,
  'supplierInvoices.costReview': SupplierInvoiceCostReviewSchema,
  'supplierInvoices.inventoryValuation': SupplierInvoiceInventoryValuationSchema,
  'supplierInvoices.inventoryGroup': SupplierInvoiceInventoryGroupSchema,
  'supplierInvoices.periodAdjustment': SupplierInvoicePeriodAdjustmentSchema,
  'supplierInvoices.pendingInventoryGroup': z.object({ productId: z.string().min(1) }),
  'supplierInvoices.reverse': z.strictObject({
    invoiceId: z.uuid(),
    operationKey: z.uuid(),
    reason: z.string().trim().min(3).max(240),
  }),
  'expenses.reverse': ExpenseReverseSchema,
  'expenses.pay': ExpensePaySchema,
  'expenses.refundPayment': ExpensePaymentRefundSchema,
  'expenses.payments': z
    .object({
      expenseId: z.uuid(),
      cursorAt: z.iso.datetime().optional(),
      cursorId: z.uuid().optional(),
    })
    .strict()
    .refine((v) => Boolean(v.cursorAt) === Boolean(v.cursorId)),
  'expenses.categories': z.object({}).strict(),
  'expenses.saveCategories': ExpenseCategoriesSaveSchema,
  'expenses.list': ExpenseListSchema,
  'control.execute': ControlRequestSchema,
  'dashboard.monthly': MonthlyRequestSchema,
  'dashboard.compare': ComparisonRequestSchema,
  'notifications.list': z.null(),
  'notifications.markRead': NotificationMarkReadSchema,
  'auth.status': z.null(),
  'auth.bootstrap': BootstrapSchema,
  'auth.login': LoginSchema,
  'auth.logout': z.null(),
  'auth.changePassword': ChangePasswordSchema,
  'auth.unlockUser': UnlockUserSchema,
  'users.list': z.null(),
  'users.save': UserSaveSchema,
  'checkout.cancelDraft': z.strictObject({
    expectedRevision: z.number().int().min(0),
  }),
  'sales.quote': SaleQuoteSchema,
  'sales.complete': CheckoutSchema,
  'sales.findByCheckoutKey': z.strictObject({ checkoutKey: z.uuid() }),
  'sales.detail': z.strictObject({ saleId: z.uuid() }),
  'sales.list': SalesSearchSchema,
  'sales.previewVoid': z.strictObject({ saleId: z.uuid() }),
  'sales.void': VoidSchema,
  'sales.previewReturn': z.strictObject({ saleId: z.uuid() }),
  'sales.return': ReturnConfirmSchema,
  'sales.returns': z.strictObject({ saleId: z.uuid() }),
  'system.health': z.null(),
  'system.reconnect': z.null(),
  'products.search': ProductSearchSchema,
  'products.get': z.strictObject({ productId: z.uuid() }),
  'products.save': ProductSaveSchema,
  'products.setActive': SetActiveSchema,
  'products.taxonomy': z.strictObject({
    includeInactive: z.boolean().default(false),
  }),
  'products.saveCategory': TaxonomySaveSchema,
  'products.saveBrand': TaxonomySaveSchema,
  'products.findByBarcode': z.strictObject({
    barcode: z.string().trim().min(1).max(64),
  }),
  'products.proposeInternalBarcode': z.null(),
  'products.labels': ProductLabelListSchema,
  'products.createLabel': ProductLabelCreateSchema,
  'products.markLabelPrinted': ProductLabelPrintSchema,
  'products.previewImport': z.null(),
  'products.applyImport': ApplyImportSchema,
  'pricing.preview': PricePreviewSchema,
  'pricing.confirm': PriceConfirmSchema,
  'promotions.list': z.null(),
  'promotions.get': z.strictObject({ promotionId: z.uuid() }),
  'promotions.save': PromotionSaveSchema,
  'checkout.getDraft': z.null(),
  'checkout.saveDraft': SaveDraftSchema,
  'stock.get': z.strictObject({ productId: z.uuid() }),
  'stock.operation': z.strictObject({ operationKey: z.uuid() }),
  'stock.search': StockSearchSchema,
  'stock.opening': StockCountSchema,
  'stock.count': StockCountSchema,
  'stock.record': StockRecordSchema,
  'stock.listLow': z.strictObject({
    limit: z.number().int().min(1).max(100),
    cursor: z.string().max(1200).optional(),
  }),
  'stock.movements': StockMovementsSchema,
  'lots.status': z.strictObject({ productId: z.uuid() }),
  'lots.trace': z
    .strictObject({
      lotId: z.uuid(),
      limit: z.number().int().min(1).max(100),
      before: z.string().max(120).optional(),
      fromDate: z.iso.date().optional(),
      toDate: z.iso.date().optional(),
      locationId: z.uuid().optional(),
    })
    .refine((value) => !value.fromDate || !value.toDate || value.fromDate <= value.toDate, {
      message: 'El rango de fechas no es válido.',
    }),
  'lots.enable': z.strictObject({ productId: z.uuid() }),
  'lots.reconcile': LotReconcileSchema,
  'lots.setBlocked': LotSetBlockedSchema,
  'receipts.create': ReceiptCreateSchema,
  'preparedOrders.create': PreparedOrderCreateSchema,
  'businessUnits.status': z.null(),
  'businessUnits.rename': BusinessUnitRenameSchema,
  'preparedOrders.list': PreparedOrderListSchema,
  'preparedOrders.byNumber': PreparedOrderNumberSchema,
  'preparedOrders.cancel': PreparedOrderCancelSchema,
  'deliveryNotes.create': DeliveryNoteCreateSchema,
  'deliveryNotes.list': DeliveryNoteListSchema,
  'deliveryNotes.sources': DeliveryNoteSourcesSchema,
  'deliveryNotes.detail': DeliveryNoteIdSchema,
  'deliveryNotes.deliver': DeliveryNoteActionSchema,
  'deliveryNotes.cancel': DeliveryNoteActionSchema,
  'receipts.list': ReceiptListSchema,
  'receipts.markPrinted': ReceiptMarkPrintedSchema,
  'suppliers.search': SupplierSearchSchema,
  'suppliers.get': z.strictObject({ supplierId: z.uuid() }),
  'suppliers.save': SupplierSaveSchema,
  'suppliers.setActive': SupplierSetActiveSchema,
  'supplierAccounts.detail': z.strictObject({ supplierId: z.uuid() }),
  'supplierAccounts.pay': SupplierPaymentInputSchema,
  'customers.search': CustomerSearchSchema,
  'customers.get': z.strictObject({ customerId: z.uuid() }),
  'customers.save': CustomerSaveSchema,
  'customers.setCredit': CustomerCreditSchema,
  'customers.setActive': CustomerSetActiveSchema,
  'customerAccounts.register': z.strictObject({filter:z.enum(['OVERDUE','DUE','PARTIAL','TRANSFER','CASH','DEBIT','CREDIT','OTHER']).optional(),view:z.enum(['pending','receipts']),query:z.string().trim().max(120),offset:z.number().int().min(0)}),
  'customerAccounts.detail': z.strictObject({ customerId: z.uuid() }),
  'customerAccounts.collect': CustomerCollectionInputSchema,
  'purchases.getDraft': z.null(),
  'purchases.saveDraft': PurchaseDraftSaveSchema,
  'purchases.cancelDraft': z.strictObject({
    expectedRevision: z.number().int().min(0),
  }),
  'purchases.receive': PurchaseReceiveSchema,
  'supplierInvoices.receive': z.union([LinkedSupplierReceiptSchema, PurchaseReceiveSchema]),
  'purchases.findByReceiptKey': z.strictObject({ receiptKey: z.uuid() }),
  'purchases.detail': z.strictObject({ purchaseId: z.uuid() }),
  'purchases.list': PurchaseSearchSchema,
  'purchases.previewVoid': z.strictObject({ purchaseId: z.uuid() }),
  'purchases.void': PurchaseVoidSchema,
  'purchases.lastCost': z.strictObject({ productId: z.uuid() }),
  'costs.get': z.strictObject({ productId: z.uuid() }),
  'costs.setReference': CostReferenceSchema,
  'locations.inventory': LocationInventorySchema,
  'locations.list': z.strictObject({}),
  'locations.save': LocationSaveSchema,
  'locations.assignTerminal': TerminalLocationSchema,
  'locations.summary': LocationSummaryRequestSchema,
  'transfers.requests': z.strictObject({}),
  'transfers.request': TransferRequestSchema,
  'transfers.closeRequest': TransferRequestCloseSchema,
  'transfers.list': TransferListSchema,
  'transfers.detail': z.strictObject({ transferId: z.uuid() }),
  'transfers.dispatch': TransferDispatchSchema,
  'transfers.receive': TransferReceiveSchema,
  'transfers.cancel': TransferCancelSchema,
} as const;
```


## returns

[ReturnItemSchema](../../src/shared/returns.ts#L5)
```ts
export const ReturnItemSchema = z.strictObject({
  saleItemId: IdSchema,
  quantityBase: z.number().int().min(1).max(MAX_QUANTITY),
  disposition: z.enum(['RESTOCK', 'WASTE', 'NONE']),
});
```


[ReturnConfirmSchema](../../src/shared/returns.ts#L11)
```ts
export const ReturnConfirmSchema = z
  .strictObject({
    saleId: IdSchema,
    operationKey: IdSchema,
    reason: z.string().trim().min(3).max(240),
    refundMethod: z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']),
    fundAccountId: IdSchema.optional(),
    items: z.array(ReturnItemSchema).min(1).max(100),
  })
  .refine(
    (value) => new Set(value.items.map((item) => item.saleItemId)).size === value.items.length,
    {
      message: 'Cada producto puede aparecer una sola vez en la devolución.',
    },
  );
```


## sales

[PaymentSchema](../../src/shared/sales.ts#L4)
```ts
export const PaymentSchema = z.strictObject({
  method: z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']),
  amountCents: z.number().int().min(1).max(MAX_MONEY),
  tenderedCents: z.number().int().min(1).max(MAX_MONEY).optional(),
  fundAccountId: IdSchema.optional(),
});
```


[CheckoutSchema](../../src/shared/sales.ts#L11)
```ts
export const CheckoutSchema = DraftBodySchema.extend({
  payments: z.array(PaymentSchema).max(20),
  customerId: IdSchema.nullable().optional(),
  onAccountCents: z.number().int().min(0).max(MAX_MONEY).default(0),
  expectedQuoteHash: z.string().length(64).optional(),
  expectedDraftRevision: z.number().int().positive().optional(),
  negativeStockOverride: z.strictObject({ reason: z.string().trim().min(3).max(240) }).optional(),
  locationId: IdSchema.optional(),
  preparedOrderId: IdSchema.optional(),
}).refine(
  (v) => v.lines.length > 0 && new Set(v.lines.map((l) => l.lineId)).size === v.lines.length,
  {
    message: 'La venta requiere productos con identificadores únicos.',
  },
);
```


[SaleQuoteSchema](../../src/shared/sales.ts#L27)
```ts
export const SaleQuoteSchema = DraftBodySchema.extend({ customerId: z.uuid().optional() });
```


[VoidSchema](../../src/shared/sales.ts#L42)
```ts
export const VoidSchema = z.strictObject({
  saleId: IdSchema,
  operationKey: IdSchema,
  reason: z.string().trim().min(3).max(240),
  acknowledgeRecount: z.boolean().optional(),
});
```


[date](../../src/shared/sales.ts#L49)
```ts
const date = z.iso.date();
```


[SalesSearchSchema](../../src/shared/sales.ts#L50)
```ts
export const SalesSearchSchema = z
  .strictObject({
    fromDate: date.optional(),
    toDate: date.optional(),
    status: z.enum(['ALL', 'COMPLETED', 'VOIDED']).default('ALL'),
    limit: z.number().int().min(1).max(100),
    cursor: z.string().max(1200).optional(),
    businessUnitId: z.uuid().optional(),
  })
  .refine((v) => !v.fromDate || !v.toDate || v.fromDate <= v.toDate, {
    message: 'El rango de fechas no es válido.',
  });
```


## stock

[StockFilterSchema](../../src/shared/stock.ts#L5)
```ts
export const StockFilterSchema = z.enum([
  'ALL',
  'UNKNOWN',
  'OUT',
  'LOW',
  'NEGATIVE',
  'OK',
  'DISABLED',
  'SHORTAGES',
]);
```


[mutation](../../src/shared/stock.ts#L16)
```ts
const mutation = {
  productId: IdSchema,
  operationKey: IdSchema,
  expectedRevision: z.number().int().min(0),
  expectedProductRevision: z.number().int().min(1),
  reason: z.string().trim().min(3, 'Escribí un motivo de al menos 3 caracteres.').max(240),
};
```


[StockCountSchema](../../src/shared/stock.ts#L23)
```ts
export const StockCountSchema = z.strictObject({
  ...mutation,
  countedBase: z.number().int().min(0).max(MAX_QUANTITY),
});
```


[StockRecordSchema](../../src/shared/stock.ts#L27)
```ts
export const StockRecordSchema = z
  .strictObject({
    ...mutation,
    kind: z.enum(['RECEIPT', 'WASTE']),
    deltaBase: z.number().int().min(-MAX_QUANTITY).max(MAX_QUANTITY),
    allowNegative: z.boolean().optional(),
  })
  .refine((v) => (v.kind === 'RECEIPT' ? v.deltaBase > 0 : v.deltaBase < 0), {
    message: 'El ingreso debe ser positivo y la merma negativa; no se admite cero.',
  });
```


[StockSearchSchema](../../src/shared/stock.ts#L37)
```ts
export const StockSearchSchema = z.strictObject({
  query: z.string().trim().max(120).default(''),
  filter: StockFilterSchema.default('ALL'),
  includeInactive: z.boolean().default(false),
  categoryId: IdSchema.optional(),
  brandId: IdSchema.optional(),
  limit: z.number().int().min(1).max(100),
  cursor: z.string().max(1200).optional(),
});
```


[StockMovementsSchema](../../src/shared/stock.ts#L46)
```ts
export const StockMovementsSchema = z
  .strictObject({
    productId: IdSchema,
    limit: z.number().int().min(1).max(100),
    cursor: z.string().max(1200).optional(),
    fromDate: z.iso.date().optional(),
    toDate: z.iso.date().optional(),
  })
  .refine((v) => !v.fromDate || !v.toDate || v.fromDate <= v.toDate, {
    message: 'El rango de fechas no es válido.',
  });
```


## supplier-accounts

[SupplierPaymentMethodSchema](../../src/shared/supplier-accounts.ts#L5)
```ts
export const SupplierPaymentMethodSchema = z.enum(['CASH', 'DEBIT', 'CREDIT', 'TRANSFER', 'OTHER']);
```


[SupplierPaymentInputSchema](../../src/shared/supplier-accounts.ts#L7)
```ts
export const SupplierPaymentInputSchema = z
  .strictObject({
    operationKey: IdSchema,
    supplierId: IdSchema,
    amountCents: z.number().int().min(1).max(MAX_MONEY),
    businessDate: z.iso.date(),
    method: SupplierPaymentMethodSchema,
    fundAccountId: IdSchema.optional(),
    shiftId: IdSchema.nullable().optional(),
    note: z.string().trim().min(1).max(240).nullable().optional(),
    allocations: z
      .array(
        z.strictObject({
          purchaseId: IdSchema,
          amountCents: z.number().int().min(1).max(MAX_MONEY),
          expectedBalanceCents: z.number().int().min(1).max(MAX_MONEY).optional(),
        }),
      )
      .max(100)
      .optional(),
  })
  .superRefine((value, context) => {
    if (value.method === 'CASH' && !value.shiftId)
      context.addIssue({
        code: 'custom',
        path: ['shiftId'],
        message: 'Elegí una caja abierta para el pago en efectivo.',
      });
    if (value.method !== 'CASH' && value.shiftId)
      context.addIssue({
        code: 'custom',
        path: ['shiftId'],
        message: 'La caja sólo corresponde a pagos en efectivo.',
      });
  });
```


## supplier-invoices

[LinkedSupplierReceiptSchema](../../src/shared/supplier-invoices.ts#L4)
```ts
export const LinkedSupplierReceiptSchema = PurchaseReceiveSchema.safeExtend({
  allocations: z
    .array(
      z.strictObject({
        lineId: z.string().min(1),
        invoiceLineId: z.string().min(1),
        quantityBase: z.number().int().positive().max(1_000_000_000),
        amountCents: z.number().int().nonnegative().max(9_999_999_999),
      }),
    )
    .min(1)
    .max(100),
});
```


[signedMoney](../../src/shared/supplier-invoices.ts#L18)
```ts
const signedMoney = z.number().int().min(-9_999_999_999).max(9_999_999_999);
```


[SupplierInvoicePeriodAdjustmentSchema](../../src/shared/supplier-invoices.ts#L19)
```ts
export const SupplierInvoicePeriodAdjustmentSchema = z.strictObject({
  operationKey: z.uuid(),
  invoiceLineId: z.string().min(1),
  businessDate: z.iso.date(),
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierInvoiceInventoryGroupSchema](../../src/shared/supplier-invoices.ts#L25)
```ts
export const SupplierInvoiceInventoryGroupSchema = z.strictObject({
  operationKey: z.uuid(),
  productId: z.string().min(1),
  lines: z
    .array(
      z.strictObject({ invoiceLineId: z.string().min(1), expectedDifferenceCents: signedMoney }),
    )
    .min(1)
    .max(100),
  expectedStockRevision: z.number().int().nonnegative(),
  expectedCostRevision: z.number().int().nonnegative(),
  confirmedInventoryValueCents: z.number().int().min(0).max(9_999_999_999),
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierInvoiceInventoryValuationSchema](../../src/shared/supplier-invoices.ts#L39)
```ts
export const SupplierInvoiceInventoryValuationSchema = z.strictObject({
  operationKey: z.uuid(),
  invoiceLineId: z.string().min(1),
  expectedDifferenceCents: signedMoney,
  expectedStockRevision: z.number().int().nonnegative(),
  expectedCostRevision: z.number().int().nonnegative(),
  confirmedInventoryValueCents: z.number().int().min(0).max(9_999_999_999),
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierInvoiceCostReviewSchema](../../src/shared/supplier-invoices.ts#L48)
```ts
export const SupplierInvoiceCostReviewSchema = z.strictObject({
  operationKey: z.uuid(),
  invoiceLineId: z.string().min(1),
  expectedDifferenceCents: signedMoney,
  inventoryCents: signedMoney,
  periodCents: signedMoney,
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierInvoiceCreateSchema](../../src/shared/supplier-invoices.ts#L57)
```ts
export const SupplierInvoiceCreateSchema = z.strictObject({
  operationKey: z.uuid(),
  supplierId: z.string().min(1),
  businessDate: z.iso.date(),
  dueOn: z.iso.date().nullable().optional(),
  externalType: z.string().trim().min(1).max(20),
  externalNumber: z.string().trim().min(1).max(100),
  amountCents: z.number().int().min(1).max(9_999_999_999),
  lines: z
    .array(
      z.strictObject({
        productId: z.string().min(1).nullable(),
        quantityBase: z.number().int().positive().max(1_000_000_000),
        amountCents: z.number().int().nonnegative().max(9_999_999_999),
        receipts: z
          .array(
            z.strictObject({
              receiptLineId: z.string().min(1),
              quantityBase: z.number().int().positive().max(1_000_000_000),
              amountCents: z.number().int().nonnegative().max(9_999_999_999),
            }),
          )
          .max(100)
          .optional(),
      }),
    )
    .min(1)
    .max(100)
    .optional(),
});
```


[SupplierInvoiceMatchSchema](../../src/shared/supplier-invoices.ts#L89)
```ts
export const SupplierInvoiceMatchSchema = z.strictObject({
  operationKey: z.uuid(),
  allocations: z
    .array(
      z.strictObject({
        invoiceLineId: z.string().min(1),
        receiptLineId: z.string().min(1),
        quantityBase: z.number().int().positive().max(1_000_000_000),
        amountCents: z.number().int().nonnegative().max(9_999_999_999),
      }),
    )
    .min(1)
    .max(100),
});
```


## supplier-returns

[SupplierReturnDraftSchema](../../src/shared/supplier-returns.ts#L3)
```ts
export const SupplierReturnDraftSchema = z
  .object({
    operationKey: z.string().min(1).max(120),
    supplierId: z.string().min(1),
    reason: z.string().trim().min(3).max(240),
    lines: z
      .array(
        z
          .object({
            purchaseItemId: z.string().min(1),
            lotId: z.string().min(1).optional(),
            quantityBase: z.number().int().positive().max(1_000_000_000),
          })
          .strict(),
      )
      .min(1)
      .max(100),
  })
  .strict();
```


[SupplierReturnCancelSchema](../../src/shared/supplier-returns.ts#L23)
```ts
export const SupplierReturnCancelSchema = z.strictObject({
  returnId: z.string().min(1),
  expectedRevision: z.number().int().positive(),
  operationKey: z.string().min(1).max(120),
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierReturnSendSchema](../../src/shared/supplier-returns.ts#L30)
```ts
export const SupplierReturnSendSchema = z.strictObject({
  returnId: z.string().min(1),
  locationId: z.string().min(1),
  expectedRevision: z.number().int().positive(),
  operationKey: z.string().min(1).max(120),
});
```


[SupplierReturnNonfinancialSchema](../../src/shared/supplier-returns.ts#L37)
```ts
export const SupplierReturnNonfinancialSchema = z.strictObject({
  returnLineId: z.string().min(1),
  operationKey: z.string().min(1).max(120),
  kind: z.enum(['REJECTED', 'LOSS']),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierReturnPhysicalSchema](../../src/shared/supplier-returns.ts#L45)
```ts
export const SupplierReturnPhysicalSchema = z.strictObject({
  returnLineId: z.uuid(),
  operationKey: z.uuid(),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierReturnCreditSchema](../../src/shared/supplier-returns.ts#L52)
```ts
export const SupplierReturnCreditSchema = z.strictObject({
  returnLineId: z.string().min(1),
  invoiceId: z.string().min(1),
  operationKey: z.string().min(1).max(120),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  amountCents: z.number().int().positive().max(9_999_999_999),
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierReturnReplacementSchema](../../src/shared/supplier-returns.ts#L61)
```ts
export const SupplierReturnReplacementSchema = z.strictObject({
  returnLineId: z.string().min(1),
  replacementItemId: z.string().min(1),
  operationKey: z.string().min(1).max(120),
  quantityBase: z.number().int().positive().max(1_000_000_000),
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierReturnListSchema](../../src/shared/supplier-returns.ts#L69)
```ts
export const SupplierReturnListSchema = z.strictObject({
  supplierId: z.uuid(),
  status: z.enum(['DRAFT', 'SENT', 'CLOSED', 'CANCELLED']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().min(1).max(2000).optional(),
});
```


[SupplierReturnDetailSchema](../../src/shared/supplier-returns.ts#L76)
```ts
export const SupplierReturnDetailSchema = z.strictObject({ returnId: z.uuid() });
```


[SupplierReturnCreditBalanceSchema](../../src/shared/supplier-returns.ts#L78)
```ts
export const SupplierReturnCreditBalanceSchema = SupplierReturnCreditSchema.omit({
  invoiceId: true,
});
```


[SupplierReturnCreditApplySchema](../../src/shared/supplier-returns.ts#L81)
```ts
export const SupplierReturnCreditApplySchema = z.strictObject({
  creditId: z.uuid(),
  invoiceId: z.uuid(),
  amountCents: z.number().int().positive().max(9_999_999_999),
  operationKey: z.uuid(),
});
```


[SupplierReturnCreditReverseSchema](../../src/shared/supplier-returns.ts#L87)
```ts
export const SupplierReturnCreditReverseSchema = z.strictObject({
  applicationId: z.uuid(),
  operationKey: z.uuid(),
  reason: z.string().trim().min(3).max(240),
});
```


[SupplierReturnCreditHistorySchema](../../src/shared/supplier-returns.ts#L92)
```ts
export const SupplierReturnCreditHistorySchema = z.strictObject({
  creditId: z.uuid(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().max(1000).optional(),
});
```


## web

[SelectTerminalSchema](../../src/shared/web.ts#L4)
```ts
export const SelectTerminalSchema = z.strictObject({ terminalId: z.uuid() });
```


[WeightCalculatorSchema](../../src/shared/web.ts#L5)
```ts
export const WeightCalculatorSchema = z.strictObject({
  productId: z.uuid(),
  weight: z.string().min(1).max(32),
  unit: z.enum(['GRAM', 'KG']),
});
```


[BackupIdSchema](../../src/shared/web.ts#L10)
```ts
export const BackupIdSchema = z.strictObject({ id: z.uuid() });
```


[RestoreBackupSchema](../../src/shared/web.ts#L11)
```ts
export const RestoreBackupSchema = z.strictObject({
  previewToken: z.string().max(200),
  currentPassword: z.string().min(1).max(128),
});
```
