# Referencia de rutas, permisos, filtros y contratos

Referencia generada desde el código del repositorio. Corte documental: 6 de diciembre de 2026. Esquema 64. No contiene datos del comercio.

[Volver al índice](README.md)

## Interpretación

La tabla de permisos describe el conjunto base. El servicio también controla propiedad del registro, rol administrativo especial, revisión, estado de caja y módulos habilitados. Los adaptadores HTTP tienen operaciones internas que delegan en estos permisos: no se debe autorizar una URL solamente comparando su nombre con esta matriz.

## Matriz base de permisos

| Operación | Vendedor | Supervisor | Jefe | Administrador | Contador (consulta) |
|---|---|---|---|---|---|
| `audit.list` | — | Sí | Sí | Sí | — |
| `auth.changePassword` | Sí | Sí | Sí | Sí | Sí |
| `auth.logout` | Sí | Sí | Sí | Sí | Sí |
| `auth.status` | Sí | Sí | Sí | Sí | Sí |
| `auth.unlockUser` | — | — | Sí | Sí | — |
| `backup.create` | — | — | Sí | Sí | — |
| `backup.restore` | — | — | Sí | Sí | — |
| `businessUnits.rename` | — | — | Sí | Sí | — |
| `businessUnits.status` | Sí | Sí | Sí | Sí | — |
| `cash.close` | Sí | Sí | Sí | Sí | — |
| `cash.current` | Sí | Sí | Sí | Sí | — |
| `cash.movement` | Sí | Sí | Sí | Sí | — |
| `cash.open` | Sí | Sí | Sí | Sí | — |
| `checkout.cancelDraft` | Sí | Sí | Sí | Sí | — |
| `checkout.getDraft` | Sí | Sí | Sí | Sí | — |
| `checkout.saveDraft` | Sí | Sí | Sí | Sí | — |
| `commercialOrders.cancel` | — | Sí | Sí | Sí | — |
| `commercialOrders.confirm` | — | Sí | Sí | Sí | — |
| `commercialOrders.convert` | — | Sí | Sí | Sí | — |
| `commercialOrders.create` | — | Sí | Sí | Sí | — |
| `commercialOrders.deliver` | — | Sí | Sí | Sí | — |
| `commercialOrders.detail` | — | Sí | Sí | Sí | — |
| `commercialOrders.list` | — | Sí | Sí | Sí | — |
| `commercialOrders.locations` | — | Sí | Sí | Sí | — |
| `commercialOrders.reduceLine` | — | Sí | Sí | Sí | — |
| `commercialOrders.release` | — | Sí | Sí | Sí | — |
| `commercialOrders.reserve` | — | Sí | Sí | Sí | — |
| `commercialOrders.sources` | — | Sí | Sí | Sí | — |
| `commercialQuotes.accept` | — | Sí | Sí | Sí | — |
| `commercialQuotes.create` | — | Sí | Sí | Sí | — |
| `commercialQuotes.detail` | — | Sí | Sí | Sí | — |
| `commercialQuotes.list` | — | Sí | Sí | Sí | — |
| `commercialQuotes.newVersion` | — | Sí | Sí | Sí | — |
| `commercialQuotes.transition` | — | Sí | Sí | Sí | — |
| `control.execute` | — | Sí | Sí | Sí | — |
| `costs.get` | — | Sí | Sí | Sí | — |
| `costs.setReference` | — | Sí | Sí | Sí | — |
| `customerAccounts.collect` | — | Sí | Sí | Sí | — |
| `customerAccounts.detail` | — | Sí | Sí | Sí | Sí |
| `customerAccounts.register` | — | Sí | Sí | Sí | — |
| `customerAdvances.apply` | — | — | Sí | Sí | — |
| `customerAdvances.history` | — | — | Sí | Sí | — |
| `customerAdvances.list` | — | — | Sí | Sí | — |
| `customerAdvances.receive` | — | — | Sí | Sí | — |
| `customerAdvances.refund` | — | — | Sí | Sí | — |
| `customerAdvances.reverse` | — | — | Sí | Sí | — |
| `customerAdvances.summary` | — | — | Sí | Sí | — |
| `customers.get` | Sí | Sí | Sí | Sí | Sí |
| `customers.save` | Sí | Sí | Sí | Sí | — |
| `customers.search` | Sí | Sí | Sí | Sí | Sí |
| `customers.setActive` | — | Sí | Sí | Sí | — |
| `customers.setCredit` | — | — | Sí | Sí | — |
| `dashboard.compare` | — | — | Sí | Sí | Sí |
| `dashboard.monthly` | — | — | Sí | Sí | Sí |
| `deliveryNotes.cancel` | — | Sí | Sí | Sí | — |
| `deliveryNotes.create` | — | Sí | Sí | Sí | — |
| `deliveryNotes.deliver` | — | Sí | Sí | Sí | — |
| `deliveryNotes.detail` | — | Sí | Sí | Sí | — |
| `deliveryNotes.list` | — | Sí | Sí | Sí | — |
| `deliveryNotes.sources` | — | Sí | Sí | Sí | — |
| `expenses.categories` | — | — | Sí | Sí | Sí |
| `expenses.list` | — | — | Sí | Sí | Sí |
| `expenses.pay` | — | — | Sí | Sí | — |
| `expenses.payments` | — | — | Sí | Sí | Sí |
| `expenses.post` | — | — | Sí | Sí | — |
| `expenses.refundPayment` | — | — | Sí | Sí | — |
| `expenses.reverse` | — | — | Sí | Sí | — |
| `expenses.saveCategories` | — | — | Sí | Sí | — |
| `exports.products` | — | — | Sí | Sí | — |
| `exports.purchases` | — | — | Sí | Sí | Sí |
| `exports.sale-items` | — | — | Sí | Sí | Sí |
| `exports.sales` | — | — | Sí | Sí | Sí |
| `exports.shifts` | — | — | Sí | Sí | — |
| `exports.stock` | — | — | Sí | Sí | — |
| `funds.accounts` | — | — | Sí | Sí | — |
| `funds.charge` | — | — | Sí | Sí | — |
| `funds.depositFromCash` | — | — | Sí | Sí | — |
| `funds.linkPayment` | — | — | Sí | Sí | — |
| `funds.movements` | — | — | Sí | Sí | — |
| `funds.open` | — | — | Sí | Sí | — |
| `funds.paymentAccounts` | — | Sí | Sí | Sí | — |
| `funds.reconcile` | — | — | Sí | Sí | — |
| `funds.record` | — | — | Sí | Sí | — |
| `funds.refundCharge` | — | — | Sí | Sí | — |
| `funds.transfer` | — | — | Sí | Sí | — |
| `funds.unlinkedPayments` | — | — | Sí | Sí | — |
| `funds.unreconcile` | — | — | Sí | Sí | — |
| `installments.list` | — | — | Sí | Sí | — |
| `installments.schedule` | — | — | Sí | Sí | — |
| `locations.assignTerminal` | — | — | Sí | Sí | — |
| `locations.inventory` | — | Sí | Sí | Sí | — |
| `locations.list` | — | Sí | Sí | Sí | — |
| `locations.save` | — | — | Sí | Sí | — |
| `locations.summary` | — | — | Sí | Sí | — |
| `lots.enable` | — | Sí | Sí | Sí | — |
| `lots.reconcile` | — | Sí | Sí | Sí | — |
| `lots.setBlocked` | — | Sí | Sí | Sí | — |
| `lots.status` | — | Sí | Sí | Sí | — |
| `lots.trace` | — | Sí | Sí | Sí | — |
| `notifications.list` | — | Sí | Sí | Sí | — |
| `notifications.markRead` | — | Sí | Sí | Sí | — |
| `periodLocks.close` | — | — | Sí | Sí | — |
| `periodLocks.reopen` | — | — | Sí | Sí | — |
| `periodLocks.status` | — | — | Sí | Sí | — |
| `preparedOrders.byNumber` | Sí | Sí | Sí | Sí | — |
| `preparedOrders.cancel` | Sí | Sí | Sí | Sí | — |
| `preparedOrders.create` | Sí | Sí | Sí | Sí | — |
| `preparedOrders.list` | Sí | Sí | Sí | Sí | — |
| `presentations.list` | — | — | Sí | Sí | — |
| `presentations.save` | — | — | Sí | Sí | — |
| `priceLists.assign` | — | — | Sí | Sí | — |
| `priceLists.detail` | — | — | Sí | Sí | — |
| `priceLists.list` | — | — | Sí | Sí | — |
| `priceLists.save` | — | — | Sí | Sí | — |
| `pricing.confirm` | — | — | Sí | Sí | — |
| `pricing.preview` | — | — | Sí | Sí | — |
| `products.applyImport` | — | Sí | Sí | Sí | — |
| `products.createLabel` | — | Sí | Sí | Sí | — |
| `products.findByBarcode` | Sí | Sí | Sí | Sí | — |
| `products.get` | Sí | Sí | Sí | Sí | — |
| `products.labels` | — | Sí | Sí | Sí | — |
| `products.markLabelPrinted` | — | Sí | Sí | Sí | — |
| `products.previewImport` | — | Sí | Sí | Sí | — |
| `products.proposeInternalBarcode` | — | Sí | Sí | Sí | — |
| `products.save` | — | Sí | Sí | Sí | — |
| `products.saveBrand` | — | Sí | Sí | Sí | — |
| `products.saveCategory` | — | Sí | Sí | Sí | — |
| `products.search` | Sí | Sí | Sí | Sí | — |
| `products.setActive` | — | Sí | Sí | Sí | — |
| `products.taxonomy` | — | Sí | Sí | Sí | — |
| `promotions.get` | — | — | Sí | Sí | — |
| `promotions.list` | — | — | Sí | Sí | — |
| `promotions.save` | — | — | Sí | Sí | — |
| `purchases.cancelDraft` | — | Sí | Sí | Sí | — |
| `purchases.detail` | — | Sí | Sí | Sí | Sí |
| `purchases.findByReceiptKey` | — | Sí | Sí | Sí | — |
| `purchases.getDraft` | — | Sí | Sí | Sí | — |
| `purchases.lastCost` | — | Sí | Sí | Sí | — |
| `purchases.list` | — | Sí | Sí | Sí | Sí |
| `purchases.previewVoid` | — | Sí | Sí | Sí | — |
| `purchases.receive` | — | Sí | Sí | Sí | — |
| `purchases.saveDraft` | — | Sí | Sí | Sí | — |
| `purchases.void` | — | Sí | Sí | Sí | — |
| `receipts.create` | Sí | Sí | Sí | Sí | — |
| `receipts.list` | — | Sí | Sí | Sí | — |
| `receipts.markPrinted` | Sí | Sí | Sí | Sí | — |
| `sales.complete` | Sí | Sí | Sí | Sí | — |
| `sales.detail` | Sí | Sí | Sí | Sí | Sí |
| `sales.findByCheckoutKey` | Sí | Sí | Sí | Sí | — |
| `sales.list` | — | Sí | Sí | Sí | Sí |
| `sales.previewReturn` | — | Sí | Sí | Sí | — |
| `sales.previewVoid` | — | Sí | Sí | Sí | — |
| `sales.quote` | Sí | Sí | Sí | Sí | — |
| `sales.return` | — | Sí | Sí | Sí | — |
| `sales.returns` | — | Sí | Sí | Sí | — |
| `sales.void` | — | Sí | Sí | Sí | — |
| `settings.features.get` | Sí | Sí | Sí | Sí | Sí |
| `settings.features.preview` | — | — | Sí | Sí | — |
| `settings.features.save` | — | — | Sí | Sí | — |
| `settings.get` | Sí | Sí | Sí | Sí | — |
| `settings.save` | — | — | Sí | Sí | — |
| `shifts.details` | Sí | Sí | Sí | Sí | — |
| `shifts.list` | — | Sí | Sí | Sí | — |
| `stock.count` | — | Sí | Sí | Sí | — |
| `stock.get` | — | Sí | Sí | Sí | — |
| `stock.listLow` | — | Sí | Sí | Sí | — |
| `stock.movements` | — | Sí | Sí | Sí | — |
| `stock.opening` | — | Sí | Sí | Sí | — |
| `stock.operation` | — | Sí | Sí | Sí | — |
| `stock.record` | — | Sí | Sí | Sí | — |
| `stock.search` | — | Sí | Sí | Sí | — |
| `supplierAccounts.detail` | — | Sí | Sí | Sí | Sí |
| `supplierAccounts.pay` | — | Sí | Sí | Sí | — |
| `supplierAdvances.apply` | — | — | Sí | Sí | — |
| `supplierAdvances.history` | — | — | Sí | Sí | — |
| `supplierAdvances.list` | — | — | Sí | Sí | — |
| `supplierAdvances.receive` | — | — | Sí | Sí | — |
| `supplierAdvances.refund` | — | — | Sí | Sí | — |
| `supplierAdvances.reverse` | — | — | Sí | Sí | — |
| `supplierAdvances.summary` | — | — | Sí | Sí | — |
| `supplierInvoices.costReview` | — | — | Sí | Sí | — |
| `supplierInvoices.create` | — | — | Sí | Sí | — |
| `supplierInvoices.detail` | — | — | Sí | Sí | — |
| `supplierInvoices.inventoryGroup` | — | — | Sí | Sí | — |
| `supplierInvoices.inventoryValuation` | — | — | Sí | Sí | — |
| `supplierInvoices.list` | — | — | Sí | Sí | — |
| `supplierInvoices.match` | — | — | Sí | Sí | — |
| `supplierInvoices.pendingInventoryGroup` | — | — | Sí | Sí | — |
| `supplierInvoices.periodAdjustment` | — | — | Sí | Sí | — |
| `supplierInvoices.receive` | — | — | Sí | Sí | — |
| `supplierInvoices.reverse` | — | — | Sí | Sí | — |
| `supplierReturns.applyCreditBalance` | — | — | Sí | Sí | — |
| `supplierReturns.cancel` | — | — | Sí | Sí | — |
| `supplierReturns.create` | — | — | Sí | Sí | — |
| `supplierReturns.credit` | — | — | Sí | Sí | — |
| `supplierReturns.creditBalance` | — | — | Sí | Sí | — |
| `supplierReturns.creditHistory` | — | — | Sí | Sí | — |
| `supplierReturns.detail` | — | — | Sí | Sí | — |
| `supplierReturns.list` | — | — | Sí | Sí | — |
| `supplierReturns.locations` | — | — | Sí | Sí | — |
| `supplierReturns.nonfinancial` | — | — | Sí | Sí | — |
| `supplierReturns.replacement` | — | — | Sí | Sí | — |
| `supplierReturns.returnPhysical` | — | — | Sí | Sí | — |
| `supplierReturns.reverseCreditApplication` | — | — | Sí | Sí | — |
| `supplierReturns.send` | — | — | Sí | Sí | — |
| `suppliers.get` | — | Sí | Sí | Sí | Sí |
| `suppliers.save` | — | Sí | Sí | Sí | — |
| `suppliers.search` | — | Sí | Sí | Sí | Sí |
| `suppliers.setActive` | — | Sí | Sí | Sí | — |
| `terminals.active` | Sí | Sí | Sí | Sí | — |
| `terminals.list` | — | — | Sí | Sí | — |
| `terminals.save` | — | — | Sí | Sí | — |
| `transfers.cancel` | — | Sí | Sí | Sí | — |
| `transfers.closeRequest` | — | Sí | Sí | Sí | — |
| `transfers.detail` | — | Sí | Sí | Sí | — |
| `transfers.dispatch` | — | Sí | Sí | Sí | — |
| `transfers.list` | — | Sí | Sí | Sí | — |
| `transfers.receive` | — | Sí | Sí | Sí | — |
| `transfers.request` | — | Sí | Sí | Sí | — |
| `transfers.requests` | — | Sí | Sí | Sí | — |
| `users.list` | — | — | Sí | Sí | — |
| `users.save` | — | — | Sí | Sí | — |

