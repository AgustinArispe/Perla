# Retornos de los servicios por método

[Índice técnico](README.md) · Referencia generada · SQLite 65

## server

<a id="src-server-app-ts-673"></a>

[app.createServer](../../src/server/app.ts#L15)
```ts
Promise<import("fastify").FastifyInstance<import("http").Server<typeof import("http").IncomingMessage, typeof import("http").ServerResponse>, import("http").IncomingMessage, import("http").ServerResponse<import("http").IncomingMessage>, import("fastify").FastifyBaseLogger, import("fastify").FastifyTypeProviderDefault>>
```


<a id="src-server-app-ts-5295"></a>

[app.route](../../src/server/app.ts#L150)
```ts
void
```


<a id="src-server-backups-service-ts-1692"></a>

[backups.fileHash](../../src/server/backups/service.ts#L60)
```ts
string
```


<a id="src-server-backups-service-ts-2186"></a>

[backups.durable](../../src/server/backups/service.ts#L75)
```ts
void
```


<a id="src-server-backups-service-ts-2421"></a>

[backups.syncDirectory](../../src/server/backups/service.ts#L85)
```ts
void
```


<a id="src-server-backups-service-ts-2703"></a>

[backups.removeSidecars](../../src/server/backups/service.ts#L95)
```ts
void
```


<a id="src-server-backups-service-ts-2832"></a>

[backups.writeJournal](../../src/server/backups/service.ts#L98)
```ts
void
```


<a id="src-server-backups-service-ts-3011"></a>

[backups.recoverOfflineInterrupted](../../src/server/backups/service.ts#L103)
```ts
void
```


<a id="src-server-backups-service-ts-4531"></a>

[backups.recoverInterruptedRestore](../../src/server/backups/service.ts#L142)
```ts
void
```


<a id="src-server-backups-service-ts-6859"></a>

[BackupService.path](../../src/server/backups/service.ts#L196)
```ts
string
```


<a id="src-server-backups-service-ts-7009"></a>

[BackupService.validateSqlite](../../src/server/backups/service.ts#L200)
```ts
void
```


<a id="src-server-backups-service-ts-7332"></a>

[BackupService.validateSqliteFile](../../src/server/backups/service.ts#L210)
```ts
void
```


<a id="src-server-backups-service-ts-9547"></a>

[BackupService.decode](../../src/server/backups/service.ts#L266)
```ts
{ info: BackupInfo; database: Buffer; }
```


<a id="src-server-backups-service-ts-11090"></a>

[BackupService.create](../../src/server/backups/service.ts#L300)
```ts
Promise<BackupInfo>
```


<a id="src-server-backups-service-ts-13574"></a>

[BackupService.readInfo](../../src/server/backups/service.ts#L366)
```ts
Promise<BackupInfo>
```


<a id="src-server-backups-service-ts-15714"></a>

[backups.transform](../../src/server/backups/service.ts#L416)
```ts
void
```


<a id="src-server-backups-service-ts-16387"></a>

[BackupService.list](../../src/server/backups/service.ts#L436)
```ts
Promise<BackupInfo[]>
```


<a id="src-server-backups-service-ts-17379"></a>

[BackupService.download](../../src/server/backups/service.ts#L463)
```ts
Buffer<ArrayBufferLike>
```


<a id="src-server-backups-service-ts-17590"></a>

[BackupService.upload](../../src/server/backups/service.ts#L470)
```ts
Promise<BackupInfo>
```


<a id="src-server-backups-service-ts-17988"></a>

[BackupService.stateHash](../../src/server/backups/service.ts#L482)
```ts
string
```


<a id="src-server-backups-service-ts-19107"></a>

[BackupService.prepareRestoreCandidate](../../src/server/backups/service.ts#L508)
```ts
void
```


<a id="src-server-backups-service-ts-19686"></a>

[BackupService.inspect](../../src/server/backups/service.ts#L527)
```ts
Promise<{ info: BackupInfo; previewToken: string; }>
```


<a id="src-server-backups-service-ts-20182"></a>

[BackupService.restore](../../src/server/backups/service.ts#L540)
```ts
Promise<{ restored: true; backupId: string; }>
```


<a id="src-server-backups-service-ts-23053"></a>

[BackupService.ensureScheduled](../../src/server/backups/service.ts#L619)
```ts
Promise<BackupInfo | undefined>
```


<a id="src-server-backups-service-ts-23657"></a>

[BackupService.runScheduled](../../src/server/backups/service.ts#L637)
```ts
Promise<BackupInfo | undefined>
```


<a id="src-server-backups-service-ts-25028"></a>

[BackupService.recoverOffline](../../src/server/backups/service.ts#L666)
```ts
{ restored: true; backupId: string; preservedPath?: string; }
```


<a id="src-server-backups-service-ts-26599"></a>

[backups.recoverDatabaseFromBackup](../../src/server/backups/service.ts#L707)
```ts
{ restored: true; backupId: string; preservedPath?: string; }
```


<a id="src-server-cli-ts-611"></a>

[cli.main](../../src/server/cli.ts#L12)
```ts
Promise<void>
```


<a id="src-server-config-ts-71"></a>

[config.readInteger](../../src/server/config.ts#L4)
```ts
number
```


<a id="src-server-config-ts-450"></a>

[config.readServerConfig](../../src/server/config.ts#L18)
```ts
{ production: boolean; origin: string; trustProxy: false | string[]; port: number; host: string; databasePath: string; backupDirectory: string; backupKey: Buffer<ArrayBuffer>; autoBackup: { enabled: boolean; retention: number; timezone: string; }; sessionIdleTimeoutMs: number; sessionMaxLifetimeMs: number; appVersion: string; }
```


<a id="src-server-control-export-ts-314"></a>

[control-export.previewControlExcel](../../src/server/control-export.ts#L6)
```ts
import("../shared/excel").ExcelPreview
```


<a id="src-server-control-export-ts-595"></a>

[control-export.controlExcel](../../src/server/control-export.ts#L17)
```ts
Promise<{ filename: string; base64: string; }>
```


<a id="src-server-excel-brand-ts-111"></a>

[excel-brand.brandWorkbook](../../src/server/excel-brand.ts#L5)
```ts
void
```


<a id="src-server-excel-brand-ts-3003"></a>

[excel-brand.styleExcelSheet](../../src/server/excel-brand.ts#L78)
```ts
void
```


<a id="src-server-excel-stream-writer-ts-316"></a>

[excel-stream-writer.writeStreamingExcel](../../src/server/excel-stream-writer.ts#L8)
```ts
Promise<void>
```


<a id="src-server-excel-ts-2404"></a>

[excel.records](../../src/server/excel.ts#L90)
```ts
Row[]
```


<a id="src-server-excel-ts-2473"></a>

[excel.accountAdvances](../../src/server/excel.ts#L93)
```ts
{ ids: Set<string>; sheets: Sheet[]; }
```


<a id="src-server-excel-ts-5015"></a>

[excel.pageAll](../../src/server/excel.ts#L167)
```ts
Row[]
```


<a id="src-server-excel-ts-6252"></a>

[excel.collect](../../src/server/excel.ts#L214)
```ts
Sheet[]
```


<a id="src-server-excel-ts-32430"></a>

[excel.matchesSelections](../../src/server/excel.ts#L1028)
```ts
boolean
```


<a id="src-server-excel-ts-34146"></a>

[excel.collectSelections](../../src/server/excel.ts#L1070)
```ts
Sheet[]
```


<a id="src-server-excel-ts-37187"></a>

[excel.previewExcel](../../src/server/excel.ts#L1163)
```ts
import("../shared/excel").ExcelPreview
```


<a id="src-server-excel-ts-37536"></a>

[excel.exportExcel](../../src/server/excel.ts#L1170)
```ts
Promise<{ content: Buffer<ExcelJS.Buffer>; mimeType: string; filename: string; }>
```


<a id="src-server-export-selection-ts-311"></a>

[export-selection.cells](../../src/server/export-selection.ts#L11)
```ts
unknown[]
```


<a id="src-server-export-selection-ts-479"></a>

[export-selection.keyed](../../src/server/export-selection.ts#L14)
```ts
{ row: unknown[] | Record<string, unknown>; values: unknown[]; key: string; }[][]
```


<a id="src-server-export-selection-ts-1314"></a>

[export-selection.selectExportRows](../../src/server/export-selection.ts#L34)
```ts
T[]
```


<a id="src-server-export-selection-ts-2875"></a>

[export-selection.previewExportRows](../../src/server/export-selection.ts#L73)
```ts
ExcelPreview
```


<a id="src-server-fiscal-arca-ts-1097"></a>

[fiscal.soap](../../src/server/fiscal/arca.ts#L22)
```ts
Promise<import("@xmldom/xmldom").Document>
```


<a id="src-server-fiscal-arca-ts-1953"></a>

[fiscal.ticket](../../src/server/fiscal/arca.ts#L45)
```ts
Promise<Ticket>
```


<a id="src-server-fiscal-arca-ts-4730"></a>

[fiscal.call](../../src/server/fiscal/arca.ts#L118)
```ts
Promise<import("@xmldom/xmldom").Document>
```


<a id="src-server-fiscal-arca-ts-5268"></a>

[fiscal.errors](../../src/server/fiscal/arca.ts#L142)
```ts
void
```


<a id="src-server-fiscal-arca-ts-5531"></a>

[fiscal.last](../../src/server/fiscal/arca.ts#L148)
```ts
Promise<number>
```


<a id="src-server-fiscal-arca-ts-5870"></a>

[fiscal.lookup](../../src/server/fiscal/arca.ts#L159)
```ts
Promise<{ cae: string; expires: string; } | null>
```


<a id="src-server-fiscal-arca-ts-6824"></a>

[fiscal.issue](../../src/server/fiscal/arca.ts#L186)
```ts
Promise<{ cae: string; expires: string; } | { rejection: string; }>
```


<a id="src-server-fiscal-arca-ts-9178"></a>

[fiscal.authorization](../../src/server/fiscal/arca.ts#L254)
```ts
{ cae: string; expires: string; }
```


<a id="src-server-fiscal-arca-ts-9437"></a>

[fiscal.checkConnection](../../src/server/fiscal/arca.ts#L262)
```ts
Promise<{ last: number; validTo: string; }>
```


<a id="src-server-fiscal-pdf-ts-208"></a>

[fiscal.fiscalPdf](../../src/server/fiscal/pdf.ts#L5)
```ts
Promise<{ base64: string; name: string; }>
```


<a id="src-server-fiscal-pdf-ts-656"></a>

[fiscal.line](../../src/server/fiscal/pdf.ts#L17)
```ts
void
```


<a id="src-server-fiscal-pdf-ts-1108"></a>

[fiscal.draw](../../src/server/fiscal/pdf.ts#L37)
```ts
void
```


<a id="src-server-fiscal-service-ts-1459"></a>

[FiscalService.execute](../../src/server/fiscal/service.ts#L41)
```ts
Promise<{ cuit: string; name: string; address: string; iibb: string; start: string; tax: "RI" | "MONO" | "EXENTO"; point: number; environment: "homologacion" | "produccion"; enabled: boolean; } | { last: number; validTo: string; } | FiscalRow | { base64: string; name: string; } | SourceLine[] | { profile: { cuit: string; name: string; address: string; iibb: string; start: string; tax: "RI" | "MONO" | "EXENTO"; point: number; environment: "homologacion" | "produccion"; enabled: boolean; } | null; sources: unknown[]; invoices: FiscalRow[]; last?: never; } | { last: number; profile?: never; sources?: never; invoices?: never; }>
```


<a id="src-server-frontend-ts-151"></a>

[frontend.registerFrontend](../../src/server/frontend.ts#L4)
```ts
void
```


<a id="src-server-index-ts-205"></a>

[index.main](../../src/server/index.ts#L6)
```ts
Promise<void>
```


<a id="src-server-lease-ts-124"></a>

[lease.acquireDatabaseLease](../../src/server/lease.ts#L4)
```ts
{ close(): void; }
```


<a id="src-server-lease-ts-682"></a>

[lease.close](../../src/server/lease.ts#L20)
```ts
void
```


<a id="src-server-opening-preview-ts-168"></a>

[opening-preview.previewOpeningIsolated](../../src/server/opening-preview.ts#L5)
```ts
Promise<{ hash: string; fileHash: string; rows: { row: number; externalId: string; name: string; direction: ("RECEIVABLE" | "PAYABLE" | "CUSTOMER_CREDIT" | "SUPPLIER_CREDIT") | null; amountCents: number | null; errors: string[]; }[]; totalReceivableCents: number; totalPayableCents: number; totalCustomerCreditCents: number; totalSupplierCreditCents: number; }>
```


<a id="src-server-opening-preview-ts-836"></a>

[opening-preview.done](../../src/server/opening-preview.ts#L21)
```ts
void
```


<a id="src-server-product-export-snapshot-ts-457"></a>

[product-export-snapshot.snapshotProducts](../../src/server/product-export-snapshot.ts#L18)
```ts
{ business: string; products: ExportProduct[]; }
```


<a id="src-server-product-export-worker-ts-670"></a>

[product-export-worker.run](../../src/server/product-export-worker.ts#L23)
```ts
Promise<void>
```


<a id="src-server-product-export-worker-ts-1391"></a>

[product-export-worker.salesRows](../../src/server/product-export-worker.ts#L42)
```ts
Generator<(string | number | Date)[], void, unknown>
```


<a id="src-server-product-export-worker-ts-2977"></a>

[product-export-worker.rows](../../src/server/product-export-worker.ts#L83)
```ts
Generator<(string | number | null)[], void, unknown>
```


<a id="src-server-product-export-ts-318"></a>

[product-export.acquireExport](../../src/server/product-export.ts#L10)
```ts
Promise<() => void>
```


<a id="src-server-product-export-ts-1370"></a>

[product-export.exportSelectedProducts](../../src/server/product-export.ts#L40)
```ts
Promise<{ filename: string; cleanup: () => Promise<void>; }>
```


<a id="src-server-product-export-ts-2595"></a>

[product-export.finish](../../src/server/product-export.ts#L79)
```ts
void
```


<a id="src-server-rpc-ts-1713"></a>

[WebWorkerClient.fail](../../src/server/rpc.ts#L48)
```ts
void
```


<a id="src-server-rpc-ts-2155"></a>

[WebWorkerClient.request](../../src/server/rpc.ts#L65)
```ts
Promise<Result<unknown>>
```


<a id="src-server-rpc-ts-3484"></a>

[WebWorkerClient.close](../../src/server/rpc.ts#L101)
```ts
Promise<void>
```


<a id="src-server-runtime-ts-3272"></a>

[ServerRuntime.reopen](../../src/server/runtime.ts#L135)
```ts
void
```


<a id="src-server-runtime-ts-3719"></a>

[ServerRuntime.recoverWeekly](../../src/server/runtime.ts#L151)
```ts
void
```


<a id="src-server-runtime-ts-4176"></a>

[ServerRuntime.close](../../src/server/runtime.ts#L168)
```ts
void
```


<a id="src-server-runtime-ts-4308"></a>

[ServerRuntime.request](../../src/server/runtime.ts#L176)
```ts
Promise<Result<unknown>>
```


<a id="src-server-runtime-ts-4583"></a>

[ServerRuntime.terminal](../../src/server/runtime.ts#L190)
```ts
string
```


<a id="src-server-runtime-ts-5111"></a>

[ServerRuntime.assertTerminalLocation](../../src/server/runtime.ts#L209)
```ts
void
```


<a id="src-server-runtime-ts-5457"></a>

[ServerRuntime.locationForTerminal](../../src/server/runtime.ts#L215)
```ts
string
```


<a id="src-server-runtime-ts-5805"></a>

[ServerRuntime.execute](../../src/server/runtime.ts#L231)
```ts
Promise<unknown>
```


<a id="src-server-runtime-ts-20179"></a>

[ServerRuntime.saleContext](../../src/server/runtime.ts#L679)
```ts
WebSaleDetail
```


<a id="src-server-sales-export-snapshot-ts-370"></a>

[sales-export-snapshot.snapshotSales](../../src/server/sales-export-snapshot.ts#L16)
```ts
{ business: string; sales: SaleExportRow[]; }
```


<a id="src-server-worker-ts-782"></a>

[worker.scheduleDrain](../../src/server/worker.ts#L18)
```ts
void
```


<a id="src-server-worker-ts-2237"></a>

[worker.ensureScheduled](../../src/server/worker.ts#L65)
```ts
Promise<void>
```


<a id="src-server-xlsx-import-ts-171"></a>

[xlsx-import.parseXlsxIsolated](../../src/server/xlsx-import.ts#L5)
```ts
Promise<Buffer<ArrayBufferLike>>
```


<a id="src-server-xlsx-import-ts-944"></a>

[xlsx-import.done](../../src/server/xlsx-import.ts#L19)
```ts
void
```


## accounts

<a id="src-worker-accounts-advances-ts-1030"></a>

[AdvanceService.refundHistory](../../src/worker/accounts/advances.ts#L28)
```ts
{ items: { id: string; createdAt: string; }[]; nextCursor: { createdAt: string; id: string; } | null; }
```


<a id="src-worker-accounts-advances-ts-2199"></a>

[AdvanceService.history](../../src/worker/accounts/advances.ts#L62)
```ts
{ items: { id: number; }[]; nextAfterId: number | null; }
```


<a id="src-worker-accounts-advances-ts-3049"></a>

[AdvanceService.list](../../src/worker/accounts/advances.ts#L82)
```ts
{ items: { id: string; businessDate: string; method: string; amountCents: number; availableCents: number; createdAt: string; }[]; nextCursor: { createdAt: string; id: string; } | null; }
```


<a id="src-worker-accounts-advances-ts-4381"></a>

[AdvanceService.summary](../../src/worker/accounts/advances.ts#L115)
```ts
{ customerCents: number; supplierCents: number; }
```


<a id="src-worker-accounts-advances-ts-5296"></a>

[AdvanceService.refund](../../src/worker/accounts/advances.ts#L127)
```ts
{ refundId: string; }
```


<a id="src-worker-accounts-advances-ts-8326"></a>

[AdvanceService.apply](../../src/worker/accounts/advances.ts#L198)
```ts
{ allocationId: number; }
```


<a id="src-worker-accounts-advances-ts-12640"></a>

[AdvanceService.reverse](../../src/worker/accounts/advances.ts#L283)
```ts
{ allocationId: number; }
```


<a id="src-worker-accounts-advances-ts-15673"></a>

[AdvanceService.receive](../../src/worker/accounts/advances.ts#L343)
```ts
{ paymentId: string; }
```


<a id="src-worker-accounts-advances-ts-18634"></a>

[AdvanceService.available](../../src/worker/accounts/advances.ts#L418)
```ts
number
```


<a id="src-worker-accounts-installments-ts-1298"></a>

[InstallmentService.list](../../src/worker/accounts/installments.ts#L39)
```ts
Installment[]
```


<a id="src-worker-accounts-installments-ts-1955"></a>

[InstallmentService.reduceDebtWithinTransaction](../../src/worker/accounts/installments.ts#L51)
```ts
void
```


<a id="src-worker-accounts-installments-ts-3691"></a>

[InstallmentService.applySupplierCreditWithinTransaction](../../src/worker/accounts/installments.ts#L90)
```ts
void
```


<a id="src-worker-accounts-installments-ts-5215"></a>

[InstallmentService.reverseSupplierCreditWithinTransaction](../../src/worker/accounts/installments.ts#L124)
```ts
void
```


<a id="src-worker-accounts-installments-ts-6906"></a>

[InstallmentService.applyOpeningCreditWithinTransaction](../../src/worker/accounts/installments.ts#L160)
```ts
void
```


<a id="src-worker-accounts-installments-ts-8946"></a>

[InstallmentService.reverseOpeningCreditWithinTransaction](../../src/worker/accounts/installments.ts#L205)
```ts
void
```


<a id="src-worker-accounts-installments-ts-11304"></a>

[InstallmentService.reverseAllocationWithinTransaction](../../src/worker/accounts/installments.ts#L257)
```ts
void
```


<a id="src-worker-accounts-installments-ts-14472"></a>

[InstallmentService.applyAllocationWithinTransaction](../../src/worker/accounts/installments.ts#L330)
```ts
void
```


<a id="src-worker-accounts-installments-ts-17309"></a>

[InstallmentService.schedule](../../src/worker/accounts/installments.ts#L398)
```ts
Installment[]
```


<a id="src-worker-accounts-period-locks-ts-793"></a>

[PeriodLockService.status](../../src/worker/accounts/period-locks.ts#L23)
```ts
{ revision: number; through: string | null; }
```


<a id="src-worker-accounts-period-locks-ts-976"></a>

[PeriodLockService.assertOpen](../../src/worker/accounts/period-locks.ts#L28)
```ts
void
```


<a id="src-worker-accounts-period-locks-ts-1238"></a>

[PeriodLockService.close](../../src/worker/accounts/period-locks.ts#L35)
```ts
{ revision: number; through: string; }
```


<a id="src-worker-accounts-period-locks-ts-2155"></a>

[PeriodLockService.reopen](../../src/worker/accounts/period-locks.ts#L57)
```ts
{ revision: number; through: null; }
```


<a id="src-worker-accounts-period-locks-ts-3552"></a>

[PeriodLockService.save](../../src/worker/accounts/period-locks.ts#L91)
```ts
void
```


## application

<a id="src-worker-application-ts-10858"></a>

[Application.dispatch](../../src/worker/application.ts#L301)
```ts
unknown
```


## auth

<a id="src-worker-auth-audit-ts-133"></a>

[auth.recordAudit](../../src/worker/auth/audit.ts#L4)
```ts
void
```


<a id="src-worker-auth-password-ts-142"></a>

[auth.hashPassword](../../src/worker/auth/password.ts#L3)
```ts
string
```


<a id="src-worker-auth-password-ts-346"></a>

[auth.verifyPassword](../../src/worker/auth/password.ts#L7)
```ts
boolean
```


<a id="src-worker-auth-service-ts-1563"></a>

[AuthService.user](../../src/worker/auth/service.ts#L46)
```ts
User
```


<a id="src-worker-auth-service-ts-2290"></a>

[AuthService.isSystemAdmin](../../src/worker/auth/service.ts#L59)
```ts
boolean
```


<a id="src-worker-auth-service-ts-2526"></a>

[AuthService.status](../../src/worker/auth/service.ts#L67)
```ts
AuthStatus
```


<a id="src-worker-auth-service-ts-2874"></a>

[AuthService.requireUser](../../src/worker/auth/service.ts#L76)
```ts
User
```


<a id="src-worker-auth-service-ts-4192"></a>

[AuthService.authorize](../../src/worker/auth/service.ts#L106)
```ts
User
```


<a id="src-worker-auth-service-ts-4455"></a>

[AuthService.grant](../../src/worker/auth/service.ts#L112)
```ts
SessionGrant
```


<a id="src-worker-auth-service-ts-5160"></a>

[AuthService.bootstrap](../../src/worker/auth/service.ts#L130)
```ts
SessionGrant
```


<a id="src-worker-auth-service-ts-6307"></a>

[AuthService.login](../../src/worker/auth/service.ts#L165)
```ts
SessionGrant
```


<a id="src-worker-auth-service-ts-8456"></a>

[AuthService.logout](../../src/worker/auth/service.ts#L211)
```ts
null
```


<a id="src-worker-auth-service-ts-8615"></a>

[AuthService.listUsers](../../src/worker/auth/service.ts#L215)
```ts
User[]
```


<a id="src-worker-auth-service-ts-8846"></a>

[AuthService.unlockUser](../../src/worker/auth/service.ts#L221)
```ts
null
```


<a id="src-worker-auth-service-ts-9508"></a>

[AuthService.saveUser](../../src/worker/auth/service.ts#L236)
```ts
User
```


<a id="src-worker-auth-service-ts-14668"></a>

[AuthService.changePassword](../../src/worker/auth/service.ts#L353)
```ts
null
```


## business-units

<a id="src-worker-business-units-service-ts-525"></a>

[BusinessUnitService.list](../../src/worker/business-units/service.ts#L16)
```ts
BusinessUnit[]
```


<a id="src-worker-business-units-service-ts-823"></a>

[BusinessUnitService.resolve](../../src/worker/business-units/service.ts#L23)
```ts
BusinessUnit
```


<a id="src-worker-business-units-service-ts-1341"></a>

[BusinessUnitService.status](../../src/worker/business-units/service.ts#L35)
```ts
BusinessUnitStatus
```


<a id="src-worker-business-units-service-ts-1714"></a>

[BusinessUnitService.rename](../../src/worker/business-units/service.ts#L47)
```ts
BusinessUnitStatus
```


## commercial-orders

<a id="src-worker-commercial-orders-delivery-ts-1074"></a>

[CommercialDeliveryService.deliver](../../src/worker/commercial-orders/delivery.ts#L25)
```ts
{ sale: SaleDetail; note: DeliveryNote; orderRevision: number; status: string; }
```


<a id="src-worker-commercial-orders-queries-ts-534"></a>

[CommercialOrderQueries.detail](../../src/worker/commercial-orders/queries.ts#L17)
```ts
{ deliveries?: unknown[]; document: {}; related: unknown[]; lines: unknown[]; plan: import("../../shared/order-sources").StockPlan | null; }
```


<a id="src-worker-commercial-orders-queries-ts-3632"></a>

[CommercialOrderQueries.list](../../src/worker/commercial-orders/queries.ts#L58)
```ts
{ items: { id: string; kind: "QUOTE" | "ORDER"; status: string; revision: number; customerId: string | null; customerName: string | null; createdAt: string; validUntil: string | null; }[]; nextCursor: string | null; }
```


<a id="src-worker-commercial-orders-reservations-ts-510"></a>

[DraftReservations.available](../../src/worker/commercial-orders/reservations.ts#L12)
```ts
number
```


<a id="src-worker-commercial-orders-reservations-ts-1086"></a>

[DraftReservations.assertCanRemove](../../src/worker/commercial-orders/reservations.ts#L21)
```ts
void
```


<a id="src-worker-commercial-orders-reservations-ts-1575"></a>

[DraftReservations.release](../../src/worker/commercial-orders/reservations.ts#L31)
```ts
{ orderRevision: number; }
```


<a id="src-worker-commercial-orders-reservations-ts-5259"></a>

[DraftReservations.reserve](../../src/worker/commercial-orders/reservations.ts#L122)
```ts
{ id: string; quantityBase: number; orderRevision: number; }
```


<a id="src-worker-commercial-orders-service-ts-1320"></a>

[CommercialOrderService.authorize](../../src/worker/commercial-orders/service.ts#L40)
```ts
void
```


<a id="src-worker-commercial-orders-service-ts-1526"></a>

[CommercialOrderService.detail](../../src/worker/commercial-orders/service.ts#L44)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-2088"></a>

[CommercialOrderService.attachReference](../../src/worker/commercial-orders/service.ts#L55)
```ts
void
```


<a id="src-worker-commercial-orders-service-ts-2879"></a>

[CommercialOrderService.createQuote](../../src/worker/commercial-orders/service.ts#L74)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-3001"></a>

[CommercialOrderService.createOrder](../../src/worker/commercial-orders/service.ts#L77)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-3123"></a>

[CommercialOrderService.createDocument](../../src/worker/commercial-orders/service.ts#L80)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-6061"></a>

[CommercialOrderService.newQuoteVersion](../../src/worker/commercial-orders/service.ts#L161)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-7238"></a>

[CommercialOrderService.acceptQuote](../../src/worker/commercial-orders/service.ts#L184)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-8269"></a>

[CommercialOrderService.transitionQuote](../../src/worker/commercial-orders/service.ts#L205)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-9418"></a>

[CommercialOrderService.convertQuote](../../src/worker/commercial-orders/service.ts#L231)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-12232"></a>

[CommercialOrderService.allocate](../../src/worker/commercial-orders/service.ts#L280)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-16257"></a>

[CommercialOrderService.confirmOrder](../../src/worker/commercial-orders/service.ts#L371)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-17080"></a>

[CommercialOrderService.reduceLine](../../src/worker/commercial-orders/service.ts#L390)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-service-ts-20433"></a>

[CommercialOrderService.cancelOrder](../../src/worker/commercial-orders/service.ts#L471)
```ts
{ id: string; status: string; revision: number; lines: Line[]; }
```


<a id="src-worker-commercial-orders-sources-ts-385"></a>

[commercial-orders.bindSeller](../../src/worker/commercial-orders/sources.ts#L9)
```ts
void
```


<a id="src-worker-commercial-orders-sources-ts-655"></a>

[commercial-orders.stockPlan](../../src/worker/commercial-orders/sources.ts#L14)
```ts
StockPlan
```


<a id="src-worker-commercial-orders-sources-ts-2540"></a>

[commercial-orders.setSources](../../src/worker/commercial-orders/sources.ts#L51)
```ts
{ revision: number; }
```


<a id="src-worker-commercial-orders-sources-ts-5036"></a>

[commercial-orders.deliverySource](../../src/worker/commercial-orders/sources.ts#L112)
```ts
{ source: { id: string; name: string; }; seller: { id: string; name: string; }; location: { id: string; name: string; }; route: string; }
```


## control

<a id="src-worker-control-commercial-ts-1642"></a>

[control.recordStructuredAudit](../../src/worker/control/commercial.ts#L42)
```ts
void
```


<a id="src-worker-control-commercial-ts-2904"></a>

[control.mutationEntity](../../src/worker/control/commercial.ts#L86)
```ts
string | null
```


<a id="src-worker-control-commercial-ts-3212"></a>

[control.mutationState](../../src/worker/control/commercial.ts#L97)
```ts
{ [x: string]: unknown; }
```


<a id="src-worker-control-commercial-ts-4008"></a>

[control.captureAuditState](../../src/worker/control/commercial.ts#L115)
```ts
AuditCapture | null
```


<a id="src-worker-control-commercial-ts-4621"></a>

[control.recordMutationAudit](../../src/worker/control/commercial.ts#L134)
```ts
void
```


<a id="src-worker-control-commercial-ts-5522"></a>

[CommercialControlService.gate](../../src/worker/control/commercial.ts#L166)
```ts
void
```


<a id="src-worker-control-commercial-ts-6104"></a>

[CommercialControlService.execute](../../src/worker/control/commercial.ts#L180)
```ts
unknown
```


<a id="src-worker-control-commercial-ts-13163"></a>

[CommercialControlService.settings](../../src/worker/control/commercial.ts#L380)
```ts
{ marginBasisPoints: number; staleDays: number; revision: number; }
```


<a id="src-worker-control-commercial-ts-13411"></a>

[CommercialControlService.priceSummary](../../src/worker/control/commercial.ts#L387)
```ts
{ total: number; items: { productId: string; name: string; }[]; }
```


<a id="src-worker-control-commercial-ts-13914"></a>

[CommercialControlService.list](../../src/worker/control/commercial.ts#L397)
```ts
CommercialPage
```


<a id="src-worker-control-commercial-ts-21383"></a>

[CommercialControlService.review](../../src/worker/control/commercial.ts#L566)
```ts
{ reviewed: number; }
```


<a id="src-worker-control-commercial-ts-23774"></a>

[CommercialControlService.saveSettings](../../src/worker/control/commercial.ts#L628)
```ts
{ marginBasisPoints: number; staleDays: number; revision: number; }
```


<a id="src-worker-control-commercial-ts-24635"></a>

[CommercialControlService.week](../../src/worker/control/commercial.ts#L653)
```ts
WeeklySummary
```


<a id="src-worker-control-commercial-ts-26055"></a>

[CommercialControlService.snapshot](../../src/worker/control/commercial.ts#L688)
```ts
WeeklySummary
```


<a id="src-worker-control-commercial-ts-26596"></a>

[CommercialControlService.ensureWeekly](../../src/worker/control/commercial.ts#L700)
```ts
WeeklySummary
```


<a id="src-worker-control-commercial-ts-28202"></a>

[CommercialControlService.recoverWeekly](../../src/worker/control/commercial.ts#L742)
```ts
number
```


<a id="src-worker-control-commercial-ts-28813"></a>

[CommercialControlService.activity](../../src/worker/control/commercial.ts#L759)
```ts
{ items: { id: string; entityId: string; operation: string; beforeJson: string | null; afterJson: string | null; reason: string; actorName: string; createdAt: string; }[]; total: number; page: number; limit: number; }
```


<a id="src-worker-control-operations-ts-2103"></a>

[OperationalControlService.execute](../../src/worker/control/operations.ts#L56)
```ts
unknown
```


<a id="src-worker-control-operations-ts-6709"></a>

[OperationalControlService.page](../../src/worker/control/operations.ts#L160)
```ts
{ page: number; limit: number; items: Item[]; total: number; }
```


<a id="src-worker-control-operations-ts-7120"></a>

[OperationalControlService.assertLocation](../../src/worker/control/operations.ts#L172)
```ts
void
```


<a id="src-worker-control-operations-ts-8018"></a>

[OperationalControlService.start](../../src/worker/control/operations.ts#L190)
```ts
CountSession
```


<a id="src-worker-control-operations-ts-9118"></a>

[OperationalControlService.get](../../src/worker/control/operations.ts#L214)
```ts
CountSession
```


<a id="src-worker-control-operations-ts-12468"></a>

[OperationalControlService.line](../../src/worker/control/operations.ts#L299)
```ts
CountSession
```


<a id="src-worker-control-operations-ts-14550"></a>

[OperationalControlService.touch](../../src/worker/control/operations.ts#L357)
```ts
void
```


<a id="src-worker-control-operations-ts-14752"></a>

[OperationalControlService.apply](../../src/worker/control/operations.ts#L362)
```ts
CountSession
```


<a id="src-worker-control-operations-ts-18852"></a>

[OperationalControlService.reconcileLots](../../src/worker/control/operations.ts#L468)
```ts
void
```


<a id="src-worker-control-operations-ts-22176"></a>

[OperationalControlService.expiries](../../src/worker/control/operations.ts#L562)
```ts
{ items: import("../../shared/operational-control").ExpiryRow[]; page: number; limit: number; total: number; }
```


<a id="src-worker-control-operations-ts-26020"></a>

[OperationalControlService.cash](../../src/worker/control/operations.ts#L635)
```ts
{ summary?: unknown; page: number; limit: number; items: unknown[]; total: number; }
```


<a id="src-worker-control-operations-ts-28016"></a>

[OperationalControlService.review](../../src/worker/control/operations.ts#L682)
```ts
{ revision: number; }
```


<a id="src-worker-control-operations-ts-29666"></a>

[OperationalControlService.obligation](../../src/worker/control/operations.ts#L717)
```ts
{ balance_cents: number; due_on: string | null; due_revision: number; }
```


<a id="src-worker-control-operations-ts-31293"></a>

[OperationalControlService.agenda](../../src/worker/control/operations.ts#L754)
```ts
{ summary: { receivableCents: number; payableCents: number; }; page: number; limit: number; kind: "ALL" | "CUSTOMER" | "SUPPLIER"; bucket: "ALL" | "WEEK" | "OVERDUE" | "NEXT" | "NO_DATE"; today?: string | undefined; partyId?: string | undefined; items: unknown[]; total: number; }
```


<a id="src-worker-control-operations-ts-35048"></a>

[OperationalControlService.due](../../src/worker/control/operations.ts#L813)
```ts
{ dueOn: string | null; revision: number; }
```


<a id="src-worker-control-operations-ts-39109"></a>

[OperationalControlService.export](../../src/worker/control/operations.ts#L909)
```ts
{ title: string; filters: Record<string, unknown>; sheets: ({ name: string; columns: string[]; rows: Record<string, unknown>[]; } | { name: string; columns: string[]; rows: { filtro: string; valor: string; }[]; })[]; }
```


<a id="src-worker-control-replenishment-ts-2122"></a>

[DestinationStock.record](../../src/worker/control/replenishment.ts#L57)
```ts
{ quantityBase: number; revision: number; state: import("../../shared/stock").StockState; productId: string; name: string; sku: string; barcode: string | null; unit: "UNIT" | "KG"; minStockBase: number; initialized: boolean; trackStock: boolean; active: boolean; productRevision: number; }
```


<a id="src-worker-control-replenishment-ts-3445"></a>

[DestinationLots.receive](../../src/worker/control/replenishment.ts#L97)
```ts
import("../../shared/lots").InventoryLot
```


<a id="src-worker-control-replenishment-ts-3680"></a>

[ReplenishmentService.enabled](../../src/worker/control/replenishment.ts#L104)
```ts
boolean
```


<a id="src-worker-control-replenishment-ts-3796"></a>

[ReplenishmentService.execute](../../src/worker/control/replenishment.ts#L107)
```ts
unknown
```


<a id="src-worker-control-replenishment-ts-14088"></a>

[ReplenishmentService.calendar](../../src/worker/control/replenishment.ts#L345)
```ts
ReplenishmentCalendar
```


<a id="src-worker-control-replenishment-ts-14723"></a>

[ReplenishmentService.saveCalendar](../../src/worker/control/replenishment.ts#L359)
```ts
ReplenishmentCalendar
```


<a id="src-worker-control-replenishment-ts-15387"></a>

[ReplenishmentService.mutate](../../src/worker/control/replenishment.ts#L378)
```ts
ReplenishmentOrder
```


<a id="src-worker-control-replenishment-ts-16562"></a>

[ReplenishmentService.checked](../../src/worker/control/replenishment.ts#L416)
```ts
ReplenishmentOrder
```


<a id="src-worker-control-replenishment-ts-16822"></a>

[ReplenishmentService.create](../../src/worker/control/replenishment.ts#L425)
```ts
ReplenishmentOrder
```


<a id="src-worker-control-replenishment-ts-19183"></a>

[ReplenishmentService.receive](../../src/worker/control/replenishment.ts#L479)
```ts
ReplenishmentOrder
```


<a id="src-worker-control-replenishment-ts-23291"></a>

[ReplenishmentService.resolveObservation](../../src/worker/control/replenishment.ts#L569)
```ts
ReplenishmentOrder
```


<a id="src-worker-control-replenishment-ts-25419"></a>

[ReplenishmentService.detail](../../src/worker/control/replenishment.ts#L609)
```ts
ReplenishmentOrder
```


<a id="src-worker-control-replenishment-ts-27869"></a>

[ReplenishmentService.list](../../src/worker/control/replenishment.ts#L641)
```ts
{ items: ReplenishmentOrder[]; total: number; nextOffset: number | null; }
```


<a id="src-worker-control-replenishment-ts-31868"></a>

[ReplenishmentService.suggest](../../src/worker/control/replenishment.ts#L744)
```ts
SuggestionPage
```


<a id="src-worker-control-service-ts-1223"></a>

[ControlService.previewPreparedOpenings](../../src/worker/control/service.ts#L24)
```ts
{ hash: string; fileHash: string; rows: { row: number; externalId: string; name: string; direction: ("RECEIVABLE" | "PAYABLE" | "CUSTOMER_CREDIT" | "SUPPLIER_CREDIT") | null; amountCents: number | null; errors: string[]; }[]; totalReceivableCents: number; totalPayableCents: number; totalCustomerCreditCents: number; totalSupplierCreditCents: number; token: `${string}-${string}-${string}-${string}-${string}`; }
```


<a id="src-worker-control-service-ts-2152"></a>

[ControlService.previewPreparedXlsx](../../src/worker/control/service.ts#L46)
```ts
{ hash: string; fileHash: string; rows: { row: number; externalId: string; name: string; direction: ("RECEIVABLE" | "PAYABLE" | "CUSTOMER_CREDIT" | "SUPPLIER_CREDIT") | null; amountCents: number | null; errors: string[]; }[]; totalReceivableCents: number; totalPayableCents: number; totalCustomerCreditCents: number; totalSupplierCreditCents: number; token: `${string}-${string}-${string}-${string}-${string}`; } | { fileHash: string; hash: string; rows: { row: number; externalId: string; name: string; role: "CUSTOMER" | "SUPPLIER" | null; errors: string[]; }[]; token: `${string}-${string}-${string}-${string}-${string}`; }
```


<a id="src-worker-control-service-ts-3867"></a>

[ControlService.execute](../../src/worker/control/service.ts#L95)
```ts
unknown
```


<a id="src-worker-control-workspace-ts-1352"></a>

[WorkspaceControlService.access](../../src/worker/control/workspace.ts#L42)
```ts
void
```


<a id="src-worker-control-workspace-ts-1875"></a>

[WorkspaceControlService.row](../../src/worker/control/workspace.ts#L53)
```ts
SavedView<{ categoryIds?: string[] | undefined; brandIds?: string[] | undefined; statuses?: string[] | undefined; stockFilters?: ("UNKNOWN" | "OUT" | "LOW" | "NEGATIVE" | "OK" | "DISABLED" | "SHORTAGES")[] | undefined; views?: ("CURRENT" | "SCHEDULED" | "OTHER")[] | undefined; roles?: ("ADMIN" | "OWNER" | "SUPERVISOR" | "SELLER")[] | undefined; terminalIds?: string[] | undefined; locationIds?: string[] | undefined; operations?: string[] | undefined; role?: "ADMIN" | "OWNER" | "SUPERVISOR" | "SELLER" | "CONSULTANT" | undefined; query?: string | undefined; status?: string | undefined; filter?: string | undefined; view?: "CURRENT" | "SCHEDULED" | "OTHER" | "ALL" | undefined; categoryId?: string | undefined; brandId?: string | undefined; locationId?: string | undefined; terminalId?: string | undefined; productId?: string | undefined; lotId?: string | undefined; accountId?: string | undefined; customerId?: string | undefined; supplierId?: string | undefined; saleId?: string | undefined; businessUnitId?: string | undefined; purchaseId?: string | undefined; month?: string | undefined; fromDate?: string | undefined; toDate?: string | undefined; from?: string | undefined; to?: string | undefined; preset?: "TODAY" | "WEEK" | "MONTH" | "CUSTOM" | undefined; rank?: "revenue" | "units" | "kilos" | "categories" | undefined; topCount?: 10 | 5 | 15 | 25 | 50 | undefined; activeOnly?: boolean | undefined; includeInactive?: boolean | undefined; operation?: string | undefined; }>
```


<a id="src-worker-control-workspace-ts-2101"></a>

[WorkspaceControlService.execute](../../src/worker/control/workspace.ts#L63)
```ts
unknown
```


<a id="src-worker-control-workspace-ts-7346"></a>

[WorkspaceControlService.home](../../src/worker/control/workspace.ts#L195)
```ts
ControlHome
```


## costs

<a id="src-worker-costs-service-ts-822"></a>

[CostService.get](../../src/worker/costs/service.ts#L24)
```ts
ProductCost | null
```


<a id="src-worker-costs-service-ts-1682"></a>

[CostService.getUsable](../../src/worker/costs/service.ts#L47)
```ts
ProductCost | null
```


<a id="src-worker-costs-service-ts-1995"></a>

[CostService.setReference](../../src/worker/costs/service.ts#L55)
```ts
ProductCost
```


<a id="src-worker-costs-service-ts-3450"></a>

[CostService.invalidateForUnitChange](../../src/worker/costs/service.ts#L93)
```ts
void
```


<a id="src-worker-costs-service-ts-4243"></a>

[CostService.invalidateForSupplierInvoiceDifference](../../src/worker/costs/service.ts#L123)
```ts
void
```


<a id="src-worker-costs-service-ts-4872"></a>

[CostService.receive](../../src/worker/costs/service.ts#L143)
```ts
ProductCost
```


<a id="src-worker-costs-service-ts-6034"></a>

[CostService.canReversePurchaseItem](../../src/worker/costs/service.ts#L178)
```ts
{ reversible: boolean; reason: string | null; }
```


<a id="src-worker-costs-service-ts-6698"></a>

[CostService.reversePurchaseItem](../../src/worker/costs/service.ts#L191)
```ts
ProductCost | null
```


<a id="src-worker-costs-service-ts-8488"></a>

[CostService.write](../../src/worker/costs/service.ts#L238)
```ts
ProductCost
```


<a id="src-worker-costs-service-ts-9810"></a>

[CostService.clear](../../src/worker/costs/service.ts#L283)
```ts
void
```


<a id="src-worker-costs-service-ts-10144"></a>

[CostService.insertEvent](../../src/worker/costs/service.ts#L293)
```ts
void
```


## customers

<a id="src-worker-customers-service-ts-1204"></a>

[customers.toCustomer](../../src/worker/customers/service.ts#L43)
```ts
Customer
```


<a id="src-worker-customers-service-ts-1888"></a>

[CustomerService.collectionsWithNumbers](../../src/worker/customers/service.ts#L67)
```ts
string
```


<a id="src-worker-customers-service-ts-2586"></a>

[CustomerService.hasOpenings](../../src/worker/customers/service.ts#L78)
```ts
boolean
```


<a id="src-worker-customers-service-ts-2777"></a>

[CustomerService.assertNoOpeningCredit](../../src/worker/customers/service.ts#L85)
```ts
void
```


<a id="src-worker-customers-service-ts-3339"></a>

[CustomerService.save](../../src/worker/customers/service.ts#L104)
```ts
Customer
```


<a id="src-worker-customers-service-ts-4934"></a>

[CustomerService.get](../../src/worker/customers/service.ts#L148)
```ts
Customer
```


<a id="src-worker-customers-service-ts-5713"></a>

[CustomerService.search](../../src/worker/customers/service.ts#L170)
```ts
CustomerPage
```


<a id="src-worker-customers-service-ts-8369"></a>

[CustomerService.setCredit](../../src/worker/customers/service.ts#L234)
```ts
Customer
```


<a id="src-worker-customers-service-ts-9329"></a>

[CustomerService.setActive](../../src/worker/customers/service.ts#L255)
```ts
Customer
```


<a id="src-worker-customers-service-ts-10053"></a>

[CustomerService.recordSale](../../src/worker/customers/service.ts#L272)
```ts
void
```


<a id="src-worker-customers-service-ts-11544"></a>

[CustomerService.reverseSale](../../src/worker/customers/service.ts#L302)
```ts
void
```


<a id="src-worker-customers-service-ts-13561"></a>

[CustomerService.applyReturn](../../src/worker/customers/service.ts#L357)
```ts
number
```


<a id="src-worker-customers-service-ts-14712"></a>

[CustomerService.collect](../../src/worker/customers/service.ts#L381)
```ts
CustomerCollection
```


<a id="src-worker-customers-service-ts-22402"></a>

[CustomerService.register](../../src/worker/customers/service.ts#L566)
```ts
import("../../shared/customers").CollectionRow[]
```


<a id="src-worker-customers-service-ts-24099"></a>

[CustomerService.detail](../../src/worker/customers/service.ts#L594)
```ts
CustomerAccount
```


<a id="src-worker-customers-service-ts-27451"></a>

[CustomerService.collection](../../src/worker/customers/service.ts#L671)
```ts
CustomerCollection
```


## db

<a id="src-worker-db-connection-ts-281"></a>

[db.openDatabase](../../src/worker/db/connection.ts#L8)
```ts
BetterSqlite3.Database
```


<a id="src-worker-db-migrations-ts-8061"></a>

[db.migrate](../../src/worker/db/migrations.ts#L159)
```ts
void
```


## delivery-notes

<a id="src-worker-delivery-notes-service-ts-2561"></a>

[DeliveryNoteService.allowed](../../src/worker/delivery-notes/service.ts#L79)
```ts
void
```


<a id="src-worker-delivery-notes-service-ts-3371"></a>

[DeliveryNoteService.sources](../../src/worker/delivery-notes/service.ts#L90)
```ts
DeliveryNoteSource[]
```


<a id="src-worker-delivery-notes-service-ts-4513"></a>

[DeliveryNoteService.goods](../../src/worker/delivery-notes/service.ts#L117)
```ts
{ origin: string; destination: string; items: { lots?: { code: string; quantity: number; }[]; sourceItemId: string; productId: string; sku: string; name: string; unit: "UNIT" | "KG"; quantityBase: number; }[]; }
```


<a id="src-worker-delivery-notes-service-ts-7274"></a>

[DeliveryNoteService.row](../../src/worker/delivery-notes/service.ts#L174)
```ts
{ id: string; number: number; kind: DeliveryNoteKind; sale_id: string | null; purchase_id: string | null; transfer_id: string | null; status: DeliveryNote["status"]; revision: number; created_at_utc: string; actor_name: string; snapshot_json: string; supersedes_id: string | null; source_status: string; supersedes_number: number | null; delivered_at_utc: string | null; delivered_by_name: string | null; delivery_reason: string | null; cancelled_at_utc: string | null; cancelled_by_name: string | null; cancel_reason: string | null; }
```


<a id="src-worker-delivery-notes-service-ts-7491"></a>

[DeliveryNoteService.render](../../src/worker/delivery-notes/service.ts#L179)
```ts
DeliveryNote
```


<a id="src-worker-delivery-notes-service-ts-8246"></a>

[DeliveryNoteService.detail](../../src/worker/delivery-notes/service.ts#L201)
```ts
DeliveryNote
```


<a id="src-worker-delivery-notes-service-ts-11216"></a>

[DeliveryNoteService.list](../../src/worker/delivery-notes/service.ts#L264)
```ts
{ items: DeliveryNote[]; total: number; }
```


<a id="src-worker-delivery-notes-service-ts-14005"></a>

[DeliveryNoteService.create](../../src/worker/delivery-notes/service.ts#L311)
```ts
DeliveryNote
```


<a id="src-worker-delivery-notes-service-ts-17746"></a>

[DeliveryNoteService.act](../../src/worker/delivery-notes/service.ts#L405)
```ts
DeliveryNote
```


## drafts

<a id="src-worker-drafts-ts-323"></a>

[DraftRepository.get](../../src/worker/drafts.ts#L8)
```ts
DraftRecord | null
```


<a id="src-worker-drafts-ts-760"></a>

[DraftRepository.save](../../src/worker/drafts.ts#L21)
```ts
DraftRecord
```


<a id="src-worker-drafts-ts-1798"></a>

[DraftRepository.cancel](../../src/worker/drafts.ts#L47)
```ts
null
```


## expenses

<a id="src-worker-expenses-service-ts-1200"></a>

[ExpenseService.categories](../../src/worker/expenses/service.ts#L31)
```ts
{ revision: number; categories: { key: string; name: string; active: boolean; }[]; }
```


<a id="src-worker-expenses-service-ts-1689"></a>

[ExpenseService.saveCategories](../../src/worker/expenses/service.ts#L44)
```ts
{ revision: number; categories: { key: string; name: string; active: boolean; }[]; }
```


<a id="src-worker-expenses-service-ts-3114"></a>

[ExpenseService.payments](../../src/worker/expenses/service.ts#L71)
```ts
{ items: { id: string; createdAt: string; businessDate: string; method: string; amountCents: number; refundDate: string | null; refundReason: string | null; }[]; nextCursor: { cursorAt: string; cursorId: string; } | null; }
```


<a id="src-worker-expenses-service-ts-4207"></a>

[ExpenseService.refundPayment](../../src/worker/expenses/service.ts#L99)
```ts
Expense
```


<a id="src-worker-expenses-service-ts-9516"></a>

[ExpenseService.get](../../src/worker/expenses/service.ts#L221)
```ts
Expense
```


<a id="src-worker-expenses-service-ts-9726"></a>

[ExpenseService.list](../../src/worker/expenses/service.ts#L226)
```ts
{ items: Expense[]; nextCursor: { cursorDate: string; cursorId: string; } | null; }
```


<a id="src-worker-expenses-service-ts-10440"></a>

[ExpenseService.post](../../src/worker/expenses/service.ts#L248)
```ts
Expense
```


<a id="src-worker-expenses-service-ts-13267"></a>

[ExpenseService.reverse](../../src/worker/expenses/service.ts#L317)
```ts
Expense
```


<a id="src-worker-expenses-service-ts-14389"></a>

[ExpenseService.pay](../../src/worker/expenses/service.ts#L342)
```ts
Expense
```


<a id="src-worker-expenses-service-ts-18163"></a>

[ExpenseService.total](../../src/worker/expenses/service.ts#L436)
```ts
number
```


<a id="src-worker-expenses-service-ts-18578"></a>

[ExpenseService.result](../../src/worker/expenses/service.ts#L447)
```ts
{ expensesCents: number; estimatedOperatingResultCents: number; coveredNetCents: number; missingCostLineCount: number; coverageBasisPoints: number; }
```


<a id="src-worker-expenses-service-ts-19151"></a>

[expenses.zDates](../../src/worker/expenses/service.ts#L462)
```ts
void
```


## features

<a id="src-worker-features-service-ts-872"></a>

[FeatureService.planService](../../src/worker/features/service.ts#L27)
```ts
CommercialPlanService | null
```


<a id="src-worker-features-service-ts-1147"></a>

[FeatureService.assertRequestedPlan](../../src/worker/features/service.ts#L34)
```ts
void
```


<a id="src-worker-features-service-ts-1532"></a>

[FeatureService.preview](../../src/worker/features/service.ts#L43)
```ts
{ revision: number; dependencies: { feature: "CUSTOMER_CREDIT" | "REPLENISHMENT" | "STOCK_CONTROL" | "MONTHLY_DASHBOARD" | "RECEIPTS" | "PRODUCT_LABELS" | "SUPPLIERS_PURCHASES" | "COSTS_MARGIN" | "RETURNS" | "LOTS" | "PROMOTIONS" | "NOTIFICATIONS" | "SUPPLIER_ACCOUNTS" | "CUSTOMERS" | "LOCATIONS_TRANSFERS" | "DELIVERY_NOTES_SALES" | "DELIVERY_NOTES_PURCHASES" | "DELIVERY_NOTES_INTERNAL" | "PREPARED_ORDERS" | "BUSINESS_UNITS" | "EXPENSES" | "PURCHASE_INVOICING" | "QUOTATIONS" | "CUSTOMER_ORDERS" | "STOCK_RESERVATIONS" | "PARTIAL_DELIVERIES" | "CUSTOMER_ADVANCES" | "SUPPLIER_ADVANCES" | "OPENING_IMPORTS" | "SUPPLIER_RETURNS" | "MANUAL_TREASURY" | "PERIOD_LOCKS" | "PRODUCT_PRESENTATIONS" | "CUSTOMER_PRICE_LISTS" | "PAYMENT_TERMS"; requires: "CUSTOMER_CREDIT" | "REPLENISHMENT" | "STOCK_CONTROL" | "MONTHLY_DASHBOARD" | "RECEIPTS" | "PRODUCT_LABELS" | "SUPPLIERS_PURCHASES" | "COSTS_MARGIN" | "RETURNS" | "LOTS" | "PROMOTIONS" | "NOTIFICATIONS" | "SUPPLIER_ACCOUNTS" | "CUSTOMERS" | "LOCATIONS_TRANSFERS" | "DELIVERY_NOTES_SALES" | "DELIVERY_NOTES_PURCHASES" | "DELIVERY_NOTES_INTERNAL" | "PREPARED_ORDERS" | "BUSINESS_UNITS" | "EXPENSES" | "PURCHASE_INVOICING" | "QUOTATIONS" | "CUSTOMER_ORDERS" | "STOCK_RESERVATIONS" | "PARTIAL_DELIVERIES" | "CUSTOMER_ADVANCES" | "SUPPLIER_ADVANCES" | "OPENING_IMPORTS" | "SUPPLIER_RETURNS" | "MANUAL_TREASURY" | "PERIOD_LOCKS" | "PRODUCT_PRESENTATIONS" | "CUSTOMER_PRICE_LISTS" | "PAYMENT_TERMS"; }[]; pending: { feature: FeatureKey; count: number; description: string; }[]; }
```


<a id="src-worker-features-service-ts-11496"></a>

[FeatureService.pendingSupplierReturns](../../src/worker/features/service.ts#L291)
```ts
number
```


<a id="src-worker-features-service-ts-11978"></a>

[FeatureService.pendingReservations](../../src/worker/features/service.ts#L308)
```ts
number
```


<a id="src-worker-features-service-ts-12332"></a>

[FeatureService.pendingCommercialOrders](../../src/worker/features/service.ts#L322)
```ts
number
```


<a id="src-worker-features-service-ts-12935"></a>

[FeatureService.pendingOpenings](../../src/worker/features/service.ts#L342)
```ts
number
```


<a id="src-worker-features-service-ts-13281"></a>

[FeatureService.pendingAdvances](../../src/worker/features/service.ts#L356)
```ts
number
```


<a id="src-worker-features-service-ts-13964"></a>

[FeatureService.pendingSeparateReceipts](../../src/worker/features/service.ts#L374)
```ts
number
```


<a id="src-worker-features-service-ts-14760"></a>

[FeatureService.pendingSupplierInvoices](../../src/worker/features/service.ts#L396)
```ts
number
```


<a id="src-worker-features-service-ts-15273"></a>

[FeatureService.schemaAvailability](../../src/worker/features/service.ts#L410)
```ts
Map<"CUSTOMER_CREDIT" | "REPLENISHMENT" | "STOCK_CONTROL" | "MONTHLY_DASHBOARD" | "RECEIPTS" | "PRODUCT_LABELS" | "SUPPLIERS_PURCHASES" | "COSTS_MARGIN" | "RETURNS" | "LOTS" | "PROMOTIONS" | "NOTIFICATIONS" | "SUPPLIER_ACCOUNTS" | "CUSTOMERS" | "LOCATIONS_TRANSFERS" | "DELIVERY_NOTES_SALES" | "DELIVERY_NOTES_PURCHASES" | "DELIVERY_NOTES_INTERNAL" | "PREPARED_ORDERS" | "BUSINESS_UNITS" | "EXPENSES" | "PURCHASE_INVOICING" | "QUOTATIONS" | "CUSTOMER_ORDERS" | "STOCK_RESERVATIONS" | "PARTIAL_DELIVERIES" | "CUSTOMER_ADVANCES" | "SUPPLIER_ADVANCES" | "OPENING_IMPORTS" | "SUPPLIER_RETURNS" | "MANUAL_TREASURY" | "PERIOD_LOCKS" | "PRODUCT_PRESENTATIONS" | "CUSTOMER_PRICE_LISTS" | "PAYMENT_TERMS", boolean>
```


<a id="src-worker-features-service-ts-17378"></a>

[FeatureService.status](../../src/worker/features/service.ts#L477)
```ts
{ revision: number; enabled: { REPLENISHMENT: boolean; STOCK_CONTROL: boolean; MONTHLY_DASHBOARD: boolean; RECEIPTS: boolean; PRODUCT_LABELS: boolean; SUPPLIERS_PURCHASES: boolean; COSTS_MARGIN: boolean; RETURNS: boolean; LOTS: boolean; PROMOTIONS: boolean; NOTIFICATIONS: boolean; SUPPLIER_ACCOUNTS: boolean; CUSTOMERS: boolean; CUSTOMER_CREDIT: boolean; LOCATIONS_TRANSFERS: boolean; DELIVERY_NOTES_SALES: boolean; DELIVERY_NOTES_PURCHASES: boolean; DELIVERY_NOTES_INTERNAL: boolean; PREPARED_ORDERS: boolean; BUSINESS_UNITS: boolean; EXPENSES: boolean; PURCHASE_INVOICING: boolean; QUOTATIONS: boolean; CUSTOMER_ORDERS: boolean; STOCK_RESERVATIONS: boolean; PARTIAL_DELIVERIES: boolean; CUSTOMER_ADVANCES: boolean; SUPPLIER_ADVANCES: boolean; OPENING_IMPORTS: boolean; SUPPLIER_RETURNS: boolean; MANUAL_TREASURY: boolean; PERIOD_LOCKS: boolean; PRODUCT_PRESENTATIONS: boolean; CUSTOMER_PRICE_LISTS: boolean; PAYMENT_TERMS: boolean; }; features: { key: "CUSTOMER_CREDIT" | "REPLENISHMENT" | "STOCK_CONTROL" | "MONTHLY_DASHBOARD" | "RECEIPTS" | "PRODUCT_LABELS" | "SUPPLIERS_PURCHASES" | "COSTS_MARGIN" | "RETURNS" | "LOTS" | "PROMOTIONS" | "NOTIFICATIONS" | "SUPPLIER_ACCOUNTS" | "CUSTOMERS" | "LOCATIONS_TRANSFERS" | "DELIVERY_NOTES_SALES" | "DELIVERY_NOTES_PURCHASES" | "DELIVERY_NOTES_INTERNAL" | "PREPARED_ORDERS" | "BUSINESS_UNITS" | "EXPENSES" | "PURCHASE_INVOICING" | "QUOTATIONS" | "CUSTOMER_ORDERS" | "STOCK_RESERVATIONS" | "PARTIAL_DELIVERIES" | "CUSTOMER_ADVANCES" | "SUPPLIER_ADVANCES" | "OPENING_IMPORTS" | "SUPPLIER_RETURNS" | "MANUAL_TREASURY" | "PERIOD_LOCKS" | "PRODUCT_PRESENTATIONS" | "CUSTOMER_PRICE_LISTS" | "PAYMENT_TERMS"; name: string; description: string; enabled: boolean; mode?: "ACTIVE" | "CLOSING" | "OFF" | undefined; previouslyConfigured?: boolean | undefined; entitled?: boolean | undefined; available?: boolean | undefined; minimumPlan?: "NEGRA" | "NACAR" | "DORADA" | undefined; }[]; plan?: { code: "LEGACY" | "NEGRA" | "NACAR" | "DORADA"; label: string; revision: number; } | undefined; }
```


<a id="src-worker-features-service-ts-19270"></a>

[FeatureService.isEnabled](../../src/worker/features/service.ts#L529)
```ts
boolean
```


<a id="src-worker-features-service-ts-19414"></a>

[FeatureService.assertOperation](../../src/worker/features/service.ts#L533)
```ts
void
```


<a id="src-worker-features-service-ts-24244"></a>

[FeatureService.change](../../src/worker/features/service.ts#L673)
```ts
{ revision: number; enabled: { REPLENISHMENT: boolean; STOCK_CONTROL: boolean; MONTHLY_DASHBOARD: boolean; RECEIPTS: boolean; PRODUCT_LABELS: boolean; SUPPLIERS_PURCHASES: boolean; COSTS_MARGIN: boolean; RETURNS: boolean; LOTS: boolean; PROMOTIONS: boolean; NOTIFICATIONS: boolean; SUPPLIER_ACCOUNTS: boolean; CUSTOMERS: boolean; CUSTOMER_CREDIT: boolean; LOCATIONS_TRANSFERS: boolean; DELIVERY_NOTES_SALES: boolean; DELIVERY_NOTES_PURCHASES: boolean; DELIVERY_NOTES_INTERNAL: boolean; PREPARED_ORDERS: boolean; BUSINESS_UNITS: boolean; EXPENSES: boolean; PURCHASE_INVOICING: boolean; QUOTATIONS: boolean; CUSTOMER_ORDERS: boolean; STOCK_RESERVATIONS: boolean; PARTIAL_DELIVERIES: boolean; CUSTOMER_ADVANCES: boolean; SUPPLIER_ADVANCES: boolean; OPENING_IMPORTS: boolean; SUPPLIER_RETURNS: boolean; MANUAL_TREASURY: boolean; PERIOD_LOCKS: boolean; PRODUCT_PRESENTATIONS: boolean; CUSTOMER_PRICE_LISTS: boolean; PAYMENT_TERMS: boolean; }; features: { key: "CUSTOMER_CREDIT" | "REPLENISHMENT" | "STOCK_CONTROL" | "MONTHLY_DASHBOARD" | "RECEIPTS" | "PRODUCT_LABELS" | "SUPPLIERS_PURCHASES" | "COSTS_MARGIN" | "RETURNS" | "LOTS" | "PROMOTIONS" | "NOTIFICATIONS" | "SUPPLIER_ACCOUNTS" | "CUSTOMERS" | "LOCATIONS_TRANSFERS" | "DELIVERY_NOTES_SALES" | "DELIVERY_NOTES_PURCHASES" | "DELIVERY_NOTES_INTERNAL" | "PREPARED_ORDERS" | "BUSINESS_UNITS" | "EXPENSES" | "PURCHASE_INVOICING" | "QUOTATIONS" | "CUSTOMER_ORDERS" | "STOCK_RESERVATIONS" | "PARTIAL_DELIVERIES" | "CUSTOMER_ADVANCES" | "SUPPLIER_ADVANCES" | "OPENING_IMPORTS" | "SUPPLIER_RETURNS" | "MANUAL_TREASURY" | "PERIOD_LOCKS" | "PRODUCT_PRESENTATIONS" | "CUSTOMER_PRICE_LISTS" | "PAYMENT_TERMS"; name: string; description: string; enabled: boolean; mode?: "ACTIVE" | "CLOSING" | "OFF" | undefined; previouslyConfigured?: boolean | undefined; entitled?: boolean | undefined; available?: boolean | undefined; minimumPlan?: "NEGRA" | "NACAR" | "DORADA" | undefined; }[]; plan?: { code: "LEGACY" | "NEGRA" | "NACAR" | "DORADA"; label: string; revision: number; } | undefined; }
```


## funds

<a id="src-worker-funds-link-account-payment-ts-300"></a>

[funds.linkAccountPayment](../../src/worker/funds/link-account-payment.ts#L8)
```ts
void
```


<a id="src-worker-funds-link-sale-payment-ts-422"></a>

[funds.linkSalePayment](../../src/worker/funds/link-sale-payment.ts#L10)
```ts
void
```


<a id="src-worker-funds-link-sale-payment-ts-2378"></a>

[funds.refundSalePayment](../../src/worker/funds/link-sale-payment.ts#L59)
```ts
void
```


<a id="src-worker-funds-service-ts-869"></a>

[FundsService.unlinkedPayments](../../src/worker/funds/service.ts#L27)
```ts
{ items: { id: string; businessDate: string; method: string; direction: string; amountCents: number; partyName: string; }[]; nextCursor: { date: string; id: string; } | null; }
```


<a id="src-worker-funds-service-ts-2385"></a>

[FundsService.linkPayment](../../src/worker/funds/service.ts#L65)
```ts
{ id: string; }
```


<a id="src-worker-funds-service-ts-6657"></a>

[FundsService.depositFromCash](../../src/worker/funds/service.ts#L167)
```ts
{ id: string; cashMovementId: string; }
```


<a id="src-worker-funds-service-ts-10086"></a>

[FundsService.refundCharge](../../src/worker/funds/service.ts#L248)
```ts
{ id: string; expenseId: string; }
```


<a id="src-worker-funds-service-ts-13700"></a>

[FundsService.charge](../../src/worker/funds/service.ts#L331)
```ts
{ id: string; expenseId: string; }
```


<a id="src-worker-funds-service-ts-16871"></a>

[FundsService.accounts](../../src/worker/funds/service.ts#L407)
```ts
{ items: { id: string; name: string; active: number; openingDate: string; balanceCents: number; }[]; nextCursor: { name: string; id: string; } | null; }
```


<a id="src-worker-funds-service-ts-17814"></a>

[FundsService.paymentAccounts](../../src/worker/funds/service.ts#L431)
```ts
{ items: { id: string; name: string; active: number; }[]; nextCursor: { name: string; id: string; } | null; }
```


<a id="src-worker-funds-service-ts-18479"></a>

[FundsService.movements](../../src/worker/funds/service.ts#L451)
```ts
{ items: { id: string; kind: string; amountCents: number; businessDate: string; reference: string | null; externalDate: string | null; revision: number; }[]; nextCursor: { date: string; id: string; } | null; }
```


<a id="src-worker-funds-service-ts-19655"></a>

[FundsService.unreconcile](../../src/worker/funds/service.ts#L476)
```ts
{ revision: number; }
```


<a id="src-worker-funds-service-ts-21385"></a>

[FundsService.reconcile](../../src/worker/funds/service.ts#L514)
```ts
{ revision: number; }
```


<a id="src-worker-funds-service-ts-23429"></a>

[FundsService.balance](../../src/worker/funds/service.ts#L558)
```ts
number
```


<a id="src-worker-funds-service-ts-23904"></a>

[FundsService.record](../../src/worker/funds/service.ts#L568)
```ts
{ id: string; }
```


<a id="src-worker-funds-service-ts-26350"></a>

[FundsService.open](../../src/worker/funds/service.ts#L623)
```ts
{ id: string; }
```


<a id="src-worker-funds-service-ts-28150"></a>

[FundsService.transfer](../../src/worker/funds/service.ts#L668)
```ts
{ outId: string; inId: string; }
```


## imports

<a id="src-worker-imports-fair-scheduler-ts-370"></a>

[ImportFairScheduler.enqueueInteractive](../../src/worker/imports/fair-scheduler.ts#L11)
```ts
void
```


<a id="src-worker-imports-fair-scheduler-ts-447"></a>

[ImportFairScheduler.enqueueImport](../../src/worker/imports/fair-scheduler.ts#L14)
```ts
void
```


<a id="src-worker-imports-fair-scheduler-ts-516"></a>

[ImportFairScheduler.next](../../src/worker/imports/fair-scheduler.ts#L18)
```ts
T | undefined
```


<a id="src-worker-imports-opening-accounts-ts-513"></a>

[imports.assertCurrentPeriodOpen](../../src/worker/imports/opening-accounts.ts#L12)
```ts
void
```


<a id="src-worker-imports-opening-accounts-ts-2012"></a>

[OpeningAccountService.reverseCreditApplication](../../src/worker/imports/opening-accounts.ts#L58)
```ts
{ allocationId: string; }
```


<a id="src-worker-imports-opening-accounts-ts-5817"></a>

[OpeningAccountService.applyCredit](../../src/worker/imports/opening-accounts.ts#L145)
```ts
{ allocationId: string; }
```


<a id="src-worker-imports-opening-accounts-ts-10955"></a>

[OpeningAccountService.setDueDate](../../src/worker/imports/opening-accounts.ts#L255)
```ts
{ dueOn: string | null; revision: number; }
```


<a id="src-worker-imports-opening-accounts-ts-12954"></a>

[OpeningAccountService.pending](../../src/worker/imports/opening-accounts.ts#L305)
```ts
{ id: string; partyId: string; name: string; direction: "RECEIVABLE" | "PAYABLE"; businessDate: string; originalCents: number; balanceCents: number; dueOn: string | null; dueRevision: number; }[]
```


<a id="src-worker-imports-opening-accounts-ts-14119"></a>

[OpeningAccountService.summary](../../src/worker/imports/opening-accounts.ts#L338)
```ts
{ receivableCents: number; payableCents: number; customerCreditCents: number; supplierCreditCents: number; }
```


<a id="src-worker-imports-opening-accounts-ts-14882"></a>

[OpeningAccountService.settle](../../src/worker/imports/opening-accounts.ts#L357)
```ts
{ paymentId: string; }
```


<a id="src-worker-imports-opening-adaptive-chunks-ts-154"></a>

[AdaptiveOpeningChunks.size](../../src/worker/imports/opening-adaptive-chunks.ts#L5)
```ts
number
```


<a id="src-worker-imports-opening-adaptive-chunks-ts-203"></a>

[AdaptiveOpeningChunks.completed](../../src/worker/imports/opening-adaptive-chunks.ts#L9)
```ts
void
```


<a id="src-worker-imports-opening-chunk-size-ts-75"></a>

[imports.openingChunkSize](../../src/worker/imports/opening-chunk-size.ts#L2)
```ts
number
```


<a id="src-worker-imports-opening-previews-ts-804"></a>

[OpeningPreviewService.preview](../../src/worker/imports/opening-previews.ts#L23)
```ts
{ hash: string; fileHash: string; rows: { row: number; externalId: string; name: string; direction: ("RECEIVABLE" | "PAYABLE" | "CUSTOMER_CREDIT" | "SUPPLIER_CREDIT") | null; amountCents: number | null; errors: string[]; }[]; totalReceivableCents: number; totalPayableCents: number; totalCustomerCreditCents: number; totalSupplierCreditCents: number; token: `${string}-${string}-${string}-${string}-${string}`; }
```


<a id="src-worker-imports-opening-previews-ts-1376"></a>

[OpeningPreviewService.previewPrepared](../../src/worker/imports/opening-previews.ts#L35)
```ts
{ hash: string; fileHash: string; rows: { row: number; externalId: string; name: string; direction: ("RECEIVABLE" | "PAYABLE" | "CUSTOMER_CREDIT" | "SUPPLIER_CREDIT") | null; amountCents: number | null; errors: string[]; }[]; totalReceivableCents: number; totalPayableCents: number; totalCustomerCreditCents: number; totalSupplierCreditCents: number; token: `${string}-${string}-${string}-${string}-${string}`; }
```


<a id="src-worker-imports-opening-previews-ts-1865"></a>

[OpeningPreviewService.commit](../../src/worker/imports/opening-previews.ts#L45)
```ts
{ alreadyApplied: boolean; applied: number; complete: boolean; }
```


<a id="src-worker-imports-openings-ts-1330"></a>

[OpeningImportService.commit](../../src/worker/imports/openings.ts#L40)
```ts
{ alreadyApplied: boolean; applied: number; complete: boolean; }
```


<a id="src-worker-imports-openings-ts-1510"></a>

[OpeningImportService.prepare](../../src/worker/imports/openings.ts#L45)
```ts
(actor?: User) => { alreadyApplied: boolean; applied: number; complete: boolean; }
```


<a id="src-worker-imports-parties-import-ts-934"></a>

[PartyImportService.commit](../../src/worker/imports/parties-import.ts#L29)
```ts
{ alreadyApplied: boolean; applied: number; }
```


<a id="src-worker-imports-parties-preview-ts-243"></a>

[imports.previewPartiesCsv](../../src/worker/imports/parties-preview.ts#L7)
```ts
{ fileHash: string; hash: string; rows: { row: number; externalId: string; name: string; role: "CUSTOMER" | "SUPPLIER" | null; errors: string[]; }[]; }
```


<a id="src-worker-imports-parties-preview-ts-875"></a>

[imports.columns](../../src/worker/imports/parties-preview.ts#L21)
```ts
string[]
```


<a id="src-worker-imports-parties-preview-ts-1207"></a>

[imports.on_record](../../src/worker/imports/parties-preview.ts#L31)
```ts
{ [x: string]: string; }
```


<a id="src-worker-imports-parties-previews-ts-669"></a>

[PartyPreviewService.preview](../../src/worker/imports/parties-previews.ts#L19)
```ts
{ fileHash: string; hash: string; rows: { row: number; externalId: string; name: string; role: "CUSTOMER" | "SUPPLIER" | null; errors: string[]; }[]; token: `${string}-${string}-${string}-${string}-${string}`; }
```


<a id="src-worker-imports-parties-previews-ts-1453"></a>

[PartyPreviewService.commit](../../src/worker/imports/parties-previews.ts#L32)
```ts
{ alreadyApplied: boolean; applied: number; }
```


<a id="src-worker-imports-parties-previews-ts-2635"></a>

[PartyPreviewService.assertOwner](../../src/worker/imports/parties-previews.ts#L62)
```ts
void
```


<a id="src-worker-imports-preview-ts-689"></a>

[imports.previewOnboardingCsv](../../src/worker/imports/preview.ts#L27)
```ts
{ hash: string; fileHash: string; rows: PreviewRow[]; totalReceivableCents: number; totalPayableCents: number; totalCustomerCreditCents: number; totalSupplierCreditCents: number; }
```


<a id="src-worker-imports-preview-ts-1329"></a>

[imports.columns](../../src/worker/imports/preview.ts#L41)
```ts
string[]
```


<a id="src-worker-imports-preview-ts-1665"></a>

[imports.on_record](../../src/worker/imports/preview.ts#L51)
```ts
{ [x: string]: string; }
```


<a id="src-worker-imports-session-fair-scheduler-ts-116"></a>

[imports.classifyWorkerRequest](../../src/worker/imports/session-fair-scheduler.ts#L4)
```ts
"interactive" | "import" | "barrier"
```


<a id="src-worker-imports-session-fair-scheduler-ts-964"></a>

[SessionFairScheduler.push](../../src/worker/imports/session-fair-scheduler.ts#L28)
```ts
void
```


<a id="src-worker-imports-session-fair-scheduler-ts-1076"></a>

[SessionFairScheduler.next](../../src/worker/imports/session-fair-scheduler.ts#L31)
```ts
T | undefined
```


## locations

<a id="src-worker-locations-service-ts-1267"></a>

[locations.mayOperateLocation](../../src/worker/locations/service.ts#L37)
```ts
boolean
```


<a id="src-worker-locations-service-ts-1484"></a>

[locations.requireLocation](../../src/worker/locations/service.ts#L42)
```ts
void
```


<a id="src-worker-locations-service-ts-2258"></a>

[LocationTransferService.inventory](../../src/worker/locations/service.ts#L64)
```ts
import("../../shared/locations").LocationInventory
```


<a id="src-worker-locations-service-ts-3642"></a>

[LocationTransferService.listLocations](../../src/worker/locations/service.ts#L96)
```ts
Location[]
```


<a id="src-worker-locations-service-ts-4331"></a>

[LocationTransferService.summary](../../src/worker/locations/service.ts#L116)
```ts
LocationSummary
```


<a id="src-worker-locations-service-ts-11502"></a>

[LocationTransferService.saveLocation](../../src/worker/locations/service.ts#L230)
```ts
Location
```


<a id="src-worker-locations-service-ts-14374"></a>

[LocationTransferService.assignTerminal](../../src/worker/locations/service.ts#L286)
```ts
Location
```


<a id="src-worker-locations-service-ts-15430"></a>

[LocationTransferService.dispatch](../../src/worker/locations/service.ts#L306)
```ts
StockTransfer
```


<a id="src-worker-locations-service-ts-20144"></a>

[LocationTransferService.receive](../../src/worker/locations/service.ts#L413)
```ts
StockTransfer
```


<a id="src-worker-locations-service-ts-23861"></a>

[LocationTransferService.cancel](../../src/worker/locations/service.ts#L493)
```ts
StockTransfer
```


<a id="src-worker-locations-service-ts-26670"></a>

[LocationTransferService.createRequest](../../src/worker/locations/service.ts#L557)
```ts
StockTransferRequest
```


<a id="src-worker-locations-service-ts-28719"></a>

[LocationTransferService.listRequests](../../src/worker/locations/service.ts#L594)
```ts
StockTransferRequest[]
```


<a id="src-worker-locations-service-ts-29055"></a>

[LocationTransferService.closeRequest](../../src/worker/locations/service.ts#L601)
```ts
StockTransferRequest
```


<a id="src-worker-locations-service-ts-29617"></a>

[LocationTransferService.requestDetail](../../src/worker/locations/service.ts#L611)
```ts
StockTransferRequest
```


<a id="src-worker-locations-service-ts-31043"></a>

[LocationTransferService.transferScope](../../src/worker/locations/service.ts#L636)
```ts
{ sql: string; parameters: Record<string, string>; }
```


<a id="src-worker-locations-service-ts-31503"></a>

[LocationTransferService.listTransfers](../../src/worker/locations/service.ts#L645)
```ts
StockTransfer[]
```


<a id="src-worker-locations-service-ts-32078"></a>

[LocationTransferService.detail](../../src/worker/locations/service.ts#L657)
```ts
StockTransfer
```


<a id="src-worker-locations-service-ts-34377"></a>

[LocationTransferService.location](../../src/worker/locations/service.ts#L706)
```ts
Location
```


<a id="src-worker-locations-service-ts-35063"></a>

[LocationTransferService.replay](../../src/worker/locations/service.ts#L726)
```ts
StockTransfer | undefined
```


<a id="src-worker-locations-service-ts-35604"></a>

[LocationTransferService.event](../../src/worker/locations/service.ts#L738)
```ts
void
```


<a id="src-worker-locations-service-ts-36211"></a>

[LocationTransferService.changeLot](../../src/worker/locations/service.ts#L763)
```ts
void
```


<a id="src-worker-locations-service-ts-37039"></a>

[LocationTransferService.dispatchLots](../../src/worker/locations/service.ts#L781)
```ts
void
```


<a id="src-worker-locations-service-ts-38968"></a>

[LocationTransferService.receiveLots](../../src/worker/locations/service.ts#L821)
```ts
void
```


<a id="src-worker-locations-service-ts-40007"></a>

[LocationTransferService.restoreLots](../../src/worker/locations/service.ts#L846)
```ts
void
```


## lots

<a id="src-worker-lots-service-ts-623"></a>

[LotService.receiveSupplierReturn](../../src/worker/lots/service.ts#L17)
```ts
void
```


<a id="src-worker-lots-service-ts-1770"></a>

[LotService.returnToSupplier](../../src/worker/lots/service.ts#L51)
```ts
void
```


<a id="src-worker-lots-service-ts-4067"></a>

[LotService.defaultLocationId](../../src/worker/lots/service.ts#L106)
```ts
string
```


<a id="src-worker-lots-service-ts-4222"></a>

[LotService.changeLocal](../../src/worker/lots/service.ts#L110)
```ts
void
```


<a id="src-worker-lots-service-ts-5574"></a>

[LotService.enabled](../../src/worker/lots/service.ts#L144)
```ts
boolean
```


<a id="src-worker-lots-service-ts-5831"></a>

[LotService.status](../../src/worker/lots/service.ts#L154)
```ts
LotProductStatus
```


<a id="src-worker-lots-service-ts-6676"></a>

[LotService.enable](../../src/worker/lots/service.ts#L172)
```ts
void
```


<a id="src-worker-lots-service-ts-7754"></a>

[LotService.get](../../src/worker/lots/service.ts#L194)
```ts
InventoryLot
```


<a id="src-worker-lots-service-ts-8180"></a>

[LotService.list](../../src/worker/lots/service.ts#L204)
```ts
InventoryLot[]
```


<a id="src-worker-lots-service-ts-8585"></a>

[LotService.reconcile](../../src/worker/lots/service.ts#L212)
```ts
InventoryLot[]
```


<a id="src-worker-lots-service-ts-12484"></a>

[LotService.receive](../../src/worker/lots/service.ts#L300)
```ts
InventoryLot
```


<a id="src-worker-lots-service-ts-15909"></a>

[LotService.allocate](../../src/worker/lots/service.ts#L378)
```ts
LotAllocation[]
```


<a id="src-worker-lots-service-ts-20568"></a>

[LotService.setBlocked](../../src/worker/lots/service.ts#L482)
```ts
InventoryLot
```


<a id="src-worker-lots-service-ts-20917"></a>

[LotService.restoreSaleItem](../../src/worker/lots/service.ts#L491)
```ts
LotAllocation[]
```


<a id="src-worker-lots-service-ts-24315"></a>

[LotService.canReversePurchaseItem](../../src/worker/lots/service.ts#L570)
```ts
{ reversible: boolean; reason?: string; }
```


<a id="src-worker-lots-service-ts-24987"></a>

[LotService.reversePurchaseItem](../../src/worker/lots/service.ts#L586)
```ts
void
```


<a id="src-worker-lots-service-ts-27097"></a>

[LotService.replay](../../src/worker/lots/service.ts#L643)
```ts
T | null
```


<a id="src-worker-lots-service-ts-27605"></a>

[LotService.operation](../../src/worker/lots/service.ts#L656)
```ts
void
```


<a id="src-worker-lots-service-ts-28015"></a>

[LotService.movement](../../src/worker/lots/service.ts#L670)
```ts
void
```


<a id="src-worker-lots-trace-ts-219"></a>

[lots.traceLot](../../src/worker/lots/trace.ts#L6)
```ts
{ items: LotTraceEntry[]; nextCursor: string | null; }
```


## notifications

<a id="src-worker-notifications-service-ts-1281"></a>

[NotificationService.list](../../src/worker/notifications/service.ts#L33)
```ts
NotificationInbox
```


<a id="src-worker-notifications-service-ts-6409"></a>

[NotificationService.markRead](../../src/worker/notifications/service.ts#L136)
```ts
NotificationInbox
```


## operations

<a id="src-worker-operations-cash-ts-1119"></a>

[operations.canonical](../../src/worker/operations/cash.ts#L25)
```ts
unknown
```


<a id="src-worker-operations-cash-ts-1629"></a>

[CashService.detail](../../src/worker/operations/cash.ts#L41)
```ts
RegisterShift
```


<a id="src-worker-operations-cash-ts-1894"></a>

[CashService.own](../../src/worker/operations/cash.ts#L47)
```ts
void
```


<a id="src-worker-operations-cash-ts-2073"></a>

[CashService.current](../../src/worker/operations/cash.ts#L51)
```ts
RegisterShift | null
```


<a id="src-worker-operations-cash-ts-2348"></a>

[CashService.requireOpen](../../src/worker/operations/cash.ts#L58)
```ts
RegisterShift
```


<a id="src-worker-operations-cash-ts-2588"></a>

[CashService.active](../../src/worker/operations/cash.ts#L64)
```ts
void
```


<a id="src-worker-operations-cash-ts-2836"></a>

[CashService.openShift](../../src/worker/operations/cash.ts#L69)
```ts
RegisterShift
```


<a id="src-worker-operations-cash-ts-3053"></a>

[CashService.replay](../../src/worker/operations/cash.ts#L75)
```ts
unknown
```


<a id="src-worker-operations-cash-ts-4430"></a>

[CashService.open](../../src/worker/operations/cash.ts#L112)
```ts
{}
```


<a id="src-worker-operations-cash-ts-5672"></a>

[CashService.expected](../../src/worker/operations/cash.ts#L145)
```ts
number
```


<a id="src-worker-operations-cash-ts-6428"></a>

[CashService.close](../../src/worker/operations/cash.ts#L165)
```ts
{}
```


<a id="src-worker-operations-cash-ts-7986"></a>

[CashService.movement](../../src/worker/operations/cash.ts#L202)
```ts
unknown
```


<a id="src-worker-operations-cash-ts-9264"></a>

[CashService.supplierPayment](../../src/worker/operations/cash.ts#L244)
```ts
{ id: string; shiftId: string; }
```


<a id="src-worker-operations-cash-ts-10515"></a>

[CashService.customerCollection](../../src/worker/operations/cash.ts#L280)
```ts
{ id: string; shiftId: string; }
```


<a id="src-worker-operations-cash-ts-11784"></a>

[CashService.refund](../../src/worker/operations/cash.ts#L317)
```ts
{} | null
```


<a id="src-worker-operations-cash-ts-13148"></a>

[CashService.partialRefund](../../src/worker/operations/cash.ts#L353)
```ts
{ id: string; shiftId: string; } | null
```


<a id="src-worker-operations-export-ts-95"></a>

[operations.csvCell](../../src/worker/operations/export.ts#L3)
```ts
string
```


<a id="src-worker-operations-export-ts-347"></a>

[operations.exportCsv](../../src/worker/operations/export.ts#L8)
```ts
{ filename: string; mimeType: string; content: string; }
```


<a id="src-worker-operations-service-ts-1051"></a>

[OperationsService.execute](../../src/worker/operations/service.ts#L20)
```ts
unknown
```


<a id="src-worker-operations-service-ts-6411"></a>

[OperationsService.settings](../../src/worker/operations/service.ts#L142)
```ts
{ paymentMethods: string[]; businessName: string; currency: string; revision: number; updatedAt: string; }
```


<a id="src-worker-operations-service-ts-6892"></a>

[OperationsService.page](../../src/worker/operations/service.ts#L156)
```ts
{ items: Record<string, unknown>[]; nextCursor: string | null; }
```


## plans

<a id="src-worker-plans-service-ts-1725"></a>

[CommercialPlanService.status](../../src/worker/plans/service.ts#L53)
```ts
{ plan: CommercialPlan; revision: number; }
```


<a id="src-worker-plans-service-ts-2063"></a>

[CommercialPlanService.isAllowed](../../src/worker/plans/service.ts#L60)
```ts
boolean
```


<a id="src-worker-plans-service-ts-2331"></a>

[CommercialPlanService.assertAllowed](../../src/worker/plans/service.ts#L66)
```ts
void
```


<a id="src-worker-plans-service-ts-2596"></a>

[CommercialPlanService.changeTrusted](../../src/worker/plans/service.ts#L72)
```ts
{ plan: CommercialPlan; revision: number; }
```


<a id="src-worker-plans-service-ts-4625"></a>

[plans.featureAllowedByPlan](../../src/worker/plans/service.ts#L124)
```ts
boolean
```


## prepared-orders

<a id="src-worker-prepared-orders-service-ts-2469"></a>

[PreparedOrderService.authorize](../../src/worker/prepared-orders/service.ts#L75)
```ts
void
```


<a id="src-worker-prepared-orders-service-ts-3147"></a>

[PreparedOrderService.byNumber](../../src/worker/prepared-orders/service.ts#L86)
```ts
PreparedOrder
```


<a id="src-worker-prepared-orders-service-ts-3411"></a>

[PreparedOrderService.list](../../src/worker/prepared-orders/service.ts#L92)
```ts
{ items: PreparedOrder[]; total: number; }
```


<a id="src-worker-prepared-orders-service-ts-4099"></a>

[PreparedOrderService.create](../../src/worker/prepared-orders/service.ts#L113)
```ts
PreparedOrder
```


<a id="src-worker-prepared-orders-service-ts-6763"></a>

[PreparedOrderService.settle](../../src/worker/prepared-orders/service.ts#L180)
```ts
SaleDetail
```


<a id="src-worker-prepared-orders-service-ts-7041"></a>

[PreparedOrderService.settlePrepared](../../src/worker/prepared-orders/service.ts#L188)
```ts
SaleDetail
```


<a id="src-worker-prepared-orders-service-ts-9381"></a>

[PreparedOrderService.cancel](../../src/worker/prepared-orders/service.ts#L246)
```ts
PreparedOrder
```


## pricing

<a id="src-worker-pricing-price-lists-ts-634"></a>

[PriceListService.patch](../../src/worker/pricing/price-lists.ts#L18)
```ts
{ id: string; revision: number; }
```


<a id="src-worker-pricing-price-lists-ts-2869"></a>

[PriceListService.list](../../src/worker/pricing/price-lists.ts#L69)
```ts
{ items: { active: boolean; allowPromotion: boolean; id: string; name: string; validFrom: string | null; validUntil: string | null; revision: number; }[]; nextCursor: { name: string; id: string; } | null; }
```


<a id="src-worker-pricing-price-lists-ts-4326"></a>

[PriceListService.detail](../../src/worker/pricing/price-lists.ts#L109)
```ts
{ active: boolean; allowPromotion: boolean; items: { id: string; productId: string; productName: string; presentationId: string | null; presentationName: string | null; priceCents: number; }[]; nextCursor: string | null; id: string; name: string; validFrom: string | null; validUntil: string | null; revision: number; }
```


<a id="src-worker-pricing-price-lists-ts-6054"></a>

[PriceListService.assignToCustomer](../../src/worker/pricing/price-lists.ts#L152)
```ts
number
```


<a id="src-worker-pricing-price-lists-ts-7303"></a>

[PriceListService.pricesForCustomer](../../src/worker/pricing/price-lists.ts#L183)
```ts
{ allowPromotion: boolean; prices: { productId: string; presentationId: string | null; priceCents: number; }[]; } | null
```


<a id="src-worker-pricing-price-lists-ts-7814"></a>

[PriceListService.save](../../src/worker/pricing/price-lists.ts#L193)
```ts
{ id: string; revision: number; }
```


<a id="src-worker-pricing-price-lists-ts-9807"></a>

[PriceListService.prices](../../src/worker/pricing/price-lists.ts#L242)
```ts
{ allowPromotion: boolean; prices: { productId: string; presentationId: string | null; priceCents: number; }[]; } | null
```


<a id="src-worker-pricing-service-ts-721"></a>

[PriceChangeService.preview](../../src/worker/pricing/service.ts#L14)
```ts
PricePreview
```


<a id="src-worker-pricing-service-ts-2053"></a>

[PriceChangeService.confirm](../../src/worker/pricing/service.ts#L42)
```ts
PriceChangeBatch
```


<a id="src-worker-pricing-service-ts-4553"></a>

[PriceChangeService.get](../../src/worker/pricing/service.ts#L74)
```ts
PriceChangeBatch
```


## products

<a id="src-worker-products-import-ts-1591"></a>

[CatalogImporter.preview](../../src/worker/products/import.ts#L56)
```ts
ImportPreview
```


<a id="src-worker-products-import-ts-9113"></a>

[CatalogImporter.apply](../../src/worker/products/import.ts#L256)
```ts
ImportResult
```


<a id="src-worker-products-presentation-snapshot-ts-362"></a>

[products.recordPresentationSnapshot](../../src/worker/products/presentation-snapshot.ts#L7)
```ts
void
```


<a id="src-worker-products-presentations-ts-1150"></a>

[PresentationService.list](../../src/worker/products/presentations.ts#L43)
```ts
{ items: Presentation[]; nextCursor: { name: string; id: string; } | null; }
```


<a id="src-worker-products-presentations-ts-1870"></a>

[PresentationService.save](../../src/worker/products/presentations.ts#L66)
```ts
{ id: string; productId: string; name: string; barcode: string | null; factorBase: number; priceCents: number | null; active: boolean; revision: number; }
```


<a id="src-worker-products-repository-ts-1083"></a>

[products.map](../../src/worker/products/repository.ts#L45)
```ts
Product
```


<a id="src-worker-products-repository-ts-3206"></a>

[CatalogRepository.selectProducts](../../src/worker/products/repository.ts#L118)
```ts
string
```


<a id="src-worker-products-repository-ts-3473"></a>

[CatalogRepository.get](../../src/worker/products/repository.ts#L123)
```ts
Product
```


<a id="src-worker-products-repository-ts-3709"></a>

[CatalogRepository.findBySku](../../src/worker/products/repository.ts#L128)
```ts
Product | undefined
```


<a id="src-worker-products-repository-ts-3938"></a>

[CatalogRepository.findByBarcode](../../src/worker/products/repository.ts#L134)
```ts
Product
```


<a id="src-worker-products-repository-ts-4762"></a>

[CatalogRepository.nextInternalBarcode](../../src/worker/products/repository.ts#L156)
```ts
string
```


<a id="src-worker-products-repository-ts-5262"></a>

[CatalogRepository.proposeInternalBarcode](../../src/worker/products/repository.ts#L168)
```ts
string
```


<a id="src-worker-products-repository-ts-5381"></a>

[CatalogRepository.labels](../../src/worker/products/repository.ts#L171)
```ts
{ items: import("../../shared/catalog").ProductLabel[]; total: number; }
```


<a id="src-worker-products-repository-ts-6256"></a>

[CatalogRepository.createLabel](../../src/worker/products/repository.ts#L194)
```ts
import("../../shared/catalog").ProductLabel
```


<a id="src-worker-products-repository-ts-7031"></a>

[CatalogRepository.markLabelPrinted](../../src/worker/products/repository.ts#L214)
```ts
import("../../shared/catalog").ProductLabel
```


<a id="src-worker-products-repository-ts-7765"></a>

[CatalogRepository.listTaxonomy](../../src/worker/products/repository.ts#L229)
```ts
{ id: string; name: string; active: boolean; revision: number; createdAt: string; updatedAt: string; }[]
```


<a id="src-worker-products-repository-ts-8200"></a>

[CatalogRepository.saveTaxonomy](../../src/worker/products/repository.ts#L239)
```ts
{ id: string; name: string; active: boolean; revision: number; createdAt: string; updatedAt: string; }
```


<a id="src-worker-products-repository-ts-10140"></a>

[CatalogRepository.resolveTaxonomy](../../src/worker/products/repository.ts#L287)
```ts
{ id: string; name: string; active: boolean; revision: number; createdAt: string; updatedAt: string; } | null
```


<a id="src-worker-products-repository-ts-11043"></a>

[CatalogRepository.hasUsage](../../src/worker/products/repository.ts#L309)
```ts
boolean
```


<a id="src-worker-products-repository-ts-11415"></a>

[CatalogRepository.save](../../src/worker/products/repository.ts#L321)
```ts
Product
```


<a id="src-worker-products-repository-ts-19395"></a>

[CatalogRepository.setActive](../../src/worker/products/repository.ts#L489)
```ts
Product
```


<a id="src-worker-products-repository-ts-20082"></a>

[CatalogRepository.search](../../src/worker/products/repository.ts#L525)
```ts
ProductPage
```


## promotions

<a id="src-worker-promotions-service-ts-449"></a>

[PromotionService.save](../../src/worker/promotions/service.ts#L14)
```ts
Promotion
```


<a id="src-worker-promotions-service-ts-3270"></a>

[PromotionService.assertReferences](../../src/worker/promotions/service.ts#L96)
```ts
void
```


<a id="src-worker-promotions-service-ts-3824"></a>

[PromotionService.get](../../src/worker/promotions/service.ts#L113)
```ts
Promotion
```


<a id="src-worker-promotions-service-ts-5074"></a>

[PromotionService.list](../../src/worker/promotions/service.ts#L154)
```ts
Promotion[]
```


<a id="src-worker-promotions-service-ts-5250"></a>

[PromotionService.activeRules](../../src/worker/promotions/service.ts#L159)
```ts
PromotionRule[]
```


## purchases

<a id="src-worker-purchases-hash-ts-43"></a>

[purchases.stable](../../src/worker/purchases/hash.ts#L3)
```ts
string
```


<a id="src-worker-purchases-hash-ts-460"></a>

[purchases.purchasePayloadHash](../../src/worker/purchases/hash.ts#L14)
```ts
string
```


<a id="src-worker-purchases-repository-ts-860"></a>

[PurchaseRepository.openingSum](../../src/worker/purchases/repository.ts#L34)
```ts
string
```


<a id="src-worker-purchases-repository-ts-1240"></a>

[PurchaseRepository.supplier](../../src/worker/purchases/repository.ts#L43)
```ts
Supplier
```


<a id="src-worker-purchases-repository-ts-1962"></a>

[PurchaseRepository.saveSupplier](../../src/worker/purchases/repository.ts#L56)
```ts
Supplier
```


<a id="src-worker-purchases-repository-ts-3143"></a>

[PurchaseRepository.setSupplierActive](../../src/worker/purchases/repository.ts#L91)
```ts
Supplier
```


<a id="src-worker-purchases-repository-ts-3772"></a>

[PurchaseRepository.searchSuppliers](../../src/worker/purchases/repository.ts#L112)
```ts
SupplierPage
```


<a id="src-worker-purchases-repository-ts-6131"></a>

[PurchaseRepository.mapSupplier](../../src/worker/purchases/repository.ts#L163)
```ts
Supplier
```


<a id="src-worker-purchases-service-ts-1844"></a>

[purchases.validatedSubtotal](../../src/worker/purchases/service.ts#L57)
```ts
number
```


<a id="src-worker-purchases-service-ts-2164"></a>

[purchases.validatedTotal](../../src/worker/purchases/service.ts#L68)
```ts
number
```


<a id="src-worker-purchases-service-ts-3200"></a>

[PurchaseService.saveSupplier](../../src/worker/purchases/service.ts#L97)
```ts
import("../../shared/purchases").Supplier
```


<a id="src-worker-purchases-service-ts-3382"></a>

[PurchaseService.setSupplierActive](../../src/worker/purchases/service.ts#L102)
```ts
import("../../shared/purchases").Supplier
```


<a id="src-worker-purchases-service-ts-3584"></a>

[PurchaseService.searchSuppliers](../../src/worker/purchases/service.ts#L107)
```ts
import("../../shared/purchases").SupplierPage
```


<a id="src-worker-purchases-service-ts-3712"></a>

[PurchaseService.supplier](../../src/worker/purchases/service.ts#L111)
```ts
import("../../shared/purchases").Supplier
```


<a id="src-worker-purchases-service-ts-3783"></a>

[PurchaseService.getDraft](../../src/worker/purchases/service.ts#L115)
```ts
PurchaseDraftRecord | null
```


<a id="src-worker-purchases-service-ts-4222"></a>

[PurchaseService.saveDraft](../../src/worker/purchases/service.ts#L127)
```ts
PurchaseDraftRecord
```


<a id="src-worker-purchases-service-ts-5362"></a>

[PurchaseService.cancelDraft](../../src/worker/purchases/service.ts#L148)
```ts
null
```


<a id="src-worker-purchases-service-ts-5879"></a>

[PurchaseService.receive](../../src/worker/purchases/service.ts#L163)
```ts
PurchaseDetail
```


<a id="src-worker-purchases-service-ts-15756"></a>

[PurchaseService.findByReceiptKey](../../src/worker/purchases/service.ts#L412)
```ts
PurchaseDetail | null
```


<a id="src-worker-purchases-service-ts-16003"></a>

[PurchaseService.lastCost](../../src/worker/purchases/service.ts#L418)
```ts
{ productId: string; unitCostCents: number; purchaseId: string; receivedAt: string; } | null
```


<a id="src-worker-purchases-service-ts-16665"></a>

[PurchaseService.linkedInvoices](../../src/worker/purchases/service.ts#L438)
```ts
{ id: string; number: number; externalNumber: string | null; businessDate: string; totalCents: number; balanceCents: number; status: string; }[]
```


<a id="src-worker-purchases-service-ts-17375"></a>

[PurchaseService.detail](../../src/worker/purchases/service.ts#L449)
```ts
PurchaseDetail
```


<a id="src-worker-purchases-service-ts-19548"></a>

[PurchaseService.list](../../src/worker/purchases/service.ts#L518)
```ts
PurchasePage
```


<a id="src-worker-purchases-service-ts-22024"></a>

[PurchaseService.previewVoid](../../src/worker/purchases/service.ts#L594)
```ts
PurchaseVoidPreview
```


<a id="src-worker-purchases-service-ts-24328"></a>

[PurchaseService.void](../../src/worker/purchases/service.ts#L653)
```ts
PurchaseDetail
```


## receipts

<a id="src-worker-receipts-service-ts-1166"></a>

[ReceiptService.create](../../src/worker/receipts/service.ts#L43)
```ts
SaleReceipt
```


<a id="src-worker-receipts-service-ts-2555"></a>

[ReceiptService.get](../../src/worker/receipts/service.ts#L82)
```ts
SaleReceipt
```


<a id="src-worker-receipts-service-ts-2812"></a>

[ReceiptService.list](../../src/worker/receipts/service.ts#L88)
```ts
ReceiptPage
```


<a id="src-worker-receipts-service-ts-3189"></a>

[ReceiptService.markPrinted](../../src/worker/receipts/service.ts#L96)
```ts
SaleReceipt
```


## reports

<a id="src-worker-reports-month-ts-147"></a>

[reports.monthPeriods](../../src/worker/reports/month.ts#L3)
```ts
{ from: string; to: string; previousFrom: string; previousTo: string; open: boolean; }
```


<a id="src-worker-reports-period-ts-593"></a>

[reports.comparisonPeriods](../../src/worker/reports/period.ts#L18)
```ts
{ from: string; to: string; previousFrom: string; previousTo: string; }
```


<a id="src-worker-reports-queries-ts-1861"></a>

[MonthlyReports.rows](../../src/worker/reports/queries.ts#L40)
```ts
Row[]
```


<a id="src-worker-reports-queries-ts-2016"></a>

[MonthlyReports.totals](../../src/worker/reports/queries.ts#L46)
```ts
ReportTotals
```


<a id="src-worker-reports-queries-ts-3474"></a>

[MonthlyReports.daily](../../src/worker/reports/queries.ts#L73)
```ts
{ date: string; netCents: number; saleCount: number; }[]
```


<a id="src-worker-reports-queries-ts-4539"></a>

[MonthlyReports.period](../../src/worker/reports/queries.ts#L97)
```ts
{ totals: ReportTotals; profitability: { knownCostCents: number; coveredNetCents: number; grossMarginCents: number; coverageBasisPoints: number; coverageBasis: "ABSOLUTE_MOVEMENT_NET"; missingLineCount: number; }; }
```


<a id="src-worker-reports-queries-ts-5702"></a>

[MonthlyReports.currentTotals](../../src/worker/reports/queries.ts#L130)
```ts
ReportTotals
```


<a id="src-worker-reports-queries-ts-5909"></a>

[MonthlyReports.compare](../../src/worker/reports/queries.ts#L134)
```ts
PeriodComparison
```


<a id="src-worker-reports-queries-ts-6460"></a>

[MonthlyReports.month](../../src/worker/reports/queries.ts#L150)
```ts
MonthlyReport
```


## returns

<a id="src-worker-returns-service-ts-1608"></a>

[ReturnService.preview](../../src/worker/returns/service.ts#L48)
```ts
ReturnPreview
```


<a id="src-worker-returns-service-ts-3598"></a>

[ReturnService.detail](../../src/worker/returns/service.ts#L103)
```ts
SaleReturnDetail
```


<a id="src-worker-returns-service-ts-4987"></a>

[ReturnService.listForSale](../../src/worker/returns/service.ts#L128)
```ts
SaleReturnDetail[]
```


<a id="src-worker-returns-service-ts-5269"></a>

[ReturnService.confirm](../../src/worker/returns/service.ts#L136)
```ts
SaleReturnDetail
```


<a id="src-worker-returns-service-ts-13445"></a>

[ReturnService.restock](../../src/worker/returns/service.ts#L320)
```ts
void
```


## sales

<a id="src-worker-sales-service-ts-3007"></a>

[SalesService.detail](../../src/worker/sales/service.ts#L63)
```ts
SaleDetail
```


<a id="src-worker-sales-service-ts-6814"></a>

[SalesService.findByCheckoutKey](../../src/worker/sales/service.ts#L151)
```ts
SaleDetail | null
```


<a id="src-worker-sales-service-ts-7070"></a>

[SalesService.quote](../../src/worker/sales/service.ts#L157)
```ts
SaleQuote
```


<a id="src-worker-sales-service-ts-7195"></a>

[SalesService.quoteForCustomer](../../src/worker/sales/service.ts#L160)
```ts
SaleQuote
```


<a id="src-worker-sales-service-ts-7390"></a>

[SalesService.quoteAt](../../src/worker/sales/service.ts#L163)
```ts
{ products: import("../../shared/catalog").Product[]; presentations: Map<string, { product_id: string; factor_base: number; revision: number; active: number; price_cents: number | null; }>; pricingLines: { lineId: string; productId: string; unit: "KG" | "UNIT"; priceCents: number; quantityBase: number; }[]; promotionResult: { applications: { allocations: { quantityBase: number; lineId: string; discountCents: number; }[]; promotionId: string; name: string; revision: number; discountCents: number; }[]; subtotalCents: number; discountCents: number; totalCents: number; lines: { lineId: string; grossCents: number; discountCents: number; netCents: number; }[]; } | null; quote: { subtotalCents: number; discountCents: number; totalCents: number; lines: { lineId: string; grossCents: number; discountCents: number; netCents: number; }[]; promotions: { allocations: { quantityBase: number; lineId: string; discountCents: number; }[]; promotionId: string; name: string; revision: number; discountCents: number; }[]; quoteHash: string; }; }
```


<a id="src-worker-sales-service-ts-16743"></a>

[SalesService.complete](../../src/worker/sales/service.ts#L410)
```ts
SaleDetail
```


<a id="src-worker-sales-service-ts-16943"></a>

[SalesService.completeForOrder](../../src/worker/sales/service.ts#L414)
```ts
SaleDetail
```


<a id="src-worker-sales-service-ts-18407"></a>

[SalesService.completeInternal](../../src/worker/sales/service.ts#L444)
```ts
SaleDetail
```


<a id="src-worker-sales-service-ts-28819"></a>

[SalesService.move](../../src/worker/sales/service.ts#L696)
```ts
void
```


<a id="src-worker-sales-service-ts-30022"></a>

[SalesService.event](../../src/worker/sales/service.ts#L736)
```ts
void
```


<a id="src-worker-sales-service-ts-30848"></a>

[SalesService.previewVoid](../../src/worker/sales/service.ts#L759)
```ts
VoidPreview
```


<a id="src-worker-sales-service-ts-31369"></a>

[SalesService.void](../../src/worker/sales/service.ts#L769)
```ts
SaleDetail
```


<a id="src-worker-sales-service-ts-35698"></a>

[SalesService.list](../../src/worker/sales/service.ts#L871)
```ts
SalePage
```


## stock

<a id="src-worker-stock-repository-ts-673"></a>

[StockRepository.defaultLocationId](../../src/worker/stock/repository.ts#L18)
```ts
string
```


<a id="src-worker-stock-repository-ts-828"></a>

[StockRepository.balance](../../src/worker/stock/repository.ts#L22)
```ts
{ quantity_base: number; revision: number; } | undefined
```


<a id="src-worker-stock-repository-ts-1403"></a>

[StockRepository.replay](../../src/worker/stock/repository.ts#L36)
```ts
StockBalance | undefined
```


<a id="src-worker-stock-repository-ts-2035"></a>

[StockRepository.appendWithinTransaction](../../src/worker/stock/repository.ts#L49)
```ts
void
```


<a id="src-worker-stock-service-ts-1423"></a>

[stock.decode](../../src/worker/stock/service.ts#L44)
```ts
T
```


<a id="src-worker-stock-service-ts-1999"></a>

[StockService.get](../../src/worker/stock/service.ts#L61)
```ts
StockBalance
```


<a id="src-worker-stock-service-ts-3036"></a>

[StockService.opening](../../src/worker/stock/service.ts#L91)
```ts
StockBalance
```


<a id="src-worker-stock-service-ts-3156"></a>

[StockService.operation](../../src/worker/stock/service.ts#L94)
```ts
StockBalance | null
```


<a id="src-worker-stock-service-ts-3455"></a>

[StockService.count](../../src/worker/stock/service.ts#L100)
```ts
StockBalance
```


<a id="src-worker-stock-service-ts-3571"></a>

[StockService.record](../../src/worker/stock/service.ts#L103)
```ts
StockBalance
```


<a id="src-worker-stock-service-ts-3691"></a>

[StockService.appendPurchaseVoid](../../src/worker/stock/service.ts#L106)
```ts
StockBalance
```


<a id="src-worker-stock-service-ts-4976"></a>

[StockService.mutate](../../src/worker/stock/service.ts#L143)
```ts
StockBalance
```


<a id="src-worker-stock-service-ts-7998"></a>

[StockService.search](../../src/worker/stock/service.ts#L222)
```ts
StockPage
```


<a id="src-worker-stock-service-ts-10644"></a>

[StockService.listLow](../../src/worker/stock/service.ts#L278)
```ts
StockPage
```


<a id="src-worker-stock-service-ts-11179"></a>

[StockService.lowPage](../../src/worker/stock/service.ts#L292)
```ts
StockPage
```


<a id="src-worker-stock-service-ts-12740"></a>

[StockService.movements](../../src/worker/stock/service.ts#L332)
```ts
MovementPage
```


## supplier-accounts

<a id="src-worker-supplier-accounts-service-v45-draft-ts-980"></a>

[SupplierAccountService.hasOpenings](../../src/worker/supplier-accounts/service-v45-draft.ts#L32)
```ts
boolean
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-1172"></a>

[SupplierAccountService.recordPurchase](../../src/worker/supplier-accounts/service-v45-draft.ts#L40)
```ts
void
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-2568"></a>

[SupplierAccountService.pay](../../src/worker/supplier-accounts/service-v45-draft.ts#L64)
```ts
SupplierPayment
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-10624"></a>

[SupplierAccountService.reversePurchase](../../src/worker/supplier-accounts/service-v45-draft.ts#L256)
```ts
void
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-11746"></a>

[SupplierAccountService.detail](../../src/worker/supplier-accounts/service-v45-draft.ts#L287)
```ts
SupplierAccount
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-18254"></a>

[SupplierAccountService.openPayables](../../src/worker/supplier-accounts/service-v45-draft.ts#L440)
```ts
PayableRow[]
```


<a id="src-worker-supplier-accounts-service-v45-draft-ts-18725"></a>

[SupplierAccountService.payment](../../src/worker/supplier-accounts/service-v45-draft.ts#L451)
```ts
SupplierPayment
```


<a id="src-worker-supplier-accounts-service-ts-991"></a>

[SupplierAccountService.recordPurchase](../../src/worker/supplier-accounts/service.ts#L32)
```ts
void
```


<a id="src-worker-supplier-accounts-service-ts-1609"></a>

[SupplierAccountService.pay](../../src/worker/supplier-accounts/service.ts#L44)
```ts
SupplierPayment
```


<a id="src-worker-supplier-accounts-service-ts-7038"></a>

[SupplierAccountService.reversePurchase](../../src/worker/supplier-accounts/service.ts#L173)
```ts
void
```


<a id="src-worker-supplier-accounts-service-ts-8195"></a>

[SupplierAccountService.detail](../../src/worker/supplier-accounts/service.ts#L204)
```ts
SupplierAccount
```


<a id="src-worker-supplier-accounts-service-ts-11683"></a>

[SupplierAccountService.openPayables](../../src/worker/supplier-accounts/service.ts#L296)
```ts
PayableRow[]
```


<a id="src-worker-supplier-accounts-service-ts-12146"></a>

[SupplierAccountService.payment](../../src/worker/supplier-accounts/service.ts#L307)
```ts
SupplierPayment
```


## supplier-invoices

<a id="src-worker-supplier-invoices-linked-receipt-ts-391"></a>

[supplier-invoices.receiveForSupplierInvoices](../../src/worker/supplier-invoices/linked-receipt.ts#L9)
```ts
import("../../shared/purchases").PurchaseDetail
```


<a id="src-worker-supplier-invoices-matching-ts-431"></a>

[supplier-invoices.matchSupplierInvoiceLines](../../src/worker/supplier-invoices/matching.ts#L14)
```ts
void
```


<a id="src-worker-supplier-invoices-pending-adjustments-ts-125"></a>

[supplier-invoices.countPendingSupplierCostAdjustments](../../src/worker/supplier-invoices/pending-adjustments.ts#L4)
```ts
number
```


<a id="src-worker-supplier-invoices-service-ts-1277"></a>

[SupplierInvoiceService.recognizePeriodAdjustment](../../src/worker/supplier-invoices/service.ts#L31)
```ts
{ invoiceLineId: string; amountCents: number; businessDate: string; }
```


<a id="src-worker-supplier-invoices-service-ts-4836"></a>

[SupplierInvoiceService.pendingInventoryGroup](../../src/worker/supplier-invoices/service.ts#L116)
```ts
{ items: { reviewed: boolean; invoiceLineId: string; invoiceId: string; invoiceNumber: number; differenceCents: number; }[]; hasMore: boolean; }
```


<a id="src-worker-supplier-invoices-service-ts-6244"></a>

[SupplierInvoiceService.settleInventoryGroup](../../src/worker/supplier-invoices/service.ts#L142)
```ts
{ productId: string; valued: number; }
```


<a id="src-worker-supplier-invoices-service-ts-10591"></a>

[SupplierInvoiceService.settleInventoryValue](../../src/worker/supplier-invoices/service.ts#L245)
```ts
{ invoiceLineId: string; status: "INVENTORY_VALUED_PERIOD_PENDING"; }
```


<a id="src-worker-supplier-invoices-service-ts-10961"></a>

[SupplierInvoiceService.settleInventoryValueInternal](../../src/worker/supplier-invoices/service.ts#L260)
```ts
{ invoiceLineId: string; status: "INVENTORY_VALUED_PERIOD_PENDING"; }
```


<a id="src-worker-supplier-invoices-service-ts-18597"></a>

[SupplierInvoiceService.recordCostReview](../../src/worker/supplier-invoices/service.ts#L434)
```ts
{ invoiceLineId: string; status: "REVIEWED_UNAPPLIED"; }
```


<a id="src-worker-supplier-invoices-service-ts-22933"></a>

[SupplierInvoiceService.match](../../src/worker/supplier-invoices/service.ts#L544)
```ts
{ matched: number; }
```


<a id="src-worker-supplier-invoices-service-ts-25773"></a>

[SupplierInvoiceService.invalidateUncertainCosts](../../src/worker/supplier-invoices/service.ts#L607)
```ts
void
```


<a id="src-worker-supplier-invoices-service-ts-27028"></a>

[SupplierInvoiceService.detail](../../src/worker/supplier-invoices/service.ts#L639)
```ts
{ lines: { costReview: { differenceCents: number; inventoryCents: number; periodCents: number; reason: string; } | null; provisionalCents: number; differenceCents: number; provisionalBasis: "PER_ALLOCATION_ROUNDED"; costAdjustment: string; id: string; position: number; productId: string | null; productName: string | null; productUnit: "UNIT" | "KG" | null; quantityBase: number; amountCents: number; matchedBase: number; matchedCents: number; costReviewJson: string | null; inventoryValued: number; periodRecognized: number; }[]; nextPosition: number | null; }
```


<a id="src-worker-supplier-invoices-service-ts-31216"></a>

[SupplierInvoiceService.list](../../src/worker/supplier-invoices/service.ts#L727)
```ts
{ items: { id: string; number: number; supplierId: string; businessDate: string; externalType: string | null; externalNumber: string | null; totalCents: number; balanceCents: number; dueOn: string | null; dueRevision: number; status: "POSTED" | "REVERSED"; }[]; nextCursor: number | null; }
```


<a id="src-worker-supplier-invoices-service-ts-33085"></a>

[SupplierInvoiceService.reverse](../../src/worker/supplier-invoices/service.ts#L776)
```ts
{ id: string; status: "REVERSED"; }
```


<a id="src-worker-supplier-invoices-service-ts-37142"></a>

[SupplierInvoiceService.assertReceiptCancelable](../../src/worker/supplier-invoices/service.ts#L874)
```ts
void
```


<a id="src-worker-supplier-invoices-service-ts-37801"></a>

[SupplierInvoiceService.setDueDate](../../src/worker/supplier-invoices/service.ts#L892)
```ts
{ revision: number; }
```


<a id="src-worker-supplier-invoices-service-ts-40033"></a>

[SupplierInvoiceService.create](../../src/worker/supplier-invoices/service.ts#L951)
```ts
{ id: string; balanceCents: number; }
```


## supplier-returns

<a id="src-worker-supplier-returns-service-ts-1167"></a>

[supplier-returns.assertCurrentPeriodOpen](../../src/worker/supplier-returns/service.ts#L29)
```ts
void
```


<a id="src-worker-supplier-returns-service-ts-1592"></a>

[SupplierReturnsService.returnPhysical](../../src/worker/supplier-returns/service.ts#L40)
```ts
{ id: string; remainingBase: number; }
```


<a id="src-worker-supplier-returns-service-ts-7286"></a>

[SupplierReturnsService.creditHistory](../../src/worker/supplier-returns/service.ts#L172)
```ts
{ items: { reversed: boolean; id: string; invoiceId: string; invoiceNumber: number; amountCents: number; createdAt: string; reversalReason: string | null; }[]; nextCursor: string | null; }
```


<a id="src-worker-supplier-returns-service-ts-9441"></a>

[SupplierReturnsService.reverseCreditApplication](../../src/worker/supplier-returns/service.ts#L227)
```ts
{ creditBalanceCents: number; invoiceBalanceCents: number; }
```


<a id="src-worker-supplier-returns-service-ts-13729"></a>

[SupplierReturnsService.resolveCreditBalance](../../src/worker/supplier-returns/service.ts#L326)
```ts
{ id: string; amountCents: number; remainingBase: number; }
```


<a id="src-worker-supplier-returns-service-ts-17633"></a>

[SupplierReturnsService.applyCreditBalance](../../src/worker/supplier-returns/service.ts#L414)
```ts
{ id: string; creditBalanceCents: number; invoiceBalanceCents: number; }
```


<a id="src-worker-supplier-returns-service-ts-21542"></a>

[SupplierReturnsService.list](../../src/worker/supplier-returns/service.ts#L512)
```ts
{ items: { id: string; supplierId: string; status: string; reason: string; createdAt: string; revision: number; }[]; nextCursor: string | null; }
```


<a id="src-worker-supplier-returns-service-ts-24168"></a>

[SupplierReturnsService.detail](../../src/worker/supplier-returns/service.ts#L593)
```ts
{ id: string; supplierId: string; status: string; reason: string; revision: number; lines: { id: string; purchaseItemId: string; productId: string; name: string; unit: "UNIT" | "KG"; lotId: string | null; quantityBase: number; remainingBase: number; }[]; settlements: { id: string; returnLineId: string; kind: string; quantityBase: number; amountCents: number; invoiceId: string | null; replacementItemId: string | null; reason: string | null; createdAt: string; }[]; settlementsTruncated: boolean; }
```


<a id="src-worker-supplier-returns-service-ts-27027"></a>

[SupplierReturnsService.resolveReplacement](../../src/worker/supplier-returns/service.ts#L677)
```ts
{ id: string; remainingBase: number; }
```


<a id="src-worker-supplier-returns-service-ts-32403"></a>

[SupplierReturnsService.resolveCredit](../../src/worker/supplier-returns/service.ts#L799)
```ts
{ id: string; remainingBase: number; invoiceBalanceCents: number; }
```


<a id="src-worker-supplier-returns-service-ts-37186"></a>

[SupplierReturnsService.resolveNonfinancial](../../src/worker/supplier-returns/service.ts#L909)
```ts
{ id: string; remainingBase: number; }
```


<a id="src-worker-supplier-returns-service-ts-41123"></a>

[SupplierReturnsService.send](../../src/worker/supplier-returns/service.ts#L994)
```ts
{ id: string; status: "SENT"; revision: number; }
```


<a id="src-worker-supplier-returns-service-ts-47768"></a>

[SupplierReturnsService.cancelDraft](../../src/worker/supplier-returns/service.ts#L1136)
```ts
{ id: string; status: "CANCELLED"; revision: number; }
```


<a id="src-worker-supplier-returns-service-ts-49825"></a>

[SupplierReturnsService.createDraft](../../src/worker/supplier-returns/service.ts#L1184)
```ts
{ id: string; status: "DRAFT"; revision: number; }
```
