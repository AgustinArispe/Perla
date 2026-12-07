# Índice SQL

[Índice técnico](README.md) · Referencia generada · SQLite 64

[Alcance de la búsqueda](datos.md)

## Por servicio

- [accounts](sql-accounts.md) · 74 llamadas
- [application](sql-application.md) · 33 llamadas
- [auth](sql-auth.md) · 41 llamadas
- [business-units](sql-business-units.md) · 4 llamadas
- [commercial-orders](sql-commercial-orders.md) · 90 llamadas
- [control](sql-control.md) · 150 llamadas
- [costs](sql-costs.md) · 9 llamadas
- [customers](sql-customers.md) · 47 llamadas
- [db](sql-db.md) · 4 llamadas
- [delivery-notes](sql-delivery-notes.md) · 31 llamadas
- [drafts](sql-drafts.md) · 3 llamadas
- [expenses](sql-expenses.md) · 26 llamadas
- [features](sql-features.md) · 33 llamadas
- [funds](sql-funds.md) · 52 llamadas
- [imports](sql-imports.md) · 40 llamadas
- [index](sql-index.md) · 2 llamadas
- [locations](sql-locations.md) · 45 llamadas
- [lots](sql-lots.md) · 46 llamadas
- [notifications](sql-notifications.md) · 6 llamadas
- [operations](sql-operations.md) · 35 llamadas
- [plans](sql-plans.md) · 4 llamadas
- [prepared-orders](sql-prepared-orders.md) · 14 llamadas
- [pricing](sql-pricing.md) · 26 llamadas
- [products](sql-products.md) · 40 llamadas
- [promotions](sql-promotions.md) · 7 llamadas
- [purchases](sql-purchases.md) · 34 llamadas
- [receipts](sql-receipts.md) · 5 llamadas
- [reports](sql-reports.md) · 5 llamadas
- [returns](sql-returns.md) · 18 llamadas
- [sales](sql-sales.md) · 38 llamadas
- [server](sql-server.md) · 70 llamadas
- [stock](sql-stock.md) · 17 llamadas
- [supplier-accounts](sql-supplier-accounts.md) · 49 llamadas
- [supplier-invoices](sql-supplier-invoices.md) · 60 llamadas
- [supplier-returns](sql-supplier-returns.md) · 81 llamadas

## Por tabla o vista

### account_credits

