import type Database from 'better-sqlite3';
import {
  availableFeatures,
  defaultFeatureEnabled,
  featureForOperation,
  purchaseHistoryOperations,
  transferHistoryOperations,
} from '../../domain/features';
import { DomainError } from '../../shared/errors';
import {
  FeatureChangeInputSchema,
  type FeatureChangeInput,
  type FeatureFlags,
  type FeatureKey,
  type FeatureStatus,
} from '../../shared/features';
import type { User } from '../../shared/auth';
import { recordAudit } from '../auth/audit';
import { countPendingSupplierCostAdjustments } from '../supplier-invoices/pending-adjustments';
import { CommercialPlanService, minimumPlan } from '../plans/service';

type FeatureRow = { feature_key: FeatureKey; enabled: number; mode: 'ACTIVE' | 'CLOSING' | 'OFF' };

export class FeatureService {
  constructor(private readonly db: Database.Database) {}

  private planService(): CommercialPlanService | null {
    const available = this.db
      .prepare("SELECT 1 FROM sqlite_master WHERE type IN ('view','table') AND name='commercial_plan'")
      .get();
    return available ? new CommercialPlanService(this.db) : null;
  }

  private assertRequestedPlan(input: FeatureChangeInput): void {
    const plan = this.planService();
    if (!plan) return;
    for (const [key, enabled] of Object.entries(input.enabled))
      if (enabled) plan.assertAllowed(key as FeatureKey);
    for (const [key, mode] of Object.entries(input.modes ?? {}))
      if (mode === 'ACTIVE') plan.assertAllowed(key as FeatureKey);
  }

