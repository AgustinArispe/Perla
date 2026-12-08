# Inventario de código, dependencias, comandos y pruebas

Referencia generada desde el código del repositorio. Esquema 65. No contiene datos del comercio.

[Volver al índice](README.md)

## Identificación

Paquete: `perla-negra-pos`. Producto: Perla Negra POS. Versión: 0.1.0. Node: `>=24 <25`. npm: `>=11 <12`.

## Comandos declarados

| Script npm | Comando |
|---|---|
| `setup` | `npm ci --ignore-scripts && npm run postinstall` |
| `postinstall` | `node scripts/install-native.mjs` |
| `dev` | `electron-vite dev` |
| `dev:web` | `vite --config vite.web.config.ts` |
| `build` | `npm run typecheck && electron-vite build` |
| `build:web` | `vite build --config vite.web.config.ts` |
| `start` | `electron-vite preview` |
| `typecheck` | `tsc --noEmit` |
| `lint` | `eslint . --max-warnings=0` |
| `format` | `prettier --write src tests *.ts *.json *.yaml *.yml scripts/*.{mjs,ts} .github/workflows/*.yml` |
| `format:check` | `prettier --check src tests *.ts *.json *.yaml *.yml scripts/*.{mjs,ts} .github/workflows/*.yml` |
| `test` | `node scripts/build-api.mjs && node scripts/run-tests.mjs` |
| `test:watch` | `node scripts/run-tests.mjs --watch` |
| `benchmark:queries` | `node scripts/benchmark-queries.mjs` |
| `test:e2e` | `npm run build && playwright test` |
| `test:packaged` | `node scripts/run-packaged-tests.mjs` |
| `check` | `npm run typecheck && npm run lint && npm test && npm run build && npm run build:web && npm run build:api` |
| `native:check` | `node scripts/install-native.mjs` |
| `pack:win` | `npm run build && electron-builder --win --x64 --dir` |
| `dist:win` | `npm run build && electron-builder --win nsis --x64` |
| `docker:up` | `docker compose up --build -d --wait perla` |
| `docker:down` | `docker compose stop perla` |
| `docker:check` | `docker compose --profile tools run --rm check` |
| `build:api` | `node scripts/build-api.mjs` |
| `start:api` | `node dist/api/index.cjs` |
| `demo:market:seed` | `node scripts/seed-market-history.mjs` |
| `demo:market:start` | `node scripts/start-five-month-demo.mjs` |
| `admin:api` | `node dist/api/cli.cjs` |
| `test:web` | `npm run build:web && npm run build:api && playwright test --config playwright.web.config.ts` |

## dependencies

| Dependencia | Versión declarada |
|---|---|
| @fastify/cookie | `11.1.2` |
| @fastify/helmet | `13.1.1` |
| @fastify/rate-limit | `11.2.0` |
| @fontsource/cinzel | `5.2.8` |
| @fontsource/manrope | `5.2.8` |
| @tanstack/react-query | `5.103.1` |
| @xmldom/xmldom | `0.9.12` |
| better-sqlite3 | `13.0.3` |
| csv-parse | `7.0.2` |
| exceljs | `4.4.0` |
| fastify | `5.12.7` |
| node-forge | `1.4.4` |
| pdf-lib | `1.17.1` |
| qrcode | `1.5.4` |
| react | `19.3.0` |
| react-dom | `19.3.0` |
| zod | `4.6.5` |
| zustand | `5.0.15` |

## devDependencies

| Dependencia | Versión declarada |
|---|---|
| @eslint/js | `10.0.1` |
| @playwright/test | `1.63.0` |
| @swc/core | `1.16.2` |
| @types/better-sqlite3 | `9.6.0` |
| @types/node | `24.13.5` |
| @types/node-forge | `1.3.14` |
| @types/qrcode | `1.5.5` |
| @types/react | `19.3.0` |
| @types/react-dom | `19.3.0` |
| @vitejs/plugin-react | `5.2.0` |
| electron | `44.4.1` |
| electron-builder | `26.15.3` |
| electron-vite | `5.0.0` |
| esbuild | `0.28.2` |
| eslint | `10.10.0` |
| eslint-plugin-react-hooks | `7.1.1` |
| globals | `17.12.0` |
| prettier | `3.9.7` |
| tsx | `4.23.13` |
| typescript | `6.0.3` |
| typescript-eslint | `8.70.0` |
| vite | `7.3.6` |
| vitest | `4.1.11` |

## overrides

| Dependencia | Versión declarada |
|---|---|
| exceljs | `{"uuid":"11.1.1"}` |

## Archivos de implementación (414)

Inventario de TS, TSX, CSS, SQL y HTML. Se excluyen artefactos compilados, imágenes y tipografías.