- Modifica [worker/customers/service.ts:339](sql-customers.md#src-worker-customers-service-ts-12588)
- Lee [worker/features/service.ts:936](sql-features.md#src-worker-features-service-ts-37260)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:280](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-11505)
- Modifica [worker/supplier-accounts/service.ts:197](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-7954)

### account_payment_allocations

- Lee [worker/accounts/advances.ts:71](sql-accounts.md#src-worker-accounts-advances-ts-2591)
- Lee [worker/accounts/advances.ts:84](sql-accounts.md#src-worker-accounts-advances-ts-3188)
- Lee [worker/accounts/advances.ts:117](sql-accounts.md#src-worker-accounts-advances-ts-4459)
- Modifica [worker/accounts/advances.ts:237](sql-accounts.md#src-worker-accounts-advances-ts-10583)
- Lee [worker/accounts/advances.ts:290](sql-accounts.md#src-worker-accounts-advances-ts-13019)
- Lee [worker/accounts/advances.ts:299](sql-accounts.md#src-worker-accounts-advances-ts-13540)
- Modifica [worker/accounts/advances.ts:323](sql-accounts.md#src-worker-accounts-advances-ts-14897)
- Lee [worker/accounts/advances.ts:419](sql-accounts.md#src-worker-accounts-advances-ts-18689)
- Lee [worker/accounts/installments.ts:259](sql-accounts.md#src-worker-accounts-installments-ts-11483)
- Lee [worker/accounts/installments.ts:333](sql-accounts.md#src-worker-accounts-installments-ts-14666)
- Lee [worker/application.ts:449](sql-application.md#src-worker-application-ts-17378)
- Modifica [worker/customers/service.ts:494](sql-customers.md#src-worker-customers-service-ts-19209)
- Lee [worker/expenses/service.ts:73](sql-expenses.md#src-worker-expenses-service-ts-3235)
- Lee [worker/expenses/service.ts:111](sql-expenses.md#src-worker-expenses-service-ts-4886)
- Lee [worker/expenses/service.ts:355](sql-expenses.md#src-worker-expenses-service-ts-14945)
- Modifica [worker/expenses/service.ts:411](sql-expenses.md#src-worker-expenses-service-ts-17306)
- Lee [worker/features/service.ts:364](sql-features.md#src-worker-features-service-ts-13504)
- Lee [worker/funds/service.ts:32](sql-funds.md#src-worker-funds-service-ts-1188)
- Lee [worker/funds/service.ts:117](sql-funds.md#src-worker-funds-service-ts-4484)
- Lee [worker/funds/service.ts:292](sql-funds.md#src-worker-funds-service-ts-12297)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:180](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-7783)
- Modifica [worker/supplier-accounts/service.ts:128](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-5327)

### account_payments

- Lee [server/excel.ts:105](sql-server.md#src-server-excel-ts-2883)
- Lee [server/excel.ts:131](sql-server.md#src-server-excel-ts-3936)
- Lee [worker/accounts/advances.ts:35](sql-accounts.md#src-worker-accounts-advances-ts-1198)
- Lee [worker/accounts/advances.ts:40](sql-accounts.md#src-worker-accounts-advances-ts-1432)
- Lee [worker/accounts/advances.ts:66](sql-accounts.md#src-worker-accounts-advances-ts-2357)
- Lee [worker/accounts/advances.ts:84](sql-accounts.md#src-worker-accounts-advances-ts-3188)
- Lee [worker/accounts/advances.ts:117](sql-accounts.md#src-worker-accounts-advances-ts-4459)
- Lee [worker/accounts/advances.ts:134](sql-accounts.md#src-worker-accounts-advances-ts-5672)
- Lee [worker/accounts/advances.ts:146](sql-accounts.md#src-worker-accounts-advances-ts-6341)
- Modifica [worker/accounts/advances.ts:168](sql-accounts.md#src-worker-accounts-advances-ts-7384)
- Lee [worker/accounts/advances.ts:216](sql-accounts.md#src-worker-accounts-advances-ts-9303)
- Lee [worker/accounts/advances.ts:299](sql-accounts.md#src-worker-accounts-advances-ts-13540)
- Lee [worker/accounts/advances.ts:350](sql-accounts.md#src-worker-accounts-advances-ts-16055)
- Modifica [worker/accounts/advances.ts:389](sql-accounts.md#src-worker-accounts-advances-ts-17717)
- Lee [worker/accounts/advances.ts:419](sql-accounts.md#src-worker-accounts-advances-ts-18689)
- Lee [worker/accounts/installments.ts:259](sql-accounts.md#src-worker-accounts-installments-ts-11483)
- Lee [worker/application.ts:438](sql-application.md#src-worker-application-ts-16899)
- Lee [worker/application.ts:449](sql-application.md#src-worker-application-ts-17378)
- Modifica [worker/customers/service.ts:468](sql-customers.md#src-worker-customers-service-ts-18307)
- Modifica [worker/customers/service.ts:542](sql-customers.md#src-worker-customers-service-ts-21284)
- Lee [worker/expenses/service.ts:73](sql-expenses.md#src-worker-expenses-service-ts-3235)
- Lee [worker/expenses/service.ts:104](sql-expenses.md#src-worker-expenses-service-ts-4447)
- Lee [worker/expenses/service.ts:111](sql-expenses.md#src-worker-expenses-service-ts-4886)
- Lee [worker/expenses/service.ts:132](sql-expenses.md#src-worker-expenses-service-ts-5844)
- Modifica [worker/expenses/service.ts:186](sql-expenses.md#src-worker-expenses-service-ts-8255)
- Lee [worker/expenses/service.ts:347](sql-expenses.md#src-worker-expenses-service-ts-14617)
- Modifica [worker/expenses/service.ts:393](sql-expenses.md#src-worker-expenses-service-ts-16646)
- Lee [worker/features/service.ts:364](sql-features.md#src-worker-features-service-ts-13504)
- Lee [worker/funds/service.ts:32](sql-funds.md#src-worker-funds-service-ts-1188)
- Lee [worker/funds/service.ts:96](sql-funds.md#src-worker-funds-service-ts-3497)
- Lee [worker/funds/service.ts:109](sql-funds.md#src-worker-funds-service-ts-4168)
- Lee [worker/funds/service.ts:292](sql-funds.md#src-worker-funds-service-ts-12297)
- Lee [worker/imports/opening-accounts.ts:375](sql-imports.md#src-worker-imports-opening-accounts-ts-15853)
- Modifica [worker/imports/opening-accounts.ts:392](sql-imports.md#src-worker-imports-opening-accounts-ts-16612)
- Modifica [worker/imports/opening-accounts.ts:446](sql-imports.md#src-worker-imports-opening-accounts-ts-18672)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:162](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-7129)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:243](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-10247)
- Modifica [worker/supplier-accounts/service.ts:110](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-4673)
- Modifica [worker/supplier-accounts/service.ts:160](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-6661)

### app_settings

- Lee [worker/accounts/period-locks.ts:18](sql-accounts.md#src-worker-accounts-period-locks-ts-677)
- Modifica [worker/accounts/period-locks.ts:92](sql-accounts.md#src-worker-accounts-period-locks-ts-3624)
- Lee [worker/expenses/service.ts:32](sql-expenses.md#src-worker-expenses-service-ts-1231)
- Modifica [worker/expenses/service.ts:61](sql-expenses.md#src-worker-expenses-service-ts-2662)

### audit_actions

- Lee [worker/control/commercial.ts:204](sql-control.md#src-worker-control-commercial-ts-6968)

### audit_events

- Modifica [worker/accounts/period-locks.ts:73](sql-accounts.md#src-worker-accounts-period-locks-ts-2950)
- Modifica [worker/auth/audit.ts:11](sql-auth.md#src-worker-auth-audit-ts-346)
- Modifica [worker/commercial-orders/reservations.ts:96](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-4235)
- Modifica [worker/commercial-orders/service.ts:451](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-19763)
- Modifica [worker/commercial-orders/service.ts:497](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-21673)
- Modifica [worker/control/commercial.ts:66](sql-control.md#src-worker-control-commercial-ts-2388)
- Lee [worker/control/operations.ts:137](sql-control.md#src-worker-control-operations-ts-5397)
- Lee [worker/control/operations.ts:143](sql-control.md#src-worker-control-operations-ts-5842)
- Modifica [worker/control/operations.ts:707](sql-control.md#src-worker-control-operations-ts-29182)
- Modifica [worker/control/operations.ts:863](sql-control.md#src-worker-control-operations-ts-37009)
- Modifica [worker/control/operations.ts:886](sql-control.md#src-worker-control-operations-ts-37994)
- Modifica [worker/funds/service.ts:496](sql-funds.md#src-worker-funds-service-ts-20789)
- Modifica [worker/funds/service.ts:532](sql-funds.md#src-worker-funds-service-ts-22537)
- Modifica [worker/imports/opening-accounts.ts:284](sql-imports.md#src-worker-imports-opening-accounts-ts-12269)
- Modifica [worker/supplier-invoices/service.ts:94](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-4073)
- Lee [worker/supplier-invoices/service.ts:117](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-4896)
- Modifica [worker/supplier-invoices/service.ts:406](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-17585)
- Modifica [worker/supplier-invoices/service.ts:515](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-21903)
- Modifica [worker/supplier-invoices/service.ts:590](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-25204)
- Lee [worker/supplier-invoices/service.ts:648](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-27667)
- Modifica [worker/supplier-invoices/service.ts:849](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-36247)
- Modifica [worker/supplier-invoices/service.ts:931](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-39357)
- Modifica [worker/supplier-invoices/service.ts:1074](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-45288)

### auth_attempts

- Modifica [server/backups/service.ts:515](sql-server.md#src-server-backups-service-ts-19343)
- Modifica [server/backups/service.ts:593](sql-server.md#src-server-backups-service-ts-22173)
- Modifica [server/cli.ts:125](sql-server.md#src-server-cli-ts-5171)
- Modifica [worker/auth/service.ts:168](sql-auth.md#src-worker-auth-service-ts-6416)
- Lee [worker/auth/service.ts:171](sql-auth.md#src-worker-auth-service-ts-6553)
- Lee [worker/auth/service.ts:181](sql-auth.md#src-worker-auth-service-ts-7006)
- Modifica [worker/auth/service.ts:195](sql-auth.md#src-worker-auth-service-ts-7751)
- Modifica [worker/auth/service.ts:204](sql-auth.md#src-worker-auth-service-ts-8206)
- Modifica [worker/auth/service.ts:230](sql-auth.md#src-worker-auth-service-ts-9304)

### auth_sessions

- Modifica [server/backups/service.ts:515](sql-server.md#src-server-backups-service-ts-19343)
- Modifica [server/backups/service.ts:593](sql-server.md#src-server-backups-service-ts-22173)
- Modifica [server/cli.ts:124](sql-server.md#src-server-cli-ts-5100)
- Modifica [server/cli.ts:174](sql-server.md#src-server-cli-ts-7065)
- Lee [server/runtime.ts:191](sql-server.md#src-server-runtime-ts-4640)
- Lee [server/runtime.ts:272](sql-server.md#src-server-runtime-ts-7206)
- Modifica [server/runtime.ts:433](sql-server.md#src-server-runtime-ts-12554)
- Lee [worker/auth/service.ts:79](sql-auth.md#src-worker-auth-service-ts-3062)
- Modifica [worker/auth/service.ts:92](sql-auth.md#src-worker-auth-service-ts-3542)
- Modifica [worker/auth/service.ts:97](sql-auth.md#src-worker-auth-service-ts-3829)
- Modifica [worker/auth/service.ts:101](sql-auth.md#src-worker-auth-service-ts-4048)
- Modifica [worker/auth/service.ts:114](sql-auth.md#src-worker-auth-service-ts-4539)
- Modifica [worker/auth/service.ts:116](sql-auth.md#src-worker-auth-service-ts-4676)
- Modifica [worker/auth/service.ts:117](sql-auth.md#src-worker-auth-service-ts-4765)
- Modifica [worker/auth/service.ts:212](sql-auth.md#src-worker-auth-service-ts-8508)
- Modifica [worker/auth/service.ts:317](sql-auth.md#src-worker-auth-service-ts-13205)
- Modifica [worker/auth/service.ts:369](sql-auth.md#src-worker-auth-service-ts-15530)

### barcode_sequences

- Lee [worker/products/repository.ts:157](sql-products.md#src-worker-products-repository-ts-4818)
- Modifica [worker/products/repository.ts:161](sql-products.md#src-worker-products-repository-ts-5065)

### business_features

- Lee [server/runtime.ts:155](sql-server.md#src-server-runtime-ts-3799)
- Lee [worker/application.ts:734](sql-application.md#src-worker-application-ts-30550)
- Lee [worker/control/commercial.ts:173](sql-control.md#src-worker-control-commercial-ts-5845)
- Lee [worker/control/commercial.ts:195](sql-control.md#src-worker-control-commercial-ts-6619)
- Lee [worker/control/commercial.ts:406](sql-control.md#src-worker-control-commercial-ts-14096)
- Lee [worker/control/commercial.ts:463](sql-control.md#src-worker-control-commercial-ts-17243)
- Lee [worker/control/operations.ts:67](sql-control.md#src-worker-control-operations-ts-2608)
- Lee [worker/control/operations.ts:98](sql-control.md#src-worker-control-operations-ts-3916)
- Lee [worker/control/operations.ts:182](sql-control.md#src-worker-control-operations-ts-7766)
- Lee [worker/control/operations.ts:484](sql-control.md#src-worker-control-operations-ts-19316)
- Lee [worker/control/service.ts:31](sql-control.md#src-worker-control-service-ts-1603)
- Lee [worker/control/service.ts:55](sql-control.md#src-worker-control-service-ts-2459)
- Lee [worker/control/service.ts:168](sql-control.md#src-worker-control-service-ts-6863)
- Lee [worker/control/service.ts:220](sql-control.md#src-worker-control-service-ts-8798)
- Lee [worker/features/service.ts:492](sql-features.md#src-worker-features-service-ts-17936)
- Modifica [worker/features/service.ts:1104](sql-features.md#src-worker-features-service-ts-45220)
- Lee [worker/funds/link-account-payment.ts:15](sql-funds.md#src-worker-funds-link-account-payment-ts-530)
- Lee [worker/funds/link-sale-payment.ts:18](sql-funds.md#src-worker-funds-link-sale-payment-ts-684)
- Lee [worker/plans/service.ts:84](sql-plans.md#src-worker-plans-service-ts-3110)
- Lee [worker/purchases/service.ts:198](sql-purchases.md#src-worker-purchases-service-ts-7502)
- Lee [worker/returns/service.ts:272](sql-returns.md#src-worker-returns-service-ts-11595)
- Lee [worker/sales/service.ts:203](sql-sales.md#src-worker-sales-service-ts-8823)
- Lee [worker/sales/service.ts:244](sql-sales.md#src-worker-sales-service-ts-10295)
- Lee [worker/supplier-invoices/service.ts:982](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-41378)

### business_settings

- Lee [server/product-export-snapshot.ts:26](sql-server.md#src-server-product-export-snapshot-ts-772)
- Lee [server/runtime.ts:412](sql-server.md#src-server-runtime-ts-11780)
- Lee [server/sales-export-snapshot.ts:30](sql-server.md#src-server-sales-export-snapshot-ts-799)
- Modifica [worker/control/commercial.ts:633](sql-control.md#src-worker-control-commercial-ts-23984)
- Lee [worker/delivery-notes/service.ts:357](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-16112)
- Lee [worker/features/service.ts:488](sql-features.md#src-worker-features-service-ts-17762)
- Modifica [worker/features/service.ts:1156](sql-features.md#src-worker-features-service-ts-47719)
- Modifica [worker/operations/service.ts:44](sql-operations.md#src-worker-operations-service-ts-2148)
- Lee [worker/operations/service.ts:145](sql-operations.md#src-worker-operations-service-ts-6450)
- Lee [worker/receipts/service.ts:53](sql-receipts.md#src-worker-receipts-service-ts-1584)

### business_units

- Lee [worker/auth/service.ts:244](sql-auth.md#src-worker-auth-service-ts-9834)
- Lee [worker/business-units/service.ts:18](sql-business-units.md#src-worker-business-units-service-ts-569)
- Modifica [worker/business-units/service.ts:63](sql-business-units.md#src-worker-business-units-service-ts-2509)

### checkout_drafts

- Lee [server/backups/service.ts:550](sql-server.md#src-server-backups-service-ts-20584)
- Lee [worker/drafts.ts:9](sql-drafts.md#src-worker-drafts-ts-382)
- Lee [worker/operations/cash.ts:177](sql-operations.md#src-worker-operations-cash-ts-6994)

### collection_numbers

- Lee [worker/customers/service.ts:687](sql-customers.md#src-worker-customers-service-ts-28015)

### commercial_allocations

- Lee [worker/commercial-orders/queries.ts:30](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-1461)
- Lee [worker/commercial-orders/service.ts:348](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-15127)

### commercial_documents

- Lee [worker/application.ts:511](sql-application.md#src-worker-application-ts-20092)
- Lee [worker/application.ts:606](sql-application.md#src-worker-application-ts-23942)
- Lee [worker/commercial-orders/delivery.ts:59](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-2732)
- Modifica [worker/commercial-orders/delivery.ts:76](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-3738)
- Modifica [worker/commercial-orders/delivery.ts:228](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-10542)
- Lee [worker/commercial-orders/queries.ts:21](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-791)
- Lee [worker/commercial-orders/queries.ts:49](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-3050)
- Lee [worker/commercial-orders/queries.ts:92](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-5677)
- Lee [worker/commercial-orders/reservations.ts:82](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-3441)
- Modifica [worker/commercial-orders/reservations.ts:93](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-4108)
- Lee [worker/commercial-orders/reservations.ts:171](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-7039)
- Modifica [worker/commercial-orders/reservations.ts:238](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-10808)
- Lee [worker/commercial-orders/service.ts:45](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-1569)
- Lee [worker/commercial-orders/service.ts:57](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-2190)
- Lee [worker/commercial-orders/service.ts:63](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-2461)
- Modifica [worker/commercial-orders/service.ts:70](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-2756)
- Lee [worker/commercial-orders/service.ts:91](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-3485)
- Modifica [worker/commercial-orders/service.ts:107](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-4139)
- Modifica [worker/commercial-orders/service.ts:125](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-4828)
- Lee [worker/commercial-orders/service.ts:166](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-6285)
- Lee [worker/commercial-orders/service.ts:174](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-6765)
- Lee [worker/commercial-orders/service.ts:188](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-7436)
- Modifica [worker/commercial-orders/service.ts:198](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-8030)
- Lee [worker/commercial-orders/service.ts:213](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-8476)
- Modifica [worker/commercial-orders/service.ts:224](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-9163)
- Lee [worker/commercial-orders/service.ts:235](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-9616)
- Lee [worker/commercial-orders/service.ts:240](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-9882)
- Lee [worker/commercial-orders/service.ts:245](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-10133)
- Lee [worker/commercial-orders/service.ts:253](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-10525)
- Modifica [worker/commercial-orders/service.ts:262](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-11141)
- Lee [worker/commercial-orders/service.ts:262](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-11141)
- Lee [worker/commercial-orders/service.ts:291](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-12549)
- Lee [worker/commercial-orders/service.ts:302](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-12980)
- Lee [worker/commercial-orders/service.ts:325](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-13989)
- Modifica [worker/commercial-orders/service.ts:333](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-14517)
- Lee [worker/commercial-orders/service.ts:333](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-14517)
- Modifica [worker/commercial-orders/service.ts:359](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-15879)
- Lee [worker/commercial-orders/service.ts:374](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-16397)
- Modifica [worker/commercial-orders/service.ts:381](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-16818)
- Lee [worker/commercial-orders/service.ts:403](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-17442)
- Modifica [worker/commercial-orders/service.ts:446](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-19552)
- Lee [worker/commercial-orders/service.ts:475](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-20653)
- Modifica [worker/commercial-orders/service.ts:492](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-21518)
- Modifica [worker/commercial-orders/sources.ts:10](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-455)
- Lee [worker/commercial-orders/sources.ts:16](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-811)
- Modifica [worker/commercial-orders/sources.ts:60](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-2712)
- Lee [worker/features/service.ts:330](sql-features.md#src-worker-features-service-ts-12543)
- Lee [worker/features/service.ts:538](sql-features.md#src-worker-features-service-ts-19721)
- Lee [worker/sales/service.ts:422](sql-sales.md#src-worker-sales-service-ts-17279)

### commercial_lines

- Lee [worker/commercial-orders/delivery.ts:92](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-4428)
- Lee [worker/commercial-orders/delivery.ts:222](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-10112)
- Lee [worker/commercial-orders/queries.ts:30](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-1461)
- Lee [worker/commercial-orders/queries.ts:37](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-2417)
- Lee [worker/commercial-orders/queries.ts:92](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-5677)
- Lee [worker/commercial-orders/reservations.ts:13](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-577)
- Lee [worker/commercial-orders/reservations.ts:82](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-3441)
- Lee [worker/commercial-orders/reservations.ts:171](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-7039)
- Lee [worker/commercial-orders/service.ts:48](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-1764)
- Modifica [worker/commercial-orders/service.ts:129](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-4977)
- Modifica [worker/commercial-orders/service.ts:268](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-11583)
- Lee [worker/commercial-orders/service.ts:268](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-11583)
- Lee [worker/commercial-orders/service.ts:271](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-11898)
- Modifica [worker/commercial-orders/service.ts:348](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-15127)
- Lee [worker/commercial-orders/service.ts:348](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-15127)
- Lee [worker/commercial-orders/service.ts:403](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-17442)
- Modifica [worker/commercial-orders/service.ts:436](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-19011)
- Lee [worker/commercial-orders/service.ts:439](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-19154)
- Lee [worker/commercial-orders/service.ts:482](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-21128)
- Lee [worker/commercial-orders/service.ts:487](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-21343)
- Lee [worker/commercial-orders/sources.ts:26](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-1319)
- Lee [worker/commercial-orders/sources.ts:32](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-1555)
- Lee [worker/commercial-orders/sources.ts:38](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-1781)
- Lee [worker/commercial-orders/sources.ts:74](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-3361)
- Lee [worker/delivery-notes/service.ts:221](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-9473)
- Lee [worker/features/service.ts:330](sql-features.md#src-worker-features-service-ts-12543)
- Lee [worker/sales/service.ts:431](sql-sales.md#src-worker-sales-service-ts-17746)
- Lee [worker/stock/repository.ts:83](sql-stock.md#src-worker-stock-repository-ts-3254)

### commercial_plan

- Lee [server/fiscal/service.ts:45](sql-server.md#src-server-fiscal-service-ts-1754)
- Lee [worker/plans/service.ts:54](sql-plans.md#src-worker-plans-service-ts-1796)
- Modifica [worker/plans/service.ts:112](sql-plans.md#src-worker-plans-service-ts-4282)

### commercial_price_events

- Lee [worker/control/commercial.ts:428](sql-control.md#src-worker-control-commercial-ts-14977)
- Lee [worker/control/commercial.ts:594](sql-control.md#src-worker-control-commercial-ts-22558)

### commercial_price_reviews

- Lee [worker/control/commercial.ts:428](sql-control.md#src-worker-control-commercial-ts-14977)
- Lee [worker/control/commercial.ts:570](sql-control.md#src-worker-control-commercial-ts-21542)
- Modifica [worker/control/commercial.ts:610](sql-control.md#src-worker-control-commercial-ts-23292)

### commercial_settings

- Lee [worker/control/commercial.ts:381](sql-control.md#src-worker-control-commercial-ts-13195)

### control_audit_details

- Lee [worker/control/commercial.ts:204](sql-control.md#src-worker-control-commercial-ts-6968)

### control_cash_review_history

Sin coincidencias literales.

### control_cash_reviews

- Lee [worker/control/operations.ts:696](sql-control.md#src-worker-control-operations-ts-28543)

### control_count_lines

- Modifica [worker/control/operations.ts:205](sql-control.md#src-worker-control-operations-ts-8743)
- Lee [worker/control/operations.ts:221](sql-control.md#src-worker-control-operations-ts-9503)
- Modifica [worker/control/operations.ts:337](sql-control.md#src-worker-control-operations-ts-13867)
- Modifica [worker/control/operations.ts:440](sql-control.md#src-worker-control-operations-ts-17880)
- Lee [worker/control/operations.ts:448](sql-control.md#src-worker-control-operations-ts-18125)
- Lee [worker/control/operations.ts:492](sql-control.md#src-worker-control-operations-ts-19586)

### control_count_sessions

- Modifica [worker/control/operations.ts:202](sql-control.md#src-worker-control-operations-ts-8542)
- Lee [worker/control/operations.ts:215](sql-control.md#src-worker-control-operations-ts-9185)
- Modifica [worker/control/operations.ts:358](sql-control.md#src-worker-control-operations-ts-14589)
- Modifica [worker/control/operations.ts:454](sql-control.md#src-worker-control-operations-ts-18317)

### control_due_history

- Lee [worker/control/operations.ts:148](sql-control.md#src-worker-control-operations-ts-6251)

### control_operation_results

- Lee [worker/control/operations.ts:375](sql-control.md#src-worker-control-operations-ts-15162)

### customer_collection_allocations

- Lee [worker/customers/service.ts:680](sql-customers.md#src-worker-customers-service-ts-27559)

### customer_collections

- Lee [worker/customers/service.ts:374](sql-customers.md#src-worker-customers-service-ts-14220)
- Lee [worker/customers/service.ts:609](sql-customers.md#src-worker-customers-service-ts-24791)
- Lee [worker/customers/service.ts:661](sql-customers.md#src-worker-customers-service-ts-26927)

### customer_credits

- Lee [worker/customers/service.ts:615](sql-customers.md#src-worker-customers-service-ts-25018)

### customer_receivables

- Lee [worker/commercial-orders/queries.ts:37](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-2417)
- Lee [worker/customers/service.ts:141](sql-customers.md#src-worker-customers-service-ts-4441)
- Lee [worker/customers/service.ts:197](sql-customers.md#src-worker-customers-service-ts-6427)
- Lee [worker/customers/service.ts:294](sql-customers.md#src-worker-customers-service-ts-11035)
- Lee [worker/customers/service.ts:348](sql-customers.md#src-worker-customers-service-ts-13039)
- Lee [worker/customers/service.ts:390](sql-customers.md#src-worker-customers-service-ts-15018)
- Lee [worker/customers/service.ts:587](sql-customers.md#src-worker-customers-service-ts-23997)
- Lee [worker/features/service.ts:1065](sql-features.md#src-worker-features-service-ts-43651)

### customers

- Lee [server/excel.ts:290](sql-server.md#src-server-excel-ts-8708)
- Lee [worker/commercial-orders/delivery.ts:72](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-3531)
- Lee [worker/customers/service.ts:99](sql-customers.md#src-worker-customers-service-ts-2864)
- Lee [worker/customers/service.ts:137](sql-customers.md#src-worker-customers-service-ts-4242)
- Lee [worker/customers/service.ts:176](sql-customers.md#src-worker-customers-service-ts-5707)
- Lee [worker/customers/service.ts:188](sql-customers.md#src-worker-customers-service-ts-6113)

### delivery_notes

- Lee [server/fiscal/service.ts:71](sql-server.md#src-server-fiscal-service-ts-2966)
- Lee [server/fiscal/service.ts:81](sql-server.md#src-server-fiscal-service-ts-3452)
- Lee [server/fiscal/service.ts:180](sql-server.md#src-server-fiscal-service-ts-8348)
- Lee [worker/commercial-orders/queries.ts:37](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-2417)
- Lee [worker/delivery-notes/service.ts:94](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-3614)
- Lee [worker/delivery-notes/service.ts:206](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-8446)
- Lee [worker/delivery-notes/service.ts:277](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-11907)
- Lee [worker/delivery-notes/service.ts:302](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-13636)
- Lee [worker/delivery-notes/service.ts:316](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-14242)
- Lee [worker/delivery-notes/service.ts:330](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-15043)
- Lee [worker/delivery-notes/service.ts:338](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-15421)
- Lee [worker/delivery-notes/service.ts:377](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-16867)
- Modifica [worker/delivery-notes/service.ts:383](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-17075)
- Lee [worker/delivery-notes/service.ts:412](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-18125)
- Modifica [worker/delivery-notes/service.ts:434](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-19271)
- Modifica [worker/delivery-notes/service.ts:448](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-19744)

### drafts

- Modifica [worker/auth/service.ts:155](sql-auth.md#src-worker-auth-service-ts-6022)
- Modifica [worker/drafts.ts:32](sql-drafts.md#src-worker-drafts-ts-1237)
- Modifica [worker/drafts.ts:56](sql-drafts.md#src-worker-drafts-ts-2150)
- Modifica [worker/purchases/service.ts:138](sql-purchases.md#src-worker-purchases-service-ts-4720)
- Modifica [worker/purchases/service.ts:157](sql-purchases.md#src-worker-purchases-service-ts-5731)
- Modifica [worker/purchases/service.ts:404](sql-purchases.md#src-worker-purchases-service-ts-15569)
- Modifica [worker/sales/service.ts:689](sql-sales.md#src-worker-sales-service-ts-28626)

### expenses

- Lee [server/excel.ts:952](sql-server.md#src-server-excel-ts-29928)
- Lee [worker/control/operations.ts:735](sql-control.md#src-worker-control-operations-ts-30436)
- Modifica [worker/control/operations.ts:860](sql-control.md#src-worker-control-operations-ts-36856)
- Modifica [worker/expenses/service.ts:200](sql-expenses.md#src-worker-expenses-service-ts-8745)
- Lee [worker/expenses/service.ts:253](sql-expenses.md#src-worker-expenses-service-ts-10666)
- Modifica [worker/expenses/service.ts:280](sql-expenses.md#src-worker-expenses-service-ts-12070)
- Modifica [worker/expenses/service.ts:300](sql-expenses.md#src-worker-expenses-service-ts-12791)
- Modifica [worker/expenses/service.ts:332](sql-expenses.md#src-worker-expenses-service-ts-14011)
- Modifica [worker/expenses/service.ts:416](sql-expenses.md#src-worker-expenses-service-ts-17511)
- Lee [worker/expenses/service.ts:438](sql-expenses.md#src-worker-expenses-service-ts-18243)
- Lee [worker/features/service.ts:949](sql-features.md#src-worker-features-service-ts-37784)
- Lee [worker/funds/service.ts:455](sql-funds.md#src-worker-funds-service-ts-18665)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/locations/service.ts:202](sql-locations.md#src-worker-locations-service-ts-10324)

### fiscal_invoices

- Lee [server/fiscal/service.ts:54](sql-server.md#src-server-fiscal-service-ts-2288)
- Lee [server/fiscal/service.ts:81](sql-server.md#src-server-fiscal-service-ts-3452)
- Lee [server/fiscal/service.ts:102](sql-server.md#src-server-fiscal-service-ts-4502)
- Lee [server/fiscal/service.ts:145](sql-server.md#src-server-fiscal-service-ts-6319)
- Lee [server/fiscal/service.ts:154](sql-server.md#src-server-fiscal-service-ts-6875)
- Modifica [server/fiscal/service.ts:202](sql-server.md#src-server-fiscal-service-ts-9088)
- Lee [server/fiscal/service.ts:242](sql-server.md#src-server-fiscal-service-ts-10717)
- Modifica [server/fiscal/service.ts:259](sql-server.md#src-server-fiscal-service-ts-11637)
- Modifica [server/fiscal/service.ts:266](sql-server.md#src-server-fiscal-service-ts-11966)
- Modifica [server/fiscal/service.ts:270](sql-server.md#src-server-fiscal-service-ts-12135)
- Lee [worker/delivery-notes/service.ts:212](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-9087)
- Lee [worker/sales/service.ts:787](sql-sales.md#src-worker-sales-service-ts-32157)

### fiscal_profiles

- Lee [server/fiscal/service.ts:48](sql-server.md#src-server-fiscal-service-ts-2043)
- Modifica [server/fiscal/service.ts:107](sql-server.md#src-server-fiscal-service-ts-4720)
- Lee [server/fiscal/service.ts:253](sql-server.md#src-server-fiscal-service-ts-11390)

### fund_accounts

- Lee [worker/funds/link-sale-payment.ts:32](sql-funds.md#src-worker-funds-link-sale-payment-ts-1323)
- Lee [worker/funds/link-sale-payment.ts:74](sql-funds.md#src-worker-funds-link-sale-payment-ts-2828)
- Lee [worker/funds/service.ts:125](sql-funds.md#src-worker-funds-service-ts-4865)
- Lee [worker/funds/service.ts:200](sql-funds.md#src-worker-funds-service-ts-8150)
- Lee [worker/funds/service.ts:353](sql-funds.md#src-worker-funds-service-ts-14830)
- Lee [worker/funds/service.ts:409](sql-funds.md#src-worker-funds-service-ts-17024)
- Lee [worker/funds/service.ts:433](sql-funds.md#src-worker-funds-service-ts-17974)
- Lee [worker/funds/service.ts:559](sql-funds.md#src-worker-funds-service-ts-23475)
- Lee [worker/funds/service.ts:584](sql-funds.md#src-worker-funds-service-ts-24825)
- Modifica [worker/funds/service.ts:643](sql-funds.md#src-worker-funds-service-ts-27330)
- Lee [worker/funds/service.ts:688](sql-funds.md#src-worker-funds-service-ts-29397)

### fund_movements

- Lee [worker/application.ts:681](sql-application.md#src-worker-application-ts-27844)
- Lee [worker/expenses/service.ts:132](sql-expenses.md#src-worker-expenses-service-ts-5844)
- Lee [worker/funds/link-sale-payment.ts:38](sql-funds.md#src-worker-funds-link-sale-payment-ts-1645)
- Modifica [worker/funds/link-sale-payment.ts:43](sql-funds.md#src-worker-funds-link-sale-payment-ts-1881)
- Lee [worker/funds/link-sale-payment.ts:80](sql-funds.md#src-worker-funds-link-sale-payment-ts-3164)
- Modifica [worker/funds/link-sale-payment.ts:88](sql-funds.md#src-worker-funds-link-sale-payment-ts-3653)
- Lee [worker/funds/service.ts:32](sql-funds.md#src-worker-funds-service-ts-1188)
- Lee [worker/funds/service.ts:85](sql-funds.md#src-worker-funds-service-ts-3047)
- Lee [worker/funds/service.ts:131](sql-funds.md#src-worker-funds-service-ts-5230)
- Lee [worker/funds/service.ts:137](sql-funds.md#src-worker-funds-service-ts-5475)
- Modifica [worker/funds/service.ts:145](sql-funds.md#src-worker-funds-service-ts-5959)
- Lee [worker/funds/service.ts:182](sql-funds.md#src-worker-funds-service-ts-7321)
- Lee [worker/funds/service.ts:206](sql-funds.md#src-worker-funds-service-ts-8507)
- Modifica [worker/funds/service.ts:226](sql-funds.md#src-worker-funds-service-ts-9378)
- Lee [worker/funds/service.ts:255](sql-funds.md#src-worker-funds-service-ts-10530)
- Lee [worker/funds/service.ts:260](sql-funds.md#src-worker-funds-service-ts-10790)
- Lee [worker/funds/service.ts:283](sql-funds.md#src-worker-funds-service-ts-11815)
- Lee [worker/funds/service.ts:289](sql-funds.md#src-worker-funds-service-ts-12094)
- Modifica [worker/funds/service.ts:299](sql-funds.md#src-worker-funds-service-ts-12667)
- Lee [worker/funds/service.ts:338](sql-funds.md#src-worker-funds-service-ts-14126)
- Lee [worker/funds/service.ts:359](sql-funds.md#src-worker-funds-service-ts-15193)
- Modifica [worker/funds/service.ts:385](sql-funds.md#src-worker-funds-service-ts-16185)
- Lee [worker/funds/service.ts:409](sql-funds.md#src-worker-funds-service-ts-17024)
- Lee [worker/funds/service.ts:455](sql-funds.md#src-worker-funds-service-ts-18665)
- Lee [worker/funds/service.ts:482](sql-funds.md#src-worker-funds-service-ts-19993)
- Modifica [worker/funds/service.ts:491](sql-funds.md#src-worker-funds-service-ts-20570)
- Lee [worker/funds/service.ts:520](sql-funds.md#src-worker-funds-service-ts-21719)
- Modifica [worker/funds/service.ts:525](sql-funds.md#src-worker-funds-service-ts-22073)
- Lee [worker/funds/service.ts:559](sql-funds.md#src-worker-funds-service-ts-23475)
- Lee [worker/funds/service.ts:575](sql-funds.md#src-worker-funds-service-ts-24311)
- Lee [worker/funds/service.ts:590](sql-funds.md#src-worker-funds-service-ts-25188)
- Modifica [worker/funds/service.ts:601](sql-funds.md#src-worker-funds-service-ts-25716)
- Lee [worker/funds/service.ts:630](sql-funds.md#src-worker-funds-service-ts-26751)
- Modifica [worker/funds/service.ts:648](sql-funds.md#src-worker-funds-service-ts-27592)
- Lee [worker/funds/service.ts:677](sql-funds.md#src-worker-funds-service-ts-28689)
- Lee [worker/funds/service.ts:696](sql-funds.md#src-worker-funds-service-ts-29846)
- Modifica [worker/funds/service.ts:711](sql-funds.md#src-worker-funds-service-ts-30480)
- Lee [worker/returns/service.ts:81](sql-returns.md#src-worker-returns-service-ts-2855)
- Lee [worker/returns/service.ts:283](sql-returns.md#src-worker-returns-service-ts-12008)
- Lee [worker/sales/service.ts:819](sql-sales.md#src-worker-sales-service-ts-33761)

### import_batches

- Lee [worker/imports/openings.ts:68](sql-imports.md#src-worker-imports-openings-ts-2471)
- Modifica [worker/imports/openings.ts:89](sql-imports.md#src-worker-imports-openings-ts-3412)
- Modifica [worker/imports/openings.ts:145](sql-imports.md#src-worker-imports-openings-ts-5814)
- Lee [worker/imports/parties-import.ts:42](sql-imports.md#src-worker-imports-parties-import-ts-1495)
- Modifica [worker/imports/parties-import.ts:52](sql-imports.md#src-worker-imports-parties-import-ts-2022)
- Lee [worker/products/import.ts:78](sql-products.md#src-worker-products-import-ts-2444)
- Lee [worker/products/import.ts:259](sql-products.md#src-worker-products-import-ts-9282)
- Lee [worker/products/import.ts:262](sql-products.md#src-worker-products-import-ts-9432)
- Lee [worker/products/import.ts:280](sql-products.md#src-worker-products-import-ts-10216)
- Modifica [worker/products/import.ts:321](sql-products.md#src-worker-products-import-ts-11957)

### installment_adjustments

- Modifica [worker/accounts/installments.ts:80](sql-accounts.md#src-worker-accounts-installments-ts-3230)
- Lee [worker/customers/service.ts:312](sql-customers.md#src-worker-customers-service-ts-11634)

### installment_allocations

- Lee [worker/accounts/advances.ts:334](sql-accounts.md#src-worker-accounts-advances-ts-15336)
- Lee [worker/accounts/installments.ts:291](sql-accounts.md#src-worker-accounts-installments-ts-12760)
- Modifica [worker/accounts/installments.ts:317](sql-accounts.md#src-worker-accounts-installments-ts-13925)
- Lee [worker/accounts/installments.ts:349](sql-accounts.md#src-worker-accounts-installments-ts-15210)
- Modifica [worker/accounts/installments.ts:388](sql-accounts.md#src-worker-accounts-installments-ts-16924)
- Lee [worker/expenses/service.ts:211](sql-expenses.md#src-worker-expenses-service-ts-9128)

### installment_credit_allocations

- Modifica [worker/accounts/installments.ts:114](sql-accounts.md#src-worker-accounts-installments-ts-4809)
- Lee [worker/accounts/installments.ts:126](sql-accounts.md#src-worker-accounts-installments-ts-5421)
- Modifica [worker/accounts/installments.ts:148](sql-accounts.md#src-worker-accounts-installments-ts-6467)
- Modifica [worker/accounts/installments.ts:195](sql-accounts.md#src-worker-accounts-installments-ts-8517)
- Lee [worker/accounts/installments.ts:216](sql-accounts.md#src-worker-accounts-installments-ts-9504)
- Modifica [worker/accounts/installments.ts:244](sql-accounts.md#src-worker-accounts-installments-ts-10772)

### internal_notes

- Modifica [worker/commercial-orders/delivery.ts:193](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-9149)
- Lee [worker/delivery-notes/service.ts:206](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-8446)
- Lee [worker/delivery-notes/service.ts:277](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-11907)

### inventory_balances

- Lee [worker/control/commercial.ts:113](sql-control.md#src-worker-control-commercial-ts-3929)
- Lee [worker/control/commercial.ts:663](sql-control.md#src-worker-control-commercial-ts-25185)
- Lee [worker/lots/service.ts:160](sql-lots.md#src-worker-lots-service-ts-6263)
- Lee [worker/lots/service.ts:181](sql-lots.md#src-worker-lots-service-ts-7191)
- Lee [worker/lots/service.ts:251](sql-lots.md#src-worker-lots-service-ts-10432)
- Lee [worker/notifications/service.ts:38](sql-notifications.md#src-worker-notifications-service-ts-1600)
- Lee [worker/stock/repository.ts:32](sql-stock.md#src-worker-stock-repository-ts-1223)
- Modifica [worker/stock/repository.ts:105](sql-stock.md#src-worker-stock-repository-ts-4389)
- Lee [worker/supplier-invoices/service.ts:323](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-13625)

### inventory_lots

- Lee [worker/commercial-orders/delivery.ts:111](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-5533)
- Lee [worker/commercial-orders/reservations.ts:203](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-8906)
- Lee [worker/control/operations.ts:259](sql-control.md#src-worker-control-operations-ts-10974)
- Lee [worker/control/operations.ts:504](sql-control.md#src-worker-control-operations-ts-20009)
- Modifica [worker/control/operations.ts:540](sql-control.md#src-worker-control-operations-ts-21530)
- Lee [worker/control/operations.ts:611](sql-control.md#src-worker-control-operations-ts-24742)
- Lee [worker/control/replenishment.ts:820](sql-control.md#src-worker-control-replenishment-ts-35385)
- Lee [worker/delivery-notes/service.ts:127](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-5035)
- Lee [worker/locations/service.ts:794](sql-locations.md#src-worker-locations-service-ts-37802)
- Modifica [worker/locations/service.ts:838](sql-locations.md#src-worker-locations-service-ts-39851)
- Modifica [worker/lots/service.ts:32](sql-lots.md#src-worker-lots-service-ts-1214)
- Modifica [worker/lots/service.ts:80](sql-lots.md#src-worker-lots-service-ts-3321)
- Lee [worker/lots/service.ts:195](sql-lots.md#src-worker-lots-service-ts-7802)
- Lee [worker/lots/service.ts:205](sql-lots.md#src-worker-lots-service-ts-8233)
- Modifica [worker/lots/service.ts:266](sql-lots.md#src-worker-lots-service-ts-11171)
- Lee [worker/lots/service.ts:333](sql-lots.md#src-worker-lots-service-ts-13996)
- Modifica [worker/lots/service.ts:347](sql-lots.md#src-worker-lots-service-ts-14750)
- Modifica [worker/lots/service.ts:353](sql-lots.md#src-worker-lots-service-ts-14957)
- Lee [worker/lots/service.ts:395](sql-lots.md#src-worker-lots-service-ts-16567)
- Modifica [worker/lots/service.ts:445](sql-lots.md#src-worker-lots-service-ts-19279)
- Modifica [worker/lots/service.ts:484](sql-lots.md#src-worker-lots-service-ts-20678)
- Lee [worker/lots/service.ts:503](sql-lots.md#src-worker-lots-service-ts-21350)
- Modifica [worker/lots/service.ts:524](sql-lots.md#src-worker-lots-service-ts-22631)
- Modifica [worker/lots/service.ts:620](sql-lots.md#src-worker-lots-service-ts-26493)
- Lee [worker/notifications/service.ts:63](sql-notifications.md#src-worker-notifications-service-ts-2900)

### invoice_receipt_allocations

- Lee [worker/features/service.ts:383](sql-features.md#src-worker-features-service-ts-14211)
- Lee [worker/features/service.ts:398](sql-features.md#src-worker-features-service-ts-14811)
- Lee [worker/purchases/service.ts:439](sql-purchases.md#src-worker-purchases-service-ts-16760)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:56](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-2265)
- Lee [worker/supplier-invoices/matching.ts:23](sql-supplier-invoices.md#src-worker-supplier-invoices-matching-ts-946)
- Lee [worker/supplier-invoices/matching.ts:30](sql-supplier-invoices.md#src-worker-supplier-invoices-matching-ts-1482)
- Modifica [worker/supplier-invoices/matching.ts:61](sql-supplier-invoices.md#src-worker-supplier-invoices-matching-ts-2980)
- Lee [worker/supplier-invoices/pending-adjustments.ts:13](sql-supplier-invoices.md#src-worker-supplier-invoices-pending-adjustments-ts-462)
- Lee [worker/supplier-invoices/service.ts:117](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-4896)
- Lee [worker/supplier-invoices/service.ts:199](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-8477)
- Lee [worker/supplier-invoices/service.ts:345](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-14623)
- Lee [worker/supplier-invoices/service.ts:648](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-27667)
- Lee [worker/supplier-invoices/service.ts:668](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-29081)
- Lee [worker/supplier-invoices/service.ts:825](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-35274)
- Lee [worker/supplier-invoices/service.ts:875](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-37212)
- Lee [worker/supplier-returns/service.ts:742](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-29885)

### location_inventory_balances

- Lee [worker/commercial-orders/reservations.ts:13](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-577)
- Lee [worker/commercial-orders/sources.ts:38](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-1781)
- Lee [worker/control/commercial.ts:428](sql-control.md#src-worker-control-commercial-ts-14977)
- Lee [worker/control/operations.ts:221](sql-control.md#src-worker-control-operations-ts-9503)
- Lee [worker/control/replenishment.ts:811](sql-control.md#src-worker-control-replenishment-ts-35050)
- Lee [worker/control/replenishment.ts:861](sql-control.md#src-worker-control-replenishment-ts-37575)
- Lee [worker/locations/service.ts:80](sql-locations.md#src-worker-locations-service-ts-3073)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/stock/repository.ts:27](sql-stock.md#src-worker-stock-repository-ts-974)
- Modifica [worker/stock/repository.ts:97](sql-stock.md#src-worker-stock-repository-ts-3842)

### location_lot_balances

- Lee [worker/application.ts:1167](sql-application.md#src-worker-application-ts-50500)
- Lee [worker/commercial-orders/reservations.ts:203](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-8906)
- Lee [worker/control/operations.ts:259](sql-control.md#src-worker-control-operations-ts-10974)
- Lee [worker/control/operations.ts:504](sql-control.md#src-worker-control-operations-ts-20009)
- Modifica [worker/control/operations.ts:535](sql-control.md#src-worker-control-operations-ts-21319)
- Lee [worker/control/operations.ts:611](sql-control.md#src-worker-control-operations-ts-24742)
- Lee [worker/control/replenishment.ts:820](sql-control.md#src-worker-control-replenishment-ts-35385)
- Lee [worker/locations/service.ts:764](sql-locations.md#src-worker-locations-service-ts-36426)
- Modifica [worker/locations/service.ts:775](sql-locations.md#src-worker-locations-service-ts-36852)
- Lee [worker/locations/service.ts:794](sql-locations.md#src-worker-locations-service-ts-37802)
- Lee [worker/lots/service.ts:117](sql-lots.md#src-worker-lots-service-ts-4416)
- Modifica [worker/lots/service.ts:137](sql-lots.md#src-worker-lots-service-ts-5265)
- Lee [worker/lots/service.ts:395](sql-lots.md#src-worker-lots-service-ts-16567)

### locations

- Lee [server/excel.ts:1130](sql-server.md#src-server-excel-ts-36207)
- Lee [server/runtime.ts:217](sql-server.md#src-server-runtime-ts-5534)
- Lee [worker/application.ts:363](sql-application.md#src-worker-application-ts-13269)
- Lee [worker/application.ts:466](sql-application.md#src-worker-application-ts-18296)
- Lee [worker/auth/service.ts:343](sql-auth.md#src-worker-auth-service-ts-14291)
- Lee [worker/commercial-orders/sources.ts:22](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-1114)
- Lee [worker/control/commercial.ts:210](sql-control.md#src-worker-control-commercial-ts-7221)
- Lee [worker/control/operations.ts:67](sql-control.md#src-worker-control-operations-ts-2608)
- Lee [worker/control/operations.ts:175](sql-control.md#src-worker-control-operations-ts-7406)
- Lee [worker/control/operations.ts:215](sql-control.md#src-worker-control-operations-ts-9185)
- Lee [worker/control/replenishment.ts:152](sql-control.md#src-worker-control-replenishment-ts-5803)
- Lee [worker/control/replenishment.ts:163](sql-control.md#src-worker-control-replenishment-ts-6480)
- Lee [worker/control/replenishment.ts:346](sql-control.md#src-worker-control-replenishment-ts-14159)
- Modifica [worker/control/replenishment.ts:364](sql-control.md#src-worker-control-replenishment-ts-14987)
- Lee [worker/control/replenishment.ts:428](sql-control.md#src-worker-control-replenishment-ts-17068)
- Lee [worker/control/replenishment.ts:610](sql-control.md#src-worker-control-replenishment-ts-25484)
- Lee [worker/control/replenishment.ts:658](sql-control.md#src-worker-control-replenishment-ts-28493)
- Lee [worker/delivery-notes/service.ts:134](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-5388)
- Lee [worker/delivery-notes/service.ts:151](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-6133)
- Lee [worker/delivery-notes/service.ts:163](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-6765)
- Lee [worker/expenses/service.ts:277](sql-expenses.md#src-worker-expenses-service-ts-11847)
- Lee [worker/locations/service.ts:98](sql-locations.md#src-worker-locations-service-ts-3703)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Modifica [worker/locations/service.ts:239](sql-locations.md#src-worker-locations-service-ts-11948)
- Modifica [worker/locations/service.ts:269](sql-locations.md#src-worker-locations-service-ts-13676)
- Lee [worker/locations/service.ts:612](sql-locations.md#src-worker-locations-service-ts-29816)
- Lee [worker/locations/service.ts:658](sql-locations.md#src-worker-locations-service-ts-32273)
- Lee [worker/locations/service.ts:707](sql-locations.md#src-worker-locations-service-ts-34563)
- Lee [worker/lots/service.ts:107](sql-lots.md#src-worker-lots-service-ts-4117)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)
- Lee [worker/operations/service.ts:104](sql-operations.md#src-worker-operations-service-ts-4738)
- Lee [worker/prepared-orders/service.ts:143](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-5384)
- Lee [worker/stock/repository.ts:19](sql-stock.md#src-worker-stock-repository-ts-723)
- Lee [worker/supplier-returns/service.ts:1019](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-42577)

### lot_movements

- Modifica [worker/control/operations.ts:545](sql-control.md#src-worker-control-operations-ts-21726)
- Lee [worker/lots/service.ts:61](sql-lots.md#src-worker-lots-service-ts-2089)
- Lee [worker/lots/service.ts:571](sql-lots.md#src-worker-lots-service-ts-24428)
- Lee [worker/lots/service.ts:577](sql-lots.md#src-worker-lots-service-ts-24687)
- Lee [worker/lots/service.ts:608](sql-lots.md#src-worker-lots-service-ts-25869)
- Modifica [worker/lots/service.ts:684](sql-lots.md#src-worker-lots-service-ts-28369)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)
- Lee [worker/supplier-returns/service.ts:1225](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-51957)

### lot_operations

- Lee [worker/lots/service.ts:595](sql-lots.md#src-worker-lots-service-ts-25266)
- Lee [worker/lots/service.ts:644](sql-lots.md#src-worker-lots-service-ts-27177)

### lot_product_settings

- Lee [worker/control/operations.ts:478](sql-control.md#src-worker-control-operations-ts-19061)
- Lee [worker/locations/service.ts:782](sql-locations.md#src-worker-locations-service-ts-37284)
- Lee [worker/lots/service.ts:147](sql-lots.md#src-worker-lots-service-ts-5648)
- Lee [worker/lots/service.ts:157](sql-lots.md#src-worker-lots-service-ts-6068)
- Lee [worker/lots/service.ts:229](sql-lots.md#src-worker-lots-service-ts-9346)
- Lee [worker/lots/service.ts:324](sql-lots.md#src-worker-lots-service-ts-13577)
- Lee [worker/supplier-returns/service.ts:1051](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-44138)

### notification_reads

- Lee [worker/notifications/service.ts:127](sql-notifications.md#src-worker-notifications-service-ts-5846)
- Modifica [worker/notifications/service.ts:140](sql-notifications.md#src-worker-notifications-service-ts-6763)

### obligation_installments

- Lee [worker/accounts/installments.ts:44](sql-accounts.md#src-worker-accounts-installments-ts-1681)
- Lee [worker/accounts/installments.ts:59](sql-accounts.md#src-worker-accounts-installments-ts-2293)
- Modifica [worker/accounts/installments.ts:77](sql-accounts.md#src-worker-accounts-installments-ts-3081)
- Lee [worker/accounts/installments.ts:97](sql-accounts.md#src-worker-accounts-installments-ts-3976)
- Modifica [worker/accounts/installments.ts:111](sql-accounts.md#src-worker-accounts-installments-ts-4660)
- Lee [worker/accounts/installments.ts:132](sql-accounts.md#src-worker-accounts-installments-ts-5714)
- Modifica [worker/accounts/installments.ts:145](sql-accounts.md#src-worker-accounts-installments-ts-6302)
- Lee [worker/accounts/installments.ts:171](sql-accounts.md#src-worker-accounts-installments-ts-7543)
- Modifica [worker/accounts/installments.ts:192](sql-accounts.md#src-worker-accounts-installments-ts-8368)
- Lee [worker/accounts/installments.ts:224](sql-accounts.md#src-worker-accounts-installments-ts-9908)
- Modifica [worker/accounts/installments.ts:241](sql-accounts.md#src-worker-accounts-installments-ts-10607)
- Lee [worker/accounts/installments.ts:298](sql-accounts.md#src-worker-accounts-installments-ts-13128)
- Modifica [worker/accounts/installments.ts:314](sql-accounts.md#src-worker-accounts-installments-ts-13760)
- Lee [worker/accounts/installments.ts:369](sql-accounts.md#src-worker-accounts-installments-ts-15940)
- Modifica [worker/accounts/installments.ts:385](sql-accounts.md#src-worker-accounts-installments-ts-16775)
- Lee [worker/accounts/installments.ts:454](sql-accounts.md#src-worker-accounts-installments-ts-19586)
- Modifica [worker/accounts/installments.ts:460](sql-accounts.md#src-worker-accounts-installments-ts-19929)
- Lee [worker/customers/service.ts:312](sql-customers.md#src-worker-customers-service-ts-11634)

### opening_balance_allocations

- Modifica [worker/customers/service.ts:515](sql-customers.md#src-worker-customers-service-ts-20203)
- Lee [worker/customers/service.ts:699](sql-customers.md#src-worker-customers-service-ts-28465)
- Modifica [worker/imports/opening-accounts.ts:411](sql-imports.md#src-worker-imports-opening-accounts-ts-17266)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:211](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-9060)
- Lee [worker/supplier-accounts/service-v45-draft.ts:381](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-15748)

### opening_balances

- Lee [worker/control/operations.ts:725](sql-control.md#src-worker-control-operations-ts-29966)
- Lee [worker/customers/service.ts:149](sql-customers.md#src-worker-customers-service-ts-4696)
- Lee [worker/customers/service.ts:205](sql-customers.md#src-worker-customers-service-ts-6913)
- Lee [worker/customers/service.ts:427](sql-customers.md#src-worker-customers-service-ts-16707)
- Modifica [worker/customers/service.ts:520](sql-customers.md#src-worker-customers-service-ts-20431)
- Lee [worker/customers/service.ts:642](sql-customers.md#src-worker-customers-service-ts-25905)
- Lee [worker/customers/service.ts:649](sql-customers.md#src-worker-customers-service-ts-26299)
- Lee [worker/features/service.ts:350](sql-features.md#src-worker-features-service-ts-13134)
- Modifica [worker/imports/opening-accounts.ts:95](sql-imports.md#src-worker-imports-opening-accounts-ts-3655)
- Lee [worker/imports/opening-accounts.ts:164](sql-imports.md#src-worker-imports-opening-accounts-ts-6736)
- Lee [worker/imports/opening-accounts.ts:170](sql-imports.md#src-worker-imports-opening-accounts-ts-7039)
- Modifica [worker/imports/opening-accounts.ts:213](sql-imports.md#src-worker-imports-opening-accounts-ts-9091)
- Lee [worker/imports/opening-accounts.ts:261](sql-imports.md#src-worker-imports-opening-accounts-ts-11269)
- Modifica [worker/imports/opening-accounts.ts:281](sql-imports.md#src-worker-imports-opening-accounts-ts-12112)
- Lee [worker/imports/opening-accounts.ts:308](sql-imports.md#src-worker-imports-opening-accounts-ts-13195)
- Lee [worker/imports/opening-accounts.ts:339](sql-imports.md#src-worker-imports-opening-accounts-ts-14157)
- Lee [worker/imports/opening-accounts.ts:364](sql-imports.md#src-worker-imports-opening-accounts-ts-15238)
- Modifica [worker/imports/opening-accounts.ts:416](sql-imports.md#src-worker-imports-opening-accounts-ts-17483)
- Modifica [worker/imports/openings.ts:125](sql-imports.md#src-worker-imports-openings-ts-4950)
- Lee [worker/supplier-accounts/service-v45-draft.ts:116](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-5240)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:216](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-9306)
- Lee [worker/supplier-accounts/service-v45-draft.ts:340](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-13926)
- Lee [worker/supplier-accounts/service-v45-draft.ts:349](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-14319)
- Lee [worker/supplier-accounts/service-v45-draft.ts:356](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-14720)

### opening_credit_allocations

- Lee [worker/accounts/installments.ts:162](sql-accounts.md#src-worker-accounts-installments-ts-7073)
- Lee [worker/accounts/installments.ts:207](sql-accounts.md#src-worker-accounts-installments-ts-9114)
- Lee [worker/control/service.ts:122](sql-control.md#src-worker-control-service-ts-4978)
- Lee [worker/customers/service.ts:81](sql-customers.md#src-worker-customers-service-ts-2301)
- Lee [worker/imports/opening-accounts.ts:65](sql-imports.md#src-worker-imports-opening-accounts-ts-2404)
- Lee [worker/imports/opening-accounts.ts:79](sql-imports.md#src-worker-imports-opening-accounts-ts-3001)
- Modifica [worker/imports/opening-accounts.ts:120](sql-imports.md#src-worker-imports-opening-accounts-ts-4968)
- Lee [worker/imports/opening-accounts.ts:152](sql-imports.md#src-worker-imports-opening-accounts-ts-6196)
- Modifica [worker/imports/opening-accounts.ts:198](sql-imports.md#src-worker-imports-opening-accounts-ts-8446)

### operation_results

- Lee [worker/accounts/advances.ts:205](sql-accounts.md#src-worker-accounts-advances-ts-8696)
- Modifica [worker/accounts/advances.ts:272](sql-accounts.md#src-worker-accounts-advances-ts-12253)
- Lee [worker/accounts/installments.ts:429](sql-accounts.md#src-worker-accounts-installments-ts-18301)
- Modifica [worker/accounts/installments.ts:476](sql-accounts.md#src-worker-accounts-installments-ts-20620)
- Lee [worker/commercial-orders/delivery.ts:39](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-1811)
- Modifica [worker/commercial-orders/delivery.ts:233](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-10853)
- Lee [worker/commercial-orders/reservations.ts:59](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-2479)
- Modifica [worker/commercial-orders/reservations.ts:113](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-4944)
- Lee [worker/commercial-orders/reservations.ts:152](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-6185)
- Modifica [worker/commercial-orders/reservations.ts:247](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-11183)
- Modifica [worker/control/operations.ts:458](sql-control.md#src-worker-control-operations-ts-18482)
- Modifica [worker/control/operations.ts:524](sql-control.md#src-worker-control-operations-ts-20746)
- Modifica [worker/lots/service.ts:290](sql-lots.md#src-worker-lots-service-ts-12228)
- Modifica [worker/lots/service.ts:472](sql-lots.md#src-worker-lots-service-ts-20312)
- Modifica [worker/lots/service.ts:560](sql-lots.md#src-worker-lots-service-ts-24059)
- Modifica [worker/lots/service.ts:663](sql-lots.md#src-worker-lots-service-ts-27778)
- Lee [worker/supplier-invoices/linked-receipt.ts:24](sql-supplier-invoices.md#src-worker-supplier-invoices-linked-receipt-ts-979)
- Modifica [worker/supplier-invoices/linked-receipt.ts:68](sql-supplier-invoices.md#src-worker-supplier-invoices-linked-receipt-ts-2924)
- Lee [worker/supplier-invoices/service.ts:179](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-7551)
- Modifica [worker/supplier-invoices/service.ts:234](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-10190)
- Lee [worker/supplier-invoices/service.ts:452](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-19219)
- Modifica [worker/supplier-invoices/service.ts:534](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-22645)
- Lee [worker/supplier-invoices/service.ts:552](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-23363)
- Modifica [worker/supplier-invoices/service.ts:585](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-24967)
- Lee [worker/supplier-invoices/service.ts:790](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-33683)
- Modifica [worker/supplier-invoices/service.ts:864](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-36854)
- Lee [worker/supplier-returns/service.ts:48](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-2065)
- Modifica [worker/supplier-returns/service.ts:161](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-6907)
- Lee [worker/supplier-returns/service.ts:238](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-9965)
- Modifica [worker/supplier-returns/service.ts:310](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-13288)
- Lee [worker/supplier-returns/service.ts:337](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-14244)
- Modifica [worker/supplier-returns/service.ts:403](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-17259)
- Lee [worker/supplier-returns/service.ts:425](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-18150)
- Modifica [worker/supplier-returns/service.ts:501](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-21163)
- Lee [worker/supplier-returns/service.ts:685](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-27501)
- Modifica [worker/supplier-returns/service.ts:787](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-31950)
- Lee [worker/supplier-returns/service.ts:810](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-32908)
- Modifica [worker/supplier-returns/service.ts:898](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-36819)
- Lee [worker/supplier-returns/service.ts:919](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-37812)
- Modifica [worker/supplier-returns/service.ts:983](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-40755)
- Lee [worker/supplier-returns/service.ts:1002](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-41590)
- Modifica [worker/supplier-returns/service.ts:1125](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-47382)
- Lee [worker/supplier-returns/service.ts:1144](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-48250)
- Modifica [worker/supplier-returns/service.ts:1173](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-49432)

### order_sources

- Lee [worker/commercial-orders/reservations.ts:169](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-6828)
- Lee [worker/commercial-orders/sources.ts:26](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-1319)
- Modifica [worker/commercial-orders/sources.ts:102](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-4698)

### parties

- Lee [worker/accounts/advances.ts:365](sql-accounts.md#src-worker-accounts-advances-ts-16728)
- Lee [worker/commercial-orders/queries.ts:21](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-791)
- Lee [worker/commercial-orders/queries.ts:92](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-5677)
- Lee [worker/commercial-orders/service.ts:101](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-3900)
- Modifica [worker/customers/service.ts:104](sql-customers.md#src-worker-customers-service-ts-3234)
- Modifica [worker/customers/service.ts:118](sql-customers.md#src-worker-customers-service-ts-3688)
- Modifica [worker/customers/service.ts:231](sql-customers.md#src-worker-customers-service-ts-8232)
- Modifica [worker/customers/service.ts:253](sql-customers.md#src-worker-customers-service-ts-9057)
- Lee [worker/expenses/service.ts:272](sql-expenses.md#src-worker-expenses-service-ts-11585)
- Lee [worker/funds/service.ts:32](sql-funds.md#src-worker-funds-service-ts-1188)
- Lee [worker/imports/opening-accounts.ts:308](sql-imports.md#src-worker-imports-opening-accounts-ts-13195)
- Lee [worker/imports/opening-accounts.ts:364](sql-imports.md#src-worker-imports-opening-accounts-ts-15238)
- Lee [worker/imports/openings.ts:113](sql-imports.md#src-worker-imports-openings-ts-4525)
- Lee [worker/imports/parties-import.ts:89](sql-imports.md#src-worker-imports-parties-import-ts-3673)
- Modifica [worker/imports/parties-import.ts:97](sql-imports.md#src-worker-imports-parties-import-ts-4072)
- Modifica [worker/imports/parties-import.ts:115](sql-imports.md#src-worker-imports-parties-import-ts-4784)
- Modifica [worker/pricing/price-lists.ts:170](sql-pricing.md#src-worker-pricing-price-lists-ts-6776)
- Lee [worker/pricing/price-lists.ts:184](sql-pricing.md#src-worker-pricing-price-lists-ts-7417)
- Modifica [worker/purchases/repository.ts:69](sql-purchases.md#src-worker-purchases-repository-ts-2321)
- Modifica [worker/purchases/repository.ts:76](sql-purchases.md#src-worker-purchases-repository-ts-2644)
- Modifica [worker/purchases/repository.ts:92](sql-purchases.md#src-worker-purchases-repository-ts-3224)
- Lee [worker/supplier-invoices/service.ts:1017](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-42866)

### prepared_orders

- Lee [worker/control/workspace.ts:324](sql-control.md#src-worker-control-workspace-ts-13500)
- Lee [worker/prepared-orders/service.ts:107](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-3938)
- Lee [worker/prepared-orders/service.ts:118](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-4327)
- Lee [worker/prepared-orders/service.ts:149](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-5657)
- Modifica [worker/prepared-orders/service.ts:154](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-5859)
- Modifica [worker/prepared-orders/service.ts:239](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-9096)
- Lee [worker/prepared-orders/service.ts:255](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-9777)
- Lee [worker/prepared-orders/service.ts:262](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-10099)
- Modifica [worker/prepared-orders/service.ts:274](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-10774)
- Lee [worker/sales/service.ts:467](sql-sales.md#src-worker-sales-service-ts-19323)

### price_change_applications

- Lee [worker/pricing/service.ts:46](sql-pricing.md#src-worker-pricing-service-ts-2266)
- Lee [worker/pricing/service.ts:75](sql-pricing.md#src-worker-pricing-service-ts-4607)

### price_change_batches

- Modifica [worker/pricing/service.ts:32](sql-pricing.md#src-worker-pricing-service-ts-1658)
- Modifica [worker/pricing/service.ts:33](sql-pricing.md#src-worker-pricing-service-ts-1772)
- Modifica [worker/pricing/service.ts:61](sql-pricing.md#src-worker-pricing-service-ts-3494)

### price_change_items

- Modifica [worker/pricing/service.ts:64](sql-pricing.md#src-worker-pricing-service-ts-3866)
- Lee [worker/pricing/service.ts:77](sql-pricing.md#src-worker-pricing-service-ts-4926)

### price_change_previews

- Lee [worker/pricing/service.ts:51](sql-pricing.md#src-worker-pricing-service-ts-2672)

### price_list_items

- Modifica [worker/pricing/price-lists.ts:39](sql-pricing.md#src-worker-pricing-price-lists-ts-1584)
- Lee [worker/pricing/price-lists.ts:43](sql-pricing.md#src-worker-pricing-price-lists-ts-1859)
- Modifica [worker/pricing/price-lists.ts:46](sql-pricing.md#src-worker-pricing-price-lists-ts-2013)
- Modifica [worker/pricing/price-lists.ts:47](sql-pricing.md#src-worker-pricing-price-lists-ts-2109)
- Lee [worker/pricing/price-lists.ts:130](sql-pricing.md#src-worker-pricing-price-lists-ts-5186)
- Modifica [worker/pricing/price-lists.ts:216](sql-pricing.md#src-worker-pricing-price-lists-ts-8837)
- Modifica [worker/pricing/price-lists.ts:231](sql-pricing.md#src-worker-pricing-price-lists-ts-9361)
- Lee [worker/pricing/price-lists.ts:261](sql-pricing.md#src-worker-pricing-price-lists-ts-10699)

### price_lists

- Modifica [worker/pricing/price-lists.ts:24](sql-pricing.md#src-worker-pricing-price-lists-ts-1006)
- Lee [worker/pricing/price-lists.ts:78](sql-pricing.md#src-worker-pricing-price-lists-ts-3353)
- Lee [worker/pricing/price-lists.ts:114](sql-pricing.md#src-worker-pricing-price-lists-ts-4640)
- Lee [worker/pricing/price-lists.ts:167](sql-pricing.md#src-worker-pricing-price-lists-ts-6576)
- Modifica [worker/pricing/price-lists.ts:201](sql-pricing.md#src-worker-pricing-price-lists-ts-8251)
- Modifica [worker/pricing/price-lists.ts:218](sql-pricing.md#src-worker-pricing-price-lists-ts-8937)
- Lee [worker/pricing/price-lists.ts:252](sql-pricing.md#src-worker-pricing-price-lists-ts-10199)

### product_brands

- Lee [server/product-export-snapshot.ts:36](sql-server.md#src-server-product-export-snapshot-ts-1213)

### product_categories

- Lee [worker/control/operations.ts:72](sql-control.md#src-worker-control-operations-ts-2902)
- Lee [worker/control/operations.ts:195](sql-control.md#src-worker-control-operations-ts-8227)

### product_cost_events

- Lee [worker/costs/service.ts:179](sql-costs.md#src-worker-costs-service-ts-6149)
- Lee [worker/costs/service.ts:192](sql-costs.md#src-worker-costs-service-ts-6811)
- Modifica [worker/costs/service.ts:307](sql-costs.md#src-worker-costs-service-ts-10551)
- Lee [worker/supplier-invoices/service.ts:394](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-16929)

### product_cost_states

- Lee [worker/costs/service.ts:25](sql-costs.md#src-worker-costs-service-ts-883)
- Lee [worker/locations/service.ts:354](sql-locations.md#src-worker-locations-service-ts-18108)

### product_labels

- Lee [worker/products/repository.ts:176](sql-products.md#src-worker-products-repository-ts-5610)
- Modifica [worker/products/repository.ts:205](sql-products.md#src-worker-products-repository-ts-6709)
- Lee [worker/products/repository.ts:217](sql-products.md#src-worker-products-repository-ts-7173)
- Modifica [worker/products/repository.ts:222](sql-products.md#src-worker-products-repository-ts-7513)
- Modifica [worker/products/repository.ts:480](sql-products.md#src-worker-products-repository-ts-19110)

### product_presentations

- Lee [worker/pricing/price-lists.ts:130](sql-pricing.md#src-worker-pricing-price-lists-ts-5186)
- Lee [worker/pricing/price-lists.ts:261](sql-pricing.md#src-worker-pricing-price-lists-ts-10699)
- Lee [worker/products/presentation-snapshot.ts:18](sql-products.md#src-worker-products-presentation-snapshot-ts-710)
- Lee [worker/products/presentations.ts:47](sql-products.md#src-worker-products-presentations-ts-1320)
- Modifica [worker/products/presentations.ts:75](sql-products.md#src-worker-products-presentations-ts-2444)
- Modifica [worker/products/presentations.ts:92](sql-products.md#src-worker-products-presentations-ts-3057)
- Lee [worker/products/presentations.ts:107](sql-products.md#src-worker-products-presentations-ts-3543)
- Lee [worker/purchases/service.ts:205](sql-purchases.md#src-worker-purchases-service-ts-7925)
- Lee [worker/sales/service.ts:211](sql-sales.md#src-worker-sales-service-ts-9152)

### products

- Lee [server/excel.ts:1051](sql-server.md#src-server-excel-ts-33319)
- Lee [server/product-export-snapshot.ts:36](sql-server.md#src-server-product-export-snapshot-ts-1213)
- Lee [worker/commercial-orders/delivery.ts:92](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-4428)
- Lee [worker/commercial-orders/queries.ts:30](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-1461)
- Lee [worker/commercial-orders/reservations.ts:171](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-7039)
- Lee [worker/commercial-orders/service.ts:132](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-5194)
- Lee [worker/commercial-orders/sources.ts:32](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-1555)
- Lee [worker/control/commercial.ts:113](sql-control.md#src-worker-control-commercial-ts-3929)
- Lee [worker/control/commercial.ts:428](sql-control.md#src-worker-control-commercial-ts-14977)
- Lee [worker/control/commercial.ts:594](sql-control.md#src-worker-control-commercial-ts-22558)
- Lee [worker/control/commercial.ts:663](sql-control.md#src-worker-control-commercial-ts-25185)
- Lee [worker/control/operations.ts:205](sql-control.md#src-worker-control-operations-ts-8743)
- Lee [worker/control/operations.ts:221](sql-control.md#src-worker-control-operations-ts-9503)
- Modifica [worker/control/replenishment.ts:189](sql-control.md#src-worker-control-replenishment-ts-7621)
- Lee [worker/control/replenishment.ts:616](sql-control.md#src-worker-control-replenishment-ts-26090)
- Lee [worker/control/replenishment.ts:658](sql-control.md#src-worker-control-replenishment-ts-28493)
- Lee [worker/control/replenishment.ts:847](sql-control.md#src-worker-control-replenishment-ts-37064)
- Lee [worker/control/replenishment.ts:861](sql-control.md#src-worker-control-replenishment-ts-37575)
- Lee [worker/costs/service.ts:30](sql-costs.md#src-worker-costs-service-ts-1060)
- Lee [worker/costs/service.ts:64](sql-costs.md#src-worker-costs-service-ts-2379)
- Modifica [worker/costs/service.ts:207](sql-costs.md#src-worker-costs-service-ts-7485)
- Modifica [worker/costs/service.ts:252](sql-costs.md#src-worker-costs-service-ts-8888)
- Modifica [worker/costs/service.ts:284](sql-costs.md#src-worker-costs-service-ts-9855)
- Lee [worker/features/service.ts:920](sql-features.md#src-worker-features-service-ts-36579)
- Modifica [worker/features/service.ts:1151](sql-features.md#src-worker-features-service-ts-47530)
- Lee [worker/locations/service.ts:76](sql-locations.md#src-worker-locations-service-ts-2891)
- Lee [worker/locations/service.ts:80](sql-locations.md#src-worker-locations-service-ts-3073)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/lots/service.ts:155](sql-lots.md#src-worker-lots-service-ts-5897)
- Lee [worker/lots/service.ts:173](sql-lots.md#src-worker-lots-service-ts-6743)
- Modifica [worker/lots/service.ts:186](sql-lots.md#src-worker-lots-service-ts-7427)
- Modifica [worker/lots/service.ts:285](sql-lots.md#src-worker-lots-service-ts-11953)
- Lee [worker/notifications/service.ts:38](sql-notifications.md#src-worker-notifications-service-ts-1600)
- Lee [worker/prepared-orders/service.ts:133](sql-prepared-orders.md#src-worker-prepared-orders-service-ts-5004)
- Lee [worker/pricing/price-lists.ts:130](sql-pricing.md#src-worker-pricing-price-lists-ts-5186)
- Modifica [worker/pricing/service.ts:66](sql-pricing.md#src-worker-pricing-service-ts-4005)
- Lee [worker/products/import.ts:193](sql-products.md#src-worker-products-import-ts-6961)
- Lee [worker/products/presentations.ts:71](sql-products.md#src-worker-products-presentations-ts-2206)
- Lee [worker/products/repository.ts:137](sql-products.md#src-worker-products-repository-ts-4068)
- Lee [worker/products/repository.ts:176](sql-products.md#src-worker-products-repository-ts-5610)
- Modifica [worker/products/repository.ts:410](sql-products.md#src-worker-products-repository-ts-14857)
- Modifica [worker/products/repository.ts:465](sql-products.md#src-worker-products-repository-ts-17722)
- Modifica [worker/products/repository.ts:478](sql-products.md#src-worker-products-repository-ts-18968)
- Lee [worker/products/repository.ts:537](sql-products.md#src-worker-products-repository-ts-21079)
- Lee [worker/promotions/service.ts:162](sql-promotions.md#src-worker-promotions-service-ts-5362)
- Modifica [worker/stock/service.ts:193](sql-stock.md#src-worker-stock-service-ts-7070)
- Modifica [worker/supplier-invoices/service.ts:400](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-17207)
- Lee [worker/supplier-invoices/service.ts:648](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-27667)

### promotions

- Modifica [worker/promotions/service.ts:52](sql-promotions.md#src-worker-promotions-service-ts-2050)
- Modifica [worker/promotions/service.ts:77](sql-promotions.md#src-worker-promotions-service-ts-2829)
- Lee [worker/promotions/service.ts:114](sql-promotions.md#src-worker-promotions-service-ts-3869)
- Lee [worker/promotions/service.ts:156](sql-promotions.md#src-worker-promotions-service-ts-5115)
- Lee [worker/promotions/service.ts:174](sql-promotions.md#src-worker-promotions-service-ts-5768)

### purchase_drafts

- Lee [worker/purchases/service.ts:116](sql-purchases.md#src-worker-purchases-service-ts-3854)

### purchase_events

- Modifica [worker/purchases/service.ts:388](sql-purchases.md#src-worker-purchases-service-ts-15022)
- Lee [worker/purchases/service.ts:468](sql-purchases.md#src-worker-purchases-service-ts-18042)
- Lee [worker/purchases/service.ts:658](sql-purchases.md#src-worker-purchases-service-ts-24551)
- Modifica [worker/purchases/service.ts:700](sql-purchases.md#src-worker-purchases-service-ts-26585)

### purchase_items

- Lee [server/excel.ts:676](sql-server.md#src-server-excel-ts-21048)
- Modifica [worker/control/replenishment.ts:551](sql-control.md#src-worker-control-replenishment-ts-22653)
- Lee [worker/control/replenishment.ts:635](sql-control.md#src-worker-control-replenishment-ts-27422)
- Lee [worker/control/replenishment.ts:847](sql-control.md#src-worker-control-replenishment-ts-37064)
- Lee [worker/delivery-notes/service.ts:141](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-5699)
- Lee [worker/delivery-notes/service.ts:229](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-9861)
- Lee [worker/features/service.ts:383](sql-features.md#src-worker-features-service-ts-14211)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)
- Modifica [worker/purchases/service.ts:301](sql-purchases.md#src-worker-purchases-service-ts-11670)
- Lee [worker/purchases/service.ts:419](sql-purchases.md#src-worker-purchases-service-ts-16049)
- Lee [worker/purchases/service.ts:439](sql-purchases.md#src-worker-purchases-service-ts-16760)
- Lee [worker/purchases/service.ts:453](sql-purchases.md#src-worker-purchases-service-ts-17616)
- Lee [worker/supplier-accounts/service-v45-draft.ts:50](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-1963)
- Lee [worker/supplier-accounts/service-v45-draft.ts:56](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-2265)
- Lee [worker/supplier-invoices/linked-receipt.ts:52](sql-supplier-invoices.md#src-worker-supplier-invoices-linked-receipt-ts-2337)
- Lee [worker/supplier-invoices/matching.ts:30](sql-supplier-invoices.md#src-worker-supplier-invoices-matching-ts-1482)
- Lee [worker/supplier-invoices/pending-adjustments.ts:13](sql-supplier-invoices.md#src-worker-supplier-invoices-pending-adjustments-ts-462)
- Lee [worker/supplier-invoices/service.ts:117](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-4896)
- Lee [worker/supplier-invoices/service.ts:199](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-8477)
- Lee [worker/supplier-invoices/service.ts:345](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-14623)
- Lee [worker/supplier-invoices/service.ts:571](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-24173)
- Lee [worker/supplier-invoices/service.ts:612](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-26003)
- Lee [worker/supplier-invoices/service.ts:668](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-29081)
- Lee [worker/supplier-invoices/service.ts:875](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-37212)
- Lee [worker/supplier-invoices/service.ts:1003](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-42258)
- Lee [worker/supplier-returns/service.ts:59](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-2626)
- Lee [worker/supplier-returns/service.ts:635](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-25393)
- Lee [worker/supplier-returns/service.ts:699](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-28106)
- Lee [worker/supplier-returns/service.ts:714](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-28782)
- Lee [worker/supplier-returns/service.ts:1022](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-42781)
- Lee [worker/supplier-returns/service.ts:1209](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-51086)

### purchases

- Lee [worker/control/replenishment.ts:600](sql-control.md#src-worker-control-replenishment-ts-25066)
- Lee [worker/control/replenishment.ts:635](sql-control.md#src-worker-control-replenishment-ts-27422)
- Lee [worker/control/replenishment.ts:847](sql-control.md#src-worker-control-replenishment-ts-37064)
- Lee [worker/delivery-notes/service.ts:147](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-5962)
- Lee [worker/features/service.ts:383](sql-features.md#src-worker-features-service-ts-14211)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)
- Lee [worker/purchases/repository.ts:44](sql-purchases.md#src-worker-purchases-repository-ts-1289)
- Lee [worker/purchases/repository.ts:143](sql-purchases.md#src-worker-purchases-repository-ts-5141)
- Lee [worker/purchases/service.ts:172](sql-purchases.md#src-worker-purchases-service-ts-6209)
- Lee [worker/purchases/service.ts:274](sql-purchases.md#src-worker-purchases-service-ts-10668)
- Modifica [worker/purchases/service.ts:280](sql-purchases.md#src-worker-purchases-service-ts-10886)
- Modifica [worker/purchases/service.ts:300](sql-purchases.md#src-worker-purchases-service-ts-11568)
- Lee [worker/purchases/service.ts:413](sql-purchases.md#src-worker-purchases-service-ts-15834)
- Lee [worker/purchases/service.ts:419](sql-purchases.md#src-worker-purchases-service-ts-16049)
- Lee [worker/purchases/service.ts:450](sql-purchases.md#src-worker-purchases-service-ts-17428)
- Lee [worker/purchases/service.ts:540](sql-purchases.md#src-worker-purchases-service-ts-20199)
- Lee [worker/purchases/service.ts:564](sql-purchases.md#src-worker-purchases-service-ts-21089)
- Modifica [worker/purchases/service.ts:698](sql-purchases.md#src-worker-purchases-service-ts-26443)
- Lee [worker/supplier-accounts/service-v45-draft.ts:45](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-1464)
- Lee [worker/supplier-accounts/service-v45-draft.ts:319](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-13233)
- Modifica [worker/supplier-accounts/service.ts:37](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-1283)
- Modifica [worker/supplier-accounts/service.ts:131](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-5483)
- Modifica [worker/supplier-accounts/service.ts:191](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-7734)
- Lee [worker/supplier-accounts/service.ts:208](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-8477)
- Lee [worker/supplier-accounts/service.ts:231](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-9405)
- Lee [worker/supplier-accounts/service.ts:236](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-9666)
- Lee [worker/supplier-accounts/service.ts:297](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-11751)
- Lee [worker/supplier-invoices/matching.ts:30](sql-supplier-invoices.md#src-worker-supplier-invoices-matching-ts-1482)
- Lee [worker/supplier-invoices/service.ts:571](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-24173)
- Lee [worker/supplier-invoices/service.ts:1003](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-42258)
- Lee [worker/supplier-returns/service.ts:714](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-28782)
- Lee [worker/supplier-returns/service.ts:1022](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-42781)
- Lee [worker/supplier-returns/service.ts:1209](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-51086)

### register_movements

- Lee [worker/application.ts:681](sql-application.md#src-worker-application-ts-27844)
- Lee [worker/operations/cash.ts:83](sql-operations.md#src-worker-operations-cash-ts-3236)
- Lee [worker/operations/cash.ts:92](sql-operations.md#src-worker-operations-cash-ts-3580)
- Lee [worker/operations/cash.ts:105](sql-operations.md#src-worker-operations-cash-ts-4142)
- Lee [worker/operations/cash.ts:154](sql-operations.md#src-worker-operations-cash-ts-6007)
- Modifica [worker/operations/cash.ts:224](sql-operations.md#src-worker-operations-cash-ts-8646)
- Lee [worker/operations/cash.ts:256](sql-operations.md#src-worker-operations-cash-ts-9624)
- Modifica [worker/operations/cash.ts:262](sql-operations.md#src-worker-operations-cash-ts-9936)
- Lee [worker/operations/cash.ts:291](sql-operations.md#src-worker-operations-cash-ts-10864)
- Modifica [worker/operations/cash.ts:299](sql-operations.md#src-worker-operations-cash-ts-11195)
- Lee [worker/operations/cash.ts:327](sql-operations.md#src-worker-operations-cash-ts-12318)
- Modifica [worker/operations/cash.ts:335](sql-operations.md#src-worker-operations-cash-ts-12586)
- Lee [worker/operations/cash.ts:357](sql-operations.md#src-worker-operations-cash-ts-13446)
- Modifica [worker/operations/cash.ts:365](sql-operations.md#src-worker-operations-cash-ts-13773)
- Lee [worker/operations/service.ts:129](sql-operations.md#src-worker-operations-service-ts-5887)

### register_shifts

- Lee [server/runtime.ts:523](sql-server.md#src-server-runtime-ts-15256)
- Lee [worker/application.ts:681](sql-application.md#src-worker-application-ts-27844)
- Lee [worker/control/commercial.ts:113](sql-control.md#src-worker-control-commercial-ts-3929)
- Lee [worker/control/operations.ts:689](sql-control.md#src-worker-control-operations-ts-28253)
- Modifica [worker/control/operations.ts:702](sql-control.md#src-worker-control-operations-ts-28902)
- Lee [worker/control/workspace.ts:302](sql-control.md#src-worker-control-workspace-ts-12643)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/locations/service.ts:198](sql-locations.md#src-worker-locations-service-ts-10023)
- Lee [worker/locations/service.ts:292](sql-locations.md#src-worker-locations-service-ts-14743)
- Lee [worker/notifications/service.ts:84](sql-notifications.md#src-worker-notifications-service-ts-3903)
- Lee [worker/operations/cash.ts:88](sql-operations.md#src-worker-operations-cash-ts-3418)
- Lee [worker/operations/cash.ts:92](sql-operations.md#src-worker-operations-cash-ts-3580)
- Modifica [worker/operations/cash.ts:127](sql-operations.md#src-worker-operations-cash-ts-5140)
- Modifica [worker/operations/cash.ts:183](sql-operations.md#src-worker-operations-cash-ts-7362)
- Lee [worker/operations/service.ts:87](sql-operations.md#src-worker-operations-service-ts-3999)

### replenishment_calendars

- Lee [worker/control/replenishment.ts:348](sql-control.md#src-worker-control-replenishment-ts-14316)

### replenishment_events

- Lee [worker/control/replenishment.ts:387](sql-control.md#src-worker-control-replenishment-ts-15638)
- Modifica [worker/control/replenishment.ts:401](sql-control.md#src-worker-control-replenishment-ts-16205)

### replenishment_order_lines

- Lee [worker/control/replenishment.ts:152](sql-control.md#src-worker-control-replenishment-ts-5803)
- Lee [worker/control/replenishment.ts:217](sql-control.md#src-worker-control-replenishment-ts-8855)
- Modifica [worker/control/replenishment.ts:255](sql-control.md#src-worker-control-replenishment-ts-10848)
- Modifica [worker/control/replenishment.ts:461](sql-control.md#src-worker-control-replenishment-ts-18668)
- Modifica [worker/control/replenishment.ts:522](sql-control.md#src-worker-control-replenishment-ts-21563)
- Modifica [worker/control/replenishment.ts:548](sql-control.md#src-worker-control-replenishment-ts-22495)
- Lee [worker/control/replenishment.ts:558](sql-control.md#src-worker-control-replenishment-ts-22888)
- Lee [worker/control/replenishment.ts:574](sql-control.md#src-worker-control-replenishment-ts-23678)
- Lee [worker/control/replenishment.ts:616](sql-control.md#src-worker-control-replenishment-ts-26090)
- Lee [worker/control/replenishment.ts:621](sql-control.md#src-worker-control-replenishment-ts-26648)
- Lee [worker/control/replenishment.ts:635](sql-control.md#src-worker-control-replenishment-ts-27422)
- Lee [worker/control/replenishment.ts:658](sql-control.md#src-worker-control-replenishment-ts-28493)
- Lee [worker/control/replenishment.ts:788](sql-control.md#src-worker-control-replenishment-ts-33804)
- Lee [worker/delivery-notes/service.ts:229](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-9861)
- Lee [worker/delivery-notes/service.ts:242](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-10412)

### replenishment_orders

- Lee [worker/control/replenishment.ts:152](sql-control.md#src-worker-control-replenishment-ts-5803)
- Modifica [worker/control/replenishment.ts:238](sql-control.md#src-worker-control-replenishment-ts-9931)
- Modifica [worker/control/replenishment.ts:260](sql-control.md#src-worker-control-replenishment-ts-11043)
- Modifica [worker/control/replenishment.ts:285](sql-control.md#src-worker-control-replenishment-ts-12034)
- Lee [worker/control/replenishment.ts:432](sql-control.md#src-worker-control-replenishment-ts-17285)
- Modifica [worker/control/replenishment.ts:436](sql-control.md#src-worker-control-replenishment-ts-17419)
- Modifica [worker/control/replenishment.ts:564](sql-control.md#src-worker-control-replenishment-ts-23097)
- Modifica [worker/control/replenishment.ts:604](sql-control.md#src-worker-control-replenishment-ts-25275)
- Lee [worker/control/replenishment.ts:610](sql-control.md#src-worker-control-replenishment-ts-25484)
- Lee [worker/control/replenishment.ts:654](sql-control.md#src-worker-control-replenishment-ts-28336)
- Lee [worker/control/replenishment.ts:658](sql-control.md#src-worker-control-replenishment-ts-28493)
- Lee [worker/control/replenishment.ts:788](sql-control.md#src-worker-control-replenishment-ts-33804)
- Lee [worker/delivery-notes/service.ts:229](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-9861)
- Lee [worker/features/service.ts:1035](sql-features.md#src-worker-features-service-ts-42110)

### replenishment_product_rules

- Lee [worker/control/replenishment.ts:184](sql-control.md#src-worker-control-replenishment-ts-7284)
- Lee [worker/control/replenishment.ts:854](sql-control.md#src-worker-control-replenishment-ts-37287)

### replenishment_receipt_observations

- Lee [worker/control/replenishment.ts:152](sql-control.md#src-worker-control-replenishment-ts-5803)
- Modifica [worker/control/replenishment.ts:509](sql-control.md#src-worker-control-replenishment-ts-20853)
- Lee [worker/control/replenishment.ts:574](sql-control.md#src-worker-control-replenishment-ts-23678)
- Modifica [worker/control/replenishment.ts:582](sql-control.md#src-worker-control-replenishment-ts-24204)
- Modifica [worker/control/replenishment.ts:600](sql-control.md#src-worker-control-replenishment-ts-25066)
- Lee [worker/control/replenishment.ts:621](sql-control.md#src-worker-control-replenishment-ts-26648)
- Lee [worker/control/replenishment.ts:658](sql-control.md#src-worker-control-replenishment-ts-28493)

### replenishment_receipts

Sin coincidencias literales.

### sale_events

- Lee [worker/application.ts:1375](sql-application.md#src-worker-application-ts-60249)
- Modifica [worker/application.ts:1391](sql-application.md#src-worker-application-ts-61037)
- Modifica [worker/returns/service.ts:310](sql-returns.md#src-worker-returns-service-ts-13126)
- Modifica [worker/sales/service.ts:753](sql-sales.md#src-worker-sales-service-ts-30589)

### sale_item_lots

- Lee [worker/delivery-notes/service.ts:127](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-5035)
- Modifica [worker/lots/service.ts:464](sql-lots.md#src-worker-lots-service-ts-19979)
- Lee [worker/lots/service.ts:503](sql-lots.md#src-worker-lots-service-ts-21350)
- Modifica [worker/lots/service.ts:552](sql-lots.md#src-worker-lots-service-ts-23724)

### sale_items

- Lee [server/fiscal/service.ts:122](sql-server.md#src-server-fiscal-service-ts-5343)
- Lee [worker/commercial-orders/delivery.ts:92](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-4428)
- Modifica [worker/commercial-orders/delivery.ts:189](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-8945)
- Lee [worker/commercial-orders/delivery.ts:222](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-10112)
- Lee [worker/commercial-orders/queries.ts:30](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-1461)
- Lee [worker/commercial-orders/queries.ts:37](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-2417)
- Lee [worker/commercial-orders/reservations.ts:171](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-7039)
- Lee [worker/commercial-orders/service.ts:403](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-17442)
- Lee [worker/commercial-orders/service.ts:439](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-19154)
- Lee [worker/commercial-orders/sources.ts:74](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-3361)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)
- Modifica [worker/returns/service.ts:237](sql-returns.md#src-worker-returns-service-ts-9787)
- Lee [worker/sales/service.ts:70](sql-sales.md#src-worker-sales-service-ts-3409)
- Modifica [worker/sales/service.ts:563](sql-sales.md#src-worker-sales-service-ts-23727)
- Modifica [worker/sales/service.ts:601](sql-sales.md#src-worker-sales-service-ts-25186)

### sale_order_events

- Lee [worker/sales/service.ts:144](sql-sales.md#src-worker-sales-service-ts-6579)
- Lee [worker/sales/service.ts:744](sql-sales.md#src-worker-sales-service-ts-30193)
- Lee [worker/sales/service.ts:774](sql-sales.md#src-worker-sales-service-ts-31565)

### sale_order_items

- Lee [worker/control/commercial.ts:428](sql-control.md#src-worker-control-commercial-ts-14977)
- Lee [worker/control/commercial.ts:541](sql-control.md#src-worker-control-commercial-ts-20252)
- Lee [worker/control/operations.ts:597](sql-control.md#src-worker-control-operations-ts-23884)
- Lee [worker/control/replenishment.ts:772](sql-control.md#src-worker-control-replenishment-ts-32991)
- Lee [worker/delivery-notes/service.ts:122](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-4782)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/returns/service.ts:52](sql-returns.md#src-worker-returns-service-ts-1833)
- Lee [worker/returns/service.ts:117](sql-returns.md#src-worker-returns-service-ts-4524)
- Lee [worker/returns/service.ts:170](sql-returns.md#src-worker-returns-service-ts-6734)
- Lee [worker/returns/service.ts:237](sql-returns.md#src-worker-returns-service-ts-9787)
- Lee [worker/sales/service.ts:124](sql-sales.md#src-worker-sales-service-ts-5263)
- Lee [worker/sales/service.ts:762](sql-sales.md#src-worker-sales-service-ts-30953)

### sale_order_payments

- Lee [worker/operations/cash.ts:147](sql-operations.md#src-worker-operations-cash-ts-5727)
- Lee [worker/sales/service.ts:134](sql-sales.md#src-worker-sales-service-ts-6092)

### sale_orders

- Lee [server/runtime.ts:565](sql-server.md#src-server-runtime-ts-16810)
- Lee [server/runtime.ts:623](sql-server.md#src-server-runtime-ts-18572)
- Lee [server/runtime.ts:680](sql-server.md#src-server-runtime-ts-20250)
- Lee [worker/application.ts:371](sql-application.md#src-worker-application-ts-13789)
- Lee [worker/control/commercial.ts:113](sql-control.md#src-worker-control-commercial-ts-3929)
- Lee [worker/control/commercial.ts:428](sql-control.md#src-worker-control-commercial-ts-14977)
- Lee [worker/control/commercial.ts:541](sql-control.md#src-worker-control-commercial-ts-20252)
- Lee [worker/control/commercial.ts:743](sql-control.md#src-worker-control-commercial-ts-28259)
- Lee [worker/control/operations.ts:597](sql-control.md#src-worker-control-operations-ts-23884)
- Lee [worker/control/replenishment.ts:757](sql-control.md#src-worker-control-replenishment-ts-32444)
- Lee [worker/control/replenishment.ts:772](sql-control.md#src-worker-control-replenishment-ts-32991)
- Lee [worker/control/workspace.ts:296](sql-control.md#src-worker-control-workspace-ts-12414)
- Lee [worker/customers/service.ts:587](sql-customers.md#src-worker-customers-service-ts-23997)
- Lee [worker/customers/service.ts:615](sql-customers.md#src-worker-customers-service-ts-25018)
- Lee [worker/customers/service.ts:680](sql-customers.md#src-worker-customers-service-ts-27559)
- Lee [worker/delivery-notes/service.ts:134](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-5388)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)
- Lee [worker/notifications/service.ts:106](sql-notifications.md#src-worker-notifications-service-ts-4941)
- Lee [worker/operations/cash.ts:147](sql-operations.md#src-worker-operations-cash-ts-5727)
- Lee [worker/operations/cash.ts:323](sql-operations.md#src-worker-operations-cash-ts-12095)
- Lee [worker/returns/service.ts:104](sql-returns.md#src-worker-returns-service-ts-3653)
- Lee [worker/sales/service.ts:95](sql-sales.md#src-worker-sales-service-ts-4258)
- Lee [worker/sales/service.ts:104](sql-sales.md#src-worker-sales-service-ts-4521)
- Lee [worker/sales/service.ts:118](sql-sales.md#src-worker-sales-service-ts-5053)
- Lee [worker/sales/service.ts:152](sql-sales.md#src-worker-sales-service-ts-6882)
- Lee [worker/sales/service.ts:454](sql-sales.md#src-worker-sales-service-ts-18772)
- Lee [worker/sales/service.ts:518](sql-sales.md#src-worker-sales-service-ts-21888)
- Lee [worker/sales/service.ts:910](sql-sales.md#src-worker-sales-service-ts-37034)

### sale_payments

- Modifica [worker/operations/cash.ts:384](sql-operations.md#src-worker-operations-cash-ts-14410)
- Lee [worker/returns/service.ts:81](sql-returns.md#src-worker-returns-service-ts-2855)
- Modifica [worker/returns/service.ts:267](sql-returns.md#src-worker-returns-service-ts-11325)
- Lee [worker/returns/service.ts:283](sql-returns.md#src-worker-returns-service-ts-12008)
- Modifica [worker/sales/service.ts:673](sql-sales.md#src-worker-sales-service-ts-27963)
- Lee [worker/sales/service.ts:819](sql-sales.md#src-worker-sales-service-ts-33761)

### sale_promotion_allocations

- Modifica [worker/sales/service.ts:657](sql-sales.md#src-worker-sales-service-ts-27350)

### sale_promotions

- Modifica [worker/sales/service.ts:645](sql-sales.md#src-worker-sales-service-ts-26917)

### sale_receipts

- Modifica [worker/receipts/service.ts:63](sql-receipts.md#src-worker-receipts-service-ts-2000)
- Lee [worker/receipts/service.ts:83](sql-receipts.md#src-worker-receipts-service-ts-2602)
- Lee [worker/receipts/service.ts:89](sql-receipts.md#src-worker-receipts-service-ts-2909)
- Modifica [worker/receipts/service.ts:102](sql-receipts.md#src-worker-receipts-service-ts-3457)

### sale_return_events

Sin coincidencias literales.

### sale_return_item_lots

- Lee [worker/lots/service.ts:503](sql-lots.md#src-worker-lots-service-ts-21350)

### sale_return_items

- Lee [worker/control/commercial.ts:428](sql-control.md#src-worker-control-commercial-ts-14977)
- Lee [worker/control/commercial.ts:541](sql-control.md#src-worker-control-commercial-ts-20252)
- Lee [worker/control/operations.ts:597](sql-control.md#src-worker-control-operations-ts-23884)
- Lee [worker/control/replenishment.ts:772](sql-control.md#src-worker-control-replenishment-ts-32991)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/lots/service.ts:503](sql-lots.md#src-worker-lots-service-ts-21350)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)
- Lee [worker/returns/service.ts:52](sql-returns.md#src-worker-returns-service-ts-1833)
- Lee [worker/returns/service.ts:117](sql-returns.md#src-worker-returns-service-ts-4524)
- Lee [worker/returns/service.ts:176](sql-returns.md#src-worker-returns-service-ts-7132)

### sale_return_refunds

- Lee [worker/returns/service.ts:104](sql-returns.md#src-worker-returns-service-ts-3653)

### sale_returns

- Lee [server/runtime.ts:652](sql-server.md#src-server-runtime-ts-19408)
- Lee [worker/control/commercial.ts:428](sql-control.md#src-worker-control-commercial-ts-14977)
- Lee [worker/control/commercial.ts:541](sql-control.md#src-worker-control-commercial-ts-20252)
- Lee [worker/control/operations.ts:597](sql-control.md#src-worker-control-operations-ts-23884)
- Lee [worker/control/replenishment.ts:772](sql-control.md#src-worker-control-replenishment-ts-32991)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)
- Lee [worker/returns/service.ts:104](sql-returns.md#src-worker-returns-service-ts-3653)
- Lee [worker/returns/service.ts:130](sql-returns.md#src-worker-returns-service-ts-5085)
- Lee [worker/returns/service.ts:141](sql-returns.md#src-worker-returns-service-ts-5491)
- Lee [worker/returns/service.ts:165](sql-returns.md#src-worker-returns-service-ts-6521)
- Lee [worker/sales/service.ts:790](sql-sales.md#src-worker-sales-service-ts-32557)

### sales

- Lee [server/fiscal/service.ts:71](sql-server.md#src-server-fiscal-service-ts-2966)
- Modifica [server/runtime.ts:594](sql-server.md#src-server-runtime-ts-17876)
- Lee [server/sales-export-snapshot.ts:55](sql-server.md#src-server-sales-export-snapshot-ts-1587)
- Lee [worker/accounts/advances.ts:223](sql-accounts.md#src-worker-accounts-advances-ts-9756)
- Modifica [worker/accounts/advances.ts:250](sql-accounts.md#src-worker-accounts-advances-ts-11083)
- Modifica [worker/accounts/advances.ts:311](sql-accounts.md#src-worker-accounts-advances-ts-14162)
- Lee [worker/accounts/installments.ts:65](sql-accounts.md#src-worker-accounts-installments-ts-2595)
- Lee [worker/accounts/installments.ts:177](sql-accounts.md#src-worker-accounts-installments-ts-7843)
- Lee [worker/accounts/installments.ts:229](sql-accounts.md#src-worker-accounts-installments-ts-10109)
- Modifica [worker/application.ts:1396](sql-application.md#src-worker-application-ts-61289)
- Lee [worker/business-units/service.ts:41](sql-business-units.md#src-worker-business-units-service-ts-1574)
- Lee [worker/commercial-orders/delivery.ts:92](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-4428)
- Modifica [worker/commercial-orders/delivery.ts:179](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-8491)
- Lee [worker/commercial-orders/delivery.ts:222](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-10112)
- Lee [worker/commercial-orders/queries.ts:30](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-1461)
- Lee [worker/commercial-orders/queries.ts:37](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-2417)
- Lee [worker/commercial-orders/reservations.ts:171](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-7039)
- Lee [worker/commercial-orders/service.ts:403](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-17442)
- Lee [worker/commercial-orders/service.ts:439](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-19154)
- Lee [worker/commercial-orders/sources.ts:74](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-3361)
- Modifica [worker/customers/service.ts:284](sql-customers.md#src-worker-customers-service-ts-10501)
- Modifica [worker/customers/service.ts:321](sql-customers.md#src-worker-customers-service-ts-12064)
- Modifica [worker/customers/service.ts:354](sql-customers.md#src-worker-customers-service-ts-13416)
- Modifica [worker/customers/service.ts:499](sql-customers.md#src-worker-customers-service-ts-19431)
- Lee [worker/delivery-notes/service.ts:94](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-3614)
- Lee [worker/delivery-notes/service.ts:345](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-15684)
- Lee [worker/delivery-notes/service.ts:363](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-16397)
- Modifica [worker/imports/opening-accounts.ts:106](sql-imports.md#src-worker-imports-opening-accounts-ts-4257)
- Lee [worker/imports/opening-accounts.ts:179](sql-imports.md#src-worker-imports-opening-accounts-ts-7496)
- Modifica [worker/imports/opening-accounts.ts:225](sql-imports.md#src-worker-imports-opening-accounts-ts-9732)
- Modifica [worker/returns/service.ts:212](sql-returns.md#src-worker-returns-service-ts-8888)
- Modifica [worker/sales/service.ts:522](sql-sales.md#src-worker-sales-service-ts-22029)
- Modifica [worker/sales/service.ts:667](sql-sales.md#src-worker-sales-service-ts-27723)
- Modifica [worker/sales/service.ts:864](sql-sales.md#src-worker-sales-service-ts-35398)

### saved_views

- Lee [worker/control/workspace.ts:92](sql-control.md#src-worker-control-workspace-ts-3303)
- Lee [worker/control/workspace.ts:109](sql-control.md#src-worker-control-workspace-ts-3988)
- Modifica [worker/control/workspace.ts:115](sql-control.md#src-worker-control-workspace-ts-4364)
- Lee [worker/control/workspace.ts:130](sql-control.md#src-worker-control-workspace-ts-4824)
- Modifica [worker/control/workspace.ts:136](sql-control.md#src-worker-control-workspace-ts-5104)
- Lee [worker/control/workspace.ts:152](sql-control.md#src-worker-control-workspace-ts-5581)
- Lee [worker/control/workspace.ts:160](sql-control.md#src-worker-control-workspace-ts-5826)
- Modifica [worker/control/workspace.ts:167](sql-control.md#src-worker-control-workspace-ts-6205)
- Lee [worker/control/workspace.ts:174](sql-control.md#src-worker-control-workspace-ts-6511)

### schema_migrations

- Lee [server/backups/service.ts:241](sql-server.md#src-server-backups-service-ts-8754)
- Lee [server/backups/service.ts:312](sql-server.md#src-server-backups-service-ts-11595)
- Lee [worker/db/connection.ts:27](sql-db.md#src-worker-db-connection-ts-1305)
- Lee [worker/features/service.ts:419](sql-features.md#src-worker-features-service-ts-15554)
- Lee [worker/index.ts:13](sql-index.md#src-worker-index-ts-589)

### stock_movements

- Lee [worker/application.ts:1370](sql-application.md#src-worker-application-ts-60078)
- Modifica [worker/application.ts:1388](sql-application.md#src-worker-application-ts-60872)
- Modifica [worker/commercial-orders/delivery.ts:184](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-8704)
- Lee [worker/delivery-notes/service.ts:151](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-6133)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/lots/service.ts:531](sql-lots.md#src-worker-lots-service-ts-22874)
- Lee [worker/notifications/service.ts:38](sql-notifications.md#src-worker-notifications-service-ts-1600)
- Modifica [worker/purchases/service.ts:352](sql-purchases.md#src-worker-purchases-service-ts-13592)
- Lee [worker/purchases/service.ts:630](sql-purchases.md#src-worker-purchases-service-ts-23389)
- Lee [worker/purchases/service.ts:636](sql-purchases.md#src-worker-purchases-service-ts-23640)
- Lee [worker/purchases/service.ts:681](sql-purchases.md#src-worker-purchases-service-ts-25666)
- Lee [worker/returns/service.ts:52](sql-returns.md#src-worker-returns-service-ts-1833)
- Lee [worker/returns/service.ts:330](sql-returns.md#src-worker-returns-service-ts-13665)
- Lee [worker/sales/service.ts:744](sql-sales.md#src-worker-sales-service-ts-30193)
- Lee [worker/sales/service.ts:762](sql-sales.md#src-worker-sales-service-ts-30953)
- Lee [worker/sales/service.ts:803](sql-sales.md#src-worker-sales-service-ts-33179)
- Lee [worker/stock/repository.ts:37](sql-stock.md#src-worker-stock-repository-ts-1481)
- Modifica [worker/stock/repository.ts:110](sql-stock.md#src-worker-stock-repository-ts-4690)
- Lee [worker/stock/service.ts:95](sql-stock.md#src-worker-stock-service-ts-3218)
- Lee [worker/stock/service.ts:346](sql-stock.md#src-worker-stock-service-ts-13209)
- Lee [worker/stock/service.ts:361](sql-stock.md#src-worker-stock-service-ts-13793)

### stock_reservations

- Lee [worker/commercial-orders/delivery.ts:92](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-4428)
- Lee [worker/commercial-orders/delivery.ts:111](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-5533)
- Modifica [worker/commercial-orders/delivery.ts:130](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-6373)
- Modifica [worker/commercial-orders/delivery.ts:131](sql-commercial-orders.md#src-worker-commercial-orders-delivery-ts-6469)
- Lee [worker/commercial-orders/queries.ts:30](sql-commercial-orders.md#src-worker-commercial-orders-queries-ts-1461)
- Lee [worker/commercial-orders/reservations.ts:13](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-577)
- Lee [worker/commercial-orders/reservations.ts:72](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-3048)
- Modifica [worker/commercial-orders/reservations.ts:90](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-3969)
- Lee [worker/commercial-orders/reservations.ts:203](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-8906)
- Lee [worker/commercial-orders/reservations.ts:211](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-9593)
- Lee [worker/commercial-orders/reservations.ts:221](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-10055)
- Modifica [worker/commercial-orders/reservations.ts:229](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-10419)
- Modifica [worker/commercial-orders/reservations.ts:233](sql-commercial-orders.md#src-worker-commercial-orders-reservations-ts-10577)
- Lee [worker/commercial-orders/service.ts:403](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-17442)
- Lee [worker/commercial-orders/service.ts:482](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-21128)
- Modifica [worker/commercial-orders/service.ts:487](sql-commercial-orders.md#src-worker-commercial-orders-service-ts-21343)
- Lee [worker/commercial-orders/sources.ts:38](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-1781)
- Lee [worker/commercial-orders/sources.ts:94](sql-commercial-orders.md#src-worker-commercial-orders-sources-ts-4383)
- Lee [worker/features/service.ts:316](sql-features.md#src-worker-features-service-ts-12183)
- Lee [worker/features/service.ts:330](sql-features.md#src-worker-features-service-ts-12543)
- Lee [worker/locations/service.ts:794](sql-locations.md#src-worker-locations-service-ts-37802)
- Lee [worker/lots/service.ts:124](sql-lots.md#src-worker-lots-service-ts-4775)
- Lee [worker/lots/service.ts:395](sql-lots.md#src-worker-lots-service-ts-16567)
- Lee [worker/stock/repository.ts:83](sql-stock.md#src-worker-stock-repository-ts-3254)

### stock_transfer_events

- Lee [worker/locations/service.ts:727](sql-locations.md#src-worker-locations-service-ts-35286)
- Modifica [worker/locations/service.ts:747](sql-locations.md#src-worker-locations-service-ts-35936)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)

### stock_transfer_item_lots

- Modifica [worker/locations/service.ts:813](sql-locations.md#src-worker-locations-service-ts-38880)
- Lee [worker/locations/service.ts:822](sql-locations.md#src-worker-locations-service-ts-39190)
- Modifica [worker/locations/service.ts:831](sql-locations.md#src-worker-locations-service-ts-39580)
- Lee [worker/locations/service.ts:847](sql-locations.md#src-worker-locations-service-ts-40211)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)

### stock_transfer_items

- Lee [worker/control/replenishment.ts:802](sql-control.md#src-worker-control-replenishment-ts-34646)
- Lee [worker/delivery-notes/service.ts:158](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-6476)
- Modifica [worker/locations/service.ts:359](sql-locations.md#src-worker-locations-service-ts-18331)
- Modifica [worker/locations/service.ts:446](sql-locations.md#src-worker-locations-service-ts-21985)
- Lee [worker/locations/service.ts:667](sql-locations.md#src-worker-locations-service-ts-32780)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)

### stock_transfer_request_balances

- Lee [worker/features/service.ts:1049](sql-features.md#src-worker-features-service-ts-42733)
- Lee [worker/locations/service.ts:259](sql-locations.md#src-worker-locations-service-ts-13067)
- Lee [worker/locations/service.ts:620](sql-locations.md#src-worker-locations-service-ts-30453)

### stock_transfer_request_lines

- Modifica [worker/locations/service.ts:580](sql-locations.md#src-worker-locations-service-ts-28272)

### stock_transfer_requests

- Lee [worker/features/service.ts:1049](sql-features.md#src-worker-features-service-ts-42733)
- Lee [worker/locations/service.ts:259](sql-locations.md#src-worker-locations-service-ts-13067)
- Lee [worker/locations/service.ts:562](sql-locations.md#src-worker-locations-service-ts-27046)
- Modifica [worker/locations/service.ts:575](sql-locations.md#src-worker-locations-service-ts-27854)
- Lee [worker/locations/service.ts:575](sql-locations.md#src-worker-locations-service-ts-27854)
- Lee [worker/locations/service.ts:596](sql-locations.md#src-worker-locations-service-ts-28962)
- Modifica [worker/locations/service.ts:605](sql-locations.md#src-worker-locations-service-ts-29472)
- Lee [worker/locations/service.ts:612](sql-locations.md#src-worker-locations-service-ts-29816)

### stock_transfers

- Lee [server/excel.ts:413](sql-server.md#src-server-excel-ts-12638)
- Lee [worker/control/replenishment.ts:802](sql-control.md#src-worker-control-replenishment-ts-34646)
- Lee [worker/delivery-notes/service.ts:163](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-6765)
- Lee [worker/features/service.ts:1053](sql-features.md#src-worker-features-service-ts-43126)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/locations/service.ts:221](sql-locations.md#src-worker-locations-service-ts-11316)
- Lee [worker/locations/service.ts:259](sql-locations.md#src-worker-locations-service-ts-13067)
- Lee [worker/locations/service.ts:330](sql-locations.md#src-worker-locations-service-ts-16925)
- Modifica [worker/locations/service.ts:334](sql-locations.md#src-worker-locations-service-ts-17059)
- Modifica [worker/locations/service.ts:481](sql-locations.md#src-worker-locations-service-ts-23475)
- Modifica [worker/locations/service.ts:545](sql-locations.md#src-worker-locations-service-ts-26249)
- Lee [worker/locations/service.ts:625](sql-locations.md#src-worker-locations-service-ts-30813)
- Lee [worker/locations/service.ts:649](sql-locations.md#src-worker-locations-service-ts-31894)
- Lee [worker/locations/service.ts:658](sql-locations.md#src-worker-locations-service-ts-32273)
- Lee [worker/lots/trace.ts:11](sql-lots.md#src-worker-lots-trace-ts-399)

### supplier_credits

- Lee [worker/purchases/repository.ts:44](sql-purchases.md#src-worker-purchases-repository-ts-1289)
- Lee [worker/purchases/repository.ts:143](sql-purchases.md#src-worker-purchases-repository-ts-5141)
- Lee [worker/supplier-accounts/service-v45-draft.ts:319](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-13233)
- Lee [worker/supplier-accounts/service.ts:236](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-9666)

### supplier_invoice_inventory_valuations

- Lee [worker/supplier-invoices/service.ts:63](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-2572)
- Lee [worker/supplier-invoices/service.ts:117](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-4896)
- Lee [worker/supplier-invoices/service.ts:199](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-8477)
- Lee [worker/supplier-invoices/service.ts:279](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-11632)
- Lee [worker/supplier-invoices/service.ts:297](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-12364)
- Lee [worker/supplier-invoices/service.ts:345](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-14623)
- Modifica [worker/supplier-invoices/service.ts:373](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-16043)
- Lee [worker/supplier-invoices/service.ts:476](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-20260)
- Lee [worker/supplier-invoices/service.ts:648](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-27667)

### supplier_invoice_lines

- Lee [worker/features/service.ts:398](sql-features.md#src-worker-features-service-ts-14811)
- Lee [worker/purchases/service.ts:439](sql-purchases.md#src-worker-purchases-service-ts-16760)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:50](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-1963)
- Lee [worker/supplier-invoices/matching.ts:23](sql-supplier-invoices.md#src-worker-supplier-invoices-matching-ts-946)
- Lee [worker/supplier-invoices/pending-adjustments.ts:13](sql-supplier-invoices.md#src-worker-supplier-invoices-pending-adjustments-ts-462)
- Lee [worker/supplier-invoices/service.ts:63](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-2572)
- Lee [worker/supplier-invoices/service.ts:117](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-4896)
- Lee [worker/supplier-invoices/service.ts:199](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-8477)
- Lee [worker/supplier-invoices/service.ts:302](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-12638)
- Lee [worker/supplier-invoices/service.ts:345](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-14623)
- Lee [worker/supplier-invoices/service.ts:468](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-19840)
- Lee [worker/supplier-invoices/service.ts:571](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-24173)
- Lee [worker/supplier-invoices/service.ts:648](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-27667)
- Lee [worker/supplier-invoices/service.ts:825](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-35274)
- Lee [worker/supplier-invoices/service.ts:875](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-37212)
- Modifica [worker/supplier-invoices/service.ts:1054](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-44423)

### supplier_invoice_period_adjustments

- Lee [worker/reports/queries.ts:320](sql-reports.md#src-worker-reports-queries-ts-14774)
- Lee [worker/supplier-invoices/pending-adjustments.ts:13](sql-supplier-invoices.md#src-worker-supplier-invoices-pending-adjustments-ts-462)
- Lee [worker/supplier-invoices/service.ts:38](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-1659)
- Lee [worker/supplier-invoices/service.ts:74](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-3294)
- Modifica [worker/supplier-invoices/service.ts:80](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-3591)
- Lee [worker/supplier-invoices/service.ts:648](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-27667)

### supplier_invoices

- Lee [worker/accounts/advances.ts:228](sql-accounts.md#src-worker-accounts-advances-ts-10002)
- Modifica [worker/accounts/advances.ts:255](sql-accounts.md#src-worker-accounts-advances-ts-11481)
- Modifica [worker/accounts/advances.ts:316](sql-accounts.md#src-worker-accounts-advances-ts-14492)
- Lee [worker/accounts/installments.ts:65](sql-accounts.md#src-worker-accounts-installments-ts-2595)
- Lee [worker/accounts/installments.ts:103](sql-accounts.md#src-worker-accounts-installments-ts-4280)
- Lee [worker/accounts/installments.ts:137](sql-accounts.md#src-worker-accounts-installments-ts-5919)
- Lee [worker/accounts/installments.ts:177](sql-accounts.md#src-worker-accounts-installments-ts-7843)
- Lee [worker/accounts/installments.ts:229](sql-accounts.md#src-worker-accounts-installments-ts-10109)
- Lee [worker/features/service.ts:398](sql-features.md#src-worker-features-service-ts-14811)
- Modifica [worker/imports/opening-accounts.ts:101](sql-imports.md#src-worker-imports-opening-accounts-ts-3966)
- Lee [worker/imports/opening-accounts.ts:174](sql-imports.md#src-worker-imports-opening-accounts-ts-7246)
- Modifica [worker/imports/opening-accounts.ts:220](sql-imports.md#src-worker-imports-opening-accounts-ts-9441)
- Lee [worker/purchases/service.ts:439](sql-purchases.md#src-worker-purchases-service-ts-16760)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:45](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-1464)
- Lee [worker/supplier-accounts/service-v45-draft.ts:45](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-1464)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:183](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-7938)
- Modifica [worker/supplier-accounts/service-v45-draft.ts:274](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-11320)
- Lee [worker/supplier-accounts/service-v45-draft.ts:291](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-12028)
- Lee [worker/supplier-accounts/service-v45-draft.ts:314](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-12964)
- Lee [worker/supplier-accounts/service-v45-draft.ts:412](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-16888)
- Lee [worker/supplier-accounts/service-v45-draft.ts:441](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-18322)
- Lee [worker/supplier-invoices/matching.ts:23](sql-supplier-invoices.md#src-worker-supplier-invoices-matching-ts-946)
- Lee [worker/supplier-invoices/pending-adjustments.ts:13](sql-supplier-invoices.md#src-worker-supplier-invoices-pending-adjustments-ts-462)
- Lee [worker/supplier-invoices/service.ts:63](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-2572)
- Lee [worker/supplier-invoices/service.ts:117](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-4896)
- Lee [worker/supplier-invoices/service.ts:199](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-8477)
- Lee [worker/supplier-invoices/service.ts:302](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-12638)
- Lee [worker/supplier-invoices/service.ts:345](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-14623)
- Lee [worker/supplier-invoices/service.ts:468](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-19840)
- Lee [worker/supplier-invoices/service.ts:571](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-24173)
- Lee [worker/supplier-invoices/service.ts:642](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-27213)
- Lee [worker/supplier-invoices/service.ts:755](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-32226)
- Lee [worker/supplier-invoices/service.ts:803](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-34254)
- Modifica [worker/supplier-invoices/service.ts:832](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-35608)
- Lee [worker/supplier-invoices/service.ts:875](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-37212)
- Lee [worker/supplier-invoices/service.ts:915](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-38528)
- Modifica [worker/supplier-invoices/service.ts:928](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-39199)
- Lee [worker/supplier-invoices/service.ts:968](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-40800)
- Lee [worker/supplier-invoices/service.ts:1021](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-43119)
- Lee [worker/supplier-invoices/service.ts:1030](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-43537)
- Modifica [worker/supplier-invoices/service.ts:1034](sql-supplier-invoices.md#src-worker-supplier-invoices-service-ts-43681)
- Lee [worker/supplier-returns/service.ts:195](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-8207)
- Modifica [worker/supplier-returns/service.ts:267](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-11233)
- Lee [worker/supplier-returns/service.ts:305](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-13030)
- Modifica [worker/supplier-returns/service.ts:450](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-19241)
- Lee [worker/supplier-returns/service.ts:493](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-20832)
- Modifica [worker/supplier-returns/service.ts:843](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-34490)
- Lee [worker/supplier-returns/service.ts:853](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-34977)

### supplier_payables

- Lee [worker/features/service.ts:1079](sql-features.md#src-worker-features-service-ts-44214)
- Lee [worker/purchases/repository.ts:44](sql-purchases.md#src-worker-purchases-repository-ts-1289)
- Lee [worker/purchases/repository.ts:143](sql-purchases.md#src-worker-purchases-repository-ts-5141)
- Lee [worker/supplier-accounts/service-v45-draft.ts:259](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-10818)
- Lee [worker/supplier-accounts/service-v45-draft.ts:291](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-12028)
- Lee [worker/supplier-accounts/service-v45-draft.ts:441](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-18322)
- Lee [worker/supplier-accounts/service.ts:176](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-7232)
- Lee [worker/supplier-accounts/service.ts:208](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-8477)
- Lee [worker/supplier-accounts/service.ts:297](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-11751)

### supplier_payment_allocations

- Lee [worker/supplier-accounts/service-v45-draft.ts:314](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-12964)
- Lee [worker/supplier-accounts/service.ts:231](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-9405)

### supplier_payments

- Lee [worker/supplier-accounts/service-v45-draft.ts:69](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-2796)
- Lee [worker/supplier-accounts/service-v45-draft.ts:298](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-12395)
- Lee [worker/supplier-accounts/service-v45-draft.ts:453](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-18803)
- Lee [worker/supplier-accounts/service.ts:49](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-1837)
- Lee [worker/supplier-accounts/service.ts:215](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-8836)
- Lee [worker/supplier-accounts/service.ts:309](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-12224)

### supplier_quotations

- Lee [worker/control/replenishment.ts:450](sql-control.md#src-worker-control-replenishment-ts-17878)
- Modifica [worker/control/replenishment.ts:452](sql-control.md#src-worker-control-replenishment-ts-18113)
- Lee [worker/control/replenishment.ts:610](sql-control.md#src-worker-control-replenishment-ts-25484)
- Lee [worker/control/replenishment.ts:658](sql-control.md#src-worker-control-replenishment-ts-28493)
- Lee [worker/delivery-notes/service.ts:229](sql-delivery-notes.md#src-worker-delivery-notes-service-ts-9861)

### supplier_return_credit_applications

- Lee [worker/supplier-returns/service.ts:195](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-8207)
- Lee [worker/supplier-returns/service.ts:252](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-10590)
- Lee [worker/supplier-returns/service.ts:260](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-10913)
- Modifica [worker/supplier-returns/service.ts:282](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-12089)
- Modifica [worker/supplier-returns/service.ts:467](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-19982)

### supplier_return_credit_balances

- Lee [worker/features/service.ts:299](sql-features.md#src-worker-features-service-ts-11702)
- Lee [worker/supplier-accounts/service-v45-draft.ts:426](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-17660)
- Modifica [worker/supplier-returns/service.ts:274](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-11652)
- Lee [worker/supplier-returns/service.ts:300](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-12787)
- Modifica [worker/supplier-returns/service.ts:386](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-16351)
- Lee [worker/supplier-returns/service.ts:443](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-18838)
- Modifica [worker/supplier-returns/service.ts:460](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-19709)

### supplier_return_lines

- Lee [server/excel.ts:676](sql-server.md#src-server-excel-ts-21048)
- Lee [worker/lots/service.ts:66](sql-lots.md#src-worker-lots-service-ts-2326)
- Lee [worker/supplier-accounts/service-v45-draft.ts:412](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-16888)
- Lee [worker/supplier-accounts/service-v45-draft.ts:426](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-17660)
- Lee [worker/supplier-returns/service.ts:59](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-2626)
- Lee [worker/supplier-returns/service.ts:149](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-6282)
- Lee [worker/supplier-returns/service.ts:352](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-14871)
- Lee [worker/supplier-returns/service.ts:391](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-16613)
- Lee [worker/supplier-returns/service.ts:635](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-25393)
- Lee [worker/supplier-returns/service.ts:652](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-26178)
- Lee [worker/supplier-returns/service.ts:699](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-28106)
- Lee [worker/supplier-returns/service.ts:775](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-31325)
- Lee [worker/supplier-returns/service.ts:825](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-33543)
- Lee [worker/supplier-returns/service.ts:886](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-36150)
- Lee [worker/supplier-returns/service.ts:933](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-38417)
- Lee [worker/supplier-returns/service.ts:970](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-40100)
- Lee [worker/supplier-returns/service.ts:1022](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-42781)
- Lee [worker/supplier-returns/service.ts:1060](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-44508)
- Modifica [worker/supplier-returns/service.ts:1247](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-52757)

### supplier_return_settlements

- Lee [server/excel.ts:676](sql-server.md#src-server-excel-ts-21048)
- Lee [worker/features/service.ts:383](sql-features.md#src-worker-features-service-ts-14211)
- Lee [worker/lots/service.ts:66](sql-lots.md#src-worker-lots-service-ts-2326)
- Lee [worker/supplier-accounts/service-v45-draft.ts:412](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-16888)
- Lee [worker/supplier-accounts/service-v45-draft.ts:426](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-17660)
- Lee [worker/supplier-returns/service.ts:82](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-3521)
- Modifica [worker/supplier-returns/service.ts:136](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-5832)
- Lee [worker/supplier-returns/service.ts:149](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-6282)
- Lee [worker/supplier-returns/service.ts:361](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-15376)
- Modifica [worker/supplier-returns/service.ts:372](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-15876)
- Lee [worker/supplier-returns/service.ts:391](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-16613)
- Lee [worker/supplier-returns/service.ts:635](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-25393)
- Lee [worker/supplier-returns/service.ts:652](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-26178)
- Lee [worker/supplier-returns/service.ts:745](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-30039)
- Lee [worker/supplier-returns/service.ts:750](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-30312)
- Modifica [worker/supplier-returns/service.ts:761](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-30813)
- Lee [worker/supplier-returns/service.ts:775](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-31325)
- Lee [worker/supplier-returns/service.ts:834](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-34048)
- Modifica [worker/supplier-returns/service.ts:858](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-35207)
- Lee [worker/supplier-returns/service.ts:886](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-36150)
- Lee [worker/supplier-returns/service.ts:941](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-38875)
- Modifica [worker/supplier-returns/service.ts:955](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-39577)
- Lee [worker/supplier-returns/service.ts:970](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-40100)
- Lee [worker/supplier-returns/service.ts:1060](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-44508)

### supplier_returns

- Lee [server/excel.ts:676](sql-server.md#src-server-excel-ts-21048)
- Lee [worker/features/service.ts:299](sql-features.md#src-worker-features-service-ts-11702)
- Lee [worker/lots/service.ts:66](sql-lots.md#src-worker-lots-service-ts-2326)
- Lee [worker/supplier-accounts/service-v45-draft.ts:412](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-16888)
- Lee [worker/supplier-accounts/service-v45-draft.ts:426](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-17660)
- Lee [worker/supplier-returns/service.ts:59](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-2626)
- Modifica [worker/supplier-returns/service.ts:155](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-6663)
- Lee [worker/supplier-returns/service.ts:352](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-14871)
- Modifica [worker/supplier-returns/service.ts:397](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-16985)
- Lee [worker/supplier-returns/service.ts:560](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-23096)
- Lee [worker/supplier-returns/service.ts:627](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-25035)
- Lee [worker/supplier-returns/service.ts:699](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-28106)
- Modifica [worker/supplier-returns/service.ts:781](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-31697)
- Lee [worker/supplier-returns/service.ts:825](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-33543)
- Modifica [worker/supplier-returns/service.ts:892](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-36522)
- Lee [worker/supplier-returns/service.ts:933](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-38417)
- Modifica [worker/supplier-returns/service.ts:976](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-40484)
- Lee [worker/supplier-returns/service.ts:1013](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-42163)
- Lee [worker/supplier-returns/service.ts:1060](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-44508)
- Modifica [worker/supplier-returns/service.ts:1115](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-47033)
- Modifica [worker/supplier-returns/service.ts:1158](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-48835)
- Lee [worker/supplier-returns/service.ts:1191](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-50238)
- Modifica [worker/supplier-returns/service.ts:1234](sql-supplier-returns.md#src-worker-supplier-returns-service-ts-52322)

### suppliers

- Lee [worker/control/replenishment.ts:169](sql-control.md#src-worker-control-replenishment-ts-6692)
- Lee [worker/control/replenishment.ts:229](sql-control.md#src-worker-control-replenishment-ts-9490)
- Lee [worker/control/replenishment.ts:426](sql-control.md#src-worker-control-replenishment-ts-16899)
- Lee [worker/control/replenishment.ts:610](sql-control.md#src-worker-control-replenishment-ts-25484)
- Lee [worker/control/replenishment.ts:658](sql-control.md#src-worker-control-replenishment-ts-28493)
- Lee [worker/control/replenishment.ts:847](sql-control.md#src-worker-control-replenishment-ts-37064)
- Lee [worker/purchases/repository.ts:44](sql-purchases.md#src-worker-purchases-repository-ts-1289)
- Lee [worker/purchases/repository.ts:139](sql-purchases.md#src-worker-purchases-repository-ts-4961)
- Lee [worker/purchases/repository.ts:143](sql-purchases.md#src-worker-purchases-repository-ts-5141)
- Lee [worker/supplier-accounts/service-v45-draft.ts:81](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-3347)
- Lee [worker/supplier-accounts/service-v45-draft.ts:288](sql-supplier-accounts.md#src-worker-supplier-accounts-service-v45-draft-ts-11813)
- Lee [worker/supplier-accounts/service.ts:61](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-2388)
- Lee [worker/supplier-accounts/service.ts:205](sql-supplier-accounts.md#src-worker-supplier-accounts-service-ts-8262)

### terminal_locations

- Lee [server/runtime.ts:217](sql-server.md#src-server-runtime-ts-5534)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/locations/service.ts:256](sql-locations.md#src-worker-locations-service-ts-12789)
- Modifica [worker/locations/service.ts:298](sql-locations.md#src-worker-locations-service-ts-15217)
- Modifica [worker/operations/service.ts:104](sql-operations.md#src-worker-operations-service-ts-4738)

### terminals

- Lee [server/excel.ts:366](sql-server.md#src-server-excel-ts-11055)
- Lee [server/runtime.ts:429](sql-server.md#src-server-runtime-ts-12328)
- Lee [worker/control/workspace.ts:302](sql-control.md#src-worker-control-workspace-ts-12643)
- Lee [worker/locations/service.ts:117](sql-locations.md#src-worker-locations-service-ts-4406)
- Lee [worker/locations/service.ts:294](sql-locations.md#src-worker-locations-service-ts-15015)
- Lee [worker/notifications/service.ts:84](sql-notifications.md#src-worker-notifications-service-ts-3903)
- Lee [worker/operations/cash.ts:65](sql-operations.md#src-worker-operations-cash-ts-2631)
- Lee [worker/operations/service.ts:80](sql-operations.md#src-worker-operations-service-ts-3581)
- Modifica [worker/operations/service.ts:95](sql-operations.md#src-worker-operations-service-ts-4321)
- Modifica [worker/operations/service.ts:101](sql-operations.md#src-worker-operations-service-ts-4577)

### user_operating_locations

- Lee [worker/auth/service.ts:51](sql-auth.md#src-worker-auth-service-ts-1954)
- Modifica [worker/auth/service.ts:340](sql-auth.md#src-worker-auth-service-ts-14025)
- Modifica [worker/auth/service.ts:341](sql-auth.md#src-worker-auth-service-ts-14139)

### users

- Lee [server/cli.ts:69](sql-server.md#src-server-cli-ts-3027)
- Modifica [server/cli.ts:83](sql-server.md#src-server-cli-ts-3544)
- Lee [server/cli.ts:111](sql-server.md#src-server-cli-ts-4536)
- Modifica [server/cli.ts:119](sql-server.md#src-server-cli-ts-4857)
- Lee [server/cli.ts:128](sql-server.md#src-server-cli-ts-5313)
- Lee [server/cli.ts:151](sql-server.md#src-server-cli-ts-6206)
- Modifica [server/cli.ts:169](sql-server.md#src-server-cli-ts-6822)
- Lee [server/runtime.ts:476](sql-server.md#src-server-runtime-ts-13806)
- Lee [worker/auth/service.ts:47](sql-auth.md#src-worker-auth-service-ts-1612)
- Lee [worker/auth/service.ts:62](sql-auth.md#src-worker-auth-service-ts-2371)
- Lee [worker/auth/service.ts:74](sql-auth.md#src-worker-auth-service-ts-2805)
- Lee [worker/auth/service.ts:134](sql-auth.md#src-worker-auth-service-ts-5311)
- Modifica [worker/auth/service.ts:138](sql-auth.md#src-worker-auth-service-ts-5540)
- Lee [worker/auth/service.ts:188](sql-auth.md#src-worker-auth-service-ts-7310)
- Lee [worker/auth/service.ts:217](sql-auth.md#src-worker-auth-service-ts-8710)
- Lee [worker/auth/service.ts:226](sql-auth.md#src-worker-auth-service-ts-9087)
- Lee [worker/auth/service.ts:264](sql-auth.md#src-worker-auth-service-ts-11067)
- Lee [worker/auth/service.ts:279](sql-auth.md#src-worker-auth-service-ts-11577)
- Lee [worker/auth/service.ts:287](sql-auth.md#src-worker-auth-service-ts-11887)
- Modifica [worker/auth/service.ts:303](sql-auth.md#src-worker-auth-service-ts-12697)
- Modifica [worker/auth/service.ts:319](sql-auth.md#src-worker-auth-service-ts-13300)
- Modifica [worker/auth/service.ts:336](sql-auth.md#src-worker-auth-service-ts-13859)
- Lee [worker/auth/service.ts:359](sql-auth.md#src-worker-auth-service-ts-15006)
- Modifica [worker/auth/service.ts:364](sql-auth.md#src-worker-auth-service-ts-15301)
- Lee [worker/business-units/service.ts:27](sql-business-units.md#src-worker-business-units-service-ts-977)
- Lee [worker/control/commercial.ts:203](sql-control.md#src-worker-control-commercial-ts-6882)
- Lee [worker/control/workspace.ts:68](sql-control.md#src-worker-control-workspace-ts-2357)
- Modifica [worker/control/workspace.ts:81](sql-control.md#src-worker-control-workspace-ts-2921)
- Lee [worker/control/workspace.ts:302](sql-control.md#src-worker-control-workspace-ts-12643)

### weekly_snapshots

- Lee [worker/control/commercial.ts:234](sql-control.md#src-worker-control-commercial-ts-8246)
- Lee [worker/control/commercial.ts:689](sql-control.md#src-worker-control-commercial-ts-26138)
- Lee [worker/control/commercial.ts:711](sql-control.md#src-worker-control-commercial-ts-26986)
- Lee [worker/control/commercial.ts:720](sql-control.md#src-worker-control-commercial-ts-27445)
- Modifica [worker/control/commercial.ts:728](sql-control.md#src-worker-control-commercial-ts-27858)
- Lee [worker/control/commercial.ts:751](sql-control.md#src-worker-control-commercial-ts-28617)