## Rutas HTTP (246)

Fuente: [src/server/app.ts](../../src/server/app.ts). Incluye rutas literales y familias registradas mediante bucles. Los archivos estáticos se sirven por separado.

| Método | Ruta | Operación ejecutada |
|---|---|---|
| GET | `/api/v1/audit` | `audit.list` |
| POST | `/api/v1/auth/login` | `auth.login` |
| POST | `/api/v1/auth/logout` | `auth.logout` |
| POST | `/api/v1/auth/password` | `auth.changePassword` |
| GET | `/api/v1/auth/session` | `auth.status` |
| POST | `/api/v1/auth/terminal` | `auth.terminal` |
| POST | `/api/v1/auth/unlock-user` | `auth.unlockUser` |
| GET | `/api/v1/backups` | `backups.list` |
| POST | `/api/v1/backups` | `backups.create` |
| GET | `/api/v1/backups/:id/download` | `backups.download` |
| POST | `/api/v1/backups/:id/preview` | `backups.inspect` |
| POST | `/api/v1/backups/restore` | `backups.restore` |
| POST | `/api/v1/backups/upload` | `backups.upload` |
| GET | `/api/v1/barcodes/:barcode` | `products.findByBarcode` |
| GET | `/api/v1/business-units` | `businessUnits.status` |
| POST | `/api/v1/business-units/rename` | `businessUnits.rename` |
| POST | `/api/v1/cash/close` | `cash.close` |
| GET | `/api/v1/cash/current` | `cash.current` |
| GET | `/api/v1/cash/detail` | `shifts.details` |
| POST | `/api/v1/cash/movement` | `cash.movement` |
| POST | `/api/v1/cash/open` | `cash.open` |
| GET | `/api/v1/cash/shifts` | `shifts.list` |
| POST | `/api/v1/checkout/calculate-weight` | `checkout.calculateWeight` |
| POST | `/api/v1/checkout/cancel` | `checkout.cancelDraft` |
| GET | `/api/v1/checkout/draft` | `checkout.getDraft` |
| PUT | `/api/v1/checkout/draft` | `checkout.saveDraft` |
| GET | `/api/v1/commercial-orders` | `commercialOrders.list` |
| POST | `/api/v1/commercial-orders` | `commercialOrders.create` |
| GET | `/api/v1/commercial-orders/:id` | `commercialOrders.detail` |
| POST | `/api/v1/commercial-orders/cancel` | `commercialOrders.cancel` |
| POST | `/api/v1/commercial-orders/confirm` | `commercialOrders.confirm` |
| POST | `/api/v1/commercial-orders/convert` | `commercialOrders.convert` |
| POST | `/api/v1/commercial-orders/deliver` | `commercialOrders.deliver` |
| GET | `/api/v1/commercial-orders/locations` | `commercialOrders.locations` |
| POST | `/api/v1/commercial-orders/reduce-line` | `commercialOrders.reduceLine` |
| POST | `/api/v1/commercial-orders/release` | `commercialOrders.release` |
| POST | `/api/v1/commercial-orders/reserve` | `commercialOrders.reserve` |
| POST | `/api/v1/commercial-orders/sources` | `commercialOrders.sources` |
| GET | `/api/v1/commercial-quotes` | `commercialQuotes.list` |
| POST | `/api/v1/commercial-quotes` | `commercialQuotes.create` |
| GET | `/api/v1/commercial-quotes/:id` | `commercialQuotes.detail` |
| POST | `/api/v1/commercial-quotes/accept` | `commercialQuotes.accept` |
| POST | `/api/v1/commercial-quotes/new-version` | `commercialQuotes.newVersion` |
| POST | `/api/v1/commercial-quotes/transition` | `commercialQuotes.transition` |
| POST | `/api/v1/control` | `control.execute` |
| POST | `/api/v1/control/export` | `control.export` |
| POST | `/api/v1/control/export-preview` | `control.exportPreview` |
| POST | `/api/v1/customer-advances/apply` | `customerAdvances.apply` |
| POST | `/api/v1/customer-advances/history` | `customerAdvances.history` |
| POST | `/api/v1/customer-advances/list` | `customerAdvances.list` |
| POST | `/api/v1/customer-advances/receive` | `customerAdvances.receive` |
| POST | `/api/v1/customer-advances/refund` | `customerAdvances.refund` |
| POST | `/api/v1/customer-advances/reverse` | `customerAdvances.reverse` |
| POST | `/api/v1/customer-advances/summary` | `customerAdvances.summary` |
| POST | `/api/v1/customer-collections` | `customerAccounts.collect` |
| POST | `/api/v1/customer-collections/list` | `customerAccounts.register` |
| GET | `/api/v1/customers` | `customers.search` |
| POST | `/api/v1/customers` | `customers.save` |
| GET | `/api/v1/customers/:id` | `customers.get` |
| GET | `/api/v1/customers/:id/account` | `customerAccounts.detail` |
| POST | `/api/v1/customers/active` | `customers.setActive` |
| POST | `/api/v1/customers/credit` | `customers.setCredit` |
| GET | `/api/v1/dashboard/comparison` | `dashboard.compare` |
| GET | `/api/v1/dashboard/monthly` | `dashboard.monthly` |
| GET | `/api/v1/delivery-notes` | `deliveryNotes.list` |
| POST | `/api/v1/delivery-notes` | `deliveryNotes.create` |
| GET | `/api/v1/delivery-notes/:id` | `deliveryNotes.detail` |
| POST | `/api/v1/delivery-notes/cancel` | `deliveryNotes.cancel` |
| POST | `/api/v1/delivery-notes/deliver` | `deliveryNotes.deliver` |
| GET | `/api/v1/delivery-notes/sources` | `deliveryNotes.sources` |
| GET | `/api/v1/expenses` | `expenses.list` |
| POST | `/api/v1/expenses` | `expenses.post` |
| GET | `/api/v1/expenses/categories` | `expenses.categories` |
| PUT | `/api/v1/expenses/categories` | `expenses.saveCategories` |
| POST | `/api/v1/expenses/pay` | `expenses.pay` |
| GET | `/api/v1/expenses/payments` | `expenses.payments` |
| POST | `/api/v1/expenses/refund-payment` | `expenses.refundPayment` |
| POST | `/api/v1/expenses/reverse` | `expenses.reverse` |
| POST | `/api/v1/exports/excel` | `exports.excel` |
| POST | `/api/v1/exports/preview` | `exports.preview` |
| GET | `/api/v1/exports/products` | `exports.products` |
| GET | `/api/v1/exports/purchases` | `exports.purchases` |
| GET | `/api/v1/exports/sale-items` | `exports.sale-items` |
| GET | `/api/v1/exports/sales` | `exports.sales` |
| GET | `/api/v1/exports/shifts` | `exports.shifts` |
| GET | `/api/v1/exports/stock` | `exports.stock` |
| POST | `/api/v1/fiscal/configure` | `fiscal.configure` |
| POST | `/api/v1/fiscal/draft` | `fiscal.draft` |
| POST | `/api/v1/fiscal/issue` | `fiscal.issue` |
| POST | `/api/v1/fiscal/lines` | `fiscal.lines` |
| POST | `/api/v1/fiscal/pdf` | `fiscal.pdf` |
| POST | `/api/v1/fiscal/test` | `fiscal.test` |
| POST | `/api/v1/fiscal/view` | `fiscal.view` |
| POST | `/api/v1/funds/accounts/list` | `funds.accounts` |
| POST | `/api/v1/funds/charge` | `funds.charge` |
| POST | `/api/v1/funds/deposit-from-cash` | `funds.depositFromCash` |
| POST | `/api/v1/funds/link-payment` | `funds.linkPayment` |
| POST | `/api/v1/funds/movements/list` | `funds.movements` |
| POST | `/api/v1/funds/open` | `funds.open` |
| POST | `/api/v1/funds/payment-accounts` | `funds.paymentAccounts` |
| POST | `/api/v1/funds/reconcile` | `funds.reconcile` |
| POST | `/api/v1/funds/record` | `funds.record` |
| POST | `/api/v1/funds/refund-charge` | `funds.refundCharge` |
| POST | `/api/v1/funds/transfer` | `funds.transfer` |
| POST | `/api/v1/funds/unlinked-payments` | `funds.unlinkedPayments` |
| POST | `/api/v1/funds/unreconcile` | `funds.unreconcile` |
| GET | `/api/v1/health` | `internal.health` |
| POST | `/api/v1/import/xlsx/preview` | `internal.xlsxPrepared` |
| POST | `/api/v1/installments/list` | `installments.list` |
| POST | `/api/v1/installments/schedule` | `installments.schedule` |
| GET | `/api/v1/locations` | `locations.list` |
| POST | `/api/v1/locations` | `locations.save` |
| GET | `/api/v1/locations/inventory` | `locations.inventory` |
| GET | `/api/v1/locations/summary` | `locations.summary` |
| POST | `/api/v1/locations/terminal` | `locations.assignTerminal` |
| POST | `/api/v1/lots/:id/status` | `lots.setBlocked` |
| GET | `/api/v1/lots/:id/trace` | `lots.trace` |
| GET | `/api/v1/notifications` | `notifications.list` |
| POST | `/api/v1/notifications/read` | `notifications.markRead` |
| POST | `/api/v1/openings/import/commit` | `control.execute` |
| POST | `/api/v1/openings/import/preview` | `internal.openingCsv` |
| POST | `/api/v1/parties/import/commit` | `control.execute` |
| POST | `/api/v1/parties/import/preview` | `control.execute` |
| POST | `/api/v1/period-locks/close` | `periodLocks.close` |
| POST | `/api/v1/period-locks/reopen` | `periodLocks.reopen` |
| POST | `/api/v1/period-locks/status` | `periodLocks.status` |
| GET | `/api/v1/prepared-orders` | `preparedOrders.list` |
| POST | `/api/v1/prepared-orders` | `preparedOrders.create` |
| GET | `/api/v1/prepared-orders/by-number/:number` | `preparedOrders.byNumber` |
| POST | `/api/v1/prepared-orders/cancel` | `preparedOrders.cancel` |
| POST | `/api/v1/presentations/list` | `presentations.list` |
| POST | `/api/v1/presentations/save` | `presentations.save` |
| POST | `/api/v1/price-lists/assign` | `priceLists.assign` |
| POST | `/api/v1/price-lists/detail` | `priceLists.detail` |
| POST | `/api/v1/price-lists/list` | `priceLists.list` |
| POST | `/api/v1/price-lists/save` | `priceLists.save` |
| POST | `/api/v1/pricing/confirm` | `pricing.confirm` |
| POST | `/api/v1/pricing/preview` | `pricing.preview` |
| GET | `/api/v1/products` | `products.search` |
| POST | `/api/v1/products` | `products.save` |
| GET | `/api/v1/products/:id` | `products.get` |
| GET | `/api/v1/products/:id/cost` | `costs.get` |
| PUT | `/api/v1/products/:id/cost` | `costs.setReference` |
| GET | `/api/v1/products/:id/last-cost` | `purchases.lastCost` |
| GET | `/api/v1/products/:id/lots` | `lots.status` |
| POST | `/api/v1/products/:id/lots/enable` | `lots.enable` |
| POST | `/api/v1/products/:id/lots/reconcile` | `lots.reconcile` |
| POST | `/api/v1/products/active` | `products.setActive` |
| POST | `/api/v1/products/brands` | `products.saveBrand` |
| POST | `/api/v1/products/categories` | `products.saveCategory` |
| POST | `/api/v1/products/import/apply` | `products.applyImport` |
| POST | `/api/v1/products/import/preview` | `internal.importPreview` |
| POST | `/api/v1/products/internal-barcode` | `products.proposeInternalBarcode` |
| GET | `/api/v1/products/labels` | `products.labels` |
| POST | `/api/v1/products/labels` | `products.createLabel` |
| POST | `/api/v1/products/labels/printed` | `products.markLabelPrinted` |
| GET | `/api/v1/products/taxonomy` | `products.taxonomy` |
| GET | `/api/v1/promotions` | `promotions.list` |
| POST | `/api/v1/promotions` | `promotions.save` |
| GET | `/api/v1/promotions/:id` | `promotions.get` |
| GET | `/api/v1/purchases` | `purchases.list` |
| POST | `/api/v1/purchases` | `purchases.receive` |
| GET | `/api/v1/purchases/:id` | `purchases.detail` |
| GET | `/api/v1/purchases/:id/void-preview` | `purchases.previewVoid` |
| GET | `/api/v1/purchases/by-key/:key` | `purchases.findByReceiptKey` |
| GET | `/api/v1/purchases/draft` | `purchases.getDraft` |
| PUT | `/api/v1/purchases/draft` | `purchases.saveDraft` |
| POST | `/api/v1/purchases/draft/cancel` | `purchases.cancelDraft` |
| POST | `/api/v1/purchases/void` | `purchases.void` |
| GET | `/api/v1/receipts` | `receipts.list` |
| POST | `/api/v1/receipts` | `receipts.create` |
| POST | `/api/v1/receipts/printed` | `receipts.markPrinted` |
| GET | `/api/v1/sales` | `sales.list` |
| POST | `/api/v1/sales` | `sales.complete` |
| GET | `/api/v1/sales/:id` | `sales.detail` |
| GET | `/api/v1/sales/:id/return-preview` | `sales.previewReturn` |
| GET | `/api/v1/sales/:id/returns` | `sales.returns` |
| GET | `/api/v1/sales/:id/void-preview` | `sales.previewVoid` |
| GET | `/api/v1/sales/by-key/:key` | `sales.findByCheckoutKey` |
| POST | `/api/v1/sales/quote` | `sales.quote` |
| POST | `/api/v1/sales/returns` | `sales.return` |
| POST | `/api/v1/sales/void` | `sales.void` |
| GET | `/api/v1/settings` | `settings.get` |
| PUT | `/api/v1/settings` | `settings.save` |
| GET | `/api/v1/settings/features` | `settings.features.get` |
| PUT | `/api/v1/settings/features` | `settings.features.save` |
| POST | `/api/v1/settings/features/preview` | `settings.features.preview` |
| GET | `/api/v1/stock` | `stock.search` |
| GET | `/api/v1/stock/:id` | `stock.get` |
| GET | `/api/v1/stock/:id/movements` | `stock.movements` |
| POST | `/api/v1/stock/count` | `stock.count` |
| GET | `/api/v1/stock/low` | `stock.listLow` |
| POST | `/api/v1/stock/movement` | `stock.record` |
| POST | `/api/v1/stock/opening` | `stock.opening` |
| GET | `/api/v1/stock/operations/:key` | `stock.operation` |
| POST | `/api/v1/supplier-advances/apply` | `supplierAdvances.apply` |
| POST | `/api/v1/supplier-advances/history` | `supplierAdvances.history` |
| POST | `/api/v1/supplier-advances/list` | `supplierAdvances.list` |
| POST | `/api/v1/supplier-advances/receive` | `supplierAdvances.receive` |
| POST | `/api/v1/supplier-advances/refund` | `supplierAdvances.refund` |
| POST | `/api/v1/supplier-advances/reverse` | `supplierAdvances.reverse` |
| POST | `/api/v1/supplier-advances/summary` | `supplierAdvances.summary` |
| GET | `/api/v1/supplier-invoices` | `supplierInvoices.list` |
| POST | `/api/v1/supplier-invoices` | `supplierInvoices.create` |
| POST | `/api/v1/supplier-invoices/cost-review` | `supplierInvoices.costReview` |
| GET | `/api/v1/supplier-invoices/detail` | `supplierInvoices.detail` |
| POST | `/api/v1/supplier-invoices/inventory-group` | `supplierInvoices.inventoryGroup` |
| POST | `/api/v1/supplier-invoices/inventory-valuation` | `supplierInvoices.inventoryValuation` |
| POST | `/api/v1/supplier-invoices/match` | `supplierInvoices.match` |
| POST | `/api/v1/supplier-invoices/pending-inventory-group` | `supplierInvoices.pendingInventoryGroup` |
| POST | `/api/v1/supplier-invoices/period-adjustment` | `supplierInvoices.periodAdjustment` |
| POST | `/api/v1/supplier-invoices/receive` | `supplierInvoices.receive` |
| POST | `/api/v1/supplier-invoices/reverse` | `supplierInvoices.reverse` |
| POST | `/api/v1/supplier-payments` | `supplierAccounts.pay` |
| GET | `/api/v1/supplier-returns` | `supplierReturns.list` |
| POST | `/api/v1/supplier-returns` | `supplierReturns.create` |
| POST | `/api/v1/supplier-returns/apply-credit-balance` | `supplierReturns.applyCreditBalance` |
| POST | `/api/v1/supplier-returns/cancel` | `supplierReturns.cancel` |
| POST | `/api/v1/supplier-returns/credit` | `supplierReturns.credit` |
| POST | `/api/v1/supplier-returns/credit-balance` | `supplierReturns.creditBalance` |
| GET | `/api/v1/supplier-returns/credit-history` | `supplierReturns.creditHistory` |
| GET | `/api/v1/supplier-returns/detail` | `supplierReturns.detail` |
| GET | `/api/v1/supplier-returns/locations` | `supplierReturns.locations` |
| POST | `/api/v1/supplier-returns/nonfinancial` | `supplierReturns.nonfinancial` |
| POST | `/api/v1/supplier-returns/replacement` | `supplierReturns.replacement` |
| POST | `/api/v1/supplier-returns/return-physical` | `supplierReturns.returnPhysical` |
| POST | `/api/v1/supplier-returns/reverse-credit-application` | `supplierReturns.reverseCreditApplication` |
| POST | `/api/v1/supplier-returns/send` | `supplierReturns.send` |
| GET | `/api/v1/suppliers` | `suppliers.search` |
| POST | `/api/v1/suppliers` | `suppliers.save` |
| GET | `/api/v1/suppliers/:id` | `suppliers.get` |
| GET | `/api/v1/suppliers/:id/account` | `supplierAccounts.detail` |
| POST | `/api/v1/suppliers/active` | `suppliers.setActive` |
| GET | `/api/v1/terminals` | `terminals.list` |
| POST | `/api/v1/terminals` | `terminals.save` |
| GET | `/api/v1/terminals/active` | `terminals.active` |
| GET | `/api/v1/transfers` | `transfers.list` |
| POST | `/api/v1/transfers` | `transfers.dispatch` |
| GET | `/api/v1/transfers/:id` | `transfers.detail` |
| POST | `/api/v1/transfers/cancel` | `transfers.cancel` |
| POST | `/api/v1/transfers/receive` | `transfers.receive` |
| GET | `/api/v1/transfers/requests` | `transfers.requests` |
| POST | `/api/v1/transfers/requests` | `transfers.request` |
| POST | `/api/v1/transfers/requests/close` | `transfers.closeRequest` |
| GET | `/api/v1/users` | `users.list` |
| POST | `/api/v1/users` | `users.save` |