- [src/domain/advances.ts](../../src/domain/advances.ts) — 29 líneas.
- [src/domain/barcode.ts](../../src/domain/barcode.ts) — 22 líneas.
- [src/domain/commercial-reservations.ts](../../src/domain/commercial-reservations.ts) — 13 líneas.
- [src/domain/consultant-policy.ts](../../src/domain/consultant-policy.ts) — 30 líneas.
- [src/domain/costs.ts](../../src/domain/costs.ts) — 74 líneas.
- [src/domain/features.ts](../../src/domain/features.ts) — 250 líneas.
- [src/domain/inventory.ts](../../src/domain/inventory.ts) — 44 líneas.
- [src/domain/payment.ts](../../src/domain/payment.ts) — 28 líneas.
- [src/domain/permissions.ts](../../src/domain/permissions.ts) — 254 líneas.
- [src/domain/promotions.ts](../../src/domain/promotions.ts) — 214 líneas.
- [src/domain/purchases.ts](../../src/domain/purchases.ts) — 21 líneas.
- [src/domain/ranking.ts](../../src/domain/ranking.ts) — 17 líneas.
- [src/domain/returns.ts](../../src/domain/returns.ts) — 34 líneas.
- [src/domain/sale.ts](../../src/domain/sale.ts) — 59 líneas.
- [src/domain/scan-queue.ts](../../src/domain/scan-queue.ts) — 32 líneas.
- [src/domain/supplier-accounts.ts](../../src/domain/supplier-accounts.ts) — 35 líneas.
- [src/domain/supplier-invoice-matching.ts](../../src/domain/supplier-invoice-matching.ts) — 77 líneas.
- [src/domain/supplier-return-recovery.ts](../../src/domain/supplier-return-recovery.ts) — 17 líneas.
- [src/domain/values.ts](../../src/domain/values.ts) — 53 líneas.
- [src/domain/weight.ts](../../src/domain/weight.ts) — 13 líneas.
- [src/domain/wholesale-rules.ts](../../src/domain/wholesale-rules.ts) — 135 líneas.
- [src/main/bootstrap.ts](../../src/main/bootstrap.ts) — 78 líneas.
- [src/main/ipc.ts](../../src/main/ipc.ts) — 71 líneas.
- [src/main/preload.ts](../../src/main/preload.ts) — 173 líneas.
- [src/main/worker-client.ts](../../src/main/worker-client.ts) — 253 líneas.
- [src/renderer/App.tsx](../../src/renderer/App.tsx) — 1066 líneas.
- [src/renderer/api.ts](../../src/renderer/api.ts) — 16 líneas.
- [src/renderer/components/ControlExportHost.tsx](../../src/renderer/components/ControlExportHost.tsx) — 115 líneas.
- [src/renderer/components/Dialog.tsx](../../src/renderer/components/Dialog.tsx) — 69 líneas.
- [src/renderer/components/EntityActivity.tsx](../../src/renderer/components/EntityActivity.tsx) — 26 líneas.
- [src/renderer/components/EntityPicker.tsx](../../src/renderer/components/EntityPicker.tsx) — 348 líneas.
- [src/renderer/components/ExportButton.tsx](../../src/renderer/components/ExportButton.tsx) — 678 líneas.
- [src/renderer/components/ExportRowPicker.tsx](../../src/renderer/components/ExportRowPicker.tsx) — 203 líneas.
- [src/renderer/components/Icon.tsx](../../src/renderer/components/Icon.tsx) — 97 líneas.
- [src/renderer/components/PageHeader.tsx](../../src/renderer/components/PageHeader.tsx) — 50 líneas.
- [src/renderer/components/PerlaBrand.tsx](../../src/renderer/components/PerlaBrand.tsx) — 33 líneas.
- [src/renderer/components/PerlaLoading.tsx](../../src/renderer/components/PerlaLoading.tsx) — 27 líneas.
- [src/renderer/components/PerlaNegraLogo.tsx](../../src/renderer/components/PerlaNegraLogo.tsx) — 8 líneas.
- [src/renderer/components/ReasonDialog.tsx](../../src/renderer/components/ReasonDialog.tsx) — 88 líneas.
- [src/renderer/components/SavedViews.tsx](../../src/renderer/components/SavedViews.tsx) — 174 líneas.
- [src/renderer/components/SidebarEntry.tsx](../../src/renderer/components/SidebarEntry.tsx) — 101 líneas.
- [src/renderer/components/SidebarGroup.tsx](../../src/renderer/components/SidebarGroup.tsx) — 69 líneas.
- [src/renderer/components/catalogPicker.ts](../../src/renderer/components/catalogPicker.ts) — 28 líneas.
- [src/renderer/components/picker.css](../../src/renderer/components/picker.css) — 121 líneas.
- [src/renderer/components/sidebar-entry.css](../../src/renderer/components/sidebar-entry.css) — 64 líneas.
- [src/renderer/components/useRememberedState.ts](../../src/renderer/components/useRememberedState.ts) — 51 líneas.
- [src/renderer/development-crypto.ts](../../src/renderer/development-crypto.ts) — 12 líneas.
- [src/renderer/document-navigation.ts](../../src/renderer/document-navigation.ts) — 146 líneas.
- [src/renderer/env.d.ts](../../src/renderer/env.d.ts) — 7 líneas.
- [src/renderer/features/accounts/AdvancesPanel.tsx](../../src/renderer/features/accounts/AdvancesPanel.tsx) — 359 líneas.
- [src/renderer/features/accounts/CollectionsPage.tsx](../../src/renderer/features/accounts/CollectionsPage.tsx) — 472 líneas.
- [src/renderer/features/accounts/OpeningCreditsPanel.tsx](../../src/renderer/features/accounts/OpeningCreditsPanel.tsx) — 205 líneas.
- [src/renderer/features/accounts/collections.css](../../src/renderer/features/accounts/collections.css) — 61 líneas.
- [src/renderer/features/audit/AuditPage.tsx](../../src/renderer/features/audit/AuditPage.tsx) — 191 líneas.
- [src/renderer/features/audit/operation-labels.ts](../../src/renderer/features/audit/operation-labels.ts) — 76 líneas.
- [src/renderer/features/auth/ChangePassword.tsx](../../src/renderer/features/auth/ChangePassword.tsx) — 80 líneas.
- [src/renderer/features/auth/ConsultantReadOnly.tsx](../../src/renderer/features/auth/ConsultantReadOnly.tsx) — 173 líneas.
- [src/renderer/features/auth/Login.tsx](../../src/renderer/features/auth/Login.tsx) — 156 líneas.
- [src/renderer/features/auth/UserList.tsx](../../src/renderer/features/auth/UserList.tsx) — 448 líneas.
- [src/renderer/features/backups/BackupsPage.tsx](../../src/renderer/features/backups/BackupsPage.tsx) — 294 líneas.
- [src/renderer/features/checkout/Checkout.tsx](../../src/renderer/features/checkout/Checkout.tsx) — 815 líneas.
- [src/renderer/features/checkout/DiscountDialog.tsx](../../src/renderer/features/checkout/DiscountDialog.tsx) — 95 líneas.
- [src/renderer/features/checkout/InlineQuantity.tsx](../../src/renderer/features/checkout/InlineQuantity.tsx) — 118 líneas.
- [src/renderer/features/checkout/PaymentDialog.tsx](../../src/renderer/features/checkout/PaymentDialog.tsx) — 592 líneas.
- [src/renderer/features/checkout/ProductSearch.tsx](../../src/renderer/features/checkout/ProductSearch.tsx) — 135 líneas.
- [src/renderer/features/checkout/WeightDialog.tsx](../../src/renderer/features/checkout/WeightDialog.tsx) — 106 líneas.
- [src/renderer/features/checkout/controller.ts](../../src/renderer/features/checkout/controller.ts) — 601 líneas.
- [src/renderer/features/checkout/draft-writer.ts](../../src/renderer/features/checkout/draft-writer.ts) — 85 líneas.
- [src/renderer/features/checkout/quick-checkout.css](../../src/renderer/features/checkout/quick-checkout.css) — 97 líneas.
- [src/renderer/features/checkout/quick-payment.ts](../../src/renderer/features/checkout/quick-payment.ts) — 15 líneas.
- [src/renderer/features/checkout/scanner-focus.ts](../../src/renderer/features/checkout/scanner-focus.ts) — 12 líneas.
- [src/renderer/features/commercial-orders/AllocateDocument.tsx](../../src/renderer/features/commercial-orders/AllocateDocument.tsx) — 119 líneas.
- [src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx](../../src/renderer/features/commercial-orders/CommercialOrdersPanel.tsx) — 1041 líneas.
- [src/renderer/features/commercial-orders/DispatchOrder.tsx](../../src/renderer/features/commercial-orders/DispatchOrder.tsx) — 271 líneas.
- [src/renderer/features/commercial-orders/DocumentDraft.tsx](../../src/renderer/features/commercial-orders/DocumentDraft.tsx) — 144 líneas.
- [src/renderer/features/commercial-orders/OrderLineActions.tsx](../../src/renderer/features/commercial-orders/OrderLineActions.tsx) — 172 líneas.
- [src/renderer/features/commercial-orders/StockOrigin.tsx](../../src/renderer/features/commercial-orders/StockOrigin.tsx) — 215 líneas.
- [src/renderer/features/commercial-orders/commercial-editor.css](../../src/renderer/features/commercial-orders/commercial-editor.css) — 246 líneas.
- [src/renderer/features/commercial-orders/dispatch.css](../../src/renderer/features/commercial-orders/dispatch.css) — 159 líneas.
- [src/renderer/features/commercial-orders/document-draft.css](../../src/renderer/features/commercial-orders/document-draft.css) — 61 líneas.
- [src/renderer/features/commercial-orders/stock-origin.css](../../src/renderer/features/commercial-orders/stock-origin.css) — 55 líneas.
- [src/renderer/features/control/AgendaPanel.tsx](../../src/renderer/features/control/AgendaPanel.tsx) — 502 líneas.
- [src/renderer/features/control/CommercialPanel.tsx](../../src/renderer/features/control/CommercialPanel.tsx) — 473 líneas.
- [src/renderer/features/control/ControlHome.tsx](../../src/renderer/features/control/ControlHome.tsx) — 254 líneas.
- [src/renderer/features/control/InstallmentsDialog.tsx](../../src/renderer/features/control/InstallmentsDialog.tsx) — 113 líneas.
- [src/renderer/features/control/OperationsPanel.tsx](../../src/renderer/features/control/OperationsPanel.tsx) — 921 líneas.
- [src/renderer/features/control/ReplenishmentPanel.tsx](../../src/renderer/features/control/ReplenishmentPanel.tsx) — 1298 líneas.
- [src/renderer/features/control/StructuredActivityPanel.tsx](../../src/renderer/features/control/StructuredActivityPanel.tsx) — 283 líneas.
- [src/renderer/features/control/WeeklyPanel.tsx](../../src/renderer/features/control/WeeklyPanel.tsx) — 276 líneas.
- [src/renderer/features/control/client.ts](../../src/renderer/features/control/client.ts) — 38 líneas.
- [src/renderer/features/control/home-menu.css](../../src/renderer/features/control/home-menu.css) — 229 líneas.
- [src/renderer/features/control/home-priorities.ts](../../src/renderer/features/control/home-priorities.ts) — 11 líneas.
- [src/renderer/features/customers/CustomerPage.tsx](../../src/renderer/features/customers/CustomerPage.tsx) — 535 líneas.
- [src/renderer/features/dashboard/AnimatedValue.tsx](../../src/renderer/features/dashboard/AnimatedValue.tsx) — 35 líneas.
- [src/renderer/features/dashboard/DailySalesChart.tsx](../../src/renderer/features/dashboard/DailySalesChart.tsx) — 300 líneas.
- [src/renderer/features/dashboard/DashboardPage.tsx](../../src/renderer/features/dashboard/DashboardPage.tsx) — 466 líneas.
- [src/renderer/features/dashboard/LocationSummary.tsx](../../src/renderer/features/dashboard/LocationSummary.tsx) — 188 líneas.
- [src/renderer/features/dashboard/LowStock.tsx](../../src/renderer/features/dashboard/LowStock.tsx) — 79 líneas.
- [src/renderer/features/dashboard/Management.tsx](../../src/renderer/features/dashboard/Management.tsx) — 179 líneas.
- [src/renderer/features/dashboard/MonthlyReportPrint.tsx](../../src/renderer/features/dashboard/MonthlyReportPrint.tsx) — 242 líneas.
- [src/renderer/features/dashboard/PaymentBreakdown.tsx](../../src/renderer/features/dashboard/PaymentBreakdown.tsx) — 73 líneas.
- [src/renderer/features/dashboard/PeriodComparison.tsx](../../src/renderer/features/dashboard/PeriodComparison.tsx) — 178 líneas.
- [src/renderer/features/dashboard/ProductShareChart.tsx](../../src/renderer/features/dashboard/ProductShareChart.tsx) — 100 líneas.
- [src/renderer/features/dashboard/RankingLimitSelect.tsx](../../src/renderer/features/dashboard/RankingLimitSelect.tsx) — 28 líneas.
- [src/renderer/features/dashboard/TopCategories.tsx](../../src/renderer/features/dashboard/TopCategories.tsx) — 100 líneas.
- [src/renderer/features/dashboard/TopProducts.tsx](../../src/renderer/features/dashboard/TopProducts.tsx) — 131 líneas.
- [src/renderer/features/dashboard/chart-data.ts](../../src/renderer/features/dashboard/chart-data.ts) — 68 líneas.
- [src/renderer/features/delivery-notes/DeliveryNotesPage.tsx](../../src/renderer/features/delivery-notes/DeliveryNotesPage.tsx) — 923 líneas.
- [src/renderer/features/delivery-notes/delivery-notes.css](../../src/renderer/features/delivery-notes/delivery-notes.css) — 410 líneas.
- [src/renderer/features/documents/DocumentHeader.tsx](../../src/renderer/features/documents/DocumentHeader.tsx) — 27 líneas.
- [src/renderer/features/documents/DocumentLines.tsx](../../src/renderer/features/documents/DocumentLines.tsx) — 105 líneas.
- [src/renderer/features/documents/QuickFilters.tsx](../../src/renderer/features/documents/QuickFilters.tsx) — 21 líneas.
- [src/renderer/features/documents/document-lines.css](../../src/renderer/features/documents/document-lines.css) — 247 líneas.
- [src/renderer/features/documents/document-register.css](../../src/renderer/features/documents/document-register.css) — 223 líneas.
- [src/renderer/features/documents/quick-filters.css](../../src/renderer/features/documents/quick-filters.css) — 33 líneas.
- [src/renderer/features/expenses/ExpenseRegister.tsx](../../src/renderer/features/expenses/ExpenseRegister.tsx) — 32 líneas.
- [src/renderer/features/expenses/ExpensesPanel.tsx](../../src/renderer/features/expenses/ExpensesPanel.tsx) — 694 líneas.
- [src/renderer/features/fiscal/FiscalPanel.tsx](../../src/renderer/features/fiscal/FiscalPanel.tsx) — 824 líneas.
- [src/renderer/features/fiscal/fiscal.css](../../src/renderer/features/fiscal/fiscal.css) — 57 líneas.
- [src/renderer/features/fiscal/vat-summary.css](../../src/renderer/features/fiscal/vat-summary.css) — 17 líneas.
- [src/renderer/features/funds/FundsHistory.tsx](../../src/renderer/features/funds/FundsHistory.tsx) — 145 líneas.
- [src/renderer/features/funds/FundsPanel.tsx](../../src/renderer/features/funds/FundsPanel.tsx) — 474 líneas.
- [src/renderer/features/funds/FundsWorkspace.tsx](../../src/renderer/features/funds/FundsWorkspace.tsx) — 39 líneas.
- [src/renderer/features/funds/PaymentAccountSelector.tsx](../../src/renderer/features/funds/PaymentAccountSelector.tsx) — 77 líneas.
- [src/renderer/features/funds/PeriodLockPanel.tsx](../../src/renderer/features/funds/PeriodLockPanel.tsx) — 88 líneas.
- [src/renderer/features/help/HelpPage.tsx](../../src/renderer/features/help/HelpPage.tsx) — 83 líneas.
- [src/renderer/features/help/help.css](../../src/renderer/features/help/help.css) — 19 líneas.
- [src/renderer/features/help/search.ts](../../src/renderer/features/help/search.ts) — 24 líneas.
- [src/renderer/features/help/topics.ts](../../src/renderer/features/help/topics.ts) — 673 líneas.
- [src/renderer/features/history/ReturnDialog.tsx](../../src/renderer/features/history/ReturnDialog.tsx) — 217 líneas.
- [src/renderer/features/history/SaleDetail.tsx](../../src/renderer/features/history/SaleDetail.tsx) — 390 líneas.
- [src/renderer/features/history/SalesList.tsx](../../src/renderer/features/history/SalesList.tsx) — 243 líneas.
- [src/renderer/features/locations/LocationsPage.tsx](../../src/renderer/features/locations/LocationsPage.tsx) — 1170 líneas.
- [src/renderer/features/locations/transfer-validation.ts](../../src/renderer/features/locations/transfer-validation.ts) — 5 líneas.
- [src/renderer/features/notifications/NotificationBell.tsx](../../src/renderer/features/notifications/NotificationBell.tsx) — 148 líneas.
- [src/renderer/features/order-workflow.css](../../src/renderer/features/order-workflow.css) — 191 líneas.
- [src/renderer/features/prepared-orders/PreparedOrderCash.tsx](../../src/renderer/features/prepared-orders/PreparedOrderCash.tsx) — 251 líneas.
- [src/renderer/features/prepared-orders/PreparedOrdersPage.tsx](../../src/renderer/features/prepared-orders/PreparedOrdersPage.tsx) — 453 líneas.
- [src/renderer/features/prepared-orders/order-estimate.ts](../../src/renderer/features/prepared-orders/order-estimate.ts) — 22 líneas.
- [src/renderer/features/products/ImportPreview.tsx](../../src/renderer/features/products/ImportPreview.tsx) — 180 líneas.
- [src/renderer/features/products/PresentationsManager.tsx](../../src/renderer/features/products/PresentationsManager.tsx) — 35 líneas.
- [src/renderer/features/products/PriceBulkDialog.tsx](../../src/renderer/features/products/PriceBulkDialog.tsx) — 80 líneas.
- [src/renderer/features/products/PriceListsManager.tsx](../../src/renderer/features/products/PriceListsManager.tsx) — 486 líneas.
- [src/renderer/features/products/ProductForm.tsx](../../src/renderer/features/products/ProductForm.tsx) — 387 líneas.
- [src/renderer/features/products/ProductList.tsx](../../src/renderer/features/products/ProductList.tsx) — 653 líneas.
- [src/renderer/features/products/ProductVat.tsx](../../src/renderer/features/products/ProductVat.tsx) — 88 líneas.
- [src/renderer/features/products/TaxonomyManager.tsx](../../src/renderer/features/products/TaxonomyManager.tsx) — 219 líneas.
- [src/renderer/features/products/price-list-editor.ts](../../src/renderer/features/products/price-list-editor.ts) — 35 líneas.
- [src/renderer/features/products/product-selection.ts](../../src/renderer/features/products/product-selection.ts) — 22 líneas.
- [src/renderer/features/products/product-vat.css](../../src/renderer/features/products/product-vat.css) — 44 líneas.
- [src/renderer/features/promotions/PromotionForm.tsx](../../src/renderer/features/promotions/PromotionForm.tsx) — 565 líneas.
- [src/renderer/features/promotions/PromotionPage.tsx](../../src/renderer/features/promotions/PromotionPage.tsx) — 239 líneas.
- [src/renderer/features/purchases/PurchaseDetail.tsx](../../src/renderer/features/purchases/PurchaseDetail.tsx) — 183 líneas.
- [src/renderer/features/purchases/PurchaseDraft.tsx](../../src/renderer/features/purchases/PurchaseDraft.tsx) — 693 líneas.
- [src/renderer/features/purchases/PurchaseHistory.tsx](../../src/renderer/features/purchases/PurchaseHistory.tsx) — 108 líneas.
- [src/renderer/features/purchases/PurchaseWorkspace.tsx](../../src/renderer/features/purchases/PurchaseWorkspace.tsx) — 146 líneas.
- [src/renderer/features/purchases/SupplierAccountDialog.tsx](../../src/renderer/features/purchases/SupplierAccountDialog.tsx) — 511 líneas.
- [src/renderer/features/purchases/SupplierForm.tsx](../../src/renderer/features/purchases/SupplierForm.tsx) — 99 líneas.
- [src/renderer/features/purchases/SupplierInvoicesPanel.tsx](../../src/renderer/features/purchases/SupplierInvoicesPanel.tsx) — 675 líneas.
- [src/renderer/features/purchases/SupplierList.tsx](../../src/renderer/features/purchases/SupplierList.tsx) — 151 líneas.
- [src/renderer/features/purchases/SupplierQuotations.tsx](../../src/renderer/features/purchases/SupplierQuotations.tsx) — 305 líneas.
- [src/renderer/features/purchases/SupplierReturnCreditsPanel.tsx](../../src/renderer/features/purchases/SupplierReturnCreditsPanel.tsx) — 202 líneas.
- [src/renderer/features/purchases/SupplierReturnsPanel.tsx](../../src/renderer/features/purchases/SupplierReturnsPanel.tsx) — 527 líneas.
- [src/renderer/features/purchases/controller.ts](../../src/renderer/features/purchases/controller.ts) — 53 líneas.
- [src/renderer/features/purchases/draft-writer.ts](../../src/renderer/features/purchases/draft-writer.ts) — 87 líneas.
- [src/renderer/features/purchases/pending.ts](../../src/renderer/features/purchases/pending.ts) — 39 líneas.
- [src/renderer/features/purchases/supplier-return-selection.ts](../../src/renderer/features/purchases/supplier-return-selection.ts) — 22 líneas.
- [src/renderer/features/receipts/ReceiptPrint.tsx](../../src/renderer/features/receipts/ReceiptPrint.tsx) — 111 líneas.
- [src/renderer/features/receipts/ReceiptQueue.tsx](../../src/renderer/features/receipts/ReceiptQueue.tsx) — 70 líneas.
- [src/renderer/features/register/RegisterGate.tsx](../../src/renderer/features/register/RegisterGate.tsx) — 445 líneas.
- [src/renderer/features/register/ShiftHistory.tsx](../../src/renderer/features/register/ShiftHistory.tsx) — 327 líneas.
- [src/renderer/features/settings/BusinessUnitsPanel.tsx](../../src/renderer/features/settings/BusinessUnitsPanel.tsx) — 103 líneas.
- [src/renderer/features/settings/FeaturesPanel.tsx](../../src/renderer/features/settings/FeaturesPanel.tsx) — 568 líneas.
- [src/renderer/features/settings/OpeningImport.tsx](../../src/renderer/features/settings/OpeningImport.tsx) — 259 líneas.
- [src/renderer/features/settings/PartyImport.tsx](../../src/renderer/features/settings/PartyImport.tsx) — 228 líneas.
- [src/renderer/features/settings/ScannerTest.tsx](../../src/renderer/features/settings/ScannerTest.tsx) — 120 líneas.
- [src/renderer/features/settings/SettingsPage.tsx](../../src/renderer/features/settings/SettingsPage.tsx) — 586 líneas.
- [src/renderer/features/settings/business-units.css](../../src/renderer/features/settings/business-units.css) — 50 líneas.
- [src/renderer/features/settings/feature-draft.ts](../../src/renderer/features/settings/feature-draft.ts) — 52 líneas.
- [src/renderer/features/settings/feature-groups.ts](../../src/renderer/features/settings/feature-groups.ts) — 44 líneas.
- [src/renderer/features/settings/feature-locations.ts](../../src/renderer/features/settings/feature-locations.ts) — 65 líneas.
- [src/renderer/features/stock/LotLabel.tsx](../../src/renderer/features/stock/LotLabel.tsx) — 33 líneas.
- [src/renderer/features/stock/LotManager.tsx](../../src/renderer/features/stock/LotManager.tsx) — 201 líneas.
- [src/renderer/features/stock/LotTracePanel.tsx](../../src/renderer/features/stock/LotTracePanel.tsx) — 143 líneas.
- [src/renderer/features/stock/MovementForm.tsx](../../src/renderer/features/stock/MovementForm.tsx) — 225 líneas.
- [src/renderer/features/stock/MovementHistory.tsx](../../src/renderer/features/stock/MovementHistory.tsx) — 145 líneas.
- [src/renderer/features/stock/PendingMovement.tsx](../../src/renderer/features/stock/PendingMovement.tsx) — 97 líneas.
- [src/renderer/features/stock/StockList.tsx](../../src/renderer/features/stock/StockList.tsx) — 379 líneas.
- [src/renderer/features/stock/lot-links.ts](../../src/renderer/features/stock/lot-links.ts) — 19 líneas.
- [src/renderer/features/stock/pending.ts](../../src/renderer/features/stock/pending.ts) — 49 líneas.
- [src/renderer/index.html](../../src/renderer/index.html) — 40 líneas.
- [src/renderer/main.tsx](../../src/renderer/main.tsx) — 33 líneas.
- [src/renderer/navigation-policy.ts](../../src/renderer/navigation-policy.ts) — 23 líneas.
- [src/renderer/navigation.ts](../../src/renderer/navigation.ts) — 127 líneas.
- [src/renderer/styles/admin.css](../../src/renderer/styles/admin.css) — 92 líneas.
- [src/renderer/styles/commerce.css](../../src/renderer/styles/commerce.css) — 258 líneas.
- [src/renderer/styles/controls.css](../../src/renderer/styles/controls.css) — 356 líneas.
- [src/renderer/styles/home.css](../../src/renderer/styles/home.css) — 442 líneas.
- [src/renderer/styles/loading.css](../../src/renderer/styles/loading.css) — 142 líneas.
- [src/renderer/styles/merchandise.css](../../src/renderer/styles/merchandise.css) — 315 líneas.
- [src/renderer/styles/operational.css](../../src/renderer/styles/operational.css) — 1663 líneas.
- [src/renderer/styles/perla.css](../../src/renderer/styles/perla.css) — 3973 líneas.
- [src/renderer/styles/pulse.css](../../src/renderer/styles/pulse.css) — 1348 líneas.
- [src/renderer/styles/results.css](../../src/renderer/styles/results.css) — 867 líneas.
- [src/renderer/styles/tokens.css](../../src/renderer/styles/tokens.css) — 3099 líneas.
- [src/renderer/styles/typography.css](../../src/renderer/styles/typography.css) — 62 líneas.
- [src/renderer/validation-config.ts](../../src/renderer/validation-config.ts) — 5 líneas.
- [src/renderer/web-client.ts](../../src/renderer/web-client.ts) — 368 líneas.
- [src/server/app.ts](../../src/server/app.ts) — 909 líneas.
- [src/server/backups/service.ts](../../src/server/backups/service.ts) — 722 líneas.
- [src/server/cli.ts](../../src/server/cli.ts) — 195 líneas.
- [src/server/config.ts](../../src/server/config.ts) — 98 líneas.
- [src/server/control-export.ts](../../src/server/control-export.ts) — 68 líneas.
- [src/server/excel-brand.ts](../../src/server/excel-brand.ts) — 110 líneas.
- [src/server/excel-stream-writer.ts](../../src/server/excel-stream-writer.ts) — 74 líneas.
- [src/server/excel.ts](../../src/server/excel.ts) — 1408 líneas.
- [src/server/export-selection.ts](../../src/server/export-selection.ts) — 116 líneas.
- [src/server/fiscal/arca.ts](../../src/server/fiscal/arca.ts) — 287 líneas.
- [src/server/fiscal/pdf.ts](../../src/server/fiscal/pdf.ts) — 165 líneas.
- [src/server/fiscal/service.ts](../../src/server/fiscal/service.ts) — 281 líneas.
- [src/server/frontend.ts](../../src/server/frontend.ts) — 34 líneas.
- [src/server/index.ts](../../src/server/index.ts) — 44 líneas.
- [src/server/lease.ts](../../src/server/lease.ts) — 25 líneas.
- [src/server/opening-preview-worker.ts](../../src/server/opening-preview-worker.ts) — 10 líneas.
- [src/server/opening-preview.ts](../../src/server/opening-preview.ts) — 40 líneas.
- [src/server/product-export-snapshot.ts](../../src/server/product-export-snapshot.ts) — 52 líneas.
- [src/server/product-export-worker.ts](../../src/server/product-export-worker.ts) — 132 líneas.
- [src/server/product-export.ts](../../src/server/product-export.ts) — 105 líneas.
- [src/server/rpc.ts](../../src/server/rpc.ts) — 107 líneas.
- [src/server/runtime.ts](../../src/server/runtime.ts) — 692 líneas.
- [src/server/sales-export-snapshot.ts](../../src/server/sales-export-snapshot.ts) — 68 líneas.
- [src/server/worker.ts](../../src/server/worker.ts) — 76 líneas.
- [src/server/xlsx-import.ts](../../src/server/xlsx-import.ts) — 33 líneas.
- [src/shared/advances.ts](../../src/shared/advances.ts) — 49 líneas.
- [src/shared/auth.ts](../../src/shared/auth.ts) — 91 líneas.
- [src/shared/business-units.ts](../../src/shared/business-units.ts) — 22 líneas.
- [src/shared/catalog.ts](../../src/shared/catalog.ts) — 184 líneas.
- [src/shared/commercial-control.ts](../../src/shared/commercial-control.ts) — 100 líneas.
- [src/shared/commercial-orders.ts](../../src/shared/commercial-orders.ts) — 50 líneas.
- [src/shared/contracts.ts](../../src/shared/contracts.ts) — 350 líneas.
- [src/shared/control.ts](../../src/shared/control.ts) — 98 líneas.
- [src/shared/costs.ts](../../src/shared/costs.ts) — 22 líneas.
- [src/shared/customers.ts](../../src/shared/customers.ts) — 141 líneas.
- [src/shared/delivery-notes.ts](../../src/shared/delivery-notes.ts) — 107 líneas.
- [src/shared/errors.ts](../../src/shared/errors.ts) — 66 líneas.
- [src/shared/excel.ts](../../src/shared/excel.ts) — 218 líneas.
- [src/shared/expenses.ts](../../src/shared/expenses.ts) — 95 líneas.
- [src/shared/features.ts](../../src/shared/features.ts) — 148 líneas.
- [src/shared/fiscal.ts](../../src/shared/fiscal.ts) — 85 líneas.
- [src/shared/frontend-operations.ts](../../src/shared/frontend-operations.ts) — 45 líneas.
- [src/shared/funds.ts](../../src/shared/funds.ts) — 76 líneas.
- [src/shared/location-reports.ts](../../src/shared/location-reports.ts) — 48 líneas.
- [src/shared/locations.ts](../../src/shared/locations.ts) — 163 líneas.
- [src/shared/lots.ts](../../src/shared/lots.ts) — 68 líneas.
- [src/shared/notifications.ts](../../src/shared/notifications.ts) — 26 líneas.
- [src/shared/operational-control.ts](../../src/shared/operational-control.ts) — 90 líneas.
- [src/shared/operations.ts](../../src/shared/operations.ts) — 81 líneas.
- [src/shared/order-sources.ts](../../src/shared/order-sources.ts) — 35 líneas.
- [src/shared/payment-terms.ts](../../src/shared/payment-terms.ts) — 25 líneas.
- [src/shared/prepared-orders.ts](../../src/shared/prepared-orders.ts) — 57 líneas.
- [src/shared/presentations.ts](../../src/shared/presentations.ts) — 25 líneas.
- [src/shared/price-lists.ts](../../src/shared/price-lists.ts) — 75 líneas.
- [src/shared/pricing.ts](../../src/shared/pricing.ts) — 29 líneas.
- [src/shared/promotions.ts](../../src/shared/promotions.ts) — 107 líneas.
- [src/shared/purchases.ts](../../src/shared/purchases.ts) — 251 líneas.
- [src/shared/receipts.ts](../../src/shared/receipts.ts) — 32 líneas.
- [src/shared/replenishment.ts](../../src/shared/replenishment.ts) — 190 líneas.
- [src/shared/reports.ts](../../src/shared/reports.ts) — 104 líneas.
- [src/shared/requests.ts](../../src/shared/requests.ts) — 478 líneas.
- [src/shared/returns.ts](../../src/shared/returns.ts) — 73 líneas.
- [src/shared/sales.ts](../../src/shared/sales.ts) — 129 líneas.
- [src/shared/stock.ts](../../src/shared/stock.ts) — 96 líneas.
- [src/shared/supplier-accounts.ts](../../src/shared/supplier-accounts.ts) — 117 líneas.
- [src/shared/supplier-invoices.ts](../../src/shared/supplier-invoices.ts) — 105 líneas.
- [src/shared/supplier-returns.ts](../../src/shared/supplier-returns.ts) — 97 líneas.
- [src/shared/vat.ts](../../src/shared/vat.ts) — 27 líneas.
- [src/shared/web.ts](../../src/shared/web.ts) — 27 líneas.
- [src/worker/accounts/advances.ts](../../src/worker/accounts/advances.ts) — 431 líneas.
- [src/worker/accounts/installments.ts](../../src/worker/accounts/installments.ts) — 486 líneas.
- [src/worker/accounts/period-locks.ts](../../src/worker/accounts/period-locks.ts) — 99 líneas.
- [src/worker/application.ts](../../src/worker/application.ts) — 1408 líneas.
- [src/worker/auth/audit.ts](../../src/worker/auth/audit.ts) — 15 líneas.
- [src/worker/auth/password.ts](../../src/worker/auth/password.ts) — 21 líneas.
- [src/worker/auth/service.ts](../../src/worker/auth/service.ts) — 376 líneas.
- [src/worker/business-units/service.ts](../../src/worker/business-units/service.ts) — 77 líneas.
- [src/worker/commercial-orders/delivery.ts](../../src/worker/commercial-orders/delivery.ts) — 243 líneas.
- [src/worker/commercial-orders/queries.ts](../../src/worker/commercial-orders/queries.ts) — 133 líneas.
- [src/worker/commercial-orders/reservations.ts](../../src/worker/commercial-orders/reservations.ts) — 257 líneas.
- [src/worker/commercial-orders/service.ts](../../src/worker/commercial-orders/service.ts) — 517 líneas.
- [src/worker/commercial-orders/sources.ts](../../src/worker/commercial-orders/sources.ts) — 144 líneas.
- [src/worker/commercial-orders/trace.ts](../../src/worker/commercial-orders/trace.ts) — 9 líneas.
- [src/worker/control/commercial.ts](../../src/worker/control/commercial.ts) — 826 líneas.
- [src/worker/control/operations.ts](../../src/worker/control/operations.ts) — 965 líneas.
- [src/worker/control/replenishment.ts](../../src/worker/control/replenishment.ts) — 935 líneas.
- [src/worker/control/service.ts](../../src/worker/control/service.ts) — 281 líneas.
- [src/worker/control/workspace.ts](../../src/worker/control/workspace.ts) — 339 líneas.
- [src/worker/costs/service.ts](../../src/worker/costs/service.ts) — 332 líneas.
- [src/worker/customers/service.ts](../../src/worker/customers/service.ts) — 720 líneas.
- [src/worker/db/connection.ts](../../src/worker/db/connection.ts) — 58 líneas.
- [src/worker/db/migrations.ts](../../src/worker/db/migrations.ts) — 235 líneas.
- [src/worker/db/migrations/002_products.sql](../../src/worker/db/migrations/002_products.sql) — 42 líneas.
- [src/worker/db/migrations/003_inventory.sql](../../src/worker/db/migrations/003_inventory.sql) — 25 líneas.
- [src/worker/db/migrations/004_sales.sql](../../src/worker/db/migrations/004_sales.sql) — 47 líneas.
- [src/worker/db/migrations/005_users.sql](../../src/worker/db/migrations/005_users.sql) — 22 líneas.
- [src/worker/db/migrations/006_web_operations.sql](../../src/worker/db/migrations/006_web_operations.sql) — 42 líneas.
- [src/worker/db/migrations/007_system_admin.sql](../../src/worker/db/migrations/007_system_admin.sql) — 2 líneas.
- [src/worker/db/migrations/008_product_taxonomy.sql](../../src/worker/db/migrations/008_product_taxonomy.sql) — 37 líneas.
- [src/worker/db/migrations/009_product_identification.sql](../../src/worker/db/migrations/009_product_identification.sql) — 39 líneas.
- [src/worker/db/migrations/010_receipts.sql](../../src/worker/db/migrations/010_receipts.sql) — 32 líneas.
- [src/worker/db/migrations/011_perla_brand.sql](../../src/worker/db/migrations/011_perla_brand.sql) — 6 líneas.
- [src/worker/db/migrations/012_perla_negra_brand.sql](../../src/worker/db/migrations/012_perla_negra_brand.sql) — 6 líneas.
- [src/worker/db/migrations/013_business_features.sql](../../src/worker/db/migrations/013_business_features.sql) — 14 líneas.
- [src/worker/db/migrations/014_suppliers_purchases.sql](../../src/worker/db/migrations/014_suppliers_purchases.sql) — 88 líneas.
- [src/worker/db/migrations/015_costs_profitability.sql](../../src/worker/db/migrations/015_costs_profitability.sql) — 43 líneas.
- [src/worker/db/migrations/016_sale_returns.sql](../../src/worker/db/migrations/016_sale_returns.sql) — 68 líneas.
- [src/worker/db/migrations/017_inventory_lots.sql](../../src/worker/db/migrations/017_inventory_lots.sql) — 68 líneas.
- [src/worker/db/migrations/018_prices_promotions.sql](../../src/worker/db/migrations/018_prices_promotions.sql) — 71 líneas.
- [src/worker/db/migrations/019_notifications_comparisons.sql](../../src/worker/db/migrations/019_notifications_comparisons.sql) — 12 líneas.
- [src/worker/db/migrations/020_supplier_accounts.sql](../../src/worker/db/migrations/020_supplier_accounts.sql) — 58 líneas.
- [src/worker/db/migrations/021_customers_credit.sql](../../src/worker/db/migrations/021_customers_credit.sql) — 73 líneas.
- [src/worker/db/migrations/022_locations_transfers.sql](../../src/worker/db/migrations/022_locations_transfers.sql) — 119 líneas.
- [src/worker/db/migrations/023_location_scale.sql](../../src/worker/db/migrations/023_location_scale.sql) — 4 líneas.
- [src/worker/db/migrations/024_control_workspace.sql](../../src/worker/db/migrations/024_control_workspace.sql) — 11 líneas.
- [src/worker/db/migrations/025_control_orders.sql](../../src/worker/db/migrations/025_control_orders.sql) — 32 líneas.
- [src/worker/db/migrations/026_control_commercial.sql](../../src/worker/db/migrations/026_control_commercial.sql) — 23 líneas.
- [src/worker/db/migrations/027_control_counts.sql](../../src/worker/db/migrations/027_control_counts.sql) — 25 líneas.
- [src/worker/db/migrations/028_control_agenda.sql](../../src/worker/db/migrations/028_control_agenda.sql) — 13 líneas.
- [src/worker/db/migrations/029_control_weekly.sql](../../src/worker/db/migrations/029_control_weekly.sql) — 16 líneas.
- [src/worker/db/migrations/030_query_indexes.sql](../../src/worker/db/migrations/030_query_indexes.sql) — 9 líneas.
- [src/worker/db/migrations/031_schema_cleanup.sql](../../src/worker/db/migrations/031_schema_cleanup.sql) — 20 líneas.
- [src/worker/db/migrations/032_entity_attributes.sql](../../src/worker/db/migrations/032_entity_attributes.sql) — 143 líneas.
- [src/worker/db/migrations/033_sales_documents.sql](../../src/worker/db/migrations/033_sales_documents.sql) — 307 líneas.
- [src/worker/db/migrations/034_parties_accounts.sql](../../src/worker/db/migrations/034_parties_accounts.sql) — 260 líneas.
- [src/worker/db/migrations/035_shared_records.sql](../../src/worker/db/migrations/035_shared_records.sql) — 190 líneas.
- [src/worker/db/migrations/036_delivery_notes.sql](../../src/worker/db/migrations/036_delivery_notes.sql) — 70 líneas.
- [src/worker/db/migrations/037_prepared_orders.sql](../../src/worker/db/migrations/037_prepared_orders.sql) — 46 líneas.
- [src/worker/db/migrations/038_business_units.sql](../../src/worker/db/migrations/038_business_units.sql) — 25 líneas.
- [src/worker/db/migrations/039_expenses.sql](../../src/worker/db/migrations/039_expenses.sql) — 23 líneas.
- [src/worker/db/migrations/040_feature_modes.sql](../../src/worker/db/migrations/040_feature_modes.sql) — 3 líneas.
- [src/worker/db/migrations/041_expense_payments.sql](../../src/worker/db/migrations/041_expense_payments.sql) — 52 líneas.
- [src/worker/db/migrations/042_lot_trace.sql](../../src/worker/db/migrations/042_lot_trace.sql) — 5 líneas.
- [src/worker/db/migrations/043_expense_refunds.sql](../../src/worker/db/migrations/043_expense_refunds.sql) — 9 líneas.
- [src/worker/db/migrations/044_expense_due_dates.sql](../../src/worker/db/migrations/044_expense_due_dates.sql) — 4 líneas.
- [src/worker/db/migrations/045_supplier_invoices.sql](../../src/worker/db/migrations/045_supplier_invoices.sql) — 176 líneas.
- [src/worker/db/migrations/047_opening_balances.sql](../../src/worker/db/migrations/047_opening_balances.sql) — 95 líneas.
- [src/worker/db/migrations/048_consultant_role.sql](../../src/worker/db/migrations/048_consultant_role.sql) — 23 líneas.
- [src/worker/db/migrations/049_commercial_documents_draft.sql](../../src/worker/db/migrations/049_commercial_documents_draft.sql) — 29 líneas.
- [src/worker/db/migrations/050_advances_draft.sql](../../src/worker/db/migrations/050_advances_draft.sql) — 80 líneas.
- [src/worker/db/migrations/051_supplier_returns_draft.sql](../../src/worker/db/migrations/051_supplier_returns_draft.sql) — 84 líneas.
- [src/worker/db/migrations/052_wholesale_draft.sql](../../src/worker/db/migrations/052_wholesale_draft.sql) — 134 líneas.
- [src/worker/db/migrations/053_funds_draft.sql](../../src/worker/db/migrations/053_funds_draft.sql) — 28 líneas.
- [src/worker/db/migrations/054_commercial_plans_draft.sql](../../src/worker/db/migrations/054_commercial_plans_draft.sql) — 10 líneas.
- [src/worker/db/migrations/055_branch_supply.sql](../../src/worker/db/migrations/055_branch_supply.sql) — 61 líneas.
- [src/worker/db/migrations/056_purchase_observations.sql](../../src/worker/db/migrations/056_purchase_observations.sql) — 22 líneas.
- [src/worker/db/migrations/059_fiscal.sql](../../src/worker/db/migrations/059_fiscal.sql) — 10 líneas.
- [src/worker/db/migrations/060_commercial_chain.sql](../../src/worker/db/migrations/060_commercial_chain.sql) — 33 líneas.
- [src/worker/db/migrations/061_collection_numbers.sql](../../src/worker/db/migrations/061_collection_numbers.sql) — 12 líneas.
- [src/worker/db/migrations/062_order_sources.sql](../../src/worker/db/migrations/062_order_sources.sql) — 24 líneas.
- [src/worker/db/migrations/063_product_vat.sql](../../src/worker/db/migrations/063_product_vat.sql) — 11 líneas.
- [src/worker/db/migrations/064_document_lists.sql](../../src/worker/db/migrations/064_document_lists.sql) — 6 líneas.
- [src/worker/db/migrations/065_entity_extensions.sql](../../src/worker/db/migrations/065_entity_extensions.sql) — 74 líneas.
- [src/worker/delivery-notes/service.ts](../../src/worker/delivery-notes/service.ts) — 467 líneas.
- [src/worker/drafts.ts](../../src/worker/drafts.ts) — 62 líneas.
- [src/worker/expenses/service.ts](../../src/worker/expenses/service.ts) — 466 líneas.
- [src/worker/features/service.ts](../../src/worker/features/service.ts) — 1167 líneas.
- [src/worker/funds/link-account-payment.ts](../../src/worker/funds/link-account-payment.ts) — 36 líneas.
- [src/worker/funds/link-sale-payment.ts](../../src/worker/funds/link-sale-payment.ts) — 102 líneas.
- [src/worker/funds/service.ts](../../src/worker/funds/service.ts) — 742 líneas.
- [src/worker/imports/fair-scheduler.ts](../../src/worker/imports/fair-scheduler.ts) — 30 líneas.
- [src/worker/imports/opening-accounts.ts](../../src/worker/imports/opening-accounts.ts) — 457 líneas.
- [src/worker/imports/opening-adaptive-chunks.ts](../../src/worker/imports/opening-adaptive-chunks.ts) — 14 líneas.
- [src/worker/imports/opening-chunk-size.ts](../../src/worker/imports/opening-chunk-size.ts) — 7 líneas.
- [src/worker/imports/opening-previews.ts](../../src/worker/imports/opening-previews.ts) — 102 líneas.
- [src/worker/imports/openings.ts](../../src/worker/imports/openings.ts) — 157 líneas.
- [src/worker/imports/parties-import.ts](../../src/worker/imports/parties-import.ts) — 128 líneas.
- [src/worker/imports/parties-preview.ts](../../src/worker/imports/parties-preview.ts) — 66 líneas.
- [src/worker/imports/parties-previews.ts](../../src/worker/imports/parties-previews.ts) — 67 líneas.
- [src/worker/imports/preview.ts](../../src/worker/imports/preview.ts) — 110 líneas.
- [src/worker/imports/session-fair-scheduler.ts](../../src/worker/imports/session-fair-scheduler.ts) — 58 líneas.
- [src/worker/index.ts](../../src/worker/index.ts) — 60 líneas.
- [src/worker/locations/service.ts](../../src/worker/locations/service.ts) — 855 líneas.
- [src/worker/lots/service.ts](../../src/worker/lots/service.ts) — 706 líneas.
- [src/worker/lots/trace.ts](../../src/worker/lots/trace.ts) — 68 líneas.
- [src/worker/notifications/service.ts](../../src/worker/notifications/service.ts) — 149 líneas.
- [src/worker/operations/cash.ts](../../src/worker/operations/cash.ts) — 393 líneas.
- [src/worker/operations/export.ts](../../src/worker/operations/export.ts) — 59 líneas.
- [src/worker/operations/service.ts](../../src/worker/operations/service.ts) — 234 líneas.
- [src/worker/plans/service.ts](../../src/worker/plans/service.ts) — 131 líneas.
- [src/worker/prepared-orders/service.ts](../../src/worker/prepared-orders/service.ts) — 292 líneas.
- [src/worker/pricing/price-lists.ts](../../src/worker/pricing/price-lists.ts) — 276 líneas.
- [src/worker/pricing/service.ts](../../src/worker/pricing/service.ts) — 81 líneas.
- [src/worker/products/import.ts](../../src/worker/products/import.ts) — 339 líneas.
- [src/worker/products/presentation-snapshot.ts](../../src/worker/products/presentation-snapshot.ts) — 60 líneas.
- [src/worker/products/presentations.ts](../../src/worker/products/presentations.ts) — 111 líneas.
- [src/worker/products/repository.ts](../../src/worker/products/repository.ts) — 590 líneas.
- [src/worker/promotions/service.ts](../../src/worker/promotions/service.ts) — 237 líneas.
- [src/worker/purchases/hash.ts](../../src/worker/purchases/hash.ts) — 17 líneas.
- [src/worker/purchases/repository.ts](../../src/worker/purchases/repository.ts) — 181 líneas.
- [src/worker/purchases/service.ts](../../src/worker/purchases/service.ts) — 720 líneas.
- [src/worker/receipts/service.ts](../../src/worker/receipts/service.ts) — 110 líneas.
- [src/worker/reports/month.ts](../../src/worker/reports/month.ts) — 25 líneas.
- [src/worker/reports/period.ts](../../src/worker/reports/period.ts) — 45 líneas.
- [src/worker/reports/queries.ts](../../src/worker/reports/queries.ts) — 382 líneas.
- [src/worker/returns/service.ts](../../src/worker/returns/service.ts) — 369 líneas.
- [src/worker/sales/service.ts](../../src/worker/sales/service.ts) — 928 líneas.
- [src/worker/stock/repository.ts](../../src/worker/stock/repository.ts) — 138 líneas.
- [src/worker/stock/service.ts](../../src/worker/stock/service.ts) — 400 líneas.
- [src/worker/supplier-accounts/service-v45-draft.ts](../../src/worker/supplier-accounts/service-v45-draft.ts) — 462 líneas.
- [src/worker/supplier-accounts/service.ts](../../src/worker/supplier-accounts/service.ts) — 318 líneas.
- [src/worker/supplier-invoices/linked-receipt.ts](../../src/worker/supplier-invoices/linked-receipt.ts) — 75 líneas.
- [src/worker/supplier-invoices/matching.ts](../../src/worker/supplier-invoices/matching.ts) — 76 líneas.
- [src/worker/supplier-invoices/pending-adjustments.ts](../../src/worker/supplier-invoices/pending-adjustments.ts) — 28 líneas.
- [src/worker/supplier-invoices/service.ts](../../src/worker/supplier-invoices/service.ts) — 1091 líneas.
- [src/worker/supplier-returns/service.ts](../../src/worker/supplier-returns/service.ts) — 1258 líneas.

