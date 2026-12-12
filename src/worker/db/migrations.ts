import entityExtensions from './migrations/065_entity_extensions.sql?raw';
import quoteWorkspaces from './migrations/066_quote_workspaces.sql?raw';
import documentLists from './migrations/064_document_lists.sql?raw';
import productVat from './migrations/063_product_vat.sql?raw';
import orderSources from './migrations/062_order_sources.sql?raw';
import collectionNumbers from './migrations/061_collection_numbers.sql?raw';
import chainSql from './migrations/060_commercial_chain.sql?raw';
import fiscalSql from './migrations/059_fiscal.sql?raw';
import type Database from 'better-sqlite3';
import { createHash } from 'node:crypto';
import productsSql from './migrations/002_products.sql?raw';
import inventorySql from './migrations/003_inventory.sql?raw';
import salesSql from './migrations/004_sales.sql?raw';
import usersSql from './migrations/005_users.sql?raw';
import webSql from './migrations/006_web_operations.sql?raw';
import adminSql from './migrations/007_system_admin.sql?raw';
import taxonomySql from './migrations/008_product_taxonomy.sql?raw';
import identificationSql from './migrations/009_product_identification.sql?raw';
import receiptsSql from './migrations/010_receipts.sql?raw';
import perlaSql from './migrations/011_perla_brand.sql?raw';
import perlaNegraSql from './migrations/012_perla_negra_brand.sql?raw';
import businessFeaturesSql from './migrations/013_business_features.sql?raw';
import suppliersPurchasesSql from './migrations/014_suppliers_purchases.sql?raw';
import costsProfitabilitySql from './migrations/015_costs_profitability.sql?raw';
import saleReturnsSql from './migrations/016_sale_returns.sql?raw';
import inventoryLotsSql from './migrations/017_inventory_lots.sql?raw';
import pricesPromotionsSql from './migrations/018_prices_promotions.sql?raw';
import notificationsComparisonsSql from './migrations/019_notifications_comparisons.sql?raw';
import supplierAccountsSql from './migrations/020_supplier_accounts.sql?raw';
import customersCreditSql from './migrations/021_customers_credit.sql?raw';
import locationsTransfersSql from './migrations/022_locations_transfers.sql?raw';
import locationScaleSql from './migrations/023_location_scale.sql?raw';
import controlWorkspaceSql from './migrations/024_control_workspace.sql?raw';
import control25 from './migrations/025_control_orders.sql?raw';
import control26 from './migrations/026_control_commercial.sql?raw';
import control27 from './migrations/027_control_counts.sql?raw';
import control28 from './migrations/028_control_agenda.sql?raw';
import control29 from './migrations/029_control_weekly.sql?raw';
import queryIndexes30 from './migrations/030_query_indexes.sql?raw';
import schemaCleanup31 from './migrations/031_schema_cleanup.sql?raw';
import entityAttributes32 from './migrations/032_entity_attributes.sql?raw';
import salesDocuments33 from './migrations/033_sales_documents.sql?raw';
import partiesAccounts34 from './migrations/034_parties_accounts.sql?raw';
import sharedRecords35 from './migrations/035_shared_records.sql?raw';
import deliveryNotes36 from './migrations/036_delivery_notes.sql?raw';
import preparedOrders37 from './migrations/037_prepared_orders.sql?raw';
import businessUnits38 from './migrations/038_business_units.sql?raw';
import featureModes40 from './migrations/040_feature_modes.sql?raw';
import expenses39 from './migrations/039_expenses.sql?raw';
import expensePayments41 from './migrations/041_expense_payments.sql?raw';
import lotTrace42 from './migrations/042_lot_trace.sql?raw';
import expenseRefunds43 from './migrations/043_expense_refunds.sql?raw';
import expenseDueDates44 from './migrations/044_expense_due_dates.sql?raw';
import supplierInvoices45 from './migrations/045_supplier_invoices.sql?raw';
import openingBalances47 from './migrations/047_opening_balances.sql?raw';
import consultantRole48 from './migrations/048_consultant_role.sql?raw';
import commercialDocuments49 from './migrations/049_commercial_documents_draft.sql?raw';
import advances50 from './migrations/050_advances_draft.sql?raw';
import supplierReturns51 from './migrations/051_supplier_returns_draft.sql?raw';
import wholesale52 from './migrations/052_wholesale_draft.sql?raw';
import funds53 from './migrations/053_funds_draft.sql?raw';
import commercialPlans54 from './migrations/054_commercial_plans_draft.sql?raw';
import branchSupply55 from './migrations/055_branch_supply.sql?raw';
import purchaseObservations56 from './migrations/056_purchase_observations.sql?raw';
import { DomainError } from '../../shared/errors';