## Exportación XLSX: datasets y filtros

Dentro de un filtro múltiple se aplica OR; entre filtros, AND. No se admite combinar simultáneamente la variante simple y múltiple de una misma clave.

| Dataset | Título | Filtros simples admitidos | Variantes múltiples |
|---|---|---|---|
| `users` | Usuarios | `query`, `status`, `role` | `statuses`, `roles` |
| `products` | Productos | `query`, `status`, `categoryId`, `brandId` | `statuses`, `categoryIds`, `brandIds` |
| `stock` | Stock | `query`, `filter`, `categoryId`, `brandId`, `includeInactive` | `stockFilters`, `categoryIds`, `brandIds` |
| `customers` | Clientes | `query`, `activeOnly` | `statuses` |
| `suppliers` | Proveedores | `query`, `status` | `statuses` |
| `promotions` | Promociones | `query`, `view` | `views` |
| `sales` | Ventas | `fromDate`, `toDate`, `status`, `businessUnitId` | `statuses` |
| `purchases` | Compras | `fromDate`, `toDate`, `status` | `statuses` |
| `shifts` | Turnos | `fromDate`, `toDate`, `status`, `terminalId` | `statuses`, `terminalIds` |
| `audit` | Actividad | `fromDate`, `toDate`, `operation` | `operations` |
| `inventory` | Existencias por ubicación | `locationId`, `query` | `locationIds` |
| `transfers` | Traslados | `status` | `statuses` |
| `dashboard` | Resumen mensual | `month` | — |
| `payments` | Medios de pago | `month` | — |
| `ranking` | Productos más vendidos | `month`, `rank`, `topCount` | — |
| `lowStock` | Reposición | `month` | — |
| `profitability` | Margen bruto | `month` | — |
| `locations` | Ubicaciones | `month` | — |
| `comparison` | Comparación | `preset`, `from`, `to` | — |
| `customerAccount` | Cuenta del cliente | `customerId` | — |
| `supplierAccount` | Cuenta del proveedor | `supplierId` | — |
| `supplierReturnPending` | Recuperos pendientes de proveedor | `supplierId` | — |
| `movements` | Movimientos de stock | `productId`, `fromDate`, `toDate` | — |
| `lotTrace` | Trazabilidad de lote | `lotId`, `fromDate`, `toDate`, `locationId` | `locationIds` |
| `fundMovements` | Movimientos de fondos | `accountId` | — |
| `saleDetail` | Detalle de venta | `saleId` | — |
| `purchaseDetail` | Detalle de compra | `purchaseId` | — |