## Archivos de pruebas (232)

Los títulos son declaraciones estáticas encontradas en el código. No representan un conteo de casos ejecutados: existen parametrizaciones, bucles y selecciones por proyecto. Este inventario no certifica aprobación de pruebas en la fecha de documentación.

### tests/e2e/desktop-startup.spec.ts

[tests/e2e/desktop-startup.spec.ts](../../tests/e2e/desktop-startup.spec.ts)

- abre el escritorio con SQLite en worker y renderer aislado

### tests/e2e/monthly-dashboard.spec.ts

[tests/e2e/monthly-dashboard.spec.ts](../../tests/e2e/monthly-dashboard.spec.ts)

- jefe consulta neto y pagos aplicados; supervisor y vendedor no pueden consultarlos

### tests/e2e/product-search.spec.ts

[tests/e2e/product-search.spec.ts](../../tests/e2e/product-search.spec.ts)

- crear, editar, buscar y desactivar con datos persistidos y teclado
- elegir CSV, revisar errores y aplicar una carga sin duplicarla

### tests/e2e/sales-backend.spec.ts

[tests/e2e/sales-backend.spec.ts](../../tests/e2e/sales-backend.spec.ts)

- backend IPC confirma, recupera tras reiniciar y anula una venta offline

### tests/e2e/sales-history.spec.ts

[tests/e2e/sales-history.spec.ts](../../tests/e2e/sales-history.spec.ts)

- Caja con scanner, peso, descuento y mixto conecta Histórico y stock

### tests/e2e/stock-count.spec.ts

[tests/e2e/stock-count.spec.ts](../../tests/e2e/stock-count.spec.ts)

- recupera un ingreso guardado sin confirmación después de reiniciar y no lo repite
- contar, ingresar, registrar merma y revisar movimientos desde Stock

### tests/e2e/users-roles.spec.ts

[tests/e2e/users-roles.spec.ts](../../tests/e2e/users-roles.spec.ts)

- jefe crea perfiles, vendedor sólo ve Caja y supervisor gestiona sin dashboard

### tests/integration/advances-draft.test.ts

[tests/integration/advances-draft.test.ts](../../tests/integration/advances-draft.test.ts)

- anticipo y reintegro por transferencia afectan fondos una sola vez
- el cierre bloquea anticipos y reintegros retroactivos sin romper reintentos
- paginación de reintegros no pierde registros con fechas iguales
- las operaciones de anticipos respetan la dirección y el módulo desactivado
- recibe un anticipo sin crear venta; reintentos no duplican y no cruza terceros
- efectivo requiere caja abierta y reintento registra un único movimiento
- aplica y revierte sin mover caja ni duplicar saldo
- anticipo a proveedor no se cruza con cliente y protege factura aplicada
- dos conexiones no pueden aplicar el mismo saldo simultáneamente
- la API de anticipos desactivada rechaza el acceso directo
- lista anticipos por dirección con cursor estable aun con fechas iguales
- impide apagar señas con dinero pendiente y muestra el motivo en vista previa

### tests/integration/advances-http-draft.test.ts

[tests/integration/advances-http-draft.test.ts](../../tests/integration/advances-http-draft.test.ts)

- HTTP protege anticipos y separa clientes de proveedores

### tests/integration/auth-roles.test.ts

[tests/integration/auth-roles.test.ts](../../tests/integration/auth-roles.test.ts)

- actualiza esquema 4 conservando stock y adopta borrador legacy para el primer jefe
- sesión vencida se rechaza y un fallo de auditoría revierte el cambio durable
- registro de intentos lleno falla cerrado y una cuenta inactiva no ingresa
- bootstrap único, hashes privados, login genérico, bloqueo y logout
- el bloqueo de login aumenta dentro de una ventana de quince minutos
- el jefe puede destrabar un acceso, pero no conceder el perfil administrador
- jefe administra, supervisor sin dashboard/usuarios, vendedor sólo circuito de venta
- revoca sesiones al cambiar rol o contraseña y protege el último jefe
- borradores separados, cancelar exige revisión y ventas conservan actor sin doble auditoría

### tests/integration/business-features.test.ts

[tests/integration/business-features.test.ts](../../tests/integration/business-features.test.ts)

- la vista previa informa pendientes al finalizar el cierre de facturas
- una función de anticipos ya activa no impide cambiar otras funciones
- reservas y entregas no pueden utilizarse ni activarse por separado sin sus dependencias
- reservas y entregas se autorizan independientemente en el servidor
- activa todos los bloques registrados desde configuración
- no habilita presupuestos ni pedidos sin el esquema comercial registrado
- API de presupuesto no se puede usar mientras la función está apagada
- vista previa rechaza una selección contradictoria de modo y activación
- guardar rechaza modo contradictorio de devoluciones sin modificar configuración
- la vista previa detecta dependencias al pedir activar anticipos mediante modo
- la vista previa conserva el cierre de anticipos al repetir enabled false
- la vista previa conserva el cierre de devoluciones al repetir enabled false
- la vista previa conserva el cierre de reposición al repetir enabled false
- no se puede apagar Lotes mientras un producto tiene control habilitado
- la vista previa advierte dependencias de una función en cierre
- reposicion en cierre bloquea nuevas sugerencias y permite consultar pendientes
- vista previa informa dependencias sin modificar la configuración
- guardar una función sin fila persistida crea su configuración
- editar unidad conserva el costo ante conflicto y respeta cierre
- devoluciones a proveedor no se pueden activar sin migración registrada
- la importación ampliada permanece apagada sin migración registrada
- no permite apagar importación con saldos de apertura pendientes
- el jefe cambia tablero y comprobantes juntos con la revisión vigente
- el tablero apagado rechaza el acceso directo y Caja puede seguir cerrando ventas
- un cambio con revisión vencida no altera ninguna función
- Costos apagado oculta mantenimiento y al activarlo conserva la referencia
- Compras apagado bloquea nuevas recepciones y conserva el histórico para el jefe
- Cuenta de proveedores requiere Compras y no oculta saldos pendientes
- Ubicaciones requiere Stock y no se apaga con mercadería en tránsito

### tests/integration/business-units.test.ts

[tests/integration/business-units.test.ts](../../tests/integration/business-units.test.ts)

- apagado usa principal; activado atribuye por usuario y comparte stock sin ocultar ventas
- orden de Y cobrada por X conserva unidad y devolución hereda origen
- solo responsables asignan unidades y cambiar asignación invalida sesiones
- migra una base v37 con ventas existentes y conserva importes e integridad