export interface Migration {
  version: number;
  sql: string;
  rebuild?: boolean;
}
export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    sql: `CREATE TABLE app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    ) STRICT;`,
  },
  { version: 2, sql: productsSql },
  { version: 3, sql: inventorySql },
  { version: 4, sql: salesSql },
  { version: 5, sql: usersSql },
  { version: 6, sql: webSql },
  { version: 7, sql: adminSql },
  { version: 8, sql: taxonomySql },
  { version: 9, sql: identificationSql },
  { version: 10, sql: receiptsSql },
  { version: 11, sql: perlaSql },
  { version: 12, sql: perlaNegraSql },
  { version: 13, sql: businessFeaturesSql },
  { version: 14, sql: suppliersPurchasesSql },
  { version: 15, sql: costsProfitabilitySql },
  { version: 16, sql: saleReturnsSql },
  { version: 17, sql: inventoryLotsSql },
  { version: 18, sql: pricesPromotionsSql },
  { version: 19, sql: notificationsComparisonsSql },
  { version: 20, sql: supplierAccountsSql },
  { version: 21, sql: customersCreditSql },
  { version: 22, sql: locationsTransfersSql },
  { version: 23, sql: locationScaleSql },
  { version: 24, sql: controlWorkspaceSql },
  { version: 25, sql: control25 },
  { version: 26, sql: control26 },
  { version: 27, sql: control27 },
  { version: 28, sql: control28 },
  { version: 29, sql: control29 },
  { version: 30, sql: queryIndexes30 },
  { version: 31, sql: schemaCleanup31 },
  { version: 32, sql: entityAttributes32 },
  { version: 33, sql: salesDocuments33, rebuild: true },
  { version: 34, sql: partiesAccounts34, rebuild: true },
  { version: 35, sql: sharedRecords35, rebuild: true },
  { version: 36, sql: deliveryNotes36 },
  { version: 37, sql: preparedOrders37 },
  { version: 38, sql: businessUnits38 },
  { version: 39, sql: expenses39 },
  { version: 40, sql: featureModes40 },
  { version: 41, sql: expensePayments41, rebuild: true },
  { version: 42, sql: lotTrace42 },
  { version: 43, sql: expenseRefunds43 },
  { version: 44, sql: expenseDueDates44 },
  { version: 45, sql: supplierInvoices45, rebuild: true },
  { version: 47, sql: openingBalances47 },
  { version: 48, sql: consultantRole48, rebuild: true },
  { version: 49, sql: commercialDocuments49 },
  { version: 50, sql: advances50, rebuild: true },
  { version: 51, sql: supplierReturns51 },
  { version: 52, sql: wholesale52 },
  { version: 53, sql: funds53 },
  { version: 54, sql: commercialPlans54 },
  { version: 55, sql: branchSupply55 },
  { version: 56, sql: purchaseObservations56 },
  { version: 57, sql: `
    ALTER TABLE commercial_documents ADD COLUMN customer_reference TEXT;
    CREATE UNIQUE INDEX commercial_customer_reference
      ON commercial_documents(customer_id, customer_reference COLLATE NOCASE)
      WHERE customer_reference IS NOT NULL;
  ` },
  { version: 58, sql: `
    CREATE TABLE supplier_quotations (
      order_id TEXT PRIMARY KEY REFERENCES replenishment_orders(id),
      supplier_id TEXT NOT NULL REFERENCES parties(id),
      reference TEXT NOT NULL COLLATE NOCASE,
      UNIQUE(supplier_id, reference)
    ) STRICT;
  ` },
  { version: 59, sql: fiscalSql },
  {version:60,sql:chainSql},
  {version:61,sql:collectionNumbers},
  {version:62,sql:orderSources},
  {version:63,sql:productVat},
  {version:64,sql:documentLists},
  { version: 65, sql: entityExtensions },
  { version: 66, sql: quoteWorkspaces },
  { version: 67, sql: `
    ALTER TABLE supplier_quotations ADD COLUMN terms_json TEXT
      CHECK(terms_json IS NULL OR json_valid(terms_json));
  ` },
];
export const SCHEMA_VERSION = MIGRATIONS.at(-1)!.version;
const rawChecksum = (sql: string) => createHash('sha256').update(sql).digest('hex');
const checksum = (sql: string) => rawChecksum(sql.replace(/\r\n/g, '\n'));