## Subacciones de Control

`POST /api/v1/control` recibe `{ area, action, input }`. La exportación usa `/api/v1/control/export` con las acciones de exportación admitidas. Inventario de nombres comparados explícitamente en cada servicio; sus esquemas y puertas de autorización permanecen en el archivo enlazado.

| Área | Acciones declaradas | Servicio |
|---|---|---|
| `workspace` | `applyView`, `deleteView`, `home`, `preference`, `savePreference`, `saveView`, `views` | [src/worker/control/workspace.ts](../../src/worker/control/workspace.ts) |
| `replenishment` | `calendar`, `cancel`, `confirm`, `create`, `detail`, `export`, `list`, `locations`, `observed`, `receive`, `reschedule`, `resolveObservation`, `saveCalendar`, `saveProductRule`, `suggest`, `suppliers` | [src/worker/control/replenishment.ts](../../src/worker/control/replenishment.ts) |
| `commercial` | `activity`, `export`, `exportActivity`, `exportWeekly`, `options`, `prices`, `review`, `rotation`, `settings`, `weekly.ensure`, `weekly.get`, `weekly.recalculate`, `weekly.versions` | [src/worker/control/commercial.ts](../../src/worker/control/commercial.ts) |
| `operations` | `agenda`, `agendaDate`, `agendaHistory`, `agendaSettlement`, `cashDifferences`, `cashReview`, `countApply`, `countGet`, `countLine`, `countSessions`, `countStart`, `expiries`, `export`, `metadata` | [src/worker/control/operations.ts](../../src/worker/control/operations.ts) |