### tests/integration/catalog-identification.test.ts

[tests/integration/catalog-identification.test.ts](../../tests/integration/catalog-identification.test.ts)

- identificación interna del catálogo
- genera un código interno único y una etiqueta pendiente al crear un producto sin código de fábrica

### tests/integration/catalog-import.test.ts

[tests/integration/catalog-import.test.ts](../../tests/integration/catalog-import.test.ts)

- catálogo e importación atómica
- migra categorías existentes y conserva categoría y marca al buscar productos
- encuentra códigos Unicode con tildes y mayúsculas
- guarda, busca sin tildes, mantiene ceros y rechaza edición vieja/duplicados
- muestra fila inválida 1500 y no aplica nada; repetir un hash válido no duplica
- exige confirmar precios, detecta cambios desde preview y revierte todo el lote
- pagina sin repetir filas y bloquea cambios de unidad con uso histórico
- conserva el último borrador y evita sobrescribir una revisión más nueva
- filtra los productos por kilo antes de paginar y ata el cursor al filtro

### tests/integration/category-sales.test.ts

[tests/integration/category-sales.test.ts](../../tests/integration/category-sales.test.ts)

- concilia categorías históricas, sin clasificación y devoluciones sin depender de costos

### tests/integration/checkout-hot-path.test.ts

[tests/integration/checkout-hot-path.test.ts](../../tests/integration/checkout-hot-path.test.ts)

- mantiene rápido el camino crítico de caja con búsqueda de código y confirmación local
- mantiene Caja independiente cuando Compras se activa o se pausa

### tests/integration/commercial-delivery-benchmark.test.ts

[tests/integration/commercial-delivery-benchmark.test.ts](../../tests/integration/commercial-delivery-benchmark.test.ts)

- entrega de 50 líneas: medición aislada y reconciliación

### tests/integration/commercial-http-draft.test.ts

[tests/integration/commercial-http-draft.test.ts](../../tests/integration/commercial-http-draft.test.ts)

- entregas concurrentes con stock finito y consultas simultáneas no sobrevenden
- presupuestos HTTP exige sesión y función habilitada, y permite listar en esquema temporal

### tests/integration/commercial-normal-lifecycle.test.ts

[tests/integration/commercial-normal-lifecycle.test.ts](../../tests/integration/commercial-normal-lifecycle.test.ts)

Ver casos y parametrizaciones en el archivo enlazado.

### tests/integration/commercial-orders-draft.test.ts

[tests/integration/commercial-orders-draft.test.ts](../../tests/integration/commercial-orders-draft.test.ts)

- un usuario inactivo no puede crear documentos comerciales
- reducir un pedido confirmado exige liberar reservas y audita el motivo
- no apaga pedidos cuando hay pedidos abiertos o reservas pendientes
- el remito rechaza la aplicación de señas y conserva el anticipo
- despacho comercial exige banderas y habilita creación y conversión con esquema de prueba
- la entrega no puede aplicar una seña cuando la función está apagada
- listado comercial pagina documentos sin repetir ni perder registros
- entrega parcial consume el lote reservado aun cuando otro vence antes
- entrega parcial a cuenta respeta límite del cliente y crea deuda una vez
- presupuesto aceptado se convierte una sola vez y conserva precios históricos
- pedido directo conserva líneas y no genera venta ni stock al confirmarse
- entrega parcial usa precio acordado y crea venta y remito atómicamente
- presupuesto vencido no se acepta y no crea pedido
- un presupuesto aceptado que venció no se convierte en un pedido nuevo
- rechaza reintentos con carga distinta y no guarda líneas parciales
- presupuesto enviado puede rechazarse y no convertirse
- adjudica por renglón y reparte la ORC sin duplicar saldos al reintentar o cancelar

### tests/integration/commercial-plans.test.ts

[tests/integration/commercial-plans.test.ts](../../tests/integration/commercial-plans.test.ts)

- instalaciones existentes conservan acceso y un descenso no apaga funciones
- el plan valida la activación y rechaza operaciones aunque se modifique el flag directamente
- un administrador inactivo no puede revisar ni cambiar funciones
- un vendedor no puede activar ni revisar cambios de agregados

### tests/integration/commercial-reservations-draft.test.ts

[tests/integration/commercial-reservations-draft.test.ts](../../tests/integration/commercial-reservations-draft.test.ts)

- dos pedidos no pueden reservar más que el stock disponible

### tests/integration/consultant-http-draft.test.ts

[tests/integration/consultant-http-draft.test.ts](../../tests/integration/consultant-http-draft.test.ts)

- contador puede consultar y no modificar por HTTP; revocación invalida sesión

### tests/integration/consultant-migration-draft.test.ts

[tests/integration/consultant-migration-draft.test.ts](../../tests/integration/consultant-migration-draft.test.ts)

- borrador de rol de consulta conserva usuarios y referencias sin elevar privilegios
- perfil consulta sólo accede a lectura y revocarlo invalida la sesión

### tests/integration/control-api.test.ts

[tests/integration/control-api.test.ts](../../tests/integration/control-api.test.ts)

- control web exige perfil, exportar no ejecuta mutaciones y XLSX conserva filtros

### tests/integration/control-commercial.test.ts

[tests/integration/control-commercial.test.ts](../../tests/integration/control-commercial.test.ts)

- control comercial
- el resumen de Inicio conserva prioridades y permisos de la revisión completa
- prioriza 50 unidades antiguas y descuenta una devolución total del último movimiento
- filtra producto exacto en consulta y exportación
- invalida revisión cuando precio cambió y volvió al valor anterior
- recupera semanas pendientes después de una interrupción sin duplicarlas
- muestra historial anterior sin inventar cambios estructurados
- audita antes y después sin secretos y conserva eventos inmutables
- exporta rotación con función costos desactivada sin exponer márgenes
- registra solo cambios efectivos de precio, no ediciones de nombre
- usa margen sobre venta, revisa sin cambiar precio y reabre ante costo nuevo
- rechaza permisos y funciones deshabilitadas
- no etiqueta productos nuevos y no inventa costo faltante
- snapshot idempotente conserva versiones y concilia una semana entre meses

### tests/integration/control-operations.test.ts

[tests/integration/control-operations.test.ts](../../tests/integration/control-operations.test.ts)

- conteo guiado respeta cierre de período sin impedir reintentos confirmados
- recupera borrador, distingue vacío de cero, rechaza stock cambiado y aplica una sola vez
- vendedor no accede a conteos, caja ni agenda
- fecha nullable no inventa vencimiento; cobro se imputa a obligación elegida y detecta saldo cambiado
- conteo por lotes conserva ledger y cantidades de ubicación en un ajuste idempotente
- caja conserva faltantes/sobrantes al revisar y supervisor no obtiene agregados ni revisa

### tests/integration/control-replenishment.test.ts

[tests/integration/control-replenishment.test.ts](../../tests/integration/control-replenishment.test.ts)

- reposición y pedidos
- lista y exporta pedidos paginados con el mismo detalle y orden de líneas
- recepción de reposición registra deuda una sola vez después de migrar facturas
- cierre impide pedidos nuevos, permite cancelar pendientes y no apaga hasta resolverlos
- recibe stock y lotes en el destino y revierte todo cuando falta el lote obligatorio
- pagina y exporta los mismos filtros con 4000 artículos
- excluye lotes bloqueados/vencidos y revalida ventas concurrentes al confirmar
- reconfirma la fecha de pedidos retrasados sin duplicar el compromiso
- redondea por unidad de compra y conserva aislada la existencia del depósito
- descuenta solo confirmado dentro del horizonte y recibe parcialmente una sola compra/deuda
- rechaza permisos, datos extra, revisiones viejas y conserva compromisos con módulo oculto
- la recepción separa faltante, mercadería aceptada y lote observado hasta resolverlo

### tests/integration/control-workspace.test.ts

[tests/integration/control-workspace.test.ts](../../tests/integration/control-workspace.test.ts)

- Inicio no consulta órdenes para caja cuando el agregado está desactivado
- vistas privadas validan filtros, revisión y dueño; supervisor no recibe datos financieros

### tests/integration/costs.test.ts

[tests/integration/costs.test.ts](../../tests/integration/costs.test.ts)

- costos vigentes
- costo manual respeta cierre administrativo y conserva estado al fallar
- guarda una referencia manual con historial y revisión optimista
- actualiza el promedio y puede restaurar el costo anterior
- una compra actualiza el promedio y cada venta congela su costo

### tests/integration/customer-accounts.test.ts

[tests/integration/customer-accounts.test.ts](../../tests/integration/customer-accounts.test.ts)

- clientes y cuenta corriente
- con fondos activo el cobro por transferencia se registra atómicamente en la cuenta elegida
- cobrar una venta con cuotas distribuye el pago FIFO sin duplicar deuda
- búsqueda permite recorrer nombres repetidos sin perder clientes
- caja permite al vendedor crear un cliente, pero no editarlo ni habilitar crédito
- vende a cuenta, controla el límite y aplica cobros parciales sin duplicar ventas
- el cobro en efectivo entra una sola vez a la caja
- una devolución cancela primero la deuda y reintegra sólo lo ya cobrado

### tests/integration/database.test.ts

[tests/integration/database.test.ts](../../tests/integration/database.test.ts)

- SQLite local
- recupera una inicialización interrumpida en archivo vacío y rechaza bases ajenas
- respalda y verifica la base anterior antes de migrar
- aplica una migración una sola vez y conserva datos al reabrir
- revierte una transacción completa ante un error

### tests/integration/delivery-notes.test.ts

[tests/integration/delivery-notes.test.ts](../../tests/integration/delivery-notes.test.ts)

- remitos modulares
- instala el esquema actual con remitos apagados, sin alterar el catálogo
- rechaza emitir apagado aun para el jefe, y habilita cada tipo de forma independiente
- valida dependencias en el servidor y rechaza revisiones de configuración vencidas
- conserva instantáneas y exige consultar el remito ya emitido en vez de duplicarlo
- permite desactivar con remitos emitidos y al jefe concluirlos; supervisor y vendedor no evaden el switch
- reemplaza un documento anulado conservando el historial y el vínculo al anterior
- controla revisión, estado terminal y claves de confirmación
- refleja la anulación posterior del origen y conserva el documento emitido
- sigue la recepción del traslado desde su origen sin permitir una segunda recepción desde remitos
- filtra y pagina sin aceptar filtros SQL, y retira orígenes ya documentados
- incluye remitos y estado en backups verificados
- API HTTP exige sesión y CSRF, valida filtros y aplica el switch aunque se invoque directamente

### tests/integration/draft-chain-http.test.ts

[tests/integration/draft-chain-http.test.ts](../../tests/integration/draft-chain-http.test.ts)

- HTTP real protege funciones, roles y cierre con migraciones encadenadas

### tests/integration/draft-migration-chain.test.ts

[tests/integration/draft-migration-chain.test.ts](../../tests/integration/draft-migration-chain.test.ts)

- contención entre conexiones revierte cierre y fondos sin escrituras parciales
- compra, devolución y entrega reservada comparten stock con todos los módulos
- las migraciones propuestas se aplican juntas sin violar integridad
- factura, cuotas, anticipo y cierre concilian con todas las migraciones borrador

### tests/integration/entity-extensions-migration.test.ts

[tests/integration/entity-extensions-migration.test.ts](../../tests/integration/entity-extensions-migration.test.ts)

- v65 conserva las cinco relaciones, los recibos numerados y el saldo reservado

### tests/integration/excel-exports.test.ts

[tests/integration/excel-exports.test.ts](../../tests/integration/excel-exports.test.ts)

- Excel de resultados incluye gastos y resultado estimado cuando hay gastos
- Excel incluye todas las páginas filtradas, importes numéricos y códigos como texto

### tests/integration/excel-stream-writer.test.ts

[tests/integration/excel-stream-writer.test.ts](../../tests/integration/excel-stream-writer.test.ts)

- escribe filas incrementalmente con tipos numéricos y códigos de texto
- si falla la lectura de filas no conserva un archivo parcial
- no sobrescribe ni elimina un archivo existente

### tests/integration/expenses.test.ts

[tests/integration/expenses.test.ts](../../tests/integration/expenses.test.ts)

- reintegro de pago histórico se registra en período abierto y conserva el gasto reconocido
- categorías configurables conservan nombre histórico y revisión
- no se permite registrar un gasto nuevo con una categoría archivada
- no se permiten categorías con nombres equivalentes que anulen el archivo
- las categorías existentes se archivan en lugar de eliminar su clave estable
- el reintegro real revierte un pago sin borrar su historia ni duplicar efectos
- gasto pendiente figura en agenda y disminuye tras pago parcial
- registrar y pagar gasto es atómico e idempotente
- reconoce gastos una vez y revierte sin borrar historia
- permite pagos sin contraparte asignados a un gasto, preservando integridad
- paga parcialmente sin duplicar pagos y conserva el gasto en el período
- la migración de pagos conserva cobros y pagos anteriores con sus referencias
- la operación requiere habilitación y registra un pago parcial por el canal autorizado
- el jefe puede consultar y corregir gastos históricos con el módulo apagado sin crear gastos nuevos
- pago en efectivo requiere caja abierta y registra un único movimiento
- historial de pagos pagina sin omitir pagos con igual fecha de creación

### tests/integration/fiscal-connector.test.ts

[tests/integration/fiscal-connector.test.ts](../../tests/integration/fiscal-connector.test.ts)

- informa el certificado faltante, firma el ticket y reutiliza la sesión WSAA

### tests/integration/fiscal.test.ts

[tests/integration/fiscal.test.ts](../../tests/integration/fiscal.test.ts)

- recupera un CAE después de perder la respuesta y vincula la nota de crédito sin duplicar emisión

### tests/integration/fund-payment-link-draft.test.ts

[tests/integration/fund-payment-link-draft.test.ts](../../tests/integration/fund-payment-link-draft.test.ts)

- vincular cobro ordinario a cuenta es idempotente y no duplica el saldo
- el listado de pagos sin vincular pagina por fecha e identificador sin perder empates

### tests/integration/funds-draft.test.ts

[tests/integration/funds-draft.test.ts](../../tests/integration/funds-draft.test.ts)

- la consulta reutilizada del cierre observa cambios durante la transacción
- el registro físico central rechaza fechas cerradas antes de modificar saldos
- cuentas históricas de fondos apagados sólo se consultan por roles autorizados
- venta no efectiva se registra una vez en fondos
- anular pago mixto revierte ambas cuentas o ninguna ante saldo insuficiente
- cierre bloquea movimientos retroactivos pero conserva reintentos y saldos
- un cierre permanece vigente al desactivar la función y conserva el saldo de fondos
- cargo bancario registra un gasto y movimiento de fondos, con reintentos atómicos
- traspaso de caja a fondos es atómico, enlazado y no duplica efectivo
- depósito por dispatcher exige terminal confiable e impide enviar caja arbitraria
- cierre de caja respeta el período y conserva reintentos confirmados
- operaciones de fondos y cierres exigen función activa y permiso
- cargo bancario por dispatcher exige fondos y gastos y no duplica al reintentar
- cierre impide movimientos de caja nuevos pero permite reintentos confirmados
- traspasos son atómicos, idempotentes y no crean ventas ni gastos
- movimientos manuales son idempotentes y no permiten saldo negativo ni fechas cerradas
- la consulta de cuentas pagina sin perder nombres iguales
- cierre impide recibir o anular compras en período cerrado sin romper reintentos
- cierre impide registrar, pagar o revertir gastos de un período cerrado
- cierre impide registrar movimientos físicos incluso si el módulo de períodos no está activo
- cierre impide crear y anular ventas cerradas pero permite recuperar reintentos
- cierre bloquea cobros y pagos retroactivos antes de afectar cuentas
- cierre exige revisión y reapertura auditada, sin depender de la función activada
- sólo el dueño activo puede reabrir y fallos de permiso no cambian el cierre

### tests/integration/funds-excel-draft.test.ts

[tests/integration/funds-excel-draft.test.ts](../../tests/integration/funds-excel-draft.test.ts)

- exportar movimientos de fondos respeta permisos y conserva todas las páginas

### tests/integration/installments-agenda-benchmark.test.ts

[tests/integration/installments-agenda-benchmark.test.ts](../../tests/integration/installments-agenda-benchmark.test.ts)

- agenda con cuotas conserva totales y mide consulta sobre 15.000 cuotas

### tests/integration/installments-draft.test.ts

[tests/integration/installments-draft.test.ts](../../tests/integration/installments-draft.test.ts)

- programar cuotas conserva suma exacta y rechaza un cronograma duplicado

### tests/integration/installments-http-draft.test.ts

[tests/integration/installments-http-draft.test.ts](../../tests/integration/installments-http-draft.test.ts)

- HTTP protege programación de cuotas, respeta idempotencia y agenda desglosada

### tests/integration/installments-payments-draft.test.ts

[tests/integration/installments-payments-draft.test.ts](../../tests/integration/installments-payments-draft.test.ts)

- reintegro de pago de gasto restaura cuotas sin duplicar caja
- pago de factura imputa cuotas sin duplicar saldo ni reintentos

### tests/integration/local-multiuser.test.ts

[tests/integration/local-multiuser.test.ts](../../tests/integration/local-multiuser.test.ts)

- 01 Sesiones distintas en ambos servidores
- 02 CSRF de otra sesión
- 03 Cantidad negativa sin escrituras
- 04 COT conserva presentación, precio y condiciones
- 05 Adjudicación parcial COT a ORC y PED
- 06 ORC repetida del mismo cliente
- 07 Reserva sin salida física
- 08 Dos REM parciales completan un PED
- 09 REM genera deuda sin cobrar
- 10 Rechazo de pago en despacho y reversión íntegra
- 11 Cobranza parcial y cancelación del saldo
- 12 Exceso de entrega sin descontar stock
- 13 Ocho altas simultáneas sin pérdidas
- 14 Misma revisión de PED en ocho sesiones
- 15 Últimas tres unidades disputadas por ocho pedidos
- 16 Reenvíos simultáneos del mismo REM
- 17 Ocho cobros distintos sobre la misma deuda
- 18 Mismo cobro reenviado a ambos servidores
- 19 Lecturas y escrituras entrelazadas · 160 solicitudes
- 20 Integridad final, claves externas y conciliación por local

### tests/integration/location-consolidation.test.ts

[tests/integration/location-consolidation.test.ts](../../tests/integration/location-consolidation.test.ts)

- consolidación por ubicación
- suma exactamente las ventas y mantiene cada stock aislado
- el supervisor no puede consultar el consolidado

### tests/integration/location-performance.test.ts

[tests/integration/location-performance.test.ts](../../tests/integration/location-performance.test.ts)

- resume cinco ubicaciones con 4.000 productos sin recorrer por fila desde la aplicación

### tests/integration/location-web-isolation.test.ts

[tests/integration/location-web-isolation.test.ts](../../tests/integration/location-web-isolation.test.ts)

- la web ignora una ubicación manipulada y usa la asignada a la terminal

### tests/integration/locations-transfers.test.ts

[tests/integration/locations-transfers.test.ts](../../tests/integration/locations-transfers.test.ts)

- ubicaciones y traslados
- un cierre impide despachar, recibir o cancelar, pero conserva reintentos previos
- consulta existencias por origen sin mezclar depósitos y busca por nombre o código
- conserva saldos y terminales al actualizar una base anterior
- migra el stock existente a una ubicación principal
- despacha y recibe con diferencia sin duplicar stock al reintentar
- cancelar un traslado repone el origen una sola vez
- los lotes conservan su identidad y registran la diferencia durante el traslado
- cuatro kioscos y dos depósitos conservan el saldo y los permisos de un pedido parcial

### tests/integration/lots.test.ts

[tests/integration/lots.test.ts](../../tests/integration/lots.test.ts)

- lotes FEFO
- impide reconciliar lotes en un período cerrado y conserva reintentos
- consulta una página de trazabilidad entre mil movimientos sintéticos sin escanear otros lotes
- recibe y revierte una línea distribuida en dos lotes sin duplicar stock
- repone el lote original al anular una venta completa
- revierte una recepción por lote sólo si no tuvo movimientos posteriores
- conecta venta y devolución con el lote histórico sin cambiar Caja cuando no aplica
- exige distribuir el stock existente antes de habilitar operaciones por lote
- asigna primero el vencimiento más próximo y deja sin fecha para el final
- no vende vencidos o bloqueados y no deja un movimiento parcial