  preview(raw: FeatureChangeInput, actor: User) {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Solo el jefe o administrador puede cambiar funciones.');
    const input = FeatureChangeInputSchema.parse(raw);
    this.assertRequestedPlan(input);
    for (const key of [
      'REPLENISHMENT',
      'LOCATIONS_TRANSFERS',
      'CUSTOMER_ADVANCES',
      'SUPPLIER_ADVANCES',
      'SUPPLIER_RETURNS',
      'PURCHASE_INVOICING',
    ] as const) {
      const mode = input.modes?.[key];
      if (mode && input.enabled[key] !== undefined && input.enabled[key] !== (mode === 'ACTIVE'))
        throw new DomainError('VALIDATION', 'La función y su estado no coinciden.');
    }
    const current = this.status();
    if (current.revision !== input.expectedRevision)
      throw new DomainError(
        'REVISION_CONFLICT',
        'La configuración cambió. Actualizala antes de guardar.',
      );
    const next = { ...current.enabled, ...input.enabled };
    if (input.modes?.SUPPLIER_RETURNS)
      next.SUPPLIER_RETURNS = input.modes.SUPPLIER_RETURNS === 'ACTIVE';
    for (const feature of ['CUSTOMER_ADVANCES', 'SUPPLIER_ADVANCES'] as const) {
      if (input.modes?.[feature]) next[feature] = input.modes[feature] === 'ACTIVE';
    }
    if (input.modes?.REPLENISHMENT) next.REPLENISHMENT = input.modes.REPLENISHMENT === 'ACTIVE';
    if (input.modes?.LOCATIONS_TRANSFERS)
      next.LOCATIONS_TRANSFERS = input.modes.LOCATIONS_TRANSFERS === 'ACTIVE';
    const closing = (feature: 'REPLENISHMENT' | 'LOCATIONS_TRANSFERS') =>
      (input.modes?.[feature] ??
        (input.enabled[feature] === true
          ? 'ACTIVE'
          : current.features.find((item) => item.key === feature)?.mode)) === 'CLOSING';
    const rules: [FeatureKey, FeatureKey][] = [
      ['PURCHASE_INVOICING', 'SUPPLIERS_PURCHASES'],
      ['PURCHASE_INVOICING', 'SUPPLIER_ACCOUNTS'],
      ['EXPENSES', 'MONTHLY_DASHBOARD'],
      ['CUSTOMER_ORDERS', 'STOCK_CONTROL'],
      ['STOCK_RESERVATIONS', 'CUSTOMER_ORDERS'],
      ['STOCK_RESERVATIONS', 'STOCK_CONTROL'],
      ['PARTIAL_DELIVERIES', 'CUSTOMER_ORDERS'],
      ['PARTIAL_DELIVERIES', 'STOCK_CONTROL'],
      ['PARTIAL_DELIVERIES', 'DELIVERY_NOTES_SALES'],
      ['DELIVERY_NOTES_PURCHASES', 'SUPPLIERS_PURCHASES'],
      ['DELIVERY_NOTES_INTERNAL', 'LOCATIONS_TRANSFERS'],
      ['REPLENISHMENT', 'STOCK_CONTROL'],
      ['REPLENISHMENT', 'SUPPLIERS_PURCHASES'],
      ['SUPPLIER_ACCOUNTS', 'SUPPLIERS_PURCHASES'],
      ['CUSTOMER_CREDIT', 'CUSTOMERS'],
      ['CUSTOMER_ADVANCES', 'CUSTOMERS'],
      ['CUSTOMER_ADVANCES', 'CUSTOMER_CREDIT'],
      ['SUPPLIER_ADVANCES', 'SUPPLIER_ACCOUNTS'],
      ['SUPPLIER_RETURNS', 'SUPPLIERS_PURCHASES'],
      ['SUPPLIER_RETURNS', 'SUPPLIER_ACCOUNTS'],
      ['LOCATIONS_TRANSFERS', 'STOCK_CONTROL'],
    ];
    const dependencies = rules
      .filter(
        ([feature, required]) =>
          (next[feature] ||
            (feature === 'SUPPLIER_RETURNS' &&
              (input.modes?.SUPPLIER_RETURNS ??
                current.features.find((f) => f.key === 'SUPPLIER_RETURNS')?.mode) === 'CLOSING') ||
            ((feature === 'CUSTOMER_ADVANCES' || feature === 'SUPPLIER_ADVANCES') &&
              (input.modes?.[feature] ??
                current.features.find((item) => item.key === feature)?.mode) === 'CLOSING') ||
            ((feature === 'REPLENISHMENT' || feature === 'LOCATIONS_TRANSFERS') &&
              closing(feature))) &&
          !next[required] &&
          !(
            required === 'LOCATIONS_TRANSFERS' &&
            (input.modes?.LOCATIONS_TRANSFERS === 'CLOSING' ||
              (!input.modes?.LOCATIONS_TRANSFERS &&
                current.features.find((item) => item.key === required)?.mode === 'CLOSING'))
          ),
      )
      .map(([feature, requires]) => ({ feature, requires }));
    const pending: { feature: FeatureKey; count: number; description: string }[] = [];
    if (
      (current.enabled.SUPPLIER_RETURNS ||
        current.features.find((f) => f.key === 'SUPPLIER_RETURNS')?.mode === 'CLOSING') &&
      !next.SUPPLIER_RETURNS &&
      (input.modes?.SUPPLIER_RETURNS ??
        (input.enabled.SUPPLIER_RETURNS === true
          ? 'ACTIVE'
          : current.features.find((f) => f.key === 'SUPPLIER_RETURNS')?.mode)) !== 'CLOSING'
    ) {
      const count = this.pendingSupplierReturns();
      if (count)
        pending.push({
          feature: 'SUPPLIER_RETURNS',
          count,
          description: 'Devoluciones o saldos a favor pendientes',
        });
    }
    if (current.enabled.CUSTOMER_ORDERS && !next.CUSTOMER_ORDERS) {
      const count = this.pendingCommercialOrders();
      if (count)
        pending.push({
          feature: 'CUSTOMER_ORDERS',
          count,
          description: 'Pedidos o reservas pendientes',
        });
    }
    if (current.enabled.STOCK_RESERVATIONS && !next.STOCK_RESERVATIONS) {
      const count = this.pendingReservations();
      if (count)
        pending.push({ feature: 'STOCK_RESERVATIONS', count, description: 'Reservas pendientes' });
    }
    if (current.enabled.PARTIAL_DELIVERIES && !next.PARTIAL_DELIVERIES) {
      const count = this.pendingCommercialOrders();
      if (count)
        pending.push({
          feature: 'PARTIAL_DELIVERIES',
          count,
          description: 'Pedidos pendientes de entrega',
        });
    }
    for (const [feature, direction] of [
      ['CUSTOMER_ADVANCES', 'IN'],
      ['SUPPLIER_ADVANCES', 'OUT'],
    ] as const) {
      const oldMode = current.features.find((f) => f.key === feature)?.mode;
      const desired =
        input.modes?.[feature] ??
        (input.enabled[feature] === true
          ? 'ACTIVE'
          : input.enabled[feature] === false
            ? oldMode === 'CLOSING'
              ? 'CLOSING'
              : 'OFF'
            : oldMode);
      if ((current.enabled[feature] || oldMode === 'CLOSING') && desired === 'OFF') {
        const count = this.pendingAdvances(direction);
        if (count) pending.push({ feature, count, description: 'Anticipos con saldo disponible' });
      }
    }
    const checks: [FeatureKey, string, string][] = [
      [
        'LOTS',
        'SELECT COUNT(*) n FROM products WHERE lots_enabled=1',
        'Productos con control de lotes activo',
      ],
      [
        'STOCK_CONTROL',
        'SELECT COUNT(*) n FROM products WHERE lots_enabled=1',
        'Productos con control de lotes activo',
      ],
      [
        'CUSTOMERS',
        'SELECT COUNT(*) n FROM account_credits WHERE sale_id IS NOT NULL',
        'Saldos a favor de clientes',
      ],
      [
        'SUPPLIER_ACCOUNTS',
        'SELECT COUNT(*) n FROM account_credits WHERE purchase_id IS NOT NULL',
        'Saldos a favor de proveedores',
      ],
      [
        'EXPENSES',
        "SELECT COUNT(*) n FROM expenses WHERE status='POSTED' AND balance_cents>0",
        'Gastos pendientes de pago',
      ],
      [
        'REPLENISHMENT',
        "SELECT COUNT(*) n FROM replenishment_orders WHERE status IN ('ORDERED','PARTIAL')",
        'Pedidos de reposición pendientes',
      ],
      [
        'LOCATIONS_TRANSFERS',
        "SELECT COUNT(*) n FROM stock_transfers WHERE status='IN_TRANSIT'",
        'Traslados en tránsito',
      ],
      [
        'CUSTOMERS',
        "SELECT COUNT(*) n FROM customer_receivables WHERE status='OPEN' AND balance_cents>0",
        'Saldos pendientes por cobrar',
      ],
      [
        'SUPPLIER_ACCOUNTS',
        "SELECT COUNT(*) n FROM supplier_payables WHERE status='OPEN' AND balance_cents>0",
        'Compras pendientes de pago',
      ],
    ];
    for (const [feature, sql, description] of checks) {
      const wasClosing =
        (feature === 'REPLENISHMENT' || feature === 'LOCATIONS_TRANSFERS') &&
        current.features.find((item) => item.key === feature)?.mode === 'CLOSING';
      if (
        (current.enabled[feature] || wasClosing) &&
        !next[feature] &&
        !(feature === 'REPLENISHMENT' && closing('REPLENISHMENT')) &&
        !(feature === 'LOCATIONS_TRANSFERS' && closing('LOCATIONS_TRANSFERS'))
      ) {
        const count = (this.db.prepare(sql).get() as { n: number }).n;
        if (count) pending.push({ feature, count, description });
      }
    }
    if (current.enabled.OPENING_IMPORTS && !next.OPENING_IMPORTS) {
      const count = this.pendingOpenings();
      if (count)
        pending.push({
          feature: 'OPENING_IMPORTS',
          count,
          description: 'Saldos iniciales pendientes',
        });
    }
    const oldInvoiceMode =
      current.features.find((feature) => feature.key === 'PURCHASE_INVOICING')?.mode ??
      (current.enabled.PURCHASE_INVOICING ? 'ACTIVE' : 'OFF');
    const desiredInvoiceMode =
      input.modes?.PURCHASE_INVOICING ??
      (input.enabled.PURCHASE_INVOICING === undefined ||
      (oldInvoiceMode === 'CLOSING' && input.enabled.PURCHASE_INVOICING === false)
        ? oldInvoiceMode
        : input.enabled.PURCHASE_INVOICING
          ? 'ACTIVE'
          : 'OFF');
    if (oldInvoiceMode !== 'OFF' && desiredInvoiceMode === 'OFF') {
      const count = this.pendingSeparateReceipts();
      if (count)
        pending.push({
          feature: 'PURCHASE_INVOICING',
          count,
          description: 'Recepciones pendientes de facturar',
        });
      const invoices = this.pendingSupplierInvoices();
      if (invoices)
        pending.push({
          feature: 'PURCHASE_INVOICING',
          count: invoices,
          description: 'Facturas pendientes de pago o conciliación',
        });
      const adjustments = countPendingSupplierCostAdjustments(this.db);
      if (adjustments)
        pending.push({
          feature: 'PURCHASE_INVOICING',
          count: adjustments,
          description: 'Ajustes de costo sin aplicar',
        });
    }
    return { revision: current.revision, dependencies, pending };
  }