## Contratos compartidos y esquemas Zod

Los nombres siguientes son exportaciones del código; la definición exacta enlazada conserva campos, restricciones y tipos compuestos. Las validaciones adicionales de servicio no se reducen a estos esquemas.

### src/shared/advances.ts

[src/shared/advances.ts](../../src/shared/advances.ts)

`AdvanceReceiveSchema`, `AdvanceApplySchema`, `AdvanceReversalSchema`, `AdvanceRefundSchema`.

### src/shared/auth.ts

[src/shared/auth.ts](../../src/shared/auth.ts)

`RoleSchema`, `Role`, `PasswordSchema`, `AdminPasswordSchema`, `BootstrapSchema`, `LoginSchema`, `UserSaveSchema`, `ChangePasswordSchema`, `UnlockUserSchema`, `BootstrapInput`, `LoginInput`, `UserSaveInput`, `ChangePasswordInput`, `UnlockUserInput`, `User`, `AuthStatus`, `UserSchema`.

### src/shared/business-units.ts

[src/shared/business-units.ts](../../src/shared/business-units.ts)

`PRIMARY_UNIT_ID`, `SECONDARY_UNIT_ID`, `BusinessUnit`, `BusinessUnitStatus`, `BusinessUnitRenameSchema`, `BusinessUnitRename`.