### tests/integration/migrations.test.ts

[tests/integration/migrations.test.ts](../../tests/integration/migrations.test.ts)

- migraciones trazables
- crea compras y proveedores desactivados por defecto con vínculos de stock
- actualiza los nombres anteriores sin reemplazar nombres personalizados ni repetir la revisión
- acepta checksum legacy CRLF y lo normaliza para mover la base entre Windows y Linux
- conserva configuración legacy al actualizar y revierte un lote fallido
- actualiza v5 conservando catálogo y usuarios; invalida sesiones previas
- bloquea una base futura o un checksum alterado sin mutaciones

### tests/integration/monthly-performance.test.ts

[tests/integration/monthly-performance.test.ts](../../tests/integration/monthly-performance.test.ts)

- concilia reporte SQL con 2000 productos y 100000 ventas en DB temporal

### tests/integration/monthly-reconciliation.test.ts

[tests/integration/monthly-reconciliation.test.ts](../../tests/integration/monthly-reconciliation.test.ts)

- ranking conserva el último nombre histórico con caracteres especiales y ventas del mismo día
- concilia descuentos, aplicado sin vuelto, KG separado y anulaciones del mes original
- ubica devoluciones entre meses en el período del movimiento y conserva costos históricos
- conserva actividad de pago y cobertura cuando venta y devolución se compensan a cero
- incluye ventas a cuenta en vendido y excluye sus cobros posteriores del pago de ventas

### tests/integration/normal-funds-advances.test.ts

[tests/integration/normal-funds-advances.test.ts](../../tests/integration/normal-funds-advances.test.ts)

- activación normal: anticipos y fondos concilian reintentos y respetan cierre
- activación normal: devolución descuenta stock una vez y bloquea apagado con recupero

### tests/integration/normal-module-activation.test.ts

[tests/integration/normal-module-activation.test.ts](../../tests/integration/normal-module-activation.test.ts)

- instalación normal activa bloques y permite operaciones por Application sin configurar SQL

### tests/integration/notifications-comparisons.test.ts

[tests/integration/notifications-comparisons.test.ts](../../tests/integration/notifications-comparisons.test.ts)

- los avisos respetan función, rol y vuelven a pendientes si cambia la condición
- el comparativo usa períodos iguales y centavos netos

### tests/integration/onboarding-openings.test.ts

[tests/integration/onboarding-openings.test.ts](../../tests/integration/onboarding-openings.test.ts)

- la vista preparada externamente conserva propiedad y no comparte referencias
- la publicación de una vista aislada vuelve a comprobar usuario y función
- aperturas grandes avanzan por lotes y se reanudan sin duplicar
- micro-lotes adaptativos reanudan con progreso exacto y no duplican al reintentar
- la preparación conserva una copia inmutable de los datos confirmados
- un fallo posterior conserva los lotes confirmados y permite reanudar sin duplicar
- cobrar apertura transfiere a fondos una sola vez
- el cierre impide importar aperturas retroactivas sin impedir reintentos confirmados
- vista de importación desde control conserva sesión y confirma una sola vez
- cuenta proveedor incluye apertura y aplica pago parcial sin compra ficticia
- rechaza dos identificadores externos vinculados al mismo tercero y dirección
- continuación compacta exige configuración previamente confirmada y mismo usuario
- exige un vínculo explícito incluso si el identificador coincide con una propiedad heredada
- cuenta de cliente incluye apertura y cobra parcialmente sin crear venta
- crédito inicial de cliente cancela venta y su reversión repone la deuda sin cobrar
- aplica crédito de proveedor a factura y permite revertir sin crear movimiento de dinero
- apertura repetida no duplica saldo ni crea ventas y falla atómicamente con tercero inválido
- vista previa pertenece a su usuario y exige su token y filas validadas
- el mismo archivo no puede aplicarse de nuevo con otra asignación de columnas
- un nuevo mapeo no se acepta aunque produzca los mismos valores
- la validación masiva no consulta individualmente al mismo tercero por cada fila
- los saldos de apertura distinguen deuda y crédito de cliente y proveedor
- aplica un cobro parcial a una apertura una sola vez y rechaza el exceso
- pago de apertura en efectivo sin caja abierta revierte la transacción completa
- permite pactar vencimiento con revisión y conserva auditoría
- las aperturas y sus imputaciones son compatibles con el esquema de facturas propuesto
- la agenda preparada muestra y actualiza apertura sin confundirla con una venta
- un cobro de apertura en efectivo mueve caja sólo una vez
- aplica saldo a favor de apertura a deuda inicial sin crear un pago ni duplicar aplicación
- no compensa crédito de proveedor con deuda de cliente ni cruza terceros

### tests/integration/onboarding-parties-http.test.ts

[tests/integration/onboarding-parties-http.test.ts](../../tests/integration/onboarding-parties-http.test.ts)

- importación de terceros exige sesión y módulo y no duplica ante reintentos

### tests/integration/onboarding-parties.test.ts

[tests/integration/onboarding-parties.test.ts](../../tests/integration/onboarding-parties.test.ts)

- importa tercero con dos roles una vez y rechaza reintento modificado
- una vinculación inválida revierte el lote completo
- no vincula dos identificadores distintos al mismo tercero sin conciliación explícita
- confirmación usa vista previa propia y rechaza errores antes de escribir
- control requiere módulo activo y dueño para importar terceros

### tests/integration/opening-account-export.test.ts

[tests/integration/opening-account-export.test.ts](../../tests/integration/opening-account-export.test.ts)

- Excel de proveedor distingue saldo a favor por devoluciones
- Excel de cuenta muestra anticipos y reintegros sin duplicar cobros
- Excel conserva reintegros reales del anticipo

### tests/integration/opening-adaptive-benchmark.test.ts

[tests/integration/opening-adaptive-benchmark.test.ts](../../tests/integration/opening-adaptive-benchmark.test.ts)

Ver casos y parametrizaciones en el archivo enlazado.

### tests/integration/pending-migration-upgrade.test.ts

[tests/integration/pending-migration-upgrade.test.ts](../../tests/integration/pending-migration-upgrade.test.ts)

- actualización de las migraciones pendientes
- aplica la cadena a una base existente, verifica integridad y admite repetirla

### tests/integration/prepared-orders.test.ts

[tests/integration/prepared-orders.test.ts](../../tests/integration/prepared-orders.test.ts)

- órdenes se habilita con remitos internos apagados y preparar no cobra ni mueve stock
- caja confirma venta, pago y orden en la misma transacción y el reintento no cobra dos veces
- revierte también venta, pago y stock si falla la actualización final de la orden
- apagar preparación conserva la consulta y el cobro de las órdenes pendientes
- rechaza cambios de contenido, cobrar sin vínculo y venta a cuenta
- un error de pago o falta de stock conserva la orden pendiente sin escrituras parciales
- cancelar no cobra y una orden cancelada nunca se puede pagar
- no cambia silenciosamente el precio de una orden ya preparada
- preparar es idempotente, los documentos son inmutables y no se reutiliza una orden cobrada
- cobrar una orden conserva el borrador de caja y rechaza un depósito distinto

### tests/integration/presentation-snapshot-draft.test.ts

[tests/integration/presentation-snapshot-draft.test.ts](../../tests/integration/presentation-snapshot-draft.test.ts)

- instantánea histórica de venta conserva factor tras editar presentación

### tests/integration/presentations-draft.test.ts

[tests/integration/presentations-draft.test.ts](../../tests/integration/presentations-draft.test.ts)

- presentación mantiene revisión y no permite colisiones de códigos

### tests/integration/price-list-scale-draft.test.ts

[tests/integration/price-list-scale-draft.test.ts](../../tests/integration/price-list-scale-draft.test.ts)

- una lista de 10.000 artículos se pagina y modifica sin alterar páginas ajenas

### tests/integration/price-list-write-draft.test.ts

[tests/integration/price-list-write-draft.test.ts](../../tests/integration/price-list-write-draft.test.ts)

- operaciones de listas exigen módulo activo y conservan revisión
- editar una página conserva los artículos que no se cargaron y rechaza revisión vencida
- lista de precios se guarda con revisión y auditoría sin perder historial ante conflicto
- cotización y venta resuelven el precio vigente de la lista del cliente
- lista predeterminada del cliente se controla por revisión y se desactiva por vigencia
- promoción sólo acumula cuando la lista del cliente lo permite
- un responsable inactivo no puede consultar ni modificar listas

### tests/integration/price-lists-draft.test.ts

[tests/integration/price-lists-draft.test.ts](../../tests/integration/price-lists-draft.test.ts)

- precios se consultan por lote y respetan vigencia de lista

### tests/integration/pricing.test.ts

[tests/integration/pricing.test.ts](../../tests/integration/pricing.test.ts)

- actualización masiva de precios
- previsualiza, confirma todo el lote y reintenta sin duplicar
- rechaza el lote completo si un producto cambió después del preview

### tests/integration/product-export-snapshot.test.ts

[tests/integration/product-export-snapshot.test.ts](../../tests/integration/product-export-snapshot.test.ts)

- selección fija conserva datos y libera snapshot antes de generar el libro
- selección máxima captura 5.000 productos y mantiene el orden

### tests/integration/product-stream-export.test.ts

[tests/integration/product-stream-export.test.ts](../../tests/integration/product-stream-export.test.ts)

- exportación aislada mantiene selección, códigos y autorización por sesión
- cancelar una exportación detiene el worker sin esperar el timeout
- restauración no comienza mientras una exportación lee la base
- snapshot lector retiene WAL hasta terminar, luego permite checkpoint
- buscar productos para Caja sigue disponible durante una exportación de 1.000 seleccionados

### tests/integration/product-vat-migration.test.ts

[tests/integration/product-vat-migration.test.ts](../../tests/integration/product-vat-migration.test.ts)

- actualizar desde 62 conserva el precio, distingue IVA pendiente y respeta ediciones anteriores

### tests/integration/production-chain-account-backup.test.ts

[tests/integration/production-chain-account-backup.test.ts](../../tests/integration/production-chain-account-backup.test.ts)

- respaldo de cadena registrada conserva cuenta y permite seguir pagando tras restaurar

### tests/integration/promotions-performance.test.ts

[tests/integration/promotions-performance.test.ts](../../tests/integration/promotions-performance.test.ts)

- cotiza sobre 4.000 productos y 100 promociones sin recorrer el catálogo completo

### tests/integration/promotions.test.ts

[tests/integration/promotions.test.ts](../../tests/integration/promotions.test.ts)

- aplica y congela una promoción activa al confirmar la venta

### tests/integration/purchase-presentation-draft.test.ts

[tests/integration/purchase-presentation-draft.test.ts](../../tests/integration/purchase-presentation-draft.test.ts)

- recepción de cajas registra unidades, costo exacto e instantánea y rechaza función apagada

### tests/integration/purchases-api.test.ts

[tests/integration/purchases-api.test.ts](../../tests/integration/purchases-api.test.ts)

- API web expone proveedores y recepción sólo con función y rol autorizados

### tests/integration/purchases-performance.test.ts

[tests/integration/purchases-performance.test.ts](../../tests/integration/purchases-performance.test.ts)

- pagina compras grandes y busca en un catálogo de 4.000 productos sin cargar todo

### tests/integration/purchases.test.ts

[tests/integration/purchases.test.ts](../../tests/integration/purchases.test.ts)

- proveedores y compras
- guarda, recupera y cancela un borrador propio con revisión optimista
- crea, busca, edita y desactiva proveedores con revisión optimista
- confirma costos y snapshots una sola vez cuando Stock está apagado
- aumenta stock preparado dentro de la misma confirmación
- lista snapshots y anula una recepción segura una sola vez
- bloquea la anulación automática si hubo una salida posterior

### tests/integration/query-indexes.test.ts

[tests/integration/query-indexes.test.ts](../../tests/integration/query-indexes.test.ts)

- índices de consultas
- actualiza v29 a v30 sin cambiar artículos, usuarios, historial ni revisiones comerciales
- resuelve historial y fechas mediante índices sin recorrer las tablas completas

### tests/integration/ranking-export.test.ts

[tests/integration/ranking-export.test.ts](../../tests/integration/ranking-export.test.ts)

- exporta y previsualiza exactamente el Top elegido de productos o categorías

### tests/integration/receipts.test.ts

[tests/integration/receipts.test.ts](../../tests/integration/receipts.test.ts)

- comprobantes no fiscales
- crea una emisión pendiente con una instantánea inmutable de la venta

### tests/integration/reports-payment-export.test.ts

[tests/integration/reports-payment-export.test.ts](../../tests/integration/reports-payment-export.test.ts)

- Excel calcula participación sobre pagos y deja porcentajes vacíos con reembolsos negativos

### tests/integration/returns.test.ts

[tests/integration/returns.test.ts](../../tests/integration/returns.test.ts)

- devoluciones parciales
- conserva los centavos al devolver por partes una venta con descuento
- prorratea, repone stock y conserva idempotencia sin exceder lo vendido
- revierte la operación completa si falla después de tocar stock

### tests/integration/rpc-session-fairness.test.ts

[tests/integration/rpc-session-fairness.test.ts](../../tests/integration/rpc-session-fairness.test.ts)

- una sesión no ocupa toda la cola y otras sesiones conservan acceso

### tests/integration/sale-atomicity.test.ts

[tests/integration/sale-atomicity.test.ts](../../tests/integration/sale-atomicity.test.ts)

- guarda snapshots, stock, vuelto y borrador juntos; 100 reintentos no duplican
- confirma una venta rápida sin esperar el autosave del borrador y lo elimina en la misma transacción
- fallo después de descontar stock revierte toda la venta y conserva el borrador
- anula por movimientos originales aunque cambie tracking y sólo repone una vez
- revalida precio, borrador y stock; advierte conteo posterior antes de anular

### tests/integration/sale-presentation-draft.test.ts

[tests/integration/sale-presentation-draft.test.ts](../../tests/integration/sale-presentation-draft.test.ts)

- combo con paquetes exige habilitación expresa y mantiene cantidades base
- precio por cantidad usa umbral y precio explícitos por paquete
- 3x2 de presentaciones requiere elección expresa y cuenta paquetes separados
- venta por presentación captura cantidad, precio y factor sin permitir función apagada
- una promoción porcentual aplica al precio de presentación y conserva unidades base
- una presentación por peso sin precio propio redondea cada paquete de forma exacta

### tests/integration/sales-edge-cases.test.ts

[tests/integration/sales-edge-cases.test.ts](../../tests/integration/sales-edge-cases.test.ts)

- venta y ledger comparten fecha al cruzar medianoche; registra retroceso observable del reloj
- stock desconocido sigue desconocido y una venta bonificada no necesita pagos
- rechaza cambios de precio y productos inactivos sin perder el borrador
- suma porciones del mismo producto y exige motivo para stock negativo
- anulación fallida revierte reposición y estado; motivo distinto con misma key se rechaza
- pagina el histórico sin repetir y vincula cursor con filtros

### tests/integration/sales-export-snapshot.test.ts

[tests/integration/sales-export-snapshot.test.ts](../../tests/integration/sales-export-snapshot.test.ts)

- el snapshot de ventas respeta fecha, estado y orden, sin incluir devoluciones

### tests/integration/schema-cleanup.test.ts

[tests/integration/schema-cleanup.test.ts](../../tests/integration/schema-cleanup.test.ts)

- migra v30 con respaldo y conserva preferencias, usuarios, sesiones y perfiles históricos
- un conflicto al archivar revierte toda la limpieza sin perder las tablas originales

### tests/integration/schema-simplification.test.ts

[tests/integration/schema-simplification.test.ts](../../tests/integration/schema-simplification.test.ts)

- simplificación desde v31 poblada
- conserva todas las columnas legacy de atributos, deudas, devoluciones, pagos e IDs
- alcanza el contrato final de 60 tablas (requiere la migración 35)
- no deja FK a vistas, tablas retiradas o nombres temporales y mantiene tablas STRICT
- atomicidad, colisiones y reintentos
- detecta una FK pendiente antes de commit, revierte v32 y restaura FK ON tras fallar
- rechaza reconstrucción dentro de una transacción ajena sin desactivar FK
- reglas que las tablas consolidadas deben seguir protegiendo
- conserva exclusión de destinos y FK compuesta de tipo de línea
- otra sesión no reescribe el actor de un evento histórico de devolución
- v35: ámbitos, historia y referencias de precios
- conserva IDs coincidentes entre tipos de auditoría, borradores y resultados
- preserva auditorías inmutables y FK reales de vencimientos
- revierte el lote completo si un vencimiento legacy apunta a un documento inexistente
- borrar un preview conserva todas las aplicaciones y sus artículos
- referencias históricas después de consolidar
- una venta nueva tampoco puede insertar deuda de un proveedor
- una compra nueva tampoco puede insertar deuda de un cliente
- vistas y acceso por índices

### tests/integration/simulation-activation.local.test.ts

[tests/integration/simulation-activation.local.test.ts](../../tests/integration/simulation-activation.local.test.ts)

Ver casos y parametrizaciones en el archivo enlazado.

### tests/integration/stock-ledger.test.ts

[tests/integration/stock-ledger.test.ts](../../tests/integration/stock-ledger.test.ts)

- agrega inventario al catálogo v2 sin inventar existencias ni alterar productos
- registra apertura, recepción, merma y conteo con saldo conciliado e idempotencia
- exige confirmación explícita para negativo y revierte saldo si falla el movimiento
- conserva historial al desactivar tracking y exige un nuevo conteo al reactivarlo
- importa conteo real en la misma transacción y no lo repite ni reemplaza uno existente
- pagina movimientos con igual timestamp y filtra por fecha comercial argentina
- muestra reposición de 2.000 productos y mantiene desconocidos por separado

### tests/integration/supplier-account-upgrade-http.test.ts

[tests/integration/supplier-account-upgrade-http.test.ts](../../tests/integration/supplier-account-upgrade-http.test.ts)

- cuenta de proveedor conserva respuesta HTTP y admite pago luego de migrar factura

### tests/integration/supplier-accounts.test.ts

[tests/integration/supplier-accounts.test.ts](../../tests/integration/supplier-accounts.test.ts)

- cuenta de proveedores
- pago por transferencia con fondos activo se vincula atómicamente y rechaza saldo insuficiente
- crea deuda y aplica pagos parciales FIFO de forma idempotente
- vincula efectivo una sola vez y una anulación pagada deja crédito

### tests/integration/supplier-invoice-create.test.ts

[tests/integration/supplier-invoice-create.test.ts](../../tests/integration/supplier-invoice-create.test.ts)

- operaciones de facturas rechazan usuarios sin permisos incluso al llamar el servicio directamente
- anular factura sin pagos cancela sus cuotas sin borrar historia
- el cierre impide facturas retroactivas y anular documentos cerrados, sin impedir reintentos
- factura sin recepción crea deuda propia sin stock y se puede reintentar
- la API de facturas requiere activación explícita y esquema compatible
- el despacho de cuentas reconoce una factura sin recepción luego de migrar
- la factura guarda líneas económicas y rechaza totales incoherentes sin dejar deuda

### tests/integration/supplier-invoice-http-draft.test.ts

[tests/integration/supplier-invoice-http-draft.test.ts](../../tests/integration/supplier-invoice-http-draft.test.ts)

- facturas exige sesión, función habilitada y admite alta idempotente por HTTP

### tests/integration/supplier-invoice-linked-http.test.ts

[tests/integration/supplier-invoice-linked-http.test.ts](../../tests/integration/supplier-invoice-linked-http.test.ts)

- HTTP concilia una recepción en cierre de forma atómica e idempotente

### tests/integration/supplier-invoice-matching.test.ts

[tests/integration/supplier-invoice-matching.test.ts](../../tests/integration/supplier-invoice-matching.test.ts)

- valora atómicamente dos diferencias pendientes del mismo producto
- conciliaciones parciales se validan atómicamente sin afectar stock
- factura previa a recepción se concilia después sin duplicar deuda ni stock

### tests/integration/supplier-invoice-migration-draft.test.ts

[tests/integration/supplier-invoice-migration-draft.test.ts](../../tests/integration/supplier-invoice-migration-draft.test.ts)