  private pendingSupplierReturns(): number {
    if (
      !this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_returns'")
        .get()
    )
      return 0;
    return (
      this.db
        .prepare(
          `SELECT (SELECT COUNT(*) FROM supplier_returns WHERE status IN ('DRAFT','SENT')) +
      (SELECT COUNT(*) FROM supplier_return_credit_balances WHERE balance_cents>0) n`,
        )
        .get() as { n: number }
    ).n;
  }

  private pendingReservations(): number {
    if (
      !this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='stock_reservations'")
        .get()
    )
      return 0;
    return (
      this.db.prepare('SELECT COUNT(*) n FROM stock_reservations WHERE quantity_base>0').get() as {
        n: number;
      }
    ).n;
  }

  private pendingCommercialOrders(): number {
    if (
      !this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'")
        .get()
    )
      return 0;
    return (
      this.db
        .prepare(
          `SELECT COUNT(*) n FROM commercial_documents d
      WHERE d.kind='ORDER' AND (d.status IN ('DRAFT','CONFIRMED','PARTIAL') OR EXISTS (
        SELECT 1 FROM commercial_lines l JOIN stock_reservations r ON r.line_id=l.id
        WHERE l.document_id=d.id AND r.quantity_base>0
      ))`,
        )
        .get() as { n: number }
    ).n;
  }

  private pendingOpenings(): number {
    if (
      !this.db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='opening_balances'")
        .get()
    )
      return 0;
    return (
      this.db.prepare('SELECT COUNT(*) n FROM opening_balances WHERE balance_cents>0').get() as {
        n: number;
      }
    ).n;
  }

  private pendingAdvances(direction: 'IN' | 'OUT'): number {
    if (
      !this.db
        .prepare("SELECT 1 FROM pragma_table_info('account_payments') WHERE name='is_advance'")
        .get()
    )
      return 0;
    return (
      this.db
        .prepare(
          `SELECT COUNT(*) n FROM account_payments p WHERE p.is_advance=1 AND p.direction=?
      AND p.amount_cents > COALESCE((SELECT SUM(a.amount_cents) FROM account_payment_allocations a WHERE a.payment_id=p.id AND a.reversed_at_utc IS NULL),0)
      + COALESCE((SELECT SUM(r.amount_cents) FROM account_payments r WHERE r.advance_parent_id=p.id),0)`,
        )
        .get(direction) as { n: number }
    ).n;
  }

