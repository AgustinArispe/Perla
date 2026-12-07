# Tipos y estructuras compartidas

[Índice técnico](README.md) · Referencia generada · SQLite 64

## auth

[Role](../../src/shared/auth.ts#L3)
```ts
export type Role = z.infer<typeof RoleSchema>;
```


[BootstrapInput](../../src/shared/auth.ts#L58)
```ts
export type BootstrapInput = z.infer<typeof BootstrapSchema>;
```


[LoginInput](../../src/shared/auth.ts#L59)
```ts
export type LoginInput = z.infer<typeof LoginSchema>;
```


[UserSaveInput](../../src/shared/auth.ts#L60)
```ts
export type UserSaveInput = z.infer<typeof UserSaveSchema>;
```


[ChangePasswordInput](../../src/shared/auth.ts#L61)
```ts
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
```


[UnlockUserInput](../../src/shared/auth.ts#L62)
```ts
export type UnlockUserInput = z.infer<typeof UnlockUserSchema>;
```


[User](../../src/shared/auth.ts#L63)
```ts
export interface User {
  businessUnitId?: string | null;
  locationIds?: string[];
  id: string;
  username: string;
  name: string;
  role: Role;
  active: boolean;
  revision: number;
  createdAt: string;
  updatedAt: string;
}
```


[AuthStatus](../../src/shared/auth.ts#L75)
```ts
export interface AuthStatus {
  initialized: boolean;
  user: User | null;
}
```


## business-units

[BusinessUnit](../../src/shared/business-units.ts#L4)
```ts
export interface BusinessUnit {
  id: string;
  name: string;
  secondary: boolean;
  revision: number;
}
```


[BusinessUnitStatus](../../src/shared/business-units.ts#L10)
```ts
export interface BusinessUnitStatus {
  enabled: boolean;
  current: BusinessUnit;
  units: BusinessUnit[];
  hasSecondaryHistory: boolean;
}
```


[BusinessUnitRename](../../src/shared/business-units.ts#L21)
```ts
export type BusinessUnitRename = z.infer<typeof BusinessUnitRenameSchema>;
```


## catalog

[ProductInput](../../src/shared/catalog.ts#L34)
```ts
export type ProductInput = z.infer<typeof ProductInputSchema>;
```


[ProductSaveInput](../../src/shared/catalog.ts#L35)
```ts
export type ProductSaveInput = z.infer<typeof ProductSaveSchema>;
```


[Product](../../src/shared/catalog.ts#L36)
```ts
export interface Product extends ProductInput {
  id: string;
  internalBarcode?: string | null;
  revision: number;
  stockInitialized: boolean;
  createdAt: string;
  updatedAt: string;
}
```


[ProductLabel](../../src/shared/catalog.ts#L45)
```ts
export interface ProductLabel {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  status: z.infer<typeof LabelStatusSchema>;
  createdAt: string;
  printedAt: string | null;
}
```


[ProductLabelPage](../../src/shared/catalog.ts#L54)
```ts
export interface ProductLabelPage {
  items: ProductLabel[];
  total: number;
}
```


[TaxonomyItem](../../src/shared/catalog.ts#L69)
```ts
export type TaxonomyItem = z.infer<typeof TaxonomyItemSchema>;
```


[ProductTaxonomy](../../src/shared/catalog.ts#L70)
```ts
export interface ProductTaxonomy {
  categories: TaxonomyItem[];
  brands: TaxonomyItem[];
}
```


[TaxonomySaveInput](../../src/shared/catalog.ts#L84)
```ts
export type TaxonomySaveInput = z.infer<typeof TaxonomySaveSchema>;
```


[ProductSearchInput](../../src/shared/catalog.ts#L95)
```ts
export type ProductSearchInput = z.input<typeof ProductSearchSchema>;
```


[SetActiveInput](../../src/shared/catalog.ts#L101)
```ts
export type SetActiveInput = z.infer<typeof SetActiveSchema>;
```


[ProductPage](../../src/shared/catalog.ts#L102)
```ts
export interface ProductPage {
  items: Product[];
  total: number;
  nextCursor: string | null;
}
```


[ImportPreview](../../src/shared/catalog.ts#L107)
```ts
export interface ImportPreview {
  previewToken: string;
  sourceName: string;
  sourceHash: string;
  rowCount: number;
  newCount: number;
  updateCount: number;
  priceChanges: number;
  stockOpenings: number;
  errors: { row: number; message: string }[];
  rows: {
    row: number;
    sku: string;
    name: string;
    barcode: string | null;
    priceCents: number;
    previousPriceCents: number | null;
    countedBase: number | null;
    unit: 'UNIT' | 'KG';
    action: 'CREATE' | 'UPDATE';
  }[];
  alreadyApplied: boolean;
}
```


[ApplyImportInput](../../src/shared/catalog.ts#L136)
```ts
export type ApplyImportInput = z.infer<typeof ApplyImportSchema>;
```


[ImportResult](../../src/shared/catalog.ts#L137)
```ts
export interface ImportResult {
  batchId: string;
  rowsApplied: number;
  alreadyApplied: boolean;
}
```


[SaveDraftInput](../../src/shared/catalog.ts#L178)
```ts
export type SaveDraftInput = z.infer<typeof SaveDraftSchema>;
```


[DraftRecord](../../src/shared/catalog.ts#L179)
```ts
export interface DraftRecord {
  body: z.infer<typeof DraftBodySchema>;
  revision: number;
  updatedAt: string;
}
```


## commercial-control

[CommercialFilter](../../src/shared/commercial-control.ts#L13)
```ts
export type CommercialFilter = z.infer<typeof CommercialFilterSchema>;
```


[CommercialItem](../../src/shared/commercial-control.ts#L42)
```ts
export interface CommercialItem {
  productId: string;
  name: string;
  unit: 'KG' | 'UNIT';
  priceCents: number;
  priceVersion: number;
  quantityBase: number;
  costCents: number | null;
  stockValueCents: number | null;
  costRevision: number | null;
  costOrigin: string | null;
  costEffectiveAt: string | null;
  marginBasisPoints: number | null;
  markupBasisPoints: number | null;
  lastSale: string | null;
  movementState: 'NEVER_SOLD' | 'NO_RECENT_SALES' | 'INSUFFICIENT_HISTORY';
  lastPriceChange: string | null;
  lastReview: string | null;
  reasons: string[];
}
```


[CommercialPage](../../src/shared/commercial-control.ts#L62)
```ts
export interface CommercialPage {
  items: CommercialItem[];
  total: number;
  page: number;
  limit: number;
  settings: { marginBasisPoints: number; staleDays: number; revision: number };
}
```


[WeeklySummary](../../src/shared/commercial-control.ts#L69)
```ts
export interface WeeklySummary {
  id: string;
  version: number;
  weekStart: string;
  from: string;
  to: string;
  partial: boolean;
  source: 'LIVE' | 'SNAPSHOT';
  generatedAt: string;
  totals: ReportTotals;
  profitability: {
    coverageBasis?: 'ABSOLUTE_MOVEMENT_NET';
    knownCostCents: number;
    coveredNetCents: number;
    grossMarginCents: number;
    coverageBasisPoints: number;
    missingLineCount: number;
  };
  previous: ReportTotals;
  changeBasisPoints: number | null;
  pending: { productId: string; name: string; quantityBase: number; unit: 'KG' | 'UNIT' }[];
}
```


[ControlSheet](../../src/shared/commercial-control.ts#L91)
```ts
export interface ControlSheet {
  name: string;
  columns: string[];
  rows: (string | number | null)[][];
}
```


[ControlExport](../../src/shared/commercial-control.ts#L96)
```ts
export interface ControlExport {
  filename: string;
  sheets: ControlSheet[];
}
```


## contracts

[SystemStatus](../../src/shared/contracts.ts#L101)
```ts
export type SystemStatus = z.infer<typeof SystemStatusSchema>;
```


[Result](../../src/shared/contracts.ts#L122)
```ts
export type Result<T> =
  { ok: true; value: T } | { ok: false; error: z.infer<typeof AppErrorSchema> };
```


[BochaApi](../../src/shared/contracts.ts#L128)
```ts
export interface BochaApi {
  businessUnits: {
    status(): Promise<Result<BusinessUnitStatus>>;
    rename(input: BusinessUnitRename): Promise<Result<BusinessUnitStatus>>;
  };
  dashboard: {
    monthly(month: string): Promise<Result<MonthlyReport>>;
    compare(input: ComparisonRequest): Promise<Result<PeriodComparison>>;
  };
  notifications: {
    list(): Promise<Result<NotificationInbox>>;
    markRead(input: NotificationMarkRead): Promise<Result<NotificationInbox>>;
  };
  auth: {
    status(): Promise<Result<AuthStatus>>;
    bootstrap(input: BootstrapInput): Promise<Result<User>>;
    login(input: LoginInput): Promise<Result<User>>;
    logout(): Promise<Result<null>>;
    changePassword(input: ChangePasswordInput): Promise<Result<null>>;
    unlockUser(input: UnlockUserInput): Promise<Result<null>>;
  };
  users: {
    list(): Promise<Result<User[]>>;
    save(input: UserSaveInput): Promise<Result<User>>;
    unlockUser(input: UnlockUserInput): Promise<Result<null>>;
  };
  sales: {
    quote(input: DraftRecord['body'] & { customerId?: string }): Promise<Result<SaleQuote>>;
    complete(input: CheckoutInput): Promise<Result<SaleDetail>>;
    findByCheckoutKey(checkoutKey: string): Promise<Result<SaleDetail | null>>;
    detail(saleId: string): Promise<Result<SaleDetail>>;
    list(input: SalesSearchInput): Promise<Result<SalePage>>;
    previewVoid(saleId: string): Promise<Result<VoidPreview>>;
    void(input: VoidInput): Promise<Result<SaleDetail>>;
    previewReturn(saleId: string): Promise<Result<ReturnPreview>>;
    returnSale(input: ReturnConfirmInput): Promise<Result<SaleReturnDetail>>;
    returns(saleId: string): Promise<Result<SaleReturnDetail[]>>;
  };
  system: {
    health(): Promise<Result<SystemStatus>>;
    reconnect(): Promise<Result<SystemStatus>>;
  };
  products: {
    get(productId: string): Promise<Result<Product>>;
    search(input: ProductSearchInput): Promise<Result<ProductPage>>;
    save(input: ProductSaveInput): Promise<Result<Product>>;
    setActive(input: SetActiveInput): Promise<Result<Product>>;
    taxonomy(input: { includeInactive?: boolean }): Promise<Result<ProductTaxonomy>>;
    saveCategory(input: TaxonomySaveInput): Promise<Result<TaxonomyItem>>;
    saveBrand(input: TaxonomySaveInput): Promise<Result<TaxonomyItem>>;
    findByBarcode(barcode: string): Promise<Result<Product>>;
    proposeInternalBarcode(): Promise<Result<{ barcode: string }>>;
    labels(input: { status?: 'PENDING' | 'PRINTED' }): Promise<Result<ProductLabelPage>>;
    createLabel(input: { productId: string }): Promise<Result<ProductLabel>>;
    markLabelPrinted(input: { labelId: string }): Promise<Result<ProductLabel>>;
    previewImport(): Promise<Result<ImportPreview | null>>;
    applyImport(input: ApplyImportInput): Promise<Result<ImportResult>>;
  };
  pricing: {
    preview(input: PricePreviewInput): Promise<Result<PricePreview>>;
    confirm(input: PriceConfirmInput): Promise<Result<PriceChangeBatch>>;
  };
  promotions: {
    list(): Promise<Result<Promotion[]>>;
    get(promotionId: string): Promise<Result<Promotion>>;
    save(input: PromotionSaveInput): Promise<Result<Promotion>>;
  };
  checkout: {
    cancelDraft(expectedRevision: number): Promise<Result<null>>;
    getDraft(): Promise<Result<DraftRecord | null>>;
    saveDraft(input: SaveDraftInput): Promise<Result<DraftRecord>>;
  };
  stock: {
    operation(operationKey: string): Promise<Result<StockBalance | null>>;
    get(productId: string): Promise<Result<StockBalance>>;
    search(input: StockSearchInput): Promise<Result<StockPage>>;
    opening(input: StockCountInput): Promise<Result<StockBalance>>;
    count(input: StockCountInput): Promise<Result<StockBalance>>;
    record(input: StockRecordInput): Promise<Result<StockBalance>>;
    listLow(input: { limit: number; cursor?: string }): Promise<Result<StockPage>>;
    movements(input: StockMovementsInput): Promise<Result<MovementPage>>;
  };
  lots: {
    status(productId: string): Promise<Result<LotProductStatus>>;
    trace(
      input: import('./lots').LotTraceInput,
    ): Promise<Result<{ items: import('./lots').LotTraceEntry[]; nextCursor: string | null }>>;
    enable(productId: string): Promise<Result<LotProductStatus>>;
    reconcile(input: LotReconcileInput): Promise<Result<LotProductStatus>>;
    setBlocked(input: LotSetBlockedInput): Promise<Result<InventoryLot>>;
  };
  preparedOrders: {
    create(
      input: import('./prepared-orders').PreparedOrderCreate,
    ): Promise<Result<import('./prepared-orders').PreparedOrder>>;
    list(
      input: import('./prepared-orders').PreparedOrderList,
    ): Promise<Result<{ items: import('./prepared-orders').PreparedOrder[]; total: number }>>;
    byNumber(number: number): Promise<Result<import('./prepared-orders').PreparedOrder>>;
    cancel(
      input: import('./prepared-orders').PreparedOrderCancel,
    ): Promise<Result<import('./prepared-orders').PreparedOrder>>;
  };
  deliveryNotes: {
    list(input: {
      search?: string;
      kind?: import('./delivery-notes').DeliveryNoteKind;
      status?: 'ISSUED' | 'DELIVERED' | 'CANCELLED' | 'TO_CONFIRM' | 'TO_INVOICE' | 'INVOICED' | 'INTERNAL';
      limit?: number;
      offset?: number;
    }): Promise<Result<import('./delivery-notes').DeliveryNotePage>>;
    sources(input: {
      kind: import('./delivery-notes').DeliveryNoteKind;
      offset?: number;
      number?: number;
    }): Promise<Result<import('./delivery-notes').DeliveryNoteSource[]>>;
    detail(noteId: string): Promise<Result<import('./delivery-notes').DeliveryNote>>;
    create(
      input: import('./delivery-notes').DeliveryNoteCreate,
    ): Promise<Result<import('./delivery-notes').DeliveryNote>>;
    deliver(
      input: import('./delivery-notes').DeliveryNoteAction,
    ): Promise<Result<import('./delivery-notes').DeliveryNote>>;
    cancel(
      input: import('./delivery-notes').DeliveryNoteAction,
    ): Promise<Result<import('./delivery-notes').DeliveryNote>>;
  };
  receipts: {
    create(input: ReceiptCreateInput): Promise<Result<SaleReceipt>>;
    list(input: { status?: 'PENDING' | 'PRINTED' }): Promise<Result<ReceiptPage>>;
    markPrinted(input: { receiptId: string }): Promise<Result<SaleReceipt>>;
  };
  suppliers: {
    get(supplierId: string): Promise<Result<Supplier>>;
    search(input: SupplierSearchInput): Promise<Result<SupplierPage>>;
    save(input: SupplierSaveInput): Promise<Result<Supplier>>;
    setActive(input: SupplierSetActiveInput): Promise<Result<Supplier>>;
  };
  supplierAccounts: {
    detail(supplierId: string): Promise<Result<SupplierAccount>>;
    pay(input: SupplierPaymentInput): Promise<Result<SupplierPayment>>;
  };
  customers: {
    get(customerId: string): Promise<Result<Customer>>;
    search(input: {
      query?: string;
      activeOnly?: boolean;
      limit?: number;
    }): Promise<Result<CustomerPage>>;
    save(input: CustomerSaveInput): Promise<Result<Customer>>;
    setActive(input: {
      customerId: string;
      expectedRevision: number;
      active: boolean;
    }): Promise<Result<Customer>>;
    setCredit(input: {
      customerId: string;
      expectedRevision: number;
      creditEnabled: boolean;
      creditLimitCents: number;
    }): Promise<Result<Customer>>;
  };
  customerAccounts: {
    register(input:{filter?:string;view:"pending"|"receipts";query:string;offset:number}):Promise<Result<import("./customers").CollectionRow[]>>;
    detail(customerId: string): Promise<Result<CustomerAccount>>;
    collect(input: CustomerCollectionInput): Promise<Result<CustomerCollection>>;
  };
  locations: {
    inventory(input: {
      locationId: string;
      query?: string;
      limit?: number;
      offset?: number;
    }): Promise<Result<import('./locations').LocationInventory>>;
    list(): Promise<Result<Location[]>>;
    save(input: LocationSaveInput): Promise<Result<Location>>;
    assignTerminal(input: { terminalId: string; locationId: string }): Promise<Result<Location>>;
    summary(month: string): Promise<Result<LocationSummary>>;
  };
  transfers: {
    requests(): Promise<Result<import('./locations').StockTransferRequest[]>>;
    request(
      input: Omit<TransferDispatchInput, 'requestId'>,
    ): Promise<Result<import('./locations').StockTransferRequest>>;
    closeRequest(input: {
      requestId: string;
      reason: string;
    }): Promise<Result<import('./locations').StockTransferRequest>>;
    list(input: {
      status?: 'ALL' | 'IN_TRANSIT' | 'RECEIVED' | 'CANCELLED';
      limit?: number;
    }): Promise<Result<StockTransfer[]>>;
    detail(transferId: string): Promise<Result<StockTransfer>>;
    dispatch(input: TransferDispatchInput): Promise<Result<StockTransfer>>;
    receive(input: TransferReceiveInput): Promise<Result<StockTransfer>>;
    cancel(input: TransferCancelInput): Promise<Result<StockTransfer>>;
  };
  purchases: {
    getDraft(): Promise<Result<PurchaseDraftRecord | null>>;
    saveDraft(input: PurchaseDraftSaveInput): Promise<Result<PurchaseDraftRecord>>;
    cancelDraft(expectedRevision: number): Promise<Result<null>>;
    receive(input: PurchaseReceiveInput): Promise<Result<PurchaseDetail>>;
    findByReceiptKey(receiptKey: string): Promise<Result<PurchaseDetail | null>>;
    detail(purchaseId: string): Promise<Result<PurchaseDetail>>;
    list(input: PurchaseSearchInput): Promise<Result<PurchasePage>>;
    previewVoid(purchaseId: string): Promise<Result<PurchaseVoidPreview>>;
    void(input: PurchaseVoidInput): Promise<Result<PurchaseDetail>>;
    lastCost(productId: string): Promise<
      Result<{
        productId: string;
        unitCostCents: number;
        purchaseId: string;
        receivedAt: string;
      } | null>
    >;
  };
  costs: {
    get(productId: string): Promise<Result<ProductCost | null>>;
    setReference(input: CostReferenceInput): Promise<Result<ProductCost>>;
  };
}
```


## control

[ControlRequest](../../src/shared/control.ts#L15)
```ts
export type ControlRequest = z.infer<typeof ControlRequestSchema>;
```


[SavedViewModule](../../src/shared/control.ts#L20)
```ts
export type SavedViewModule = ExcelDataset | 'commercial' | 'agenda';
```


[SavedView](../../src/shared/control.ts#L63)
```ts
export interface SavedView<T = ExcelFilters> {
  id: string;
  module: SavedViewModule;
  name: string;
  filters: T;
  dates: 'FIXED' | 'WEEK' | 'MONTH';
  revision: number;
}
```


[ControlPending](../../src/shared/control.ts#L71)
```ts
export interface ControlPending {
  key: string;
  title: string;
  total: number;
  area: string;
  action: string;
  sample: { id: string; name: string; detail: string; locationId?: string }[];
}
```


[ControlHome](../../src/shared/control.ts#L79)
```ts
export interface ControlHome {
  preparedOrders?: { enabled: boolean; total: number };
  groups: ControlPending[];
  generatedAt: string;
  overview: null | {
    businessDate: string;
    weekFrom: string;
    today: import('./reports').ReportTotals;
    week: import('./reports').ReportTotals;
    lastSaleDate: string | null;
  };
  registers: { id: string; name: string; operator: string | null; openedAt: string | null }[];
  accounts: null | {
    receivableCents: number;
    payableCents: number;
    overdueReceivableCents: number;
    overduePayableCents: number;
  };
}
```


## costs

[CostReferenceInput](../../src/shared/costs.ts#L10)
```ts
export type CostReferenceInput = z.infer<typeof CostReferenceSchema>;
```


[ProductCost](../../src/shared/costs.ts#L11)
```ts
export interface ProductCost {
  productId: string;
  method: 'WEIGHTED_AVERAGE' | 'REFERENCE';
  rateMicrosPerBase: number;
  unitCostCents: number;
  coveredQuantityBase: number;
  revision: number;
  effectiveAt: string;
  actorUserId: string;
  actorName: string;
}
```


## customers

[CustomerSaveInput](../../src/shared/customers.ts#L77)
```ts
export type CustomerSaveInput = z.infer<typeof CustomerSaveSchema>;
```


[CustomerCollectionInput](../../src/shared/customers.ts#L78)
```ts
export type CustomerCollectionInput = z.infer<typeof CustomerCollectionInputSchema>;
```


[Customer](../../src/shared/customers.ts#L79)
```ts
export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
  active: boolean;
  creditEnabled: boolean;
  creditLimitCents: number;
  balanceCents: number;
  availableCents: number;
  revision: number;
  createdAt: string;
  updatedAt: string;
}
```


[CustomerPage](../../src/shared/customers.ts#L94)
```ts
export interface CustomerPage {
  items: Customer[];
  total: number;
  nextCursor?: string | null;
}
```


[CustomerCollection](../../src/shared/customers.ts#L99)
```ts
export interface CustomerCollection {
  number?:number;
  id: string;
  customerId: string;
  businessDate: string;
  method: z.infer<typeof CustomerCollectionMethodSchema>;
  amountCents: number;
  note: string | null;
  actorName: string;
  shiftId: string | null;
  createdAt: string;
  allocations: { saleId: string; saleNumber: number; amountCents: number }[];
  openingAllocations: { openingId: string; amountCents: number }[];
}
```


[CustomerAccount](../../src/shared/customers.ts#L113)
```ts
export interface CustomerAccount {
  customer: Customer;
  balanceCents: number;
  availableCents: number;
  creditCents: number;
  receivables: {
    document?:string;
    saleId: string;
    saleNumber: number;
    businessDate: string;
    originalCents: number;
    balanceCents: number;
    status: 'OPEN' | 'PAID' | 'VOIDED';
  }[];
  openingReceivables: { id: string; businessDate: string; originalCents: number; balanceCents: number; dueOn: string | null }[];
  openingCredits?: { id: string; businessDate: string; originalCents: number; balanceCents: number }[];
  collections: CustomerCollection[];
  credits: {
    id: string;
    saleId: string;
    saleNumber: number;
    amountCents: number;
    reason: string;
    createdAt: string;
  }[];
}
```


[CollectionRow](../../src/shared/customers.ts#L140)
```ts
export interface CollectionRow {id:string;customerId:string;customer:string;date:string;document:string;original:number;balance:number;due:string|null}
```


## delivery-notes

[DeliveryNoteKind](../../src/shared/delivery-notes.ts#L4)
```ts
export type DeliveryNoteKind = z.infer<typeof DeliveryNoteKindSchema>;
```


[DeliveryNoteCreate](../../src/shared/delivery-notes.ts#L42)
```ts
export type DeliveryNoteCreate = z.infer<typeof DeliveryNoteCreateSchema>;
```


[DeliveryNoteAction](../../src/shared/delivery-notes.ts#L43)
```ts
export type DeliveryNoteAction = z.infer<typeof DeliveryNoteActionSchema>;
```


[DeliveryNoteSource](../../src/shared/delivery-notes.ts#L44)
```ts
export interface DeliveryNoteSource {
  preview?: Pick<DeliveryNoteSnapshot, 'origin' | 'destination' | 'items'>;
  id: string;
  number: number;
  date: string;
  recipient: string;
  status: string;
}
```


[DeliveryNoteSnapshot](../../src/shared/delivery-notes.ts#L52)
```ts
export interface DeliveryNoteSnapshot {
  businessName: string;
  sourceNumber: number;
  sourceDate: string;
  sourceStatus: string;
  origin: string;
  destination: string;
  recipient: string;
  address: string;
  reference: string;
  note: string;
  items: {
    lots?:{code:string;quantity:number}[];
    sourceItemId: string;
    productId: string;
    sku: string;
    name: string;
    unit: 'UNIT' | 'KG';
    quantityBase: number;
  }[];
}
```


[RelatedDocument](../../src/shared/delivery-notes.ts#L73)
```ts
export interface RelatedDocument {
  id: string;
  kind: 'COT' | 'ORC' | 'PED';
  reference: string;
  createdAt: string;
  orderReference: string | null;
  lines: { name: string; unit: 'UNIT' | 'KG'; quantity: number; price: number | null }[];
}
```


[DeliveryNote](../../src/shared/delivery-notes.ts#L81)
```ts
export interface DeliveryNote {
  internal?:import('./order-sources').InternalNote[];
  invoices?:{id:string;point:number;number:number|null;environment:string;state:string}[];
  relatedDocuments?: RelatedDocument[];
  id: string;
  number: number;
  kind: DeliveryNoteKind;
  sourceId: string;
  supersedesNumber: number | null;
  status: 'ISSUED' | 'DELIVERED' | 'CANCELLED';
  sourceStatus: string;
  revision: number;
  createdAt: string;
  actorName: string;
  deliveredAt: string | null;
  deliveredBy: string | null;
  deliveryReason: string | null;
  cancelledAt: string | null;
  cancelledBy: string | null;
  cancelReason: string | null;
  snapshot: DeliveryNoteSnapshot;
}
```


[DeliveryNotePage](../../src/shared/delivery-notes.ts#L103)
```ts
export interface DeliveryNotePage {
  items: DeliveryNote[];
  total: number;
}
```


## errors

[AppError](../../src/shared/errors.ts#L4)
```ts
export type AppError = z.infer<typeof AppErrorSchema>;
```


## excel

[ExcelDataset](../../src/shared/excel.ts#L31)
```ts
export type ExcelDataset = keyof typeof excelTitles;
```


[ExcelFilters](../../src/shared/excel.ts#L128)
```ts
export type ExcelFilters = z.infer<typeof ExcelFiltersSchema>;
```


[ExcelPreview](../../src/shared/excel.ts#L144)
```ts
export interface ExcelPreview {
  sheets: { name: string; total: number }[];
  sheet: number;
  columns: string[];
  items: { key: string; cells: string[] }[];
  total: number;
  suggestedSelection: string[];
}
```


## expenses

[ExpensePost](../../src/shared/expenses.ts#L76)
```ts
export type ExpensePost = z.infer<typeof ExpensePostSchema>;
```


[ExpenseReverse](../../src/shared/expenses.ts#L77)
```ts
export type ExpenseReverse = z.infer<typeof ExpenseReverseSchema>;
```


[ExpensePay](../../src/shared/expenses.ts#L78)
```ts
export type ExpensePay = z.infer<typeof ExpensePaySchema>;
```


[Expense](../../src/shared/expenses.ts#L79)
```ts
export interface Expense {
  id: string;
  businessDate: string;
  category: string;
  description: string;
  amountCents: number;
  balanceCents: number;
  partyId: string | null;
  reference: string | null;
  status: 'POSTED' | 'REVERSED';
  revision: number;
  actorName: string;
  createdAt: string;
  reversedAt: string | null;
  reverseReason: string | null;
}
```


## features

[FeatureKey](../../src/shared/features.ts#L41)
```ts
export type FeatureKey = z.infer<typeof FeatureKeySchema>;
```


[FeatureState](../../src/shared/features.ts#L55)
```ts
export type FeatureState = z.infer<typeof FeatureStateSchema>;
```


[FeatureFlags](../../src/shared/features.ts#L95)
```ts
export type FeatureFlags = z.infer<typeof FeatureFlagsSchema>;
```


[FeatureStatus](../../src/shared/features.ts#L104)
```ts
export type FeatureStatus = z.infer<typeof FeatureStatusSchema>;
```


[FeatureSelection](../../src/shared/features.ts#L130)
```ts
export type FeatureSelection = z.infer<typeof FeatureSelectionSchema>;
```


[FeatureChangeInput](../../src/shared/features.ts#L147)
```ts
export type FeatureChangeInput = z.infer<typeof FeatureChangeInputSchema>;
```


## fiscal

[Profile](../../src/shared/fiscal.ts#L24)
```ts
export type Profile = z.infer<typeof profileSchema>;
```


[Receiver](../../src/shared/fiscal.ts#L40)
```ts
export type Receiver = z.infer<typeof receiverSchema>;
```


[SourceLine](../../src/shared/fiscal.ts#L42)
```ts
export type SourceLine = {
  vatRateId?: number | null;
  id: string;
  name: string;
  unit: string;
  quantity: number;
  price: number;
  discount: number;
  total: number;
  originalLine: string | null;
};
```


[Source](../../src/shared/fiscal.ts#L53)
```ts
export type Source = {
  remNumber?: number | null;
  id: string;
  number: number;
  name: string | null;
  total: number;
  kind: 'SALE' | 'RETURN';
  original: string | null;
};
```


[Invoice](../../src/shared/fiscal.ts#L62)
```ts
export type Invoice = {
  commercialOrigins?:{id:string;kind:string;reference:string}[];
  remittance?:{id:string;number:number};
  source: Source;
  issuer: Profile;
  receiver: Receiver;
  date: string;
  type: number;
  items: (SourceLine & { rate: number })[];
  vat: { id: number; base: number; tax: number }[];
  assoc?: { type: number; point: number; number: number; date: string };
};
```


[FiscalRow](../../src/shared/fiscal.ts#L74)
```ts
export type FiscalRow = {
  noteId?: string | null;
  id: string;
  payload: Invoice;
  state: 'BORRADOR' | 'PENDIENTE' | 'AUTORIZADA' | 'RECHAZADA';
  number: number | null;
  cae: string | null;
  expires: string | null;
  message: string | null;
};
```


[FiscalView](../../src/shared/fiscal.ts#L84)
```ts
export type FiscalView = { profile: Profile | null; invoices: FiscalRow[]; sources: Source[] };
```


## frontend-operations

[Terminal](../../src/shared/frontend-operations.ts#L1)
```ts
export interface Terminal {
  id: string;
  name: string;
  active: boolean;
  revision: number;
}
```


[RegisterShift](../../src/shared/frontend-operations.ts#L7)
```ts
export interface RegisterShift {
  id: string;
  terminalId: string;
  status: 'OPEN' | 'CLOSED';
  openingCashCents: number;
  openedBy: string;
  openedAt: string;
  closedBy: string | null;
  closedAt: string | null;
  countedCashCents: number | null;
  expectedCashCents: number | null;
  differenceCents: number | null;
  revision: number;
}
```


[RegisterMovement](../../src/shared/frontend-operations.ts#L21)
```ts
export interface RegisterMovement {
  id: string;
  kind: 'IN' | 'OUT' | 'REFUND';
  amountCents: number;
  reason: string;
  actorUserId: string;
  createdAt: string;
  saleId: string | null;
}
```


[ShiftDetail](../../src/shared/frontend-operations.ts#L30)
```ts
export interface ShiftDetail extends RegisterShift {
  movements: RegisterMovement[];
}
```


[AuditEvent](../../src/shared/frontend-operations.ts#L33)
```ts
export interface AuditEvent {
  id: string;
  operation: string;
  entityId: string | null;
  actorUserId: string | null;
  actorName: string | null;
  createdAt: string;
}
```


[OperationPage](../../src/shared/frontend-operations.ts#L41)
```ts
export interface OperationPage<T> {
  items: T[];
  nextCursor: string | null;
}
```


## location-reports

[LocationSummaryRequest](../../src/shared/location-reports.ts#L7)
```ts
export type LocationSummaryRequest = z.infer<
  typeof LocationSummaryRequestSchema
>;
```


[LocationPerformance](../../src/shared/location-reports.ts#L10)
```ts
export interface LocationPerformance {
  marginCents: number;
  missingCostLines: number;
  wasteUnits: number;
  wasteGrams: number;
  cashDifferenceCents: number;
  closedShiftCount: number;
  expensesCents: number;
  estimatedResultCents: number;
}
```


[LocationSummaryItem](../../src/shared/location-reports.ts#L20)
```ts
export interface LocationSummaryItem extends LocationPerformance {
  id: string;
  name: string;
  active: boolean;
  kind: import("./locations").LocationKind;
  hasTerminal: boolean;
  netCents: number;
  saleCount: number;
  averageCents: number;
  quantityUnits: number;
  quantityGrams: number;
  lowStockCount: number;
  outgoingTransfers: number;
  incomingTransfers: number;
}
```


[LocationSummary](../../src/shared/location-reports.ts#L35)
```ts
export interface LocationSummary {
  month: string;
  total: LocationPerformance & {
    netCents: number;
    saleCount: number;
    averageCents: number;
    lowStockCount: number;
    inTransitCount: number;
  };
  locations: LocationSummaryItem[];
  unattributedClosedShifts: number;
  generalExpensesCents: number;
}
```


## locations

[LocationKind](../../src/shared/locations.ts#L6)
```ts
export type LocationKind = z.infer<typeof LocationKindSchema>;
```


[LocationInventory](../../src/shared/locations.ts#L28)
```ts
export interface LocationInventory {
  items: {
    productId: string;
    name: string;
    sku: string;
    barcode: string | null;
    unit: "UNIT" | "KG";
    quantityBase: number;
  }[];
  total: number;
}
```


[StockTransferRequest](../../src/shared/locations.ts#L77)
```ts
export interface StockTransferRequest {
  id: string;
  number: number;
  fromLocationId: string;
  fromLocationName: string;
  toLocationId: string;
  toLocationName: string;
  note: string;
  createdAt: string;
  closedAt: string | null;
  closeReason: string | null;
  pendingBaseByProduct: Record<string, number>;
  lines: { productId: string; productName: string; unit: "UNIT" | "KG"; requestedBase: number; dispatchedBase: number; coveredBase: number }[];
  transfers: { id: string; number: number; status: StockTransfer["status"] }[];
}
```


[LocationSaveInput](../../src/shared/locations.ts#L116)
```ts
export type LocationSaveInput = z.infer<typeof LocationSaveSchema>;
```


[TransferDispatchInput](../../src/shared/locations.ts#L117)
```ts
export type TransferDispatchInput = z.infer<typeof TransferDispatchSchema>;
```


[TransferReceiveInput](../../src/shared/locations.ts#L118)
```ts
export type TransferReceiveInput = z.infer<typeof TransferReceiveSchema>;
```


[TransferCancelInput](../../src/shared/locations.ts#L119)
```ts
export type TransferCancelInput = z.infer<typeof TransferCancelSchema>;
```


[Location](../../src/shared/locations.ts#L120)
```ts
export interface Location {
  id: string;
  name: string;
  code: string;
  active: boolean;
  isDefault: boolean;
  kind: LocationKind;
  requestsEnabled: boolean;
  canOperate?: boolean;
  revision: number;
}
```


[TransferItem](../../src/shared/locations.ts#L131)
```ts
export interface TransferItem {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  unit: "UNIT" | "KG";
  dispatchedBase: number;
  receivedBase: number | null;
  differenceBase: number | null;
  costMethod: string | null;
  costRateMicrosPerBase: number | null;
}
```


[StockTransfer](../../src/shared/locations.ts#L143)
```ts
export interface StockTransfer {
  id: string;
  requestId?: string;
  number: number;
  fromLocationId: string;
  fromLocationName: string;
  toLocationId: string;
  toLocationName: string;
  status: "IN_TRANSIT" | "RECEIVED" | "CANCELLED";
  note: string;
  dispatchedByName: string;
  dispatchedAt: string;
  receivedByName: string | null;
  receivedAt: string | null;
  cancelledByName: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  revision: number;
  items: TransferItem[];
}
```


## lots

[LotTraceInput](../../src/shared/lots.ts#L5)
```ts
export interface LotTraceInput {
  lotId: string;
  limit: number;
  before?: string | undefined;
  fromDate?: string | undefined;
  toDate?: string | undefined;
  locationId?: string | undefined;
}
```


[LotTraceEntry](../../src/shared/lots.ts#L13)
```ts
export interface LotTraceEntry {
  id: string;
  kind: string;
  quantityBase: number;
  actorName: string;
  createdAt: string;
  documentId: string | null;
  documentNumber?: number | null;
  documentKind?: 'PURCHASE' | 'SALE' | 'RETURN' | 'TRANSFER' | null;
  locationId: string | null;
  locationName: string | null;
}
```


[InventoryLot](../../src/shared/lots.ts#L46)
```ts
export interface InventoryLot {
  id: string;
  productId: string;
  code: string;
  expiresOn: string | null;
  status: 'ACTIVE' | 'BLOCKED';
  quantityBase: number;
  revision: number;
  createdAt: string;
  updatedAt: string;
}
```


[LotProductStatus](../../src/shared/lots.ts#L58)
```ts
export interface LotProductStatus {
  productId: string;
  enabled: boolean;
  reconciled: boolean;
  stockQuantityBase: number | null;
  lots: InventoryLot[];
}
```


[LotReconcileInput](../../src/shared/lots.ts#L66)
```ts
export type LotReconcileInput = z.infer<typeof LotReconcileSchema>;
```


[LotSetBlockedInput](../../src/shared/lots.ts#L67)
```ts
export type LotSetBlockedInput = z.infer<typeof LotSetBlockedSchema>;
```


## notifications

[NotificationMarkRead](../../src/shared/notifications.ts#L8)
```ts
export type NotificationMarkRead = z.infer<typeof NotificationMarkReadSchema>;
```


[BusinessNotification](../../src/shared/notifications.ts#L9)
```ts
export interface BusinessNotification {
  key: string;
  signature: string;
  kind: 'LOW_STOCK' | 'EXPIRING_LOTS' | 'CASH_DIFFERENCE' | 'SALES_DROP';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  detail: string;
  occurredAt: string;
  destination: z.infer<typeof NotificationDestinationSchema>;
  read: boolean;
}
```


[NotificationInbox](../../src/shared/notifications.ts#L20)
```ts
export interface NotificationInbox {
  unreadCount: number;
  items: BusinessNotification[];
  generatedAt: string;
}
```


## operational-control

[CountLot](../../src/shared/operational-control.ts#L6)
```ts
export interface CountLot {
  lotId: string;
  code?: string;
  countedBase: number;
  expectedRevision: number;
}
```


[CountLine](../../src/shared/operational-control.ts#L12)
```ts
export interface CountLine {
  productId: string;
  name: string;
  sku: string;
  barcode: string | null;
  unit: 'UNIT' | 'KG';
  countedBase: number | null;
  observedBase: number | null;
  differenceBase: number | null;
  status: 'UNCOUNTED' | 'COUNTED' | 'REVIEW' | 'APPLIED';
  lots: {
    lotId: string;
    code: string;
    quantityBase: number;
    revision: number;
    countedBase?: number | null;
  }[];
}
```


[CountSession](../../src/shared/operational-control.ts#L30)
```ts
export interface CountSession {
  id: string;
  locationId: string;
  locationName: string;
  categoryId: string | null;
  revision: number;
  status: 'DRAFT' | 'APPLIED';
  lines: CountLine[];
  updatedAt: string;
}
```


[ControlPage](../../src/shared/operational-control.ts#L40)
```ts
export interface ControlPage<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
```


[AgendaRow](../../src/shared/operational-control.ts#L46)
```ts
export interface AgendaRow {
  installmentId?: string | null;
  installmentPosition?: number | null;
  kind: 'CUSTOMER' | 'SUPPLIER' | 'EXPENSE';
  source?: 'OPENING' | null;
  obligationId: string;
  partyId: string | null;
  name: string;
  balanceCents: number;
  dueOn: string | null;
  dueRevision: number;
  createdAt: string;
  expenseRevision?: number | null;
}
```


[CashDifference](../../src/shared/operational-control.ts#L60)
```ts
export interface CashDifference {
  shiftId: string;
  terminalName: string;
  actorName: string;
  closedAt: string;
  expectedCents: number;
  countedCents: number;
  differenceCents: number;
  reviewRevision: number;
  reviewNote: string | null;
  reviewedAt: string | null;
}
```


[ExpiryRow](../../src/shared/operational-control.ts#L72)
```ts
export interface ExpiryRow {
  lotId: string;
  productId: string;
  productName: string;
  code: string;
  expiresOn: string | null;
  locationId: string;
  locationName: string;
  quantityBase: number;
  status: string;
  unit: 'UNIT' | 'KG';
  projectedUnsoldBase?: number | null;
  salesHistoryDays?: number;
}
```


[ControlMetadata](../../src/shared/operational-control.ts#L86)
```ts
export interface ControlMetadata {
  locations: { id: string; name: string }[];
  categories: { id: string; name: string }[];
}
```


## operations

[OperationName](../../src/shared/operations.ts#L80)
```ts
export type OperationName = keyof typeof OperationSchemas;
```


## order-sources

[Source](../../src/shared/order-sources.ts#L8)
```ts
export type Source = z.infer<typeof OrderSource>;
```


[Named](../../src/shared/order-sources.ts#L14)
```ts
type Named = { id: string; name: string };
```


[StockPlan](../../src/shared/order-sources.ts#L15)
```ts
export interface StockPlan {
  seller: Named;
  units: Named[];
  locations: Named[];
  sources: Source[];
  stock: { lineId: string; locationId: string; available: number; reserved: number }[];
  tracked: string[];
}
```


[InternalNote](../../src/shared/order-sources.ts#L23)
```ts
export type InternalNote = {
  issued: string;
  operator: string;
  customerNote: number;
  recipient: string;
  number: number;
  kind: 'REM' | 'REE' | 'RDT';
  source: string;
  seller: string;
  location: string;
  orderId: string;
};
```


## payment-terms

[InstallmentScheduleInput](../../src/shared/payment-terms.ts#L12)
```ts
export type InstallmentScheduleInput = z.infer<typeof InstallmentScheduleSchema>;
```


[ObligationInstallmentsInput](../../src/shared/payment-terms.ts#L18)
```ts
export type ObligationInstallmentsInput = z.infer<typeof ObligationInstallmentsSchema>;
```


## prepared-orders

[PreparedOrder](../../src/shared/prepared-orders.ts#L23)
```ts
export interface PreparedOrder {
  businessUnitId?: string;
  businessUnitName?: string;
  id: string;
  number: number;
  status: 'READY' | 'PAID' | 'CANCELLED';
  revision: number;
  customerName: string;
  note: string;
  createdAt: string;
  preparedBy: string;
  locationId: string;
  locationName: string;
  body: z.infer<typeof DraftBodySchema>;
  quote: SaleQuote;
  items: {
    productId: string;
    name: string;
    sku: string;
    unit: 'UNIT' | 'KG';
    quantityBase: number;
    unitPriceCents: number;
  }[];
  saleId: string | null;
  saleNumber: number | null;
  paidAt: string | null;
  paidBy: string | null;
  cancelledAt: string | null;
  cancelledBy: string | null;
  cancelReason: string | null;
}
```


[PreparedOrderCreate](../../src/shared/prepared-orders.ts#L54)
```ts
export type PreparedOrderCreate = z.input<typeof PreparedOrderCreateSchema>;
```


[PreparedOrderList](../../src/shared/prepared-orders.ts#L55)
```ts
export type PreparedOrderList = z.input<typeof PreparedOrderListSchema>;
```


[PreparedOrderCancel](../../src/shared/prepared-orders.ts#L56)
```ts
export type PreparedOrderCancel = z.infer<typeof PreparedOrderCancelSchema>;
```


## presentations

[PresentationSaveInput](../../src/shared/presentations.ts#L24)
```ts
export type PresentationSaveInput = z.infer<typeof PresentationSaveSchema>;
```


## pricing

[PricePreviewInput](../../src/shared/pricing.ts#L14)
```ts
export type PricePreviewInput = z.infer<typeof PricePreviewSchema>;
```


[PriceConfirmInput](../../src/shared/pricing.ts#L15)
```ts
export type PriceConfirmInput = z.infer<typeof PriceConfirmSchema>;
```


[PricePreview](../../src/shared/pricing.ts#L16)
```ts
export interface PricePreview {
  previewToken: string;
  expiresAt: string;
  change: z.infer<typeof PriceChangeSchema>;
  items: { productId: string; name: string; beforeCents: number; afterCents: number; expectedRevision: number }[];
}
```


[PriceChangeBatch](../../src/shared/pricing.ts#L22)
```ts
export interface PriceChangeBatch {
  id: string;
  operationKey: string;
  itemCount: number;
  createdAt: string;
  items: PricePreview['items'];
}
```


## promotions

[PromotionSaveInput](../../src/shared/promotions.ts#L98)
```ts
export type PromotionSaveInput = z.infer<typeof PromotionSaveSchema>;
```


[Promotion](../../src/shared/promotions.ts#L99)
```ts
export interface Promotion {
  id: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
  actorName: string;
  input: PromotionSaveInput;
}
```


## purchases

[SupplierSaveInput](../../src/shared/purchases.ts#L157)
```ts
export type SupplierSaveInput = z.infer<typeof SupplierSaveSchema>;
```


[SupplierSetActiveInput](../../src/shared/purchases.ts#L158)
```ts
export type SupplierSetActiveInput = z.infer<typeof SupplierSetActiveSchema>;
```


[SupplierSearchInput](../../src/shared/purchases.ts#L159)
```ts
export type SupplierSearchInput = z.input<typeof SupplierSearchSchema>;
```


[PurchaseDraftBody](../../src/shared/purchases.ts#L160)
```ts
export type PurchaseDraftBody = z.infer<typeof PurchaseDraftBodySchema>;
```


[PurchaseDraftSaveInput](../../src/shared/purchases.ts#L161)
```ts
export type PurchaseDraftSaveInput = z.infer<typeof PurchaseDraftSaveSchema>;
```


[PurchaseReceiveInput](../../src/shared/purchases.ts#L162)
```ts
export type PurchaseReceiveInput = z.infer<typeof PurchaseReceiveSchema>;
```


[PurchaseSearchInput](../../src/shared/purchases.ts#L163)
```ts
export type PurchaseSearchInput = z.input<typeof PurchaseSearchSchema>;
```


[PurchaseVoidInput](../../src/shared/purchases.ts#L164)
```ts
export type PurchaseVoidInput = z.infer<typeof PurchaseVoidSchema>;
```


[Supplier](../../src/shared/purchases.ts#L166)
```ts
export interface Supplier {
  id: string;
  name: string;
  phone: string | null;
  contactName: string | null;
  address: string | null;
  notes: string | null;
  active: boolean;
  revision: number;
  lastPurchaseAt: string | null;
  createdAt: string;
  updatedAt: string;
  balanceCents: number;
  creditCents: number;
}
```


[SupplierPage](../../src/shared/purchases.ts#L182)
```ts
export interface SupplierPage {
  items: Supplier[];
  total: number;
  nextCursor: string | null;
}
```


[PurchaseDraftRecord](../../src/shared/purchases.ts#L188)
```ts
export interface PurchaseDraftRecord {
  body: PurchaseDraftBody;
  revision: number;
  updatedAt: string;
}
```


[PurchaseItem](../../src/shared/purchases.ts#L194)
```ts
export interface PurchaseItem {
  id: string;
  lineId: string;
  productId: string;
  sku: string;
  barcode: string | null;
  name: string;
  unit: 'UNIT' | 'KG';
  quantityBase: number;
  unitCostCents: number;
  subtotalCents: number;
  productRevision: number;
}
```


[PurchaseEvent](../../src/shared/purchases.ts#L208)
```ts
export interface PurchaseEvent {
  id: string;
  kind: 'RECEIVED' | 'VOIDED';
  reason: string;
  actorUserId: string;
  actorName: string;
  createdAt: string;
}
```


[PurchaseDetail](../../src/shared/purchases.ts#L217)
```ts
export interface PurchaseDetail {
  id: string;
  number: number;
  receiptKey: string;
  supplierId: string;
  supplierName: string;
  supplierPhone: string | null;
  status: 'RECEIVED' | 'VOIDED';
  receivedAt: string;
  businessDate: string;
  totalCents: number;
  stockApplied: boolean;
  actorUserId: string;
  actorName: string;
  items: PurchaseItem[];
  events: PurchaseEvent[];
  linkedInvoices?: {
    id: string; number: number; externalNumber: string | null;
    businessDate: string; totalCents: number; balanceCents: number; status: string;
  }[];
}
```


[PurchaseSummary](../../src/shared/purchases.ts#L239)
```ts
export type PurchaseSummary = Omit<PurchaseDetail, 'items' | 'events'>;
```


[PurchasePage](../../src/shared/purchases.ts#L241)
```ts
export interface PurchasePage {
  items: PurchaseSummary[];
  total: number;
  nextCursor: string | null;
}
```


[PurchaseVoidPreview](../../src/shared/purchases.ts#L247)
```ts
export interface PurchaseVoidPreview {
  reversible: boolean;
  conflicts: { productId: string; name: string; reason: string }[];
}
```


## receipts

[ReceiptCreateInput](../../src/shared/receipts.ts#L14)
```ts
export type ReceiptCreateInput = z.infer<typeof ReceiptCreateSchema>;
```


[ReceiptSnapshot](../../src/shared/receipts.ts#L15)
```ts
export interface ReceiptSnapshot {
  title: 'COMPROBANTE DE VENTA — NO FISCAL';
  businessName: string;
  sale: SaleDetail;
}
```


[SaleReceipt](../../src/shared/receipts.ts#L20)
```ts
export interface SaleReceipt {
  id: string;
  saleId: string;
  saleNumber: number;
  format: z.infer<typeof ReceiptFormatSchema>;
  status: z.infer<typeof ReceiptStatusSchema>;
  snapshot: ReceiptSnapshot;
  reprintReason: string | null;
  createdAt: string;
  printedAt: string | null;
}
```


[ReceiptPage](../../src/shared/receipts.ts#L31)
```ts
export interface ReceiptPage { items: SaleReceipt[]; total: number; }
```


## replenishment

[ReplenishmentLine](../../src/shared/replenishment.ts#L112)
```ts
export interface ReplenishmentLine {
  sku?: string;
  id: string;
  productId: string;
  name: string;
  unit: 'UNIT' | 'KG';
  orderedBase: number;
  receivedBase: number;
  cancelledBase: number;
  pendingBase: number;
  observedBase?: number;
  estimatedCostCents: number | null;
  productRevision: number;
  currentProductRevision: number;
}
```


[ReceiptObservation](../../src/shared/replenishment.ts#L127)
```ts
export interface ReceiptObservation {
  id: string;
  lineId: string;
  quantityBase: number;
  lotCode: string;
  expiresOn: string | null;
  reason: string;
  state: 'HELD' | 'ACCEPTED' | 'REJECTED';
  resolution: string | null;
  purchaseId: string | null;
}
```


[ReplenishmentOrder](../../src/shared/replenishment.ts#L138)
```ts
export interface ReplenishmentOrder {
  quoteReference?: string | null;
  id: string;
  number: number;
  supplierId: string;
  supplierName: string;
  locationId: string;
  locationName: string;
  status: 'DRAFT' | 'ORDERED' | 'PARTIAL' | 'RECEIVED' | 'CANCELLED';
  expectedDate: string | null;
  revision: number;
  createdAt: string;
  lines: ReplenishmentLine[];
  observations?: ReceiptObservation[];
  receipts?: { id: string; number: number; date: string }[];
}
```


[Suggestion](../../src/shared/replenishment.ts#L154)
```ts
export interface Suggestion {
  productId: string;
  name: string;
  unit: 'UNIT' | 'KG';
  productRevision: number;
  stockRevision: number;
  availableBase: number | null;
  targetBase: number;
  incomingBase: number;
  undatedBase: number;
  overdueBase: number;
  transitBase: number;
  otherLocationBase: number;
  suggestedBase: number | null;
  purchaseMultipleBase: number;
  purchaseRuleRevision: number;
  dailyDemand: number | null;
  observedOpenDays: number;
  reason: string;
  supplierId: string | null;
  estimatedCostCents: number | null;
}
```


[SuggestionPage](../../src/shared/replenishment.ts#L176)
```ts
export interface SuggestionPage {
  items: Suggestion[];
  total: number;
  locationId: string;
  asOf: string;
  horizon: string;
  calendarConfigured: boolean;
}
```


[ReplenishmentCalendar](../../src/shared/replenishment.ts#L184)
```ts
export interface ReplenishmentCalendar {
  locationId: string;
  revision: number;
  openWeekdays: number[];
  closedDates: string[];
}
```


## reports

[ComparisonRequest](../../src/shared/reports.ts#L17)
```ts
export type ComparisonRequest = z.infer<typeof ComparisonRequestSchema>;
```


[ReportTotals](../../src/shared/reports.ts#L18)
```ts
export interface ReportTotals {
  grossCents: number;
  discountCents: number;
  netCents: number;
  saleCount: number;
  averageCents: number;
  voidedCount: number;
  voidedCents: number;
}
```


[RankedProduct](../../src/shared/reports.ts#L27)
```ts
export interface RankedProduct {
  productId: string;
  name: string;
  unit: 'UNIT' | 'KG';
  quantityBase: number;
  netCents: number;
}
```


[ProfitabilityBreakdown](../../src/shared/reports.ts#L34)
```ts
export interface ProfitabilityBreakdown {
  id: string;
  name: string;
  netCents: number;
  coveredNetCents: number;
  knownCostCents: number;
  grossMarginCents: number;
  coverageBasisPoints: number;
}
```


[MonthlyReport](../../src/shared/reports.ts#L43)
```ts
export interface MonthlyReport {
  operatingResult?: {
    expensesCents: number;
    supplierCostAdjustmentsCents?: number;
    estimatedCents: number;
    partial: boolean;
  };
  categorySales?: { name: string; netCents: number }[];
  month: string;
  /** 2: sales and returns by movement date; absent on legacy saved reports. */
  definitionVersion?: 2;
  generatedAt: string;
  lastChangedAt: string | null;
  period: { from: string; to: string; previousFrom: string; previousTo: string; open: boolean };
  totals: ReportTotals;
  comparison: { previous: ReportTotals; changeBasisPoints: number | null };
  payments: {
    method: PaymentInput['method'];
    amountCents: number;
    saleCount: number;
    /** Refund operations in the period; distinct from completed sale count. */
    refundCount?: number;
    shareBasisPoints: number;
    saleShareBasisPoints: number;
  }[];
  cardCents: number;
  daily: { date: string; netCents: number; saleCount: number }[];
  /** Actual previous-month dates, bounded by period.previousFrom/previousTo. */
  previousDaily?: { date: string; netCents: number; saleCount: number }[];
  rankings: { revenue: RankedProduct[]; units: RankedProduct[]; kilos: RankedProduct[] };
  profitability: {
    knownCostCents: number;
    coveredNetCents: number;
    grossMarginCents: number;
    coverageBasisPoints: number;
    /** Coverage of absolute movement revenue, including returns, with recorded costs. */
    coverageBasis?: 'ABSOLUTE_MOVEMENT_NET';
    missingLineCount: number;
    /** Diferencias de factura aún no aplicadas; su revisión no implica liquidación. */
    pendingSupplierCostAdjustments?: number;
    products: ProfitabilityBreakdown[];
    categories: ProfitabilityBreakdown[];
  };
  lowStock: {
    productId: string;
    name: string;
    unit: 'UNIT' | 'KG';
    quantityBase: number;
    minStockBase: number;
    soldBase: number;
    revenueRank: number | null;
    state: 'LOW' | 'EMPTY' | 'NEGATIVE';
  }[];
}
```


[PeriodComparison](../../src/shared/reports.ts#L97)
```ts
export interface PeriodComparison {
  preset: ComparisonRequest['preset'];
  period: { from: string; to: string; previousFrom: string; previousTo: string };
  current: ReportTotals;
  previous: ReportTotals;
  changeBasisPoints: number | null;
}
```


## requests

[Operation](../../src/shared/requests.ts#L448)
```ts
export type Operation = keyof typeof RequestSchemas;
```


## returns

[ReturnConfirmInput](../../src/shared/returns.ts#L27)
```ts
export type ReturnConfirmInput = z.infer<typeof ReturnConfirmSchema>;
```


[ReturnPreview](../../src/shared/returns.ts#L29)
```ts
export interface ReturnPreview {
  saleId: string;
  saleNumber: number;
  requiresFundAccount: boolean;
  items: {
    saleItemId: string;
    productId: string;
    name: string;
    unit: 'UNIT' | 'KG';
    soldQuantityBase: number;
    returnedQuantityBase: number;
    availableQuantityBase: number;
    refundableCents: number;
    soldNetCents: number;
    returnedNetCents: number;
    trackableReturn: boolean;
  }[];
}
```


[SaleReturnDetail](../../src/shared/returns.ts#L48)
```ts
export interface SaleReturnDetail {
  id: string;
  number: number;
  saleId: string;
  saleNumber: number;
  status: 'CONFIRMED';
  reason: string;
  totalCents: number;
  accountOffsetCents: number;
  refundCents: number;
  costCents: number | null;
  refundMethod: ReturnConfirmInput['refundMethod'];
  actorUserId: string;
  actorName: string;
  createdAt: string;
  input: ReturnConfirmInput;
  items: (ReturnConfirmInput['items'][number] & {
    id: string;
    productId: string;
    name: string;
    unit: 'UNIT' | 'KG';
    netCents: number;
    costCents: number | null;
  })[];
}
```


## sales

[PaymentInput](../../src/shared/sales.ts#L10)
```ts
export type PaymentInput = z.infer<typeof PaymentSchema>;
```


[CheckoutInput](../../src/shared/sales.ts#L26)
```ts
export type CheckoutInput = z.input<typeof CheckoutSchema>;
```


[SaleQuote](../../src/shared/sales.ts#L28)
```ts
export interface SaleQuote {
  quoteHash: string;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  lines: { lineId: string; grossCents: number; discountCents: number; netCents: number }[];
  promotions: {
    promotionId: string;
    name: string;
    revision: number;
    discountCents: number;
    allocations: { lineId: string; quantityBase: number; discountCents: number }[];
  }[];
}
```


[VoidInput](../../src/shared/sales.ts#L48)
```ts
export type VoidInput = z.infer<typeof VoidSchema>;
```


[SalesSearchInput](../../src/shared/sales.ts#L62)
```ts
export type SalesSearchInput = z.input<typeof SalesSearchSchema>;
```


[SaleSummary](../../src/shared/sales.ts#L63)
```ts
export interface SaleSummary {
  businessUnitId?: string;
  businessUnitName?: string;
  id: string;
  number: number;
  checkoutKey: string;
  status: 'COMPLETED' | 'VOIDED';
  createdAt: string;
  businessDate: string;
  localMonth: string;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
}
```


[SaleDetail](../../src/shared/sales.ts#L77)
```ts
export interface SaleDetail extends SaleSummary {
  customerId?: string | null;
  customerName?: string | null;
  onAccountCents?: number;
  actorUserId: string | null;
  actorName: string | null;
  discount: z.infer<typeof DraftBodySchema>['discount'];
  promotions?: SaleQuote['promotions'];
  items: {
    id: string;
    lineId: string;
    productId: string;
    sku: string;
    barcode: string | null;
    name: string;
    unit: 'UNIT' | 'KG';
    unitPriceCents: number;
    quantityBase: number;
    grossCents: number;
    discountCents: number;
    promotionDiscountCents?: number;
    manualDiscountCents?: number;
    netCents: number;
    costMethod: 'WEIGHTED_AVERAGE' | 'REFERENCE' | null;
    costRateMicrosPerBase: number | null;
    costCents: number | null;
    costEffectiveAt: string | null;
    categoryName: string | null;
    presentation?: {
      id: string;
      revision: number;
      factorBase: number;
      count: number;
      priceCents: number;
    };
  }[];
  payments: (PaymentInput & { changeCents: number })[];
  events: {
    kind: 'COMPLETED' | 'VOIDED';
    reason: string;
    createdAt: string;
    clockWarning: string | null;
  }[];
}
```


[SalePage](../../src/shared/sales.ts#L121)
```ts
export interface SalePage {
  items: SaleSummary[];
  total: number;
  nextCursor: string | null;
}
```


[VoidPreview](../../src/shared/sales.ts#L126)
```ts
export interface VoidPreview {
  countedAfterSale: { productId: string; name: string }[];
}
```


## stock

[StockState](../../src/shared/stock.ts#L15)
```ts
export type StockState = Exclude<z.infer<typeof StockFilterSchema>, 'ALL' | 'SHORTAGES'>;
```


[StockCountInput](../../src/shared/stock.ts#L57)
```ts
export type StockCountInput = z.infer<typeof StockCountSchema>;
```


[StockRecordInput](../../src/shared/stock.ts#L58)
```ts
export type StockRecordInput = z.infer<typeof StockRecordSchema>;
```


[StockSearchInput](../../src/shared/stock.ts#L59)
```ts
export type StockSearchInput = z.input<typeof StockSearchSchema>;
```


[StockMovementsInput](../../src/shared/stock.ts#L60)
```ts
export type StockMovementsInput = z.infer<typeof StockMovementsSchema>;
```


[StockBalance](../../src/shared/stock.ts#L61)
```ts
export interface StockBalance {
  productId: string;
  name: string;
  sku: string;
  barcode: string | null;
  unit: 'UNIT' | 'KG';
  quantityBase: number | null;
  minStockBase: number;
  initialized: boolean;
  trackStock: boolean;
  active: boolean;
  revision: number;
  productRevision: number;
  state: StockState;
}
```


[StockMovement](../../src/shared/stock.ts#L76)
```ts
export interface StockMovement {
  id: string;
  productId: string;
  deltaBase: number;
  balanceAfterBase: number;
  kind: 'OPENING' | 'RECEIPT' | 'WASTE' | 'ADJUSTMENT' | 'SALE' | 'VOID';
  reason: string;
  createdAt: string;
  businessDate: string;
}
```


[StockPage](../../src/shared/stock.ts#L86)
```ts
export interface StockPage {
  items: StockBalance[];
  total: number;
  nextCursor: string | null;
}
```


[MovementPage](../../src/shared/stock.ts#L91)
```ts
export interface MovementPage {
  items: StockMovement[];
  total: number;
  nextCursor: string | null;
}
```


## supplier-accounts

[SupplierPaymentMethod](../../src/shared/supplier-accounts.ts#L43)
```ts
export type SupplierPaymentMethod = z.infer<typeof SupplierPaymentMethodSchema>;
```


[SupplierPaymentInput](../../src/shared/supplier-accounts.ts#L44)
```ts
export type SupplierPaymentInput = z.infer<typeof SupplierPaymentInputSchema>;
```


[SupplierPayable](../../src/shared/supplier-accounts.ts#L46)
```ts
export interface SupplierPayable {
  purchaseId: string;
  purchaseNumber: number;
  businessDate: string;
  originalCents: number;
  balanceCents: number;
  status: 'OPEN' | 'PAID' | 'VOIDED';
}
```


[SupplierPayment](../../src/shared/supplier-accounts.ts#L55)
```ts
export interface SupplierPayment {
  id: string;
  supplierId: string;
  businessDate: string;
  method: SupplierPaymentMethod;
  amountCents: number;
  note: string | null;
  actorName: string;
  createdAt: string;
  shiftId: string | null;
  allocations: { purchaseId: string; purchaseNumber: number; amountCents: number }[];
  openingAllocations?: { openingId: string; amountCents: number }[];
}
```


[SupplierCredit](../../src/shared/supplier-accounts.ts#L69)
```ts
export interface SupplierCredit {
  id: string;
  purchaseId: string;
  purchaseNumber: number;
  amountCents: number;
  reason: string;
  createdAt: string;
}
```


[SupplierAccount](../../src/shared/supplier-accounts.ts#L78)
```ts
export interface SupplierAccount {
  supplierId: string;
  supplierName: string;
  balanceCents: number;
  creditCents: number;
  payables: SupplierPayable[];
  payments: SupplierPayment[];
  credits: SupplierCredit[];
  returnCredits?: {
    id: string;
    returnId: string;
    invoiceId: string;
    invoiceNumber: number;
    amountCents: number;
    reason: string;
    createdAt: string;
  }[];
  returnCreditBalances?: {
    id: string;
    returnId: string;
    originalCents: number;
    balanceCents: number;
    reason: string;
    createdAt: string;
  }[];
  openingPayables?: {
    id: string;
    businessDate: string;
    originalCents: number;
    balanceCents: number;
    dueOn: string | null;
  }[];
  openingCredits?: {
    id: string;
    businessDate: string;
    originalCents: number;
    balanceCents: number;
  }[];
}
```


## supplier-invoices

[SupplierInvoiceCreate](../../src/shared/supplier-invoices.ts#L87)
```ts
export type SupplierInvoiceCreate = z.infer<typeof SupplierInvoiceCreateSchema>;
```


[SupplierInvoiceMatch](../../src/shared/supplier-invoices.ts#L104)
```ts
export type SupplierInvoiceMatch = z.infer<typeof SupplierInvoiceMatchSchema>;
```


## web

[WebSession](../../src/shared/web.ts#L15)
```ts
export interface WebSession extends AuthStatus {
  terminalId: string | null;
  csrfToken: string | null;
}
```


[WebLogin](../../src/shared/web.ts#L19)
```ts
export interface WebLogin {
  user: User;
  csrfToken: string;
}
```


[WebSaleDetail](../../src/shared/web.ts#L23)
```ts
export interface WebSaleDetail extends SaleDetail {
  terminalId: string | null;
  registerShiftId: string | null;
}
```