- respaldo anterior a facturas restaura deuda y pagos en otra base
- migración de facturas interrumpida revierte esquema y vuelve a aplicarse sin pérdida
- borrador de migración preserva importe y saldo de compra parcialmente pagada
- migración borrador conserva aplicaciones y reintegros de gastos

### tests/integration/supplier-invoice-receipt-linked.test.ts

[tests/integration/supplier-invoice-receipt-linked.test.ts](../../tests/integration/supplier-invoice-receipt-linked.test.ts)

- recepción vinculada confirma stock y conciliación juntos y permite reintento idéntico

### tests/integration/supplier-invoice-restore-v45.test.ts

[tests/integration/supplier-invoice-restore-v45.test.ts](../../tests/integration/supplier-invoice-restore-v45.test.ts)

- respaldo cifrado y restore validan esquema 45 y sus importes en entorno aislado

### tests/integration/supplier-return-restore-draft.test.ts

[tests/integration/supplier-return-restore-draft.test.ts](../../tests/integration/supplier-return-restore-draft.test.ts)

- migración 51 y respaldo cifrado conservan devolución y sus referencias

### tests/integration/supplier-returns-disable.test.ts

[tests/integration/supplier-returns-disable.test.ts](../../tests/integration/supplier-returns-disable.test.ts)

- no oculta recuperos de proveedor pendientes al desactivar

### tests/integration/supplier-returns-draft.test.ts

[tests/integration/supplier-returns-draft.test.ts](../../tests/integration/supplier-returns-draft.test.ts)

- borrador de devolución valida origen y reintentos sin modificar stock
- operaciones de devolución exigen función y rol aun con esquema disponible
- un lote bloqueado recibido puede devolverse sin perder trazabilidad

### tests/integration/supplier-returns-http-concurrency.test.ts

[tests/integration/supplier-returns-http-concurrency.test.ts](../../tests/integration/supplier-returns-http-concurrency.test.ts)

- envíos HTTP simultáneos no devuelven dos veces la misma mercadería

### tests/integration/web-api.test.ts

[tests/integration/web-api.test.ts](../../tests/integration/web-api.test.ts)

- producción entrega cookie __Host privada y segura, CSP estricta y protección de framing
- HTTP conserva la CSP sin forzar HTTPS para los recursos locales
- filtros web de clientes, traslados y resumen por ubicación admiten parámetros válidos y rechazan extras
- cookies privadas, CSRF/origin y deny-default; bootstrap y rutas internas no públicos
- roles web: vendedor solo caja; supervisor gestiona stock; jefe crea usuarios
- distintas cuentas comparten red y un proxy no confiado no controla la IP
- limita intentos de una misma cuenta y conserva cabeceras de seguridad
- administrador del sistema conserva acceso a copias y administración web
- solo jefe o administrador cambia funciones y el estado se expone a usuarios autenticados

### tests/integration/web-backup.test.ts

[tests/integration/web-backup.test.ts](../../tests/integration/web-backup.test.ts)

- lists and verifies backups from an earlier supported schema
- rechecks cached backup listings when ciphertext is changed
- rejects authenticated checksum mismatches and bounded decompression bombs
- exports authenticated ciphertext and restores a verified online snapshot, revoking sessions
- rejects a backup encrypted with another key and a missing or future application schema
- rejects tampering, foreign keys, oversized imports and arbitrary paths
- invalidates preview after writes, expiry and ciphertext replacement
- blocks all nonempty carts and rolls back a failed reopen
- recovers an interrupted atomic swap to the prior database
- cleans abandoned plaintext recovery files before opening the database
- schedules once per local Saturday across calls, concurrent checks, restarts and weeks
- uses the configured timezone and does not catch up on weekdays
- does not create, enumerate or delete backups when automatic backups are disabled
- retains two weekly copies by default and prunes only this scheduler copies with configurable retention
- recovers corrupt and missing databases offline and preserves the corrupt original
- rolls back an interrupted offline recovery without validating the corrupt original

### tests/integration/web-cli.test.ts

[tests/integration/web-cli.test.ts](../../tests/integration/web-cli.test.ts)

- CLI privada consulta y asigna un plan con revisión y conserva restricciones
- CLI privada rechaza alta incompleta sin crear una cuenta con el nombre de una opción
- CLI privada crea un único administrador con contraseña reforzada
- la recuperación privada del jefe elimina sus intentos bloqueados

### tests/integration/web-concurrency-qa.test.ts

[tests/integration/web-concurrency-qa.test.ts](../../tests/integration/web-concurrency-qa.test.ts)

- HTTP concurrente: dos ventas distintas de la última unidad guardan solo una y un ingreso
- HTTP concurrente: editar el mismo producto con una revisión no sobreescribe la primera edición
- HTTP concurrente: dos guardados de borrador con revisión cero conservan un único carrito
- HTTP concurrente: dos devoluciones diferentes de la misma unidad reintegran una sola vez
- HTTP concurrente: un código de barras no puede identificar dos productos nuevos

### tests/integration/web-flow.test.ts

[tests/integration/web-flow.test.ts](../../tests/integration/web-flow.test.ts)

- worker real: caja, kilos, venta concurrente idempotente, arqueo y restauración web
- sesiones web refrescan actividad, vencen inactivas y revocan otro ingreso

### tests/integration/web-lease.test.ts

[tests/integration/web-lease.test.ts](../../tests/integration/web-lease.test.ts)

- exclusión real entre servicio y administración/recuperación; libera al cerrar

### tests/integration/web-operations.test.ts

[tests/integration/web-operations.test.ts](../../tests/integration/web-operations.test.ts)

- shift filters use Argentine days and preserve shortage, surplus and pending closure
- product export is alphabetical, paginated and uses readable Argentine prices
- settings revision, terminal ownership, cash replay and immutable closure
- seller owns shifts, audit failure rolls back, drafts prevent close, exports neutralize formulas
- mixed cash reconciles applied amount, refund in next shift leaves closure intact
- CSV exports are bounded, exclude credentials and neutralize spreadsheet formulas
- exports sale detail and closed shifts with the business values needed for reconciliation
- movement exact retry survives close, changed payload and reused cross-operation key reject
- audit keyset pagination has no duplicates and cursor cannot change filters

### tests/integration/web-resilience.test.ts

[tests/integration/web-resilience.test.ts](../../tests/integration/web-resilience.test.ts)

- un fallo inesperado devuelve 500 sin filtrar detalles internos
- JSON inválido y tipo de contenido no admitido conservan errores de cliente
- un worker que termina sin anunciar disponibilidad rechaza el arranque

### tests/integration/wholesale-schema-draft.test.ts

[tests/integration/wholesale-schema-draft.test.ts](../../tests/integration/wholesale-schema-draft.test.ts)

- borrador de presentaciones protege códigos y pertenencia de productos

### tests/integration/worker-client.test.ts

[tests/integration/worker-client.test.ts](../../tests/integration/worker-client.test.ts)

- token permanece en main y un error de contraseña no destruye la sesión
- agrupa reconexiones concurrentes en un único worker y rechaza operaciones durante el cambio

### tests/unit/admin-presentation.test.ts

[tests/unit/admin-presentation.test.ts](../../tests/unit/admin-presentation.test.ts)

- Inicio muestra únicamente los accesos autorizados del menú, sin métricas

### tests/unit/advances.test.ts

[tests/unit/advances.test.ts](../../tests/unit/advances.test.ts)

- anticipos
- calcula saldo y aplica parcialmente sin exceder deuda
- rechaza saldo negativo, montos no enteros o aplicaciones excesivas
- anticipo efectivo requiere caja y los comandos no aceptan campos ajenos

### tests/unit/barcode.test.ts

[tests/unit/barcode.test.ts](../../tests/unit/barcode.test.ts)

- códigos internos
- genera un EAN-13 interno con prefijo 200 y dígito verificador válido
- rechaza un EAN-13 cuyo dígito verificador fue alterado

### tests/unit/checkout-controller.test.ts

[tests/unit/checkout-controller.test.ts](../../tests/unit/checkout-controller.test.ts)

- recotiza al seleccionar y quitar el cliente
- deshace una eliminación sin duplicar y descarta deshacer al cambiar el carrito
- rechaza cambio de unidad al actualizar un carrito por peso
- consulta un cobro sin acuse antes de habilitar otra venta
- bloquea captura y consultas superpuestas al recuperar un cobro pendiente
- reutiliza el producto escaneado y confirma un cobro rápido sin esperar un borrador pendiente
- vuelve a guardar el carrito si un cobro rápido es rechazado

### tests/unit/checkout-scanner-focus.test.ts

[tests/unit/checkout-scanner-focus.test.ts](../../tests/unit/checkout-scanner-focus.test.ts)

- does not capture scanner focus or shortcuts while any dialog is open
- preserves form edits and permits scanner input and non-editing surfaces

### tests/unit/commerce-presentation.test.ts

[tests/unit/commerce-presentation.test.ts](../../tests/unit/commerce-presentation.test.ts)

- explica que el saldo positivo de un proveedor está por pagar
- identifica la deuda del cliente como un importe por cobrar
- ofrece un único control del tipo de compromiso y conserva los totales completos del filtro
- muestra conteos una sola vez y expresa alcance y vigencia de la promoción
- abre el histórico con el día de Resultados y explica el alcance de devoluciones
- muestra el crédito del proveedor sin compensarlo contra el saldo por pagar

### tests/unit/commercial-reservations.test.ts

[tests/unit/commercial-reservations.test.ts](../../tests/unit/commercial-reservations.test.ts)

- disponible excluye cantidades ya reservadas
- faltantes existentes no crean disponibilidad negativa

### tests/unit/consultant-policy.test.ts

[tests/unit/consultant-policy.test.ts](../../tests/unit/consultant-policy.test.ts)

- consulta del contador usa lista cerrada y excluye mutaciones y respaldos

### tests/unit/costs.test.ts

[tests/unit/costs.test.ts](../../tests/unit/costs.test.ts)

- cost math
- converts unit and kilogram prices to microcents per base unit
- rounds a weighted average to the closest microcent with ties upwards
- starts from received stock when previous stock is zero or negative
- rounds line costs in cents without floating point
- reports coverage against net sales in basis points

### tests/unit/dashboard-chart-data.test.ts

[tests/unit/dashboard-chart-data.test.ts](../../tests/unit/dashboard-chart-data.test.ts)

- visualización de resultados sin alterar sus cifras
- limita categorías a 10 por importe y no oculta negativos fuera del top
- conserva los días reales del mes anterior cuando el elegido es más corto
- incluye cero, negativos y máximos positivos en una escala legible
- muestra cada producto si hay menos de 25, sin agrupar Otros
- limita la dona a los 25 mayores sin alterar el período ni los datos originales
- omite valores cero y desempata de forma estable
- rechaza una dona que ocultaría devoluciones negativas
- mantiene cantidades independientes de los importes

### tests/unit/dashboard-comparison-export.test.ts

[tests/unit/dashboard-comparison-export.test.ts](../../tests/unit/dashboard-comparison-export.test.ts)

- explora y exporta las fechas del mes histórico elegido, sin resolver el mes actual
- exporta las fechas ya resueltas y el mismo resultado de un preset, sin volver a resolverlo al descargar

### tests/unit/document-areas.test.ts

[tests/unit/document-areas.test.ts](../../tests/unit/document-areas.test.ts)

- separa documentos comerciales y tesorería en el menú y conserva la facturación de proveedores

### tests/unit/draft-writer.test.ts

[tests/unit/draft-writer.test.ts](../../tests/unit/draft-writer.test.ts)

- flush serializa cambios y recupera una escritura confirmada sin acuse
- no descarta contenido si falla guardado y resultado no existe
- permite guardar después de un flush sin cambios

### tests/unit/export-selection-performance.test.ts

[tests/unit/export-selection-performance.test.ts](../../tests/unit/export-selection-performance.test.ts)

- conserva selección de filas duplicadas y rechaza claves obsoletas
- exportar todo no calcula claves de selección, pero conserva el límite

### tests/unit/feature-draft.test.ts

[tests/unit/feature-draft.test.ts](../../tests/unit/feature-draft.test.ts)

- activar entregas parciales prepara dependencias sin modificar estado original
- anticipos preparan las cuentas correspondientes sin activar la dirección opuesta
- devoluciones preparan compras y cuenta proveedor

### tests/unit/feature-groups.test.ts

[tests/unit/feature-groups.test.ts](../../tests/unit/feature-groups.test.ts)

- todas las funciones aparecen una sola vez en agregados

### tests/unit/features.test.ts

[tests/unit/features.test.ts](../../tests/unit/features.test.ts)

- una selección parcial no incorpora valores predeterminados para otras funciones
- tesorería y cierres son capacidades independientes y se mantienen apagadas por defecto
- mayorista se divide en tres funciones optativas y se preserva en cambios parciales
- las funciones futuras sin configuración se mantienen apagadas
- las operaciones comerciales requieren su función habilitada
- reservas y entregas parciales son funciones independientes y apagadas por defecto
- solo las funciones opcionales entregadas son visibles y las operaciones protegidas se asignan

### tests/unit/help-search.test.ts

[tests/unit/help-search.test.ts](../../tests/unit/help-search.test.ts)

- búsqueda de ayuda por vocabulario del comercio
- encuentra el lector por scanner, escáner o pistola
- encuentra cuenta corriente por fiar o fiado
- combina términos sin depender de su orden y conserva búsquedas distintas
- normaliza órdenes, remitos, depósitos y copias, sin confundir OC con stock

### tests/unit/help-topics.test.ts

[tests/unit/help-topics.test.ts](../../tests/unit/help-topics.test.ts)

- ayuda operativa actualizada
- mantiene identificadores únicos y contenido para cada tema
- el vendedor encuentra preparación y cobro sin recibir instrucciones de administración
- supervisor y jefe ven instrucciones acordes a sus permisos
- encuentra remitos internos y explica su desactivación independiente
- busca respaldos semanales con vocabulario habitual y no los expone al vendedor
- conserva la búsqueda puntual de caja y no muestra artículos vacíos
- distingue documentos internos de factura fiscal sin prometer ARCA

### tests/unit/home-priorities.test.ts

[tests/unit/home-priorities.test.ts](../../tests/unit/home-priorities.test.ts)

- separa prioridades observadas de mantenimiento sin alarmar por contadores grandes

### tests/unit/import-fair-scheduler.test.ts

[tests/unit/import-fair-scheduler.test.ts](../../tests/unit/import-fair-scheduler.test.ts)

- micro-lotes se habilitan sólo explícitamente y permanecen acotados
- intercala ventas y fragmentos manteniendo el orden de cada cola
- una cola vacía no bloquea a la otra y se rechaza una cuota inválida
- prioriza caja sin adelantar peticiones de la misma sesión ni barreras
- toda operación no reconocida, respaldo y restauración es barrera

### tests/unit/ipc-validation.test.ts

[tests/unit/ipc-validation.test.ts](../../tests/unit/ipc-validation.test.ts)

- frontera IPC
- rechaza operaciones desconocidas, payloads inválidos y campos adicionales
- permite sólo la ventana principal de la app, nunca iframes ni otros orígenes
- no muestra fallos SQLite como éxitos ni filtra rutas internas

### tests/unit/merchandise-presentation.test.ts

[tests/unit/merchandise-presentation.test.ts](../../tests/unit/merchandise-presentation.test.ts)

- distingue sin control y sin conteo de una existencia cero
- permite avanzar cuando hay más sugerencias que las 25 filas de la página

### tests/unit/merchandise-selection.test.ts

[tests/unit/merchandise-selection.test.ts](../../tests/unit/merchandise-selection.test.ts)

- catalog selection across searches and pages
- keeps A when selecting B and removes only the current page
- refreshes selected revisions after a mutation without losing other pages
- keeps the existing selection when a page would exceed the export limit

### tests/unit/month-boundaries.test.ts

[tests/unit/month-boundaries.test.ts](../../tests/unit/month-boundaries.test.ts)

- compara mes abierto con mismos días locales y trunca febrero

### tests/unit/navigation-policy.test.ts

[tests/unit/navigation-policy.test.ts](../../tests/unit/navigation-policy.test.ts)

- solo muestra destinos autorizados y retira grupos sin áreas visibles
- plan y agregados requiere el mismo acceso a configuración
- agrupa reposición en Stock y remitos en Ventas sin perder destinos autorizados
- los documentos comerciales tienen accesos propios solo con agregado y permiso

### tests/unit/navigation.test.ts

[tests/unit/navigation.test.ts](../../tests/unit/navigation.test.ts)

- administración conserva actividad cuando es su única área autorizada
- resultados requiere autorización propia y vendedor conserva caja
- cada destino histórico mantiene un acceso en los contenedores
- separa preparación, remitos y administración sin duplicar subcategorías
- las funciones apagadas no dejan contenedores vacíos

### tests/unit/onboarding-parties-preview.test.ts

[tests/unit/onboarding-parties-preview.test.ts](../../tests/unit/onboarding-parties-preview.test.ts)

- vista previa de clientes y proveedores
- conserva cliente y proveedor del mismo tercero sin crear duplicados por nombre
- detecta filas duplicadas, nombres contradictorios y roles desconocidos
- rechaza encabezados repetidos o mapeo ambiguo

### tests/unit/onboarding-preview.test.ts

[tests/unit/onboarding-preview.test.ts](../../tests/unit/onboarding-preview.test.ts)

- vista previa de apertura
- rechaza asignar una columna a más de un campo
- avisa en la vista previa si un identificador supera el límite de confirmación
- valida filas sin convertir silenciosamente decimales ni confundir saldos
- acepta separador punto y coma
- acepta importes argentinos con coma decimal sin perder centavos
- permite saldos de cliente y proveedor para el mismo tercero sin compensarlos
- incluye los créditos iniciales separados en los totales de la vista previa
- avisa cuando el mismo identificador aparece con nombres distintos
- marca identificadores repetidos por fila y produce hash estable ligado al mapping
- rechaza archivos mayores de 20 MiB antes de parsear
- rechaza caracteres UTF-8 inválidos
- rechaza un archivo sin filas de datos
- rechaza encabezados duplicados o faltantes y más de 25.000 filas

### tests/unit/opening-adaptive-chunks.test.ts

[tests/unit/opening-adaptive-chunks.test.ts](../../tests/unit/opening-adaptive-chunks.test.ts)

- adapta de forma acotada el tamaño al tiempo real, sin avanzar ante un fallo

### tests/unit/order-estimate.test.ts

[tests/unit/order-estimate.test.ts](../../tests/unit/order-estimate.test.ts)

- estima unidades y kilos con el redondeo de las ventas
- no muestra un total engañoso con cantidades inválidas

### tests/unit/payment-discount.test.ts

[tests/unit/payment-discount.test.ts](../../tests/unit/payment-discount.test.ts)

- calcula gramos, redondea y reparte el descuento conservando cada centavo
- conciliación de pagos mixtos usa aplicado y calcula vuelto
- rechaza excesos, descuento mayor al subtotal y admite venta bonificada sin pagos

### tests/unit/permissions.test.ts

[tests/unit/permissions.test.ts](../../tests/unit/permissions.test.ts)

- matriz explícita y operaciones desconocidas denegadas incluso para administrador
- roles acumulativos: el jefe incluye toda la caja y toda la supervision

### tests/unit/price-list-contract.test.ts

[tests/unit/price-list-contract.test.ts](../../tests/unit/price-list-contract.test.ts)

- contrato de listas valida renglones duplicados y conservación de presentación

### tests/unit/price-list-editor.test.ts

[tests/unit/price-list-editor.test.ts](../../tests/unit/price-list-editor.test.ts)

- agrega precios en centavos y evita duplicar el mismo artículo

### tests/unit/product-validation.test.ts

[tests/unit/product-validation.test.ts](../../tests/unit/product-validation.test.ts)

- valores del catálogo
- conserva ceros de barcode y exige revisión al editar
- normaliza tildes y convierte mínimos en kilos a gramos enteros

### tests/unit/product-vat.test.ts

[tests/unit/product-vat.test.ts](../../tests/unit/product-vat.test.ts)

- redondeo por alícuota y conservación del total
- pendiente y cero gravado son distintos; se rechazan códigos desconocidos

### tests/unit/promotions.test.ts

[tests/unit/promotions.test.ts](../../tests/unit/promotions.test.ts)