  private pendingSeparateReceipts(): number {
    const hasReturns = Boolean(
      this.db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_return_settlements'",
        )
        .get(),
    );
    return (
      this.db
        .prepare(
          `SELECT COUNT(*) n FROM purchases p
      WHERE p.receipt_only=1 AND p.status='RECEIVED' AND EXISTS (
        SELECT 1 FROM purchase_items pi WHERE pi.purchase_id=p.id
        AND pi.quantity_base > COALESCE((SELECT SUM(a.quantity_base) FROM invoice_receipt_allocations a WHERE a.purchase_item_id=pi.id),0)
        ${hasReturns ? 'AND NOT EXISTS (SELECT 1 FROM supplier_return_settlements s WHERE s.replacement_item_id=pi.id)' : ''}
      )`,
        )
        .get() as { n: number }
    ).n;
  }

  private pendingSupplierInvoices(): number {
    return (
      this.db
        .prepare(
          `SELECT COUNT(*) n FROM supplier_invoices i
      WHERE i.status='POSTED' AND (i.balance_cents>0 OR EXISTS (
        SELECT 1 FROM supplier_invoice_lines l WHERE l.invoice_id=i.id AND l.product_id IS NOT NULL
        AND l.quantity_base > COALESCE((SELECT SUM(a.quantity_base) FROM invoice_receipt_allocations a WHERE a.invoice_line_id=l.id),0)
      ))`,
        )
        .get() as { n: number }
    ).n;
  }

  private schemaAvailability(): Map<FeatureKey, boolean> {
    const tables = new Set(
      (
        this.db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as {
          name: string;
        }[]
      ).map((row) => row.name),
    );
    const versions = new Set(
      (this.db.prepare('SELECT version FROM schema_migrations').all() as { version: number }[]).map(
        (row) => row.version,
      ),
    );
    const groups: { keys: FeatureKey[]; version: number; tables: string[] }[] = [
      { keys: ['PURCHASE_INVOICING'], version: 45, tables: ['supplier_invoices'] },
      { keys: ['OPENING_IMPORTS'], version: 47, tables: ['opening_balances'] },
      {
        keys: ['QUOTATIONS', 'CUSTOMER_ORDERS', 'STOCK_RESERVATIONS', 'PARTIAL_DELIVERIES'],
        version: 49,
        tables: ['commercial_documents', 'commercial_lines', 'stock_reservations'],
      },
      {
        keys: ['CUSTOMER_ADVANCES', 'SUPPLIER_ADVANCES'],
        version: 50,
        tables: ['account_payments', 'account_payment_allocations'],
      },
      {
        keys: ['SUPPLIER_RETURNS'],
        version: 51,
        tables: [
          'supplier_returns',
          'supplier_return_lines',
          'supplier_return_settlements',
          'supplier_return_credit_balances',
          'supplier_return_credit_applications',
        ],
      },
      {
        keys: ['PRODUCT_PRESENTATIONS', 'CUSTOMER_PRICE_LISTS', 'PAYMENT_TERMS'],
        version: 52,
        tables: [
          'product_presentations',
          'price_lists',
          'price_list_items',
          'obligation_installments',
          'installment_allocations',
        ],
      },
      {
        keys: ['MANUAL_TREASURY', 'PERIOD_LOCKS'],
        version: 53,
        tables: ['fund_accounts', 'fund_movements'],
      },
    ];
    return new Map(
      groups.flatMap((group) =>
        group.keys.map(
          (key) =>
            [
              key,
              versions.has(group.version) && group.tables.every((table) => tables.has(table)),
            ] as const,
        ),
      ),
    );
  }

  status(): FeatureStatus {
    const planService = this.planService();
    const currentPlan = planService?.status() ?? { plan: 'LEGACY' as const, revision: 0 };
    const labels = {
      LEGACY: 'Configuración actual',
      NEGRA: 'Perla Negra',
      NACAR: 'Perla Nácar',
      DORADA: 'Perla Dorada',
    };
    const schemaFeatures = this.schemaAvailability();
    const revision = (
      this.db.prepare('SELECT features_revision FROM business_settings WHERE id=1').get() as {
        features_revision: number;
      }
    ).features_revision;
    const rows = this.db
      .prepare('SELECT feature_key,enabled,mode FROM business_features')
      .all() as FeatureRow[];
    const persisted = new Map(rows.map((row) => [row.feature_key, Boolean(row.enabled)]));
    const enabled = Object.fromEntries(
      availableFeatures.map((feature) => [
        feature.key,
        persisted.get(feature.key) ?? defaultFeatureEnabled(feature.key),
      ]),
    ) as FeatureFlags;
    return {
      plan: {
        code: currentPlan.plan,
        label: labels[currentPlan.plan],
        revision: currentPlan.revision,
      },
      revision,
      enabled,
      features: availableFeatures.map((feature) => ({
        ...feature,
        entitled: planService?.isAllowed(feature.key, currentPlan.plan) ?? true,
        available: schemaFeatures.get(feature.key) ?? true,
        minimumPlan: minimumPlan[feature.key],
        enabled: enabled[feature.key],
        previouslyConfigured:
          (feature.key === 'CUSTOMER_ADVANCES' ||
            feature.key === 'SUPPLIER_ADVANCES' ||
            feature.key === 'MANUAL_TREASURY' ||
            feature.key === 'PERIOD_LOCKS') &&
          persisted.has(feature.key),
        mode:
          rows.find((row) => row.feature_key === feature.key)?.mode ??
          (enabled[feature.key] ? 'ACTIVE' : 'OFF'),
      })),
    };
  }

  isEnabled(feature: FeatureKey): boolean {
    return this.status().enabled[feature] && (this.planService()?.isAllowed(feature) ?? true);
  }

  assertOperation(operation: string, role?: User['role']): void {
    if (
      (role === 'OWNER' || role === 'ADMIN') &&
      ['commercialQuotes.list', 'commercialQuotes.detail', 'commercialOrders.list', 'commercialOrders.detail'].includes(operation) &&
      this.schemaAvailability().get('CUSTOMER_ORDERS') &&
      this.db.prepare('SELECT 1 FROM commercial_documents LIMIT 1').get()
    )
      return;
    const entitledFeature = featureForOperation(operation);
    if (entitledFeature && this.status().enabled[entitledFeature])
      this.planService()?.assertAllowed(entitledFeature);
    if (
      operation.startsWith('supplierInvoices.') &&
      this.status().features.find((feature) => feature.key === 'PURCHASE_INVOICING')?.mode ===
        'CLOSING' &&
      (role === 'OWNER' || role === 'ADMIN')
    )
      return;
    if (
      operation === 'funds.paymentAccounts' &&
      (role === 'OWNER' || role === 'ADMIN' || role === 'SUPERVISOR') &&
      this.status().features.find((feature) => feature.key === 'MANUAL_TREASURY')
        ?.previouslyConfigured
    )
      return;
    if (
      (role === 'OWNER' || role === 'ADMIN') &&
      (['funds.accounts', 'funds.movements'].includes(operation) ||
        ['periodLocks.status', 'periodLocks.reopen'].includes(operation))
    ) {
      const key = operation.startsWith('funds.') ? 'MANUAL_TREASURY' : 'PERIOD_LOCKS';
      if (this.status().features.find((feature) => feature.key === key)?.previouslyConfigured)
        return;
    }
    if (
      operation.startsWith('supplierReturns.') &&
      this.status().features.find((f) => f.key === 'SUPPLIER_RETURNS')?.mode === 'CLOSING' &&
      (role === 'OWNER' || role === 'ADMIN') &&
      [
        'list',
        'detail',
        'locations',
        'cancel',
        'send',
        'credit',
        'creditBalance',
        'applyCreditBalance',
        'reverseCreditApplication',
        'creditHistory',
        'replacement',
        'nonfinancial',
        'returnPhysical',
      ].includes(operation.slice('supplierReturns.'.length))
    )
      return;
    if (
      !this.isEnabled('SUPPLIER_RETURNS') &&
      (role === 'OWNER' || role === 'ADMIN') &&
      ['supplierReturns.list', 'supplierReturns.detail', 'supplierReturns.creditHistory'].includes(
        operation,
      )
    )
      return;
    for (const [feature, prefix] of [
      ['CUSTOMER_ADVANCES', 'customerAdvances.'],
      ['SUPPLIER_ADVANCES', 'supplierAdvances.'],
    ] as const) {
      if (
        operation.startsWith(prefix) &&
        this.status().features.find((f) => f.key === feature)?.mode === 'OFF' &&
        (role === 'OWNER' || role === 'ADMIN') &&
        ['list', 'history', 'summary'].includes(operation.slice(prefix.length))
      )
        return;
      if (
        operation.startsWith(prefix) &&
        this.status().features.find((f) => f.key === feature)?.mode === 'CLOSING' &&
        (role === 'OWNER' || role === 'ADMIN') &&
        ['list', 'history', 'summary', 'apply', 'refund', 'reverse'].includes(
          operation.slice(prefix.length),
        )
      )
        return;
    }
    if (
      !this.isEnabled('EXPENSES') &&
      (role === 'OWNER' || role === 'ADMIN') &&
      [
        'expenses.list',
        'expenses.payments',
        'expenses.refundPayment',
        'expenses.pay',
        'expenses.reverse',
      ].includes(operation)
    )
      return;
    const transferMode = this.status().features.find(
      (feature) => feature.key === 'LOCATIONS_TRANSFERS',
    )?.mode;
    if (
      transferMode === 'CLOSING' &&
      [
        'transfers.list',
        'transfers.detail',
        'transfers.receive',
        'transfers.cancel',
        'transfers.requests',
        'transfers.closeRequest',
        'locations.list',
        'locations.inventory',
        'locations.summary',
      ].includes(operation)
    )
      return;
    if (
      transferHistoryOperations.has(operation) &&
      !this.isEnabled('LOCATIONS_TRANSFERS') &&
      (role === 'OWNER' || role === 'ADMIN')
    )
      return;
    if (
      purchaseHistoryOperations.has(operation) &&
      !this.isEnabled('SUPPLIERS_PURCHASES') &&
      role !== 'OWNER' &&
      role !== 'ADMIN'
    )
      throw new DomainError(
        'FORBIDDEN',
        'Solo el jefe puede consultar o corregir compras mientras la función está desactivada.',
      );
    const feature = featureForOperation(operation);
    if (
      (feature === 'STOCK_RESERVATIONS' || feature === 'PARTIAL_DELIVERIES') &&
      !this.isEnabled('CUSTOMER_ORDERS')
    )
      throw new DomainError('FORBIDDEN', 'La función de pedidos está desactivada para el negocio.');
    if (feature && !this.isEnabled(feature))
      throw new DomainError('FORBIDDEN', 'Esta función está desactivada para el negocio.');
  }

  change(raw: FeatureChangeInput, actor: User): FeatureStatus {
    if (!actor.active || !['OWNER', 'ADMIN'].includes(actor.role))
      throw new DomainError('FORBIDDEN', 'Solo el jefe o administrador puede cambiar funciones.');
    const input = FeatureChangeInputSchema.parse(raw);
    this.assertRequestedPlan(input);
    return this.db
      .transaction(() => {
        const current = this.status();
        if (current.revision !== input.expectedRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'La configuración cambió. Actualizala antes de guardar.',
          );
        const next: FeatureFlags = {
          REPLENISHMENT: input.enabled.REPLENISHMENT ?? current.enabled.REPLENISHMENT,
          STOCK_CONTROL: input.enabled.STOCK_CONTROL ?? current.enabled.STOCK_CONTROL,
          MONTHLY_DASHBOARD: input.enabled.MONTHLY_DASHBOARD ?? current.enabled.MONTHLY_DASHBOARD,
          RECEIPTS: input.enabled.RECEIPTS ?? current.enabled.RECEIPTS,
          PRODUCT_LABELS: input.enabled.PRODUCT_LABELS ?? current.enabled.PRODUCT_LABELS,
          SUPPLIERS_PURCHASES:
            input.enabled.SUPPLIERS_PURCHASES ?? current.enabled.SUPPLIERS_PURCHASES,
          COSTS_MARGIN: input.enabled.COSTS_MARGIN ?? current.enabled.COSTS_MARGIN,
          RETURNS: input.enabled.RETURNS ?? current.enabled.RETURNS,
          LOTS: input.enabled.LOTS ?? current.enabled.LOTS,
          PROMOTIONS: input.enabled.PROMOTIONS ?? current.enabled.PROMOTIONS,
          NOTIFICATIONS: input.enabled.NOTIFICATIONS ?? current.enabled.NOTIFICATIONS,
          SUPPLIER_ACCOUNTS: input.enabled.SUPPLIER_ACCOUNTS ?? current.enabled.SUPPLIER_ACCOUNTS,
          CUSTOMERS: input.enabled.CUSTOMERS ?? current.enabled.CUSTOMERS,
          CUSTOMER_CREDIT: input.enabled.CUSTOMER_CREDIT ?? current.enabled.CUSTOMER_CREDIT,
          LOCATIONS_TRANSFERS:
            input.enabled.LOCATIONS_TRANSFERS ?? current.enabled.LOCATIONS_TRANSFERS,
          DELIVERY_NOTES_SALES:
            input.enabled.DELIVERY_NOTES_SALES ?? current.enabled.DELIVERY_NOTES_SALES,
          DELIVERY_NOTES_PURCHASES:
            input.enabled.DELIVERY_NOTES_PURCHASES ?? current.enabled.DELIVERY_NOTES_PURCHASES,
          DELIVERY_NOTES_INTERNAL:
            input.enabled.DELIVERY_NOTES_INTERNAL ?? current.enabled.DELIVERY_NOTES_INTERNAL,
          PREPARED_ORDERS: input.enabled.PREPARED_ORDERS ?? current.enabled.PREPARED_ORDERS,
          BUSINESS_UNITS: input.enabled.BUSINESS_UNITS ?? current.enabled.BUSINESS_UNITS,
          EXPENSES: input.enabled.EXPENSES ?? current.enabled.EXPENSES,
          PURCHASE_INVOICING:
            input.enabled.PURCHASE_INVOICING ?? current.enabled.PURCHASE_INVOICING,
          QUOTATIONS: input.enabled.QUOTATIONS ?? current.enabled.QUOTATIONS,
          CUSTOMER_ORDERS: input.enabled.CUSTOMER_ORDERS ?? current.enabled.CUSTOMER_ORDERS,
          STOCK_RESERVATIONS:
            input.enabled.STOCK_RESERVATIONS ?? current.enabled.STOCK_RESERVATIONS,
          PARTIAL_DELIVERIES:
            input.enabled.PARTIAL_DELIVERIES ?? current.enabled.PARTIAL_DELIVERIES,
          CUSTOMER_ADVANCES: input.enabled.CUSTOMER_ADVANCES ?? current.enabled.CUSTOMER_ADVANCES,
          OPENING_IMPORTS: input.enabled.OPENING_IMPORTS ?? current.enabled.OPENING_IMPORTS,
          SUPPLIER_RETURNS: input.enabled.SUPPLIER_RETURNS ?? current.enabled.SUPPLIER_RETURNS,
          MANUAL_TREASURY: input.enabled.MANUAL_TREASURY ?? current.enabled.MANUAL_TREASURY,
          PERIOD_LOCKS: input.enabled.PERIOD_LOCKS ?? current.enabled.PERIOD_LOCKS,
          PRODUCT_PRESENTATIONS:
            input.enabled.PRODUCT_PRESENTATIONS ?? current.enabled.PRODUCT_PRESENTATIONS,
          CUSTOMER_PRICE_LISTS:
            input.enabled.CUSTOMER_PRICE_LISTS ?? current.enabled.CUSTOMER_PRICE_LISTS,
          PAYMENT_TERMS: input.enabled.PAYMENT_TERMS ?? current.enabled.PAYMENT_TERMS,
          SUPPLIER_ADVANCES: input.enabled.SUPPLIER_ADVANCES ?? current.enabled.SUPPLIER_ADVANCES,
        };
        const oldInvoiceMode =
          current.features.find((f) => f.key === 'PURCHASE_INVOICING')?.mode ??
          (current.enabled.PURCHASE_INVOICING ? 'ACTIVE' : 'OFF');
        const invoiceMode =
          input.modes?.PURCHASE_INVOICING ??
          (input.enabled.PURCHASE_INVOICING === undefined ||
          (oldInvoiceMode === 'CLOSING' && input.enabled.PURCHASE_INVOICING === false)
            ? oldInvoiceMode
            : input.enabled.PURCHASE_INVOICING
              ? 'ACTIVE'
              : 'OFF');
        if (
          input.modes?.PURCHASE_INVOICING &&
          input.enabled.PURCHASE_INVOICING !== undefined &&
          input.enabled.PURCHASE_INVOICING !== (invoiceMode === 'ACTIVE')
        )
          throw new DomainError('VALIDATION', 'La función y su estado no coinciden.');
        if (invoiceMode === 'CLOSING' && oldInvoiceMode === 'OFF')
          throw new DomainError('VALIDATION', 'Activá facturas antes de ponerlas en cierre.');
        if (invoiceMode !== 'OFF' && (!next.SUPPLIERS_PURCHASES || !next.SUPPLIER_ACCOUNTS))
          throw new DomainError(
            'VALIDATION',
            'Conservá Compras y Cuenta de proveedores para cerrar facturas.',
          );
        next.PURCHASE_INVOICING = invoiceMode === 'ACTIVE';
        const advanceModes = new Map<
          'CUSTOMER_ADVANCES' | 'SUPPLIER_ADVANCES',
          { oldMode: 'ACTIVE' | 'CLOSING' | 'OFF'; mode: 'ACTIVE' | 'CLOSING' | 'OFF' }
        >();
        const oldReturnMode =
          current.features.find((f) => f.key === 'SUPPLIER_RETURNS')?.mode ??
          (current.enabled.SUPPLIER_RETURNS ? 'ACTIVE' : 'OFF');
        const returnMode =
          input.modes?.SUPPLIER_RETURNS ??
          (input.enabled.SUPPLIER_RETURNS === undefined ||
          (oldReturnMode === 'CLOSING' && input.enabled.SUPPLIER_RETURNS === false)
            ? oldReturnMode
            : input.enabled.SUPPLIER_RETURNS
              ? 'ACTIVE'
              : 'OFF');
        if (
          input.modes?.SUPPLIER_RETURNS &&
          input.enabled.SUPPLIER_RETURNS !== undefined &&
          input.enabled.SUPPLIER_RETURNS !== (returnMode === 'ACTIVE')
        )
          throw new DomainError('VALIDATION', 'La función y su estado no coinciden.');
        if (returnMode === 'CLOSING' && oldReturnMode === 'OFF')
          throw new DomainError('VALIDATION', 'Activá devoluciones antes de ponerlas en cierre.');
        if (returnMode !== 'OFF' && (!next.SUPPLIERS_PURCHASES || !next.SUPPLIER_ACCOUNTS))
          throw new DomainError(
            'VALIDATION',
            'Conservá Compras y Cuenta de proveedores para cerrar devoluciones.',
          );
        if (oldReturnMode !== 'OFF' && returnMode === 'OFF' && this.pendingSupplierReturns())
          throw new DomainError('VALIDATION', 'Hay devoluciones o saldos a favor pendientes.');
        next.SUPPLIER_RETURNS = returnMode === 'ACTIVE';
        for (const [feature, direction] of [
          ['CUSTOMER_ADVANCES', 'IN'],
          ['SUPPLIER_ADVANCES', 'OUT'],
        ] as const) {
          const oldMode =
            current.features.find((f) => f.key === feature)?.mode ??
            (current.enabled[feature] ? 'ACTIVE' : 'OFF');
          const mode =
            input.modes?.[feature] ??
            (input.enabled[feature] === undefined ||
            (oldMode === 'CLOSING' && input.enabled[feature] === false)
              ? oldMode
              : input.enabled[feature]
                ? 'ACTIVE'
                : 'OFF');
          if (
            input.modes?.[feature] &&
            input.enabled[feature] !== undefined &&
            input.enabled[feature] !== (mode === 'ACTIVE')
          )
            throw new DomainError('VALIDATION', 'La función y su estado no coinciden.');
          if (mode === 'CLOSING' && oldMode === 'OFF')
            throw new DomainError('VALIDATION', 'Activá anticipos antes de ponerlos en cierre.');
          if (
            mode !== 'OFF' &&
            !(feature === 'CUSTOMER_ADVANCES'
              ? next.CUSTOMERS && next.CUSTOMER_CREDIT
              : next.SUPPLIER_ACCOUNTS && next.SUPPLIERS_PURCHASES)
          )
            throw new DomainError(
              'VALIDATION',
              'Conservá las cuentas activas para operar o cerrar anticipos.',
            );
          if (oldMode !== 'OFF' && mode === 'OFF' && this.pendingAdvances(direction))
            throw new DomainError(
              'VALIDATION',
              'Hay anticipos con saldo disponible. Aplicalos o reintegralos antes de desactivar.',
            );
          advanceModes.set(feature, { oldMode, mode });
          next[feature] = mode === 'ACTIVE';
        }
        for (const [key, ready] of this.schemaAvailability())
          if (next[key] && !ready)
            throw new DomainError(
              'VALIDATION',
              'La función todavía no está disponible: actualizá el esquema del sistema.',
            );
        if (current.enabled.OPENING_IMPORTS && !next.OPENING_IMPORTS && this.pendingOpenings() > 0)
          throw new DomainError(
            'VALIDATION',
            'Hay saldos iniciales pendientes. Resolvelos antes de desactivar Importación inicial.',
          );
        if (
          current.enabled.CUSTOMER_ORDERS &&
          !next.CUSTOMER_ORDERS &&
          this.pendingCommercialOrders()
        )
          throw new DomainError(
            'VALIDATION',
            'Hay pedidos o reservas pendientes. Resolvelos antes de desactivar.',
          );
        if (next.CUSTOMER_ORDERS && !next.STOCK_CONTROL)
          throw new DomainError('VALIDATION', 'Pedidos necesita Control de stock.');
        if (next.STOCK_RESERVATIONS && (!next.CUSTOMER_ORDERS || !next.STOCK_CONTROL))
          throw new DomainError('VALIDATION', 'Reservas necesita Pedidos y Control de stock.');
        if (
          next.PARTIAL_DELIVERIES &&
          (!next.CUSTOMER_ORDERS || !next.STOCK_CONTROL || !next.DELIVERY_NOTES_SALES)
        )
          throw new DomainError(
            'VALIDATION',
            'Entregas parciales necesita Pedidos, Control de stock y Remitos a clientes.',
          );
        if (
          current.enabled.STOCK_RESERVATIONS &&
          !next.STOCK_RESERVATIONS &&
          this.pendingReservations()
        )
          throw new DomainError(
            'VALIDATION',
            'Hay reservas pendientes. Resolvelas antes de desactivar.',
          );
        if (
          current.enabled.PARTIAL_DELIVERIES &&
          !next.PARTIAL_DELIVERIES &&
          this.pendingCommercialOrders()
        )
          throw new DomainError(
            'VALIDATION',
            'Hay pedidos pendientes de entrega. Resolvelos antes de desactivar.',
          );
        if (next.PURCHASE_INVOICING) {
          if (!next.SUPPLIERS_PURCHASES || !next.SUPPLIER_ACCOUNTS)
            throw new DomainError(
              'VALIDATION',
              'Facturas necesita Compras y Cuenta de proveedores.',
            );
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_invoices'",
              )
              .get()
          )
            throw new DomainError('VALIDATION', 'Facturas de proveedores aún no está disponible.');
        }
        if (oldInvoiceMode !== 'OFF' && invoiceMode === 'OFF') {
          const pendingAdjustments = countPendingSupplierCostAdjustments(this.db);
          if (pendingAdjustments)
            throw new DomainError(
              'VALIDATION',
              `Hay ${pendingAdjustments} ajustes de costo sin aplicar.`,
            );
          const pendingReceipts = this.pendingSeparateReceipts();
          if (pendingReceipts)
            throw new DomainError(
              'VALIDATION',
              `Hay ${pendingReceipts} recepciones pendientes de facturar.`,
            );
          const pending = this.pendingSupplierInvoices();
          if (pending)
            throw new DomainError(
              'VALIDATION',
              `Hay ${pending} facturas pendientes de pago o conciliación.`,
            );
        }
        if (
          (current.enabled.LOTS && !next.LOTS) ||
          (current.enabled.STOCK_CONTROL && !next.STOCK_CONTROL)
        ) {
          const count = (
            this.db.prepare('SELECT COUNT(*) n FROM products WHERE lots_enabled=1').get() as {
              n: number;
            }
          ).n;
          if (count)
            throw new DomainError(
              'VALIDATION',
              `No se puede desactivar Lotes o Stock: ${count} productos tienen control de lotes activo. Sus movimientos deben permanecer protegidos.`,
            );
        }
        for (const [feature, column, label] of [
          ['CUSTOMERS', 'sale_id', 'clientes'],
          ['SUPPLIER_ACCOUNTS', 'purchase_id', 'proveedores'],
        ] as const) {
          if (current.enabled[feature] && !next[feature]) {
            const count = (
              this.db
                .prepare(`SELECT COUNT(*) n FROM account_credits WHERE ${column} IS NOT NULL`)
                .get() as { n: number }
            ).n;
            if (count)
              throw new DomainError(
                'VALIDATION',
                `Hay ${count} saldos a favor de ${label}. No se puede desactivar mientras no haya un circuito seguro para resolverlos.`,
              );
          }
        }
        if (current.enabled.EXPENSES && !next.EXPENSES) {
          const pending = (
            this.db
              .prepare("SELECT COUNT(*) n FROM expenses WHERE status='POSTED' AND balance_cents>0")
              .get() as { n: number }
          ).n;
          if (pending)
            throw new DomainError(
              'VALIDATION',
              `Hay ${pending} gastos pendientes de pago. Resolvelos antes de desactivar Gastos.`,
            );
        }
        if (next.EXPENSES && !next.MONTHLY_DASHBOARD)
          throw new DomainError('VALIDATION', 'Gastos necesita Resultados para operar.');
        const oldMode =
          current.features.find((feature) => feature.key === 'REPLENISHMENT')?.mode ??
          (current.enabled.REPLENISHMENT ? 'ACTIVE' : 'OFF');
        const requestedMode =
          input.modes?.REPLENISHMENT ??
          (input.enabled.REPLENISHMENT === undefined ||
          (oldMode === 'CLOSING' && input.enabled.REPLENISHMENT === false)
            ? oldMode
            : input.enabled.REPLENISHMENT
              ? 'ACTIVE'
              : 'OFF');
        const oldTransferMode =
          current.features.find((feature) => feature.key === 'LOCATIONS_TRANSFERS')?.mode ??
          (current.enabled.LOCATIONS_TRANSFERS ? 'ACTIVE' : 'OFF');
        const requestedTransferMode =
          input.modes?.LOCATIONS_TRANSFERS ??
          (input.enabled.LOCATIONS_TRANSFERS === undefined ||
          (oldTransferMode === 'CLOSING' && input.enabled.LOCATIONS_TRANSFERS === false)
            ? oldTransferMode
            : input.enabled.LOCATIONS_TRANSFERS
              ? 'ACTIVE'
              : 'OFF');
        if (
          input.modes?.LOCATIONS_TRANSFERS &&
          input.enabled.LOCATIONS_TRANSFERS !== undefined &&
          input.enabled.LOCATIONS_TRANSFERS !== (requestedTransferMode === 'ACTIVE')
        )
          throw new DomainError('VALIDATION', 'La función y su estado no coinciden.');
        if (requestedTransferMode === 'CLOSING' && oldTransferMode === 'OFF')
          throw new DomainError('VALIDATION', 'Activá Ubicaciones antes de ponerla en cierre.');
        if (requestedTransferMode === 'CLOSING' && !next.STOCK_CONTROL)
          throw new DomainError('VALIDATION', 'Para cerrar Ubicaciones necesitás Stock activo.');
        next.LOCATIONS_TRANSFERS = requestedTransferMode === 'ACTIVE';
        if (
          input.modes?.REPLENISHMENT &&
          input.enabled.REPLENISHMENT !== undefined &&
          input.enabled.REPLENISHMENT !== (requestedMode === 'ACTIVE')
        )
          throw new DomainError('VALIDATION', 'La función y su estado no coinciden.');
        next.REPLENISHMENT = requestedMode === 'ACTIVE';
        if (requestedMode === 'CLOSING' && oldMode === 'OFF')
          throw new DomainError('VALIDATION', 'Activá Reposición antes de ponerla en cierre.');
        if (requestedMode === 'CLOSING' && (!next.STOCK_CONTROL || !next.SUPPLIERS_PURCHASES))
          throw new DomainError(
            'VALIDATION',
            'Para cerrar Reposición necesitás Stock y Proveedores y compras activos.',
          );
        if (next.DELIVERY_NOTES_PURCHASES && !next.SUPPLIERS_PURCHASES)
          throw new DomainError(
            'VALIDATION',
            'Remitos de proveedores necesita Proveedores y compras.',
          );
        if (
          next.DELIVERY_NOTES_INTERNAL &&
          !next.LOCATIONS_TRANSFERS &&
          requestedTransferMode !== 'CLOSING'
        )
          throw new DomainError('VALIDATION', 'Remitos internos necesita Ubicaciones y traslados.');
        if (next.REPLENISHMENT && (!next.STOCK_CONTROL || !next.SUPPLIERS_PURCHASES))
          throw new DomainError(
            'VALIDATION',
            'Reposición necesita Control de stock y Proveedores y compras.',
          );
        if (next.SUPPLIER_ACCOUNTS && !next.SUPPLIERS_PURCHASES)
          throw new DomainError(
            'VALIDATION',
            'Cuenta de proveedores necesita Proveedores y compras.',
          );
        if (next.CUSTOMER_CREDIT && !next.CUSTOMERS)
          throw new DomainError('VALIDATION', 'Cuenta corriente necesita Clientes.');
        if (next.LOCATIONS_TRANSFERS && !next.STOCK_CONTROL)
          throw new DomainError('VALIDATION', 'Ubicaciones y traslados necesita Control de stock.');
        if (requestedMode === 'OFF' && oldMode !== 'OFF') {
          const pending = (
            this.db
              .prepare(
                "SELECT COUNT(*) n FROM replenishment_orders WHERE status IN ('ORDERED','PARTIAL')",
              )
              .get() as { n: number }
          ).n;
          if (pending)
            throw new DomainError(
              'VALIDATION',
              'Recibí o cancelá los pedidos pendientes antes de desactivar Reposición.',
            );
        }
        if (requestedTransferMode === 'OFF' && oldTransferMode !== 'OFF') {
          if (this.db.prepare("SELECT 1 FROM sqlite_master WHERE type='view' AND name='stock_transfer_request_balances'").get() &&
              this.db.prepare(`SELECT 1 FROM stock_transfer_requests r JOIN stock_transfer_request_balances b ON b.request_id=r.id
                WHERE r.closed_at_utc IS NULL AND b.covered_base<b.requested_base LIMIT 1`).get())
            throw new DomainError('VALIDATION', 'Cerrá o completá los pedidos internos antes de desactivar Ubicaciones y traslados.');
          const inTransit = (
            this.db
              .prepare("SELECT COUNT(*) n FROM stock_transfers WHERE status='IN_TRANSIT'")
              .get() as { n: number }
          ).n;
          if (inTransit)
            throw new DomainError(
              'VALIDATION',
              `Hay ${inTransit} ${inTransit === 1 ? 'traslado en tránsito' : 'traslados en tránsito'}. Recibilos o cancelalos antes de desactivar la función.`,
            );
        }
        if (!next.CUSTOMERS && current.enabled.CUSTOMERS) {
          const pending = (
            this.db
              .prepare(
                "SELECT COUNT(*) n FROM customer_receivables WHERE status='OPEN' AND balance_cents>0",
              )
              .get() as { n: number }
          ).n;
          if (pending)
            throw new DomainError(
              'VALIDATION',
              `Hay ${pending} ${pending === 1 ? 'saldo pendiente' : 'saldos pendientes'}. Conservá Clientes para poder cobrarlos.`,
            );
        }
        if (!next.SUPPLIER_ACCOUNTS && current.enabled.SUPPLIER_ACCOUNTS) {
          const pending = (
            this.db
              .prepare(
                "SELECT COUNT(*) AS n FROM supplier_payables WHERE status='OPEN' AND balance_cents>0",
              )
              .get() as { n: number }
          ).n;
          if (pending)
            throw new DomainError(
              'VALIDATION',
              `Hay ${pending} ${pending === 1 ? 'compra pendiente' : 'compras pendientes'}. Registrá los pagos antes de desactivar la cuenta.`,
            );
        }
        const changed = availableFeatures.filter(
          (feature) => current.enabled[feature.key] !== next[feature.key],
        );
        if (
          !changed.length &&
          invoiceMode === oldInvoiceMode &&
          returnMode === oldReturnMode &&
          requestedMode === oldMode &&
          requestedTransferMode === oldTransferMode &&
          [...advanceModes.values()].every(({ oldMode, mode }) => oldMode === mode)
        )
          return current;
        const now = new Date().toISOString();
        const update = this.db.prepare(
          `INSERT INTO business_features(enabled,updated_at_utc,feature_key,mode) VALUES (?,?,?,?)
           ON CONFLICT(feature_key) DO UPDATE SET enabled=excluded.enabled,updated_at_utc=excluded.updated_at_utc,mode=excluded.mode`,
        );
        for (const feature of changed)
          update.run(
            Number(next[feature.key]),
            now,
            feature.key,
            feature.key === 'PURCHASE_INVOICING'
              ? invoiceMode
              : feature.key === 'REPLENISHMENT'
                ? requestedMode
                : feature.key === 'SUPPLIER_RETURNS'
                  ? returnMode
                  : feature.key === 'LOCATIONS_TRANSFERS'
                    ? requestedTransferMode
                    : advanceModes.has(feature.key as 'CUSTOMER_ADVANCES' | 'SUPPLIER_ADVANCES')
                      ? advanceModes.get(feature.key as 'CUSTOMER_ADVANCES' | 'SUPPLIER_ADVANCES')!
                          .mode
                      : next[feature.key]
                        ? 'ACTIVE'
                        : 'OFF',
          );
        if (!changed.some((f) => f.key === 'PURCHASE_INVOICING') && invoiceMode !== oldInvoiceMode)
          update.run(Number(next.PURCHASE_INVOICING), now, 'PURCHASE_INVOICING', invoiceMode);
        if (!changed.some((f) => f.key === 'SUPPLIER_RETURNS') && returnMode !== oldReturnMode)
          update.run(Number(next.SUPPLIER_RETURNS), now, 'SUPPLIER_RETURNS', returnMode);
        if (
          !changed.some((feature) => feature.key === 'REPLENISHMENT') &&
          requestedMode !== oldMode
        )
          update.run(Number(next.REPLENISHMENT), now, 'REPLENISHMENT', requestedMode);
        if (
          !changed.some((feature) => feature.key === 'LOCATIONS_TRANSFERS') &&
          requestedTransferMode !== oldTransferMode
        )
          update.run(
            Number(next.LOCATIONS_TRANSFERS),
            now,
            'LOCATIONS_TRANSFERS',
            requestedTransferMode,
          );
        for (const [feature, state] of advanceModes)
          if (!changed.some((f) => f.key === feature) && state.mode !== state.oldMode)
            update.run(Number(next[feature]), now, feature, state.mode);
        if (current.enabled.STOCK_CONTROL && !next.STOCK_CONTROL)
          this.db
            .prepare(
              'UPDATE products SET stock_initialized=0,revision=revision+1,updated_at_utc=? WHERE track_stock=1',
            )
            .run(now);
        this.db
          .prepare(
            'UPDATE business_settings SET features_revision=features_revision+1,updated_at_utc=? WHERE id=1',
          )
          .run(now);
        recordAudit(this.db, actor, 'settings.features.save', '1');
        return this.status();
      })
      .immediate();
  }
}