export function migrate(database: Database.Database, migrations: Migration[] = MIGRATIONS): void {
  const exists = database
    .prepare("SELECT 1 FROM sqlite_master WHERE name='schema_migrations'")
    .get();
  const currentVersion = exists
    ? ((
        database.prepare('SELECT MAX(version) version FROM schema_migrations').get() as {
          version: number | null;
        }
      ).version ?? 0)
    : 0;
  const rebuild = migrations.some((m) => m.rebuild && m.version > currentVersion);
  const foreignKeys = database.pragma('foreign_keys', { simple: true });
  if (rebuild) {
    if (database.inTransaction)
      throw new Error('La reconstrucción del esquema requiere una transacción propia.');
    database.pragma('foreign_keys=OFF');
  }
  try {
    database
      .transaction(() => {
        database.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY,
    applied_at TEXT NOT NULL,
    checksum TEXT
  ) STRICT;`);
        const columns = database.pragma('table_info(schema_migrations)') as { name: string }[];
        if (!columns.some((column) => column.name === 'checksum'))
          database.exec('ALTER TABLE schema_migrations ADD COLUMN checksum TEXT');
        const current = database
          .prepare('SELECT MAX(version) AS version FROM schema_migrations')
          .get() as { version: number | null };
        const latest = migrations.at(-1)?.version ?? 0;
        if ((current.version ?? 0) > latest)
          throw new DomainError(
            'SCHEMA_TOO_NEW',
            'Esta base requiere una versión más reciente de Perla Negra. No se modificaron los datos.',
          );
        const applied = database
          .prepare('SELECT version, checksum FROM schema_migrations ORDER BY version')
          .all() as { version: number; checksum: string | null }[];
        for (const row of applied) {
          const original = migrations.find((migration) => migration.version === row.version);
          if (
            !original ||
            (row.checksum &&
              row.checksum !== checksum(original.sql) &&
              row.checksum !== rawChecksum(original.sql.replace(/\r?\n/g, '\r\n')))
          )
            throw new DomainError(
              'BACKUP_INVALID',
              'El historial de migraciones no coincide con esta aplicación.',
            );
          if (row.checksum !== checksum(original.sql))
            database
              .prepare('UPDATE schema_migrations SET checksum=? WHERE version=?')
              .run(checksum(original.sql), row.version);
        }
        for (const migration of migrations) {
          if (migration.version <= (current.version ?? 0)) continue;
          database.exec(migration.sql);
          if ((database.pragma('foreign_key_check') as unknown[]).length)
            throw new DomainError('BACKUP_INVALID', 'La migración dejó referencias inválidas.');
          database
            .prepare(
              'INSERT INTO schema_migrations (version, applied_at, checksum) VALUES (?, ?, ?)',
            )
            .run(migration.version, new Date().toISOString(), checksum(migration.sql));
        }
      })
      .immediate();
  } finally {
    if (rebuild) database.pragma(`foreign_keys=${foreignKeys ? 'ON' : 'OFF'}`);
    database.pragma('legacy_alter_table=OFF');
  }
}