### src/shared/catalog.ts

[src/shared/catalog.ts](../../src/shared/catalog.ts)

`IdSchema`, `ProductInputSchema`, `ProductSaveSchema`, `ProductInput`, `ProductSaveInput`, `Product`, `LabelStatusSchema`, `ProductLabel`, `ProductLabelPage`, `ProductLabelListSchema`, `ProductLabelCreateSchema`, `ProductLabelPrintSchema`, `TaxonomyItemSchema`, `TaxonomyItem`, `ProductTaxonomy`, `TaxonomySaveSchema`, `TaxonomySaveInput`, `ProductSearchSchema`, `ProductSearchInput`, `SetActiveSchema`, `SetActiveInput`, `ProductPage`, `ImportPreview`, `ApplyImportSchema`, `ApplyImportInput`, `ImportResult`, `DraftBodySchema`, `SaveDraftSchema`, `SaveDraftInput`, `DraftRecord`.

### src/shared/commercial-control.ts

[src/shared/commercial-control.ts](../../src/shared/commercial-control.ts)

`CommercialFilterSchema`, `CommercialFilter`, `PriceReviewSchema`, `CommercialSettingsSchema`, `WeekRequestSchema`, `WeekRecalculateSchema`, `CommercialItem`, `CommercialPage`, `WeeklySummary`, `ControlSheet`, `ControlExport`.

### src/shared/commercial-orders.ts

[src/shared/commercial-orders.ts](../../src/shared/commercial-orders.ts)