- motor de promociones
- aplica X por Y repetible y deja el excedente disponible
- resuelve la misma prioridad por mayor ahorro y desempata estable
- prorratea un combo con suma exacta entre productos
- aplica un precio especial desde la cantidad indicada

### tests/unit/purchase-controller.test.ts

[tests/unit/purchase-controller.test.ts](../../tests/unit/purchase-controller.test.ts)

- agrega un producto y un nuevo escaneo incrementa la misma línea
- actualiza cantidades y elimina el renglón al llevarlo a cero

### tests/unit/purchase-draft-writer.test.ts

[tests/unit/purchase-draft-writer.test.ts](../../tests/unit/purchase-draft-writer.test.ts)

- serializa el autoguardado y recupera una confirmación sin respuesta
- conserva cambios pendientes cuando el servidor no los recibió

### tests/unit/purchase-pending.test.ts

[tests/unit/purchase-pending.test.ts](../../tests/unit/purchase-pending.test.ts)

- recupera y limpia el último borrador local válido
- ignora contenido local alterado o incompatible

### tests/unit/purchases.test.ts

[tests/unit/purchases.test.ts](../../tests/unit/purchases.test.ts)

- el proveedor requiere solo nombre y agrupa datos opcionales limitados
- el borrador rechaza productos repetidos y cantidades no enteras
- permite preparar un costo pendiente pero no confirmar la compra
- calcula costos exactos por unidad y kilogramo sin floats persistidos
- el hash canónico no depende del orden de propiedades

### tests/unit/quick-payment.test.ts

[tests/unit/quick-payment.test.ts](../../tests/unit/quick-payment.test.ts)

- ofrece efectivo exacto e importes redondos sin duplicados
- no sugiere importes inválidos ni supera el límite monetario

### tests/unit/ranking-options.test.ts

[tests/unit/ranking-options.test.ts](../../tests/unit/ranking-options.test.ts)

- aplica los cinco límites sin mutar los datos y conserva los totales del período
- rechaza límites no previstos y filtros de Top en módulos ajenos

### tests/unit/report-periods.test.ts

[tests/unit/report-periods.test.ts](../../tests/unit/report-periods.test.ts)

- resuelve hoy, semana, mes y rango con un tramo anterior equivalente
- rechaza rangos invertidos o excesivos

### tests/unit/returns.test.ts

[tests/unit/returns.test.ts](../../tests/unit/returns.test.ts)

- prorrateo acumulado de devoluciones
- conserva cada centavo al devolver una línea en varias partes
- funciona igual con gramos y costos históricos
- rechaza cero, excesos y enteros inseguros

### tests/unit/sales-export-preview.test.ts

[tests/unit/sales-export-preview.test.ts](../../tests/unit/sales-export-preview.test.ts)

- vista previa de ventas conserva claves y filtros y comprueba permisos una sola vez

### tests/unit/scan-queue.test.ts

[tests/unit/scan-queue.test.ts](../../tests/unit/scan-queue.test.ts)

- cola preserva orden, repetidos son legítimos y un error no pierde lo que sigue
- cancelar descarta cola y lookup en curso sin agregar después de salir

### tests/unit/session-round-robin.test.ts

[tests/unit/session-round-robin.test.ts](../../tests/unit/session-round-robin.test.ts)

- distribuye turnos entre sesiones sin alterar orden interno ni saltar barreras

### tests/unit/stock-pending.test.ts

[tests/unit/stock-pending.test.ts](../../tests/unit/stock-pending.test.ts)

- conserva payload y clave del registro pendiente y no los reemplaza al reintentar
- no permite enviar un registro si no se pudo conservar su intención

### tests/unit/stock-units.test.ts

[tests/unit/stock-units.test.ts](../../tests/unit/stock-units.test.ts)

- convierte kilos en gramos y distingue desconocido, cero, bajo y negativo
- rechaza merma cero, recepción negativa y fracciones en unidad base

### tests/unit/supplier-accounts.test.ts

[tests/unit/supplier-accounts.test.ts](../../tests/unit/supplier-accounts.test.ts)

- imputación de pagos a proveedores
- aplica primero a la deuda más antigua y permite un pago parcial
- rechaza importe cero y pagos mayores al saldo

### tests/unit/supplier-invoice-contract.test.ts

[tests/unit/supplier-invoice-contract.test.ts](../../tests/unit/supplier-invoice-contract.test.ts)

- el contrato de conciliación exige operación, líneas y cantidades válidas

### tests/unit/supplier-invoice-matching.test.ts

[tests/unit/supplier-invoice-matching.test.ts](../../tests/unit/supplier-invoice-matching.test.ts)

- conciliación de factura y recepción
- admite imputación parcial y devuelve saldos de ambos documentos
- rechaza cantidades inválidas y superiores al saldo de cualquiera
- no concilia productos o proveedores distintos
- rechaza estados incoherentes aun si el importe de la nueva aplicación es pequeño
- normaliza número externo sin perder ceros significativos
- acumula imputaciones de un lote antes de validarlas para evitar sobreconciliación

### tests/unit/supplier-return-recovery.test.ts

[tests/unit/supplier-return-recovery.test.ts](../../tests/unit/supplier-return-recovery.test.ts)

- el recupero parcial conserva pendiente y rechaza resolver más de lo enviado

### tests/unit/supplier-return-selection.test.ts

[tests/unit/supplier-return-selection.test.ts](../../tests/unit/supplier-return-selection.test.ts)

- valida cantidades contra la recepción y conserva gramos para productos por peso
- sólo ofrece una reposición del mismo producto y exige cantidad válida

### tests/unit/transfer-ui-validation.test.ts

[tests/unit/transfer-ui-validation.test.ts](../../tests/unit/transfer-ui-validation.test.ts)

- availability before dispatching a transfer
- blocks a cached balance while changing or rechecking origin
- preserves kg base quantities and rejects invalid, missing and negative stock

### tests/unit/web-client.test.ts

[tests/unit/web-client.test.ts](../../tests/unit/web-client.test.ts)

- descarga productos seleccionados incrementalmente si el navegador permite guardar archivos
- escribe incrementalmente también otros informes si el navegador lo permite
- cancelar guardar no inicia una exportación
- no abre el archivo elegido si la exportación es rechazada por el servidor
- cancela la escritura si se interrumpe la transferencia
- keeps CSRF in memory and sends cookies without retrying writes
- un 401 ilegible invalida la sesión antes de informar el error de respuesta
- subida y descarga fallidas muestran el mismo error útil sin interpretar HTML como datos
- reports an uncertain network result without replaying a sale

### tests/unit/web-config.test.ts

[tests/unit/web-config.test.ts](../../tests/unit/web-config.test.ts)

- defaults to enabled Saturday backups in Buenos Aires retaining two scheduler copies
- supports disabling automatic backups and configuring retention and timezone
- producción exige HTTPS y clave externa; ignora configuración insegura

### tests/unit/weight-calculation.test.ts

[tests/unit/weight-calculation.test.ts](../../tests/unit/weight-calculation.test.ts)

- gramos y kilos explícitos coinciden, sin subgramos ni límites silenciosos

### tests/unit/wholesale-rules.test.ts

[tests/unit/wholesale-rules.test.ts](../../tests/unit/wholesale-rules.test.ts)

- reglas de venta mayorista
- una venta conserva factor y precio por presentación aunque se modifique el catálogo
- convierte presentaciones a unidades base sin permitir desbordes
- prioriza lista vigente y limita la acumulación de promoción
- distribuye cuotas exactamente y rechaza cuotas de cero
- aplica pago por vencimiento y luego deja sin fecha al final

### tests/unit/xlsx-import.test.ts

[tests/unit/xlsx-import.test.ts](../../tests/unit/xlsx-import.test.ts)

- convierte XLSX en proceso aislado conservando identificadores de texto
- rechaza identificadores numéricos que podrían perder ceros
- rechaza fórmulas aunque tengan resultado cacheado
- rechaza contenido que supere el límite descomprimido
- la vista previa identifica el XLSX original, no el CSV convertido

### tests/web-e2e/addon-dependencies.spec.ts

[tests/web-e2e/addon-dependencies.spec.ts](../../tests/web-e2e/addon-dependencies.spec.ts)

- activar entregas prepara dependencias y requiere revisión antes de guardar

### tests/web-e2e/backup-recovery.spec.ts

[tests/web-e2e/backup-recovery.spec.ts](../../tests/web-e2e/backup-recovery.spec.ts)

- una consulta fallida no se presenta como ausencia de copias y permite reintentar
- copia descargada: restaura venta, stock y cierre y revoca todas las sesiones

### tests/web-e2e/business-units.spec.ts

[tests/web-e2e/business-units.spec.ts](../../tests/web-e2e/business-units.spec.ts)

- BiEmpresa opcional: configurar, asignar usuario, cobrar identificado y conservar historial al pausar

### tests/web-e2e/checkout-disabled-orders.spec.ts

[tests/web-e2e/checkout-disabled-orders.spec.ts](../../tests/web-e2e/checkout-disabled-orders.spec.ts)

- Caja no consulta órdenes preparadas cuando el agregado está desactivado

### tests/web-e2e/commercial-navigation.spec.ts

[tests/web-e2e/commercial-navigation.spec.ts](../../tests/web-e2e/commercial-navigation.spec.ts)

- Ventas distingue historial, presupuestos y pedidos en recorridos reales
- una cotización de proveedor conserva el precio al abrir y confirmar el pedido

### tests/web-e2e/commercial-orders.spec.ts

[tests/web-e2e/commercial-orders.spec.ts](../../tests/web-e2e/commercial-orders.spec.ts)

- conserva borradores separados al alternar presupuesto y pedido
- registra y reintegra parcialmente una seña desde la cuenta
- muestra el historial de reintegros de una seña
- la entrega registra saldo aun cuando existe una seña
- crear y aceptar un presupuesto y convertirlo en pedido
- el remito deja saldo y solo el recibo de efectivo mueve la caja
- reserva y entrega de pedido conservan el lote elegido
- ORC reparte su saldo entre pedidos y conserva la referencia
- un solo remito para varios artículos desde la cabecera del pedido

### tests/web-e2e/consultant-access.spec.ts

[tests/web-e2e/consultant-access.spec.ts](../../tests/web-e2e/consultant-access.spec.ts)

- contador abre resultados sin navegación o acciones de modificación

### tests/web-e2e/control-tools.spec.ts

[tests/web-e2e/control-tools.spec.ts](../../tests/web-e2e/control-tools.spec.ts)

- Inicio, vistas, resumen semanal y actividad en escritorio y móvil

### tests/web-e2e/customer-credit-circuit.spec.ts

[tests/web-e2e/customer-credit-circuit.spec.ts](../../tests/web-e2e/customer-credit-circuit.spec.ts)

- fallo de consulta de clientes se muestra como error y se recupera con Reintentar
- cliente: alta, límite, venta a cuenta, cobro parcial y saldo cancelado en celular

### tests/web-e2e/dashboard-navigation.spec.ts

[tests/web-e2e/dashboard-navigation.spec.ts](../../tests/web-e2e/dashboard-navigation.spec.ts)

- el dashboard conserva el mes elegido y permite consultar días con teclado y celular
- Resultados limita la dona a 25, compara meses y conserva negativos fuera del resumen

### tests/web-e2e/delivery-notes.spec.ts

[tests/web-e2e/delivery-notes.spec.ts](../../tests/web-e2e/delivery-notes.spec.ts)

- activa remitos, emite desde una venta, imprime y conserva historial al desactivar

### tests/web-e2e/excel-export.spec.ts

[tests/web-e2e/excel-export.spec.ts](../../tests/web-e2e/excel-export.spec.ts)

- Excel de Perla exporta filas elegidas entre páginas y conserva números y códigos
- Excel: filtros actuales, descarga real y diálogo usable en celular

### tests/web-e2e/expenses.spec.ts

[tests/web-e2e/expenses.spec.ts](../../tests/web-e2e/expenses.spec.ts)

- gasto y pago parcial se muestran en Resultados

### tests/web-e2e/fiscal.spec.ts

[tests/web-e2e/fiscal.spec.ts](../../tests/web-e2e/fiscal.spec.ts)

- prepara una factura y descarga su PDF sin credenciales de ARCA

### tests/web-e2e/frontend-interactions.spec.ts

[tests/web-e2e/frontend-interactions.spec.ts](../../tests/web-e2e/frontend-interactions.spec.ts)

- Alta de productos: escanear no guarda y permite cargar varios sin perder clasificación
- Excel conserva el alcance al abrir y cerrar el ajuste de filtros
- Caja selecciona con teclado, conserva búsqueda en error y devuelve foco
- El alta de categoría y marca conserva el producto y los filtros al volver

### tests/web-e2e/funds.spec.ts

[tests/web-e2e/funds.spec.ts](../../tests/web-e2e/funds.spec.ts)

- reintegra devolución no efectiva desde la cuenta elegida
- vincula un cobro registrado sin duplicar el saldo
- deposita efectivo desde la caja de la sesión sin duplicarlo
- administra fondos y concilia movimientos, y cierra y reabre un período
- consulta fondos y reabre un período después de desactivar las funciones
- Fondos se abre desde Gestión y conserva la consulta histórica al desactivarlo

### tests/web-e2e/help.spec.ts

[tests/web-e2e/help.spec.ts](../../tests/web-e2e/help.spec.ts)

- ayuda del jefe: remitos, órdenes, backups y búsqueda sin resultados en móvil
- vendedor: guía de órdenes accesible con función apagada y administración oculta

### tests/web-e2e/home-menu.spec.ts

[tests/web-e2e/home-menu.spec.ts](../../tests/web-e2e/home-menu.spec.ts)

- Inicio es un menú autorizado, buscable y adaptable

### tests/web-e2e/home-summary.spec.ts

[tests/web-e2e/home-summary.spec.ts](../../tests/web-e2e/home-summary.spec.ts)

- Inicio: resumen útil, pendientes bajo demanda y accesos correctos en escritorio y móvil

### tests/web-e2e/http-benchmark.spec.ts

[tests/web-e2e/http-benchmark.spec.ts](../../tests/web-e2e/http-benchmark.spec.ts)

- línea de referencia HTTP en una instalación aislada

### tests/web-e2e/installments-draft.spec.ts

[tests/web-e2e/installments-draft.spec.ts](../../tests/web-e2e/installments-draft.spec.ts)

- gestiona lista y asignación al cliente conservando presentación
- programar cuotas actualiza la agenda sin duplicar el total
- responsable administra presentaciones sin perder el código ni la revisión

### tests/web-e2e/lazy-results.spec.ts

[tests/web-e2e/lazy-results.spec.ts](../../tests/web-e2e/lazy-results.spec.ts)

- Resultados carga su código al abrirse, no durante el ingreso

### tests/web-e2e/loading-brand.spec.ts

[tests/web-e2e/loading-brand.spec.ts](../../tests/web-e2e/loading-brand.spec.ts)

- marca visible antes de JavaScript y durante la conexión a ${width}px
- carga de Inicio y catálogo; conserva los datos durante una actualización
- una conexión fallida muestra reintento en lugar de una carga perpetua

### tests/web-e2e/login-layout.spec.ts

[tests/web-e2e/login-layout.spec.ts](../../tests/web-e2e/login-layout.spec.ts)

- contraseña editable y botón Mostrar proporcionado a ${width}px

### tests/web-e2e/modules.spec.ts

[tests/web-e2e/modules.spec.ts](../../tests/web-e2e/modules.spec.ts)

- web real: módulos, terminal, venta escaneada y consulta
- web: permisos de vendedor y supervisor

### tests/web-e2e/multi-lot-trace.spec.ts

[tests/web-e2e/multi-lot-trace.spec.ts](../../tests/web-e2e/multi-lot-trace.spec.ts)

- recepción multilot y trazabilidad por lote

### tests/web-e2e/notifications.spec.ts

[tests/web-e2e/notifications.spec.ts](../../tests/web-e2e/notifications.spec.ts)

- web real: avisa stock bajo y compara períodos en celular

### tests/web-e2e/opening-import.spec.ts

[tests/web-e2e/opening-import.spec.ts](../../tests/web-e2e/opening-import.spec.ts)

- perfil B: cadencia independiente de caja durante importación completa
- perfil B: venta durante importación por lotes
- importa más de 500 saldos por HTTP y recupera el resultado sin duplicar
- aplica y revierte un saldo inicial del proveedor
- aplica y revierte un saldo inicial a favor desde la cuenta del cliente
- importa un XLSX conservando el identificador textual
- importa saldos XLSX y conserva el identificador textual
- importa un tercero de forma explícita y el reintento no lo duplica
- importa una apertura vinculada y conserva la idempotencia

### tests/web-e2e/party-import.spec.ts

[tests/web-e2e/party-import.spec.ts](../../tests/web-e2e/party-import.spec.ts)

- importa un tercero con dos roles y un reintento no duplica

### tests/web-e2e/plan-navigation.spec.ts

[tests/web-e2e/plan-navigation.spec.ts](../../tests/web-e2e/plan-navigation.spec.ts)

- el circuito de recepción y la caja se ubican según el plan

### tests/web-e2e/prepared-orders.spec.ts

[tests/web-e2e/prepared-orders.spec.ts](../../tests/web-e2e/prepared-orders.spec.ts)

- especialista prepara sin caja y cajero cobra con remitos internos desactivados; recupera respuesta perdida sin duplicar

### tests/web-e2e/price-list-pages.spec.ts

[tests/web-e2e/price-list-pages.spec.ts](../../tests/web-e2e/price-list-pages.spec.ts)

- conserva bajas seleccionadas en distintas páginas al editar una lista

### tests/web-e2e/promotion-packages.spec.ts

[tests/web-e2e/promotion-packages.spec.ts](../../tests/web-e2e/promotion-packages.spec.ts)

- promoción permite definir precio de paquete independiente y volver a editarlo

### tests/web-e2e/promotions.spec.ts

[tests/web-e2e/promotions.spec.ts](../../tests/web-e2e/promotions.spec.ts)

- web real: crea una promoción responsive y cotiza el ahorro

### tests/web-e2e/purchases.spec.ts

[tests/web-e2e/purchases.spec.ts](../../tests/web-e2e/purchases.spec.ts)

- web real: recibe una compra y conserva su detalle histórico
- ubicaciones carga traslados solo al abrir su pestaña

### tests/web-e2e/qa-edge-circuits.spec.ts

[tests/web-e2e/qa-edge-circuits.spec.ts](../../tests/web-e2e/qa-edge-circuits.spec.ts)

- precio cambiado durante carrito: revisión visible, actualización explícita e histórico intacto
- cobro sin conexión antes de guardar: reintento explícito y doble clic no duplican
- revocación de usuario con sesión abierta: bloquea nuevas operaciones desde su sesión
- stock insuficiente: rechazo conserva carrito y saldo; corregir cantidad permite cobrar
- producto desactivado durante carrito: retirar y reescanear no reutiliza datos activos antiguos

### tests/web-e2e/real-addon-activation.spec.ts

[tests/web-e2e/real-addon-activation.spec.ts](../../tests/web-e2e/real-addon-activation.spec.ts)

- activa los bloques reales desde Plan y agregados y conserva configuración al volver

### tests/web-e2e/real-plans-flow.spec.ts

[tests/web-e2e/real-plans-flow.spec.ts](../../tests/web-e2e/real-plans-flow.spec.ts)

- plan real respeta derechos, permite activar y conserva configuración al recargar

### tests/web-e2e/sales-export-benchmark.spec.ts

[tests/web-e2e/sales-export-benchmark.spec.ts](../../tests/web-e2e/sales-export-benchmark.spec.ts)

- mide Caja durante exportación de ventas con historial grande

### tests/web-e2e/scanner-circuit.spec.ts

[tests/web-e2e/scanner-circuit.spec.ts](../../tests/web-e2e/scanner-circuit.spec.ts)

- lector USB simulado: ráfaga, demoras, errores, foco, borrador y cobro único

### tests/web-e2e/security-circuit.spec.ts

[tests/web-e2e/security-circuit.spec.ts](../../tests/web-e2e/security-circuit.spec.ts)

- web adversarial: XSS, CSRF, permisos, importes manipulados e idempotencia

### tests/web-e2e/settings-query-efficiency.spec.ts

[tests/web-e2e/settings-query-efficiency.spec.ts](../../tests/web-e2e/settings-query-efficiency.spec.ts)