`CommercialLineSchema`, `CommercialQuoteSchema`, `CommercialOrderSchema`, `CommercialListSchema`, `CommercialDocumentRevisionSchema`, `CommercialDeliverySchema`.

### src/shared/contracts.ts

[src/shared/contracts.ts](../../src/shared/contracts.ts)

`SystemStatusSchema`, `SystemStatus`, `AppErrorSchema`, `Result`, `SystemHealthResultSchema`, `BochaApi`, `IPC`.

### src/shared/control.ts

[src/shared/control.ts](../../src/shared/control.ts)

`ControlRequestSchema`, `ControlRequest`, `ControlExportRequestSchema`, `SavedViewModule`, `SavedViewSchema`, `SavedView`, `ControlPending`, `ControlHome`.

### src/shared/costs.ts

[src/shared/costs.ts](../../src/shared/costs.ts)

`CostReferenceSchema`, `CostReferenceInput`, `ProductCost`.

### src/shared/customers.ts

[src/shared/customers.ts](../../src/shared/customers.ts)

`CustomerSaveSchema`, `CustomerSearchSchema`, `CustomerCreditSchema`, `CustomerSetActiveSchema`, `CustomerCollectionMethodSchema`, `CustomerCollectionInputSchema`, `CustomerSaveInput`, `CustomerCollectionInput`, `Customer`, `CustomerPage`, `CustomerCollection`, `CustomerAccount`, `CollectionRow`.

### src/shared/delivery-notes.ts

[src/shared/delivery-notes.ts](../../src/shared/delivery-notes.ts)

`DeliveryNoteKindSchema`, `DeliveryNoteKind`, `deliveryNoteFeatures`, `deliveryNoteLabels`, `DeliveryNoteCreateSchema`, `DeliveryNoteListSchema`, `DeliveryNoteSourcesSchema`, `DeliveryNoteIdSchema`, `DeliveryNoteActionSchema`, `DeliveryNoteCreate`, `DeliveryNoteAction`, `DeliveryNoteSource`, `DeliveryNoteSnapshot`, `RelatedDocument`, `DeliveryNote`, `DeliveryNotePage`.

### src/shared/errors.ts

[src/shared/errors.ts](../../src/shared/errors.ts)

`AppError`, `DomainError`, `normalizeError`, `failure`.

### src/shared/excel.ts

[src/shared/excel.ts](../../src/shared/excel.ts)

`excelTitles`, `ExcelDataset`, `excelFilterKeys`, `excelMultipleKeys`, `ExcelFiltersSchema`, `ExcelFilters`, `excelTitle`, `ExcelSelectionSchema`, `ExcelPageSchema`, `ExcelPreview`, `ExcelRequestSchema`, `ExcelPreviewRequestSchema`.

### src/shared/expenses.ts

[src/shared/expenses.ts](../../src/shared/expenses.ts)

`ExpenseCategoriesSaveSchema`, `ExpensePostSchema`, `ExpenseReverseSchema`, `ExpensePaymentRefundSchema`, `ExpenseListSchema`, `ExpensePaySchema`, `ExpensePost`, `ExpenseReverse`, `ExpensePay`, `Expense`.

### src/shared/features.ts

[src/shared/features.ts](../../src/shared/features.ts)

`FeatureKeySchema`, `FeatureKey`, `FeatureStateSchema`, `FeatureState`, `FeatureFlagsSchema`, `FeatureFlags`, `FeatureStatusSchema`, `FeatureStatus`, `FeatureSelectionSchema`, `FeatureSelection`, `FeatureChangeInputSchema`, `FeatureChangeInput`.

### src/shared/fiscal.ts

[src/shared/fiscal.ts](../../src/shared/fiscal.ts)

`validCuit`, `profileSchema`, `Profile`, `receiverSchema`, `Receiver`, `SourceLine`, `Source`, `Invoice`, `FiscalRow`, `FiscalView`.

### src/shared/frontend-operations.ts

[src/shared/frontend-operations.ts](../../src/shared/frontend-operations.ts)

`Terminal`, `RegisterShift`, `RegisterMovement`, `ShiftDetail`, `AuditEvent`, `OperationPage`.

### src/shared/funds.ts

[src/shared/funds.ts](../../src/shared/funds.ts)

`FundLinkPaymentSchema`, `FundDepositSchema`, `FundOpenSchema`, `FundTransferSchema`, `FundManualSchema`, `FundChargeSchema`, `FundChargeRefundSchema`, `FundCursorSchema`, `FundMovementListSchema`, `FundReconcileSchema`, `FundUnreconcileSchema`, `PeriodCloseSchema`, `PeriodReopenSchema`.

### src/shared/location-reports.ts

[src/shared/location-reports.ts](../../src/shared/location-reports.ts)

`LocationSummaryRequestSchema`, `LocationSummaryRequest`, `LocationPerformance`, `LocationSummaryItem`, `LocationSummary`.

### src/shared/locations.ts

[src/shared/locations.ts](../../src/shared/locations.ts)

`LocationKindSchema`, `LocationKind`, `LocationSaveSchema`, `LocationInventorySchema`, `LocationInventory`, `TerminalLocationSchema`, `TransferDispatchSchema`, `TransferRequestSchema`, `TransferRequestCloseSchema`, `StockTransferRequest`, `TransferReceiveSchema`, `TransferCancelSchema`, `TransferListSchema`, `LocationSaveInput`, `TransferDispatchInput`, `TransferReceiveInput`, `TransferCancelInput`, `Location`, `TransferItem`, `StockTransfer`.

### src/shared/lots.ts

[src/shared/lots.ts](../../src/shared/lots.ts)

`LotTraceInput`, `LotTraceEntry`, `LotReconcileSchema`, `LotSetBlockedSchema`, `InventoryLot`, `LotProductStatus`, `LotReconcileInput`, `LotSetBlockedInput`.

### src/shared/notifications.ts

[src/shared/notifications.ts](../../src/shared/notifications.ts)

`NotificationDestinationSchema`, `NotificationMarkReadSchema`, `NotificationMarkRead`, `BusinessNotification`, `NotificationInbox`.

### src/shared/operational-control.ts

[src/shared/operational-control.ts](../../src/shared/operational-control.ts)

`ControlPageSchema`, `CountLot`, `CountLine`, `CountSession`, `ControlPage`, `AgendaRow`, `CashDifference`, `ExpiryRow`, `ControlMetadata`.

### src/shared/operations.ts

[src/shared/operations.ts](../../src/shared/operations.ts)

`OperationSchemas`, `OperationName`.

### src/shared/order-sources.ts

[src/shared/order-sources.ts](../../src/shared/order-sources.ts)

`OrderSource`, `Source`, `SetOrderSources`, `StockPlan`, `InternalNote`.

### src/shared/payment-terms.ts

[src/shared/payment-terms.ts](../../src/shared/payment-terms.ts)

`InstallmentScheduleSchema`, `InstallmentScheduleInput`, `ObligationInstallmentsSchema`, `ObligationInstallmentsInput`, `InstallmentScheduleCommandSchema`.

### src/shared/prepared-orders.ts

[src/shared/prepared-orders.ts](../../src/shared/prepared-orders.ts)

`PreparedOrderCreateSchema`, `PreparedOrderListSchema`, `PreparedOrderNumberSchema`, `PreparedOrderCancelSchema`, `PreparedOrder`, `PreparedOrderCreate`, `PreparedOrderList`, `PreparedOrderCancel`.

### src/shared/presentations.ts

[src/shared/presentations.ts](../../src/shared/presentations.ts)

`PresentationSaveSchema`, `PresentationSaveInput`.

### src/shared/price-lists.ts

[src/shared/price-lists.ts](../../src/shared/price-lists.ts)

`PriceListSaveSchema`, `PriceListItemSchema`, `PriceListPatchSchema`, `PriceListDocumentSaveSchema`.

### src/shared/pricing.ts

[src/shared/pricing.ts](../../src/shared/pricing.ts)

`PriceChangeSchema`, `PricePreviewSchema`, `PriceConfirmSchema`, `PricePreviewInput`, `PriceConfirmInput`, `PricePreview`, `PriceChangeBatch`.

### src/shared/promotions.ts

[src/shared/promotions.ts](../../src/shared/promotions.ts)

`PromotionSaveSchema`, `PromotionSaveInput`, `Promotion`.

### src/shared/purchases.ts

[src/shared/purchases.ts](../../src/shared/purchases.ts)

`SupplierSaveSchema`, `SupplierSetActiveSchema`, `SupplierSearchSchema`, `PurchaseDraftLineSchema`, `PurchaseDraftBodySchema`, `PurchaseDraftSaveSchema`, `PurchaseReceiveSchema`, `PurchaseSearchSchema`, `PurchaseVoidSchema`, `SupplierSaveInput`, `SupplierSetActiveInput`, `SupplierSearchInput`, `PurchaseDraftBody`, `PurchaseDraftSaveInput`, `PurchaseReceiveInput`, `PurchaseSearchInput`, `PurchaseVoidInput`, `Supplier`, `SupplierPage`, `PurchaseDraftRecord`, `PurchaseItem`, `PurchaseEvent`, `PurchaseDetail`, `PurchaseSummary`, `PurchasePage`, `PurchaseVoidPreview`.

### src/shared/receipts.ts

[src/shared/receipts.ts](../../src/shared/receipts.ts)

`ReceiptFormatSchema`, `ReceiptStatusSchema`, `ReceiptCreateSchema`, `ReceiptListSchema`, `ReceiptMarkPrintedSchema`, `ReceiptCreateInput`, `ReceiptSnapshot`, `SaleReceipt`, `ReceiptPage`.

### src/shared/replenishment.ts

[src/shared/replenishment.ts](../../src/shared/replenishment.ts)

`SuggestionQuerySchema`, `OrderCreateSchema`, `OrderChangeSchema`, `OrderConfirmSchema`, `OrderCancelSchema`, `OrderRescheduleSchema`, `OrderReceiveSchema`, `OrderResolveObservationSchema`, `OrderListSchema`, `CalendarSchema`, `ProductRuleSchema`, `ReplenishmentLine`, `ReceiptObservation`, `ReplenishmentOrder`, `Suggestion`, `SuggestionPage`, `ReplenishmentCalendar`.

### src/shared/reports.ts

[src/shared/reports.ts](../../src/shared/reports.ts)

`MonthSchema`, `MonthlyRequestSchema`, `ComparisonRequestSchema`, `ComparisonRequest`, `ReportTotals`, `RankedProduct`, `ProfitabilityBreakdown`, `MonthlyReport`, `PeriodComparison`.

### src/shared/requests.ts

[src/shared/requests.ts](../../src/shared/requests.ts)

`RequestSchemas`, `Operation`, `validateRequest`, `isTrustedSender`.

### src/shared/returns.ts

[src/shared/returns.ts](../../src/shared/returns.ts)

`ReturnItemSchema`, `ReturnConfirmSchema`, `ReturnConfirmInput`, `ReturnPreview`, `SaleReturnDetail`.

### src/shared/sales.ts

[src/shared/sales.ts](../../src/shared/sales.ts)

`PaymentSchema`, `PaymentInput`, `CheckoutSchema`, `CheckoutInput`, `SaleQuoteSchema`, `SaleQuote`, `VoidSchema`, `VoidInput`, `SalesSearchSchema`, `SalesSearchInput`, `SaleSummary`, `SaleDetail`, `SalePage`, `VoidPreview`.

### src/shared/stock.ts

[src/shared/stock.ts](../../src/shared/stock.ts)

`StockFilterSchema`, `StockState`, `StockCountSchema`, `StockRecordSchema`, `StockSearchSchema`, `StockMovementsSchema`, `StockCountInput`, `StockRecordInput`, `StockSearchInput`, `StockMovementsInput`, `StockBalance`, `StockMovement`, `StockPage`, `MovementPage`.

### src/shared/supplier-accounts.ts

[src/shared/supplier-accounts.ts](../../src/shared/supplier-accounts.ts)

`SupplierPaymentMethodSchema`, `SupplierPaymentInputSchema`, `SupplierPaymentMethod`, `SupplierPaymentInput`, `SupplierPayable`, `SupplierPayment`, `SupplierCredit`, `SupplierAccount`.

### src/shared/supplier-invoices.ts

[src/shared/supplier-invoices.ts](../../src/shared/supplier-invoices.ts)

`LinkedSupplierReceiptSchema`, `SupplierInvoicePeriodAdjustmentSchema`, `SupplierInvoiceInventoryGroupSchema`, `SupplierInvoiceInventoryValuationSchema`, `SupplierInvoiceCostReviewSchema`, `SupplierInvoiceCreateSchema`, `SupplierInvoiceCreate`, `SupplierInvoiceMatchSchema`, `SupplierInvoiceMatch`.

### src/shared/supplier-returns.ts

[src/shared/supplier-returns.ts](../../src/shared/supplier-returns.ts)

`SupplierReturnDraftSchema`, `SupplierReturnCancelSchema`, `SupplierReturnSendSchema`, `SupplierReturnNonfinancialSchema`, `SupplierReturnPhysicalSchema`, `SupplierReturnCreditSchema`, `SupplierReturnReplacementSchema`, `SupplierReturnListSchema`, `SupplierReturnDetailSchema`, `SupplierReturnCreditBalanceSchema`, `SupplierReturnCreditApplySchema`, `SupplierReturnCreditReverseSchema`, `SupplierReturnCreditHistorySchema`.

### src/shared/vat.ts

[src/shared/vat.ts](../../src/shared/vat.ts)

`rates`, `vatOptions`, `vatLabel`, `withVat`, `splitVat`, `groupedVat`.

### src/shared/web.ts

[src/shared/web.ts](../../src/shared/web.ts)

`SelectTerminalSchema`, `WeightCalculatorSchema`, `BackupIdSchema`, `RestoreBackupSchema`, `WebSession`, `WebLogin`, `WebSaleDetail`.