- Configuración consulta terminales y ubicaciones solo al abrir Terminales

### tests/web-e2e/sidebar-groups.spec.ts

[tests/web-e2e/sidebar-groups.spec.ts](../../tests/web-e2e/sidebar-groups.spec.ts)

- finalizar cierre de facturas muestra pendientes antes de confirmar
- finalizar cierre de facturas requiere confirmación y conserva revisión
- el plan ${label} informa el acceso a presupuestos
- el cierre de devoluciones advierte que descarta otros cambios
- Plan y agregados tiene acceso propio y explica las funciones fuera del plan
- plan y navegación se pueden usar al rotar una tablet
- al vencer la sesión oculta inmediatamente los datos mientras consulta el estado
- cambiar de dueño a vendedor no conserva el espacio ni la navegación anterior
- sidebar reorganizado: Inicio directo, categorías cerradas, subopciones y teclado
- Stock agrupa reposición y pedidos sin mezclarlos con la recepción de compras
- módulos opcionales y vendedor sin enlaces de administración; caja no depende de Stock
- subcategorías en móvil: expandir no navega y elegir una tarea cierra el menú

### tests/web-e2e/store-day.spec.ts

[tests/web-e2e/store-day.spec.ts](../../tests/web-e2e/store-day.spec.ts)

- jornada real: dos cajeros, promoción, peso, cobro incierto, devolución y cierres

### tests/web-e2e/stream-download.spec.ts

[tests/web-e2e/stream-download.spec.ts](../../tests/web-e2e/stream-download.spec.ts)

- exporta selección a un archivo escribiendo bloques sin blob

### tests/web-e2e/supplier-invoices-draft.spec.ts

[tests/web-e2e/supplier-invoices-draft.spec.ts](../../tests/web-e2e/supplier-invoices-draft.spec.ts)

- registrar factura muestra saldo y fecha sin duplicarla

### tests/web-e2e/supplier-returns-draft.spec.ts

[tests/web-e2e/supplier-returns-draft.spec.ts](../../tests/web-e2e/supplier-returns-draft.spec.ts)

- recibe mercadería y registra una devolución con saldo a favor
- devuelve un lote bloqueado conservando la cantidad trazada

### tests/web-e2e/tablet-accounts.spec.ts

[tests/web-e2e/tablet-accounts.spec.ts](../../tests/web-e2e/tablet-accounts.spec.ts)

- cobro y pago parcial de cuentas en tablet

### tests/web-e2e/tablet-business-circuits.spec.ts

[tests/web-e2e/tablet-business-circuits.spec.ts](../../tests/web-e2e/tablet-business-circuits.spec.ts)

- se recibe una compra desde una tablet y se conserva al girar
- se registra un pago parcial desde una tablet
- se despacha un traslado desde una tablet

### tests/web-e2e/tablet-checkout.spec.ts

[tests/web-e2e/tablet-checkout.spec.ts](../../tests/web-e2e/tablet-checkout.spec.ts)

- Caja funciona al tocar en tablet y conserva la venta al girar

## Especificaciones y planes de desarrollo

Los estados de tareas son marcas documentales, no evidencia de ejecución actual. Una casilla completa no sustituye pruebas ni lectura del código.

| Especificación | Artefactos disponibles | Tareas marcadas / total |
|---|---|---|
| 001-desktop-core | [specs/001-desktop-core/data-model.md](../../specs/001-desktop-core/data-model.md), [specs/001-desktop-core/plan.md](../../specs/001-desktop-core/plan.md), [specs/001-desktop-core/quickstart.md](../../specs/001-desktop-core/quickstart.md), [specs/001-desktop-core/research.md](../../specs/001-desktop-core/research.md), [specs/001-desktop-core/spec.md](../../specs/001-desktop-core/spec.md), [specs/001-desktop-core/tasks.md](../../specs/001-desktop-core/tasks.md) | 6 / 12 |
| 002-product-catalog | [specs/002-product-catalog/data-model.md](../../specs/002-product-catalog/data-model.md), [specs/002-product-catalog/plan.md](../../specs/002-product-catalog/plan.md), [specs/002-product-catalog/quickstart.md](../../specs/002-product-catalog/quickstart.md), [specs/002-product-catalog/research.md](../../specs/002-product-catalog/research.md), [specs/002-product-catalog/spec.md](../../specs/002-product-catalog/spec.md), [specs/002-product-catalog/tasks.md](../../specs/002-product-catalog/tasks.md) | 7 / 12 |
| 003-stock-ledger | [specs/003-stock-ledger/data-model.md](../../specs/003-stock-ledger/data-model.md), [specs/003-stock-ledger/plan.md](../../specs/003-stock-ledger/plan.md), [specs/003-stock-ledger/quickstart.md](../../specs/003-stock-ledger/quickstart.md), [specs/003-stock-ledger/research.md](../../specs/003-stock-ledger/research.md), [specs/003-stock-ledger/spec.md](../../specs/003-stock-ledger/spec.md), [specs/003-stock-ledger/tasks.md](../../specs/003-stock-ledger/tasks.md) | 11 / 12 |
| 004-checkout-scanner | [specs/004-checkout-scanner/data-model.md](../../specs/004-checkout-scanner/data-model.md), [specs/004-checkout-scanner/plan.md](../../specs/004-checkout-scanner/plan.md), [specs/004-checkout-scanner/quickstart.md](../../specs/004-checkout-scanner/quickstart.md), [specs/004-checkout-scanner/research.md](../../specs/004-checkout-scanner/research.md), [specs/004-checkout-scanner/spec.md](../../specs/004-checkout-scanner/spec.md), [specs/004-checkout-scanner/tasks.md](../../specs/004-checkout-scanner/tasks.md) | 6 / 12 |
| 005-weighted-products | [specs/005-weighted-products/data-model.md](../../specs/005-weighted-products/data-model.md), [specs/005-weighted-products/plan.md](../../specs/005-weighted-products/plan.md), [specs/005-weighted-products/quickstart.md](../../specs/005-weighted-products/quickstart.md), [specs/005-weighted-products/research.md](../../specs/005-weighted-products/research.md), [specs/005-weighted-products/spec.md](../../specs/005-weighted-products/spec.md), [specs/005-weighted-products/tasks.md](../../specs/005-weighted-products/tasks.md) | 5 / 12 |
| 006-sales-payments-history | [specs/006-sales-payments-history/data-model.md](../../specs/006-sales-payments-history/data-model.md), [specs/006-sales-payments-history/plan.md](../../specs/006-sales-payments-history/plan.md), [specs/006-sales-payments-history/quickstart.md](../../specs/006-sales-payments-history/quickstart.md), [specs/006-sales-payments-history/research.md](../../specs/006-sales-payments-history/research.md), [specs/006-sales-payments-history/spec.md](../../specs/006-sales-payments-history/spec.md), [specs/006-sales-payments-history/tasks.md](../../specs/006-sales-payments-history/tasks.md) | 8 / 12 |
| 007-monthly-dashboard | [specs/007-monthly-dashboard/data-model.md](../../specs/007-monthly-dashboard/data-model.md), [specs/007-monthly-dashboard/plan.md](../../specs/007-monthly-dashboard/plan.md), [specs/007-monthly-dashboard/quickstart.md](../../specs/007-monthly-dashboard/quickstart.md), [specs/007-monthly-dashboard/research.md](../../specs/007-monthly-dashboard/research.md), [specs/007-monthly-dashboard/spec.md](../../specs/007-monthly-dashboard/spec.md), [specs/007-monthly-dashboard/tasks.md](../../specs/007-monthly-dashboard/tasks.md) | 11 / 12 |
| 008-backup-installation | [specs/008-backup-installation/data-model.md](../../specs/008-backup-installation/data-model.md), [specs/008-backup-installation/plan.md](../../specs/008-backup-installation/plan.md), [specs/008-backup-installation/quickstart.md](../../specs/008-backup-installation/quickstart.md), [specs/008-backup-installation/research.md](../../specs/008-backup-installation/research.md), [specs/008-backup-installation/spec.md](../../specs/008-backup-installation/spec.md), [specs/008-backup-installation/tasks.md](../../specs/008-backup-installation/tasks.md) | 0 / 12 |
| 009-users-roles | [specs/009-users-roles/data-model.md](../../specs/009-users-roles/data-model.md), [specs/009-users-roles/plan.md](../../specs/009-users-roles/plan.md), [specs/009-users-roles/quickstart.md](../../specs/009-users-roles/quickstart.md), [specs/009-users-roles/research.md](../../specs/009-users-roles/research.md), [specs/009-users-roles/spec.md](../../specs/009-users-roles/spec.md), [specs/009-users-roles/tasks.md](../../specs/009-users-roles/tasks.md) | 9 / 9 |
| 010-web-api-security | [specs/010-web-api-security/data-model.md](../../specs/010-web-api-security/data-model.md), [specs/010-web-api-security/plan.md](../../specs/010-web-api-security/plan.md), [specs/010-web-api-security/quickstart.md](../../specs/010-web-api-security/quickstart.md), [specs/010-web-api-security/research.md](../../specs/010-web-api-security/research.md), [specs/010-web-api-security/spec.md](../../specs/010-web-api-security/spec.md), [specs/010-web-api-security/tasks.md](../../specs/010-web-api-security/tasks.md) | 5 / 5 |
| 011-web-backup-recovery | [specs/011-web-backup-recovery/data-model.md](../../specs/011-web-backup-recovery/data-model.md), [specs/011-web-backup-recovery/plan.md](../../specs/011-web-backup-recovery/plan.md), [specs/011-web-backup-recovery/quickstart.md](../../specs/011-web-backup-recovery/quickstart.md), [specs/011-web-backup-recovery/research.md](../../specs/011-web-backup-recovery/research.md), [specs/011-web-backup-recovery/spec.md](../../specs/011-web-backup-recovery/spec.md), [specs/011-web-backup-recovery/tasks.md](../../specs/011-web-backup-recovery/tasks.md) | 5 / 5 |
| 012-web-business-operations | [specs/012-web-business-operations/data-model.md](../../specs/012-web-business-operations/data-model.md), [specs/012-web-business-operations/plan.md](../../specs/012-web-business-operations/plan.md), [specs/012-web-business-operations/quickstart.md](../../specs/012-web-business-operations/quickstart.md), [specs/012-web-business-operations/research.md](../../specs/012-web-business-operations/research.md), [specs/012-web-business-operations/spec.md](../../specs/012-web-business-operations/spec.md), [specs/012-web-business-operations/tasks.md](../../specs/012-web-business-operations/tasks.md) | 6 / 6 |
| 013-web-frontend | [specs/013-web-frontend/data-model.md](../../specs/013-web-frontend/data-model.md), [specs/013-web-frontend/plan.md](../../specs/013-web-frontend/plan.md), [specs/013-web-frontend/quickstart.md](../../specs/013-web-frontend/quickstart.md), [specs/013-web-frontend/research.md](../../specs/013-web-frontend/research.md), [specs/013-web-frontend/spec.md](../../specs/013-web-frontend/spec.md), [specs/013-web-frontend/tasks.md](../../specs/013-web-frontend/tasks.md) | 13 / 13 |
| 014-business-modules | [specs/014-business-modules/spec.md](../../specs/014-business-modules/spec.md), [specs/014-business-modules/tasks.md](../../specs/014-business-modules/tasks.md) | 6 / 6 |
| 015-suppliers-purchases | [specs/015-suppliers-purchases/data-model.md](../../specs/015-suppliers-purchases/data-model.md), [specs/015-suppliers-purchases/plan.md](../../specs/015-suppliers-purchases/plan.md), [specs/015-suppliers-purchases/quickstart.md](../../specs/015-suppliers-purchases/quickstart.md), [specs/015-suppliers-purchases/research.md](../../specs/015-suppliers-purchases/research.md), [specs/015-suppliers-purchases/spec.md](../../specs/015-suppliers-purchases/spec.md), [specs/015-suppliers-purchases/tasks.md](../../specs/015-suppliers-purchases/tasks.md) | 47 / 47 |
| 016-costs-profitability | [specs/016-costs-profitability/data-model.md](../../specs/016-costs-profitability/data-model.md), [specs/016-costs-profitability/plan.md](../../specs/016-costs-profitability/plan.md), [specs/016-costs-profitability/quickstart.md](../../specs/016-costs-profitability/quickstart.md), [specs/016-costs-profitability/spec.md](../../specs/016-costs-profitability/spec.md), [specs/016-costs-profitability/tasks.md](../../specs/016-costs-profitability/tasks.md) | 10 / 10 |
| 017-stock-lots-returns | [specs/017-stock-lots-returns/data-model.md](../../specs/017-stock-lots-returns/data-model.md), [specs/017-stock-lots-returns/plan.md](../../specs/017-stock-lots-returns/plan.md), [specs/017-stock-lots-returns/spec.md](../../specs/017-stock-lots-returns/spec.md), [specs/017-stock-lots-returns/tasks.md](../../specs/017-stock-lots-returns/tasks.md) | 12 / 12 |
| 018-prices-promotions | [specs/018-prices-promotions/data-model.md](../../specs/018-prices-promotions/data-model.md), [specs/018-prices-promotions/plan.md](../../specs/018-prices-promotions/plan.md), [specs/018-prices-promotions/quickstart.md](../../specs/018-prices-promotions/quickstart.md), [specs/018-prices-promotions/spec.md](../../specs/018-prices-promotions/spec.md), [specs/018-prices-promotions/tasks.md](../../specs/018-prices-promotions/tasks.md) | 9 / 9 |
| 019-notifications-comparisons | [specs/019-notifications-comparisons/data-model.md](../../specs/019-notifications-comparisons/data-model.md), [specs/019-notifications-comparisons/plan.md](../../specs/019-notifications-comparisons/plan.md), [specs/019-notifications-comparisons/quickstart.md](../../specs/019-notifications-comparisons/quickstart.md), [specs/019-notifications-comparisons/spec.md](../../specs/019-notifications-comparisons/spec.md), [specs/019-notifications-comparisons/tasks.md](../../specs/019-notifications-comparisons/tasks.md) | 8 / 8 |
| 020-supplier-accounts | [specs/020-supplier-accounts/data-model.md](../../specs/020-supplier-accounts/data-model.md), [specs/020-supplier-accounts/plan.md](../../specs/020-supplier-accounts/plan.md), [specs/020-supplier-accounts/quickstart.md](../../specs/020-supplier-accounts/quickstart.md), [specs/020-supplier-accounts/spec.md](../../specs/020-supplier-accounts/spec.md), [specs/020-supplier-accounts/tasks.md](../../specs/020-supplier-accounts/tasks.md) | 8 / 8 |
| 021-customers-credit | [specs/021-customers-credit/data-model.md](../../specs/021-customers-credit/data-model.md), [specs/021-customers-credit/plan.md](../../specs/021-customers-credit/plan.md), [specs/021-customers-credit/quickstart.md](../../specs/021-customers-credit/quickstart.md), [specs/021-customers-credit/spec.md](../../specs/021-customers-credit/spec.md), [specs/021-customers-credit/tasks.md](../../specs/021-customers-credit/tasks.md) | 7 / 7 |
| 022-locations-transfers | [specs/022-locations-transfers/data-model.md](../../specs/022-locations-transfers/data-model.md), [specs/022-locations-transfers/plan.md](../../specs/022-locations-transfers/plan.md), [specs/022-locations-transfers/quickstart.md](../../specs/022-locations-transfers/quickstart.md), [specs/022-locations-transfers/spec.md](../../specs/022-locations-transfers/spec.md), [specs/022-locations-transfers/tasks.md](../../specs/022-locations-transfers/tasks.md) | 6 / 6 |
| 023-consolidation-scale | [specs/023-consolidation-scale/plan.md](../../specs/023-consolidation-scale/plan.md), [specs/023-consolidation-scale/quickstart.md](../../specs/023-consolidation-scale/quickstart.md), [specs/023-consolidation-scale/spec.md](../../specs/023-consolidation-scale/spec.md), [specs/023-consolidation-scale/tasks.md](../../specs/023-consolidation-scale/tasks.md) | 6 / 6 |
| 024-dashboard-navigation | [specs/024-dashboard-navigation/plan.md](../../specs/024-dashboard-navigation/plan.md), [specs/024-dashboard-navigation/spec.md](../../specs/024-dashboard-navigation/spec.md), [specs/024-dashboard-navigation/tasks.md](../../specs/024-dashboard-navigation/tasks.md) | 8 / 8 |
| 025-store-day-dashboard-motion | [specs/025-store-day-dashboard-motion/plan.md](../../specs/025-store-day-dashboard-motion/plan.md), [specs/025-store-day-dashboard-motion/spec.md](../../specs/025-store-day-dashboard-motion/spec.md), [specs/025-store-day-dashboard-motion/tasks.md](../../specs/025-store-day-dashboard-motion/tasks.md) | 9 / 9 |
| 026-web-circuits-security | [specs/026-web-circuits-security/plan.md](../../specs/026-web-circuits-security/plan.md), [specs/026-web-circuits-security/spec.md](../../specs/026-web-circuits-security/spec.md), [specs/026-web-circuits-security/tasks.md](../../specs/026-web-circuits-security/tasks.md) | 12 / 12 |
| 027-control-home-saved-views | [specs/027-control-home-saved-views/plan.md](../../specs/027-control-home-saved-views/plan.md), [specs/027-control-home-saved-views/spec.md](../../specs/027-control-home-saved-views/spec.md), [specs/027-control-home-saved-views/tasks.md](../../specs/027-control-home-saved-views/tasks.md) | 5 / 6 |
| 028-replenishment-orders | [specs/028-replenishment-orders/plan.md](../../specs/028-replenishment-orders/plan.md), [specs/028-replenishment-orders/spec.md](../../specs/028-replenishment-orders/spec.md), [specs/028-replenishment-orders/tasks.md](../../specs/028-replenishment-orders/tasks.md) | 5 / 6 |
| 029-merchandise-price-review | [specs/029-merchandise-price-review/plan.md](../../specs/029-merchandise-price-review/plan.md), [specs/029-merchandise-price-review/spec.md](../../specs/029-merchandise-price-review/spec.md), [specs/029-merchandise-price-review/tasks.md](../../specs/029-merchandise-price-review/tasks.md) | 6 / 6 |
| 030-guided-stock-cash-controls | [specs/030-guided-stock-cash-controls/plan.md](../../specs/030-guided-stock-cash-controls/plan.md), [specs/030-guided-stock-cash-controls/spec.md](../../specs/030-guided-stock-cash-controls/spec.md), [specs/030-guided-stock-cash-controls/tasks.md](../../specs/030-guided-stock-cash-controls/tasks.md) | 6 / 6 |
| 031-collections-payment-agenda | [specs/031-collections-payment-agenda/plan.md](../../specs/031-collections-payment-agenda/plan.md), [specs/031-collections-payment-agenda/spec.md](../../specs/031-collections-payment-agenda/spec.md), [specs/031-collections-payment-agenda/tasks.md](../../specs/031-collections-payment-agenda/tasks.md) | 6 / 6 |
| 032-weekly-summary-audit | [specs/032-weekly-summary-audit/plan.md](../../specs/032-weekly-summary-audit/plan.md), [specs/032-weekly-summary-audit/spec.md](../../specs/032-weekly-summary-audit/spec.md), [specs/032-weekly-summary-audit/tasks.md](../../specs/032-weekly-summary-audit/tasks.md) | 4 / 6 |
| 033-frontend-consistency | [specs/033-frontend-consistency/plan.md](../../specs/033-frontend-consistency/plan.md), [specs/033-frontend-consistency/spec.md](../../specs/033-frontend-consistency/spec.md), [specs/033-frontend-consistency/tasks.md](../../specs/033-frontend-consistency/tasks.md) | 15 / 20 |
| 034-modular-commerce | [specs/034-modular-commerce/data-model.md](../../specs/034-modular-commerce/data-model.md), [specs/034-modular-commerce/plan.md](../../specs/034-modular-commerce/plan.md), [specs/034-modular-commerce/quickstart.md](../../specs/034-modular-commerce/quickstart.md), [specs/034-modular-commerce/research.md](../../specs/034-modular-commerce/research.md), [specs/034-modular-commerce/spec.md](../../specs/034-modular-commerce/spec.md) | — |
