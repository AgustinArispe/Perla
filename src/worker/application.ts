import {readRecipe,recipeAccess} from './reports/assistant-recipes';
import {reportQuery} from '../shared/report-recipes';
import {setSources} from './commercial-orders/sources';
import { captureAuditState, recordMutationAudit } from './control/commercial';
import { ExpenseService } from './expenses/service';
import { receiveForSupplierInvoices } from './supplier-invoices/linked-receipt';
import { InstallmentService } from './accounts/installments';
import { PresentationService } from './products/presentations';
import { PriceListService } from './pricing/price-lists';
import { FundsService } from './funds/service';
import { PeriodLockService } from './accounts/period-locks';
import { CommercialOrderService } from './commercial-orders/service';
import { CommercialOrderQueries } from './commercial-orders/queries';
import { DraftReservations } from './commercial-orders/reservations';
import { CommercialDeliveryService } from './commercial-orders/delivery';
import { ExpensePostSchema, ExpenseReverseSchema, ExpensePaySchema } from '../shared/expenses';
import { ControlService } from './control/service';
import { BusinessUnitService } from './business-units/service';
import { PRIMARY_UNIT_ID } from '../shared/business-units';
import { PrivateQuotes } from './commercial-orders/private-quotes';
import {lookupReferences} from './commercial-orders/reference-lookup';
import { LocationInventorySchema } from '../shared/locations';
import type Database from 'better-sqlite3';
import { z } from 'zod';
import { DocumentFlow,directFlow,movementFlow } from '../shared/document-assistant';
import { deliveryNoteFeatures } from '../shared/delivery-notes';
import { AuthService } from './auth/service';
import { recordAudit } from './auth/audit';
import { CatalogRepository } from './products/repository';
import { CatalogImporter } from './products/import';
import { StockService } from './stock/service';
import { DraftRepository } from './drafts';
import { SalesService } from './sales/service';
import { validateRequest, RequestSchemas } from '../shared/requests';
import { AdvanceService } from './accounts/advances';
import { SupplierReturnsService } from './supplier-returns/service';
import { traceLot } from './lots/trace';
import {
  BootstrapSchema,
  LoginSchema,
  UserSaveSchema,
  ChangePasswordSchema,
  UnlockUserSchema,
} from '../shared/auth';
import {
  ProductSearchSchema,
  ProductSaveSchema,
  SetActiveSchema,
  ApplyImportSchema,
  SaveDraftSchema,
  TaxonomySaveSchema,
  ProductLabelListSchema,
  ProductLabelCreateSchema,
  ProductLabelPrintSchema,
  DraftBodySchema,
  IdSchema,
} from '../shared/catalog';
import { CheckoutSchema, VoidSchema, SalesSearchSchema } from '../shared/sales';
import type { SaleDetail } from '../shared/sales';
import {
  StockCountSchema,
  StockRecordSchema,
  StockSearchSchema,
  StockMovementsSchema,
} from '../shared/stock';
import { DomainError } from '../shared/errors';
import { MonthlyReports } from './reports/queries';
import { ReceiptService } from './receipts/service';
import {
  ReceiptCreateSchema,
  ReceiptListSchema,
  ReceiptMarkPrintedSchema,
} from '../shared/receipts';
import { ComparisonRequestSchema, MonthlyRequestSchema } from '../shared/reports';
import { NotificationMarkReadSchema } from '../shared/notifications';
import { NotificationService } from './notifications/service';
import { FeatureService } from './features/service';
import { PreparedOrderService } from './prepared-orders/service';
import {
  PreparedOrderCreateSchema,
  PreparedOrderListSchema,
  PreparedOrderNumberSchema,
  PreparedOrderCancelSchema,
} from '../shared/prepared-orders';
import { DeliveryNoteService } from './delivery-notes/service';
import {
  DeliveryNoteCreateSchema,
  DeliveryNoteListSchema,
  DeliveryNoteSourcesSchema,
  DeliveryNoteIdSchema,
  DeliveryNoteActionSchema,
} from '../shared/delivery-notes';
import { PurchaseService } from './purchases/service';
import {
  PurchaseDraftSaveSchema,
  PurchaseReceiveSchema,
  PurchaseSearchSchema,
  PurchaseVoidSchema,
  SupplierSaveSchema,
  SupplierSearchSchema,
  SupplierSetActiveSchema,
} from '../shared/purchases';
import { CostReferenceSchema } from '../shared/costs';
import { CostService } from './costs/service';
import { ReturnConfirmSchema } from '../shared/returns';
import { ReturnService } from './returns/service';
import { LotService } from './lots/service';
import { LotReconcileSchema, LotSetBlockedSchema } from '../shared/lots';
import { PriceChangeService } from './pricing/service';
import { PriceConfirmSchema, PricePreviewSchema } from '../shared/pricing';
import { PromotionService } from './promotions/service';
import { PromotionSaveSchema } from '../shared/promotions';
import { SupplierPaymentInputSchema } from '../shared/supplier-accounts';
import { SupplierAccountService } from './supplier-accounts/service';
import { SupplierAccountService as SupplierAccountServiceV45 } from './supplier-accounts/service-v45-draft';
import { SupplierInvoiceService } from './supplier-invoices/service';
import {
  SupplierInvoiceCreateSchema,
  SupplierInvoiceMatchSchema,
} from '../shared/supplier-invoices';
import { CashService } from './operations/cash';
import {
  CustomerCollectionInputSchema,
  CustomerCreditSchema,
  CustomerSaveSchema,
  CustomerSearchSchema,
  CustomerSetActiveSchema,
} from '../shared/customers';
import { CustomerService } from './customers/service';
import { LocationTransferService, mayOperateLocation } from './locations/service';
import {
  LocationSaveSchema,
  TerminalLocationSchema,
  TransferCancelSchema,
  TransferDispatchSchema,
  TransferListSchema,
  TransferReceiveSchema,
} from '../shared/locations';
import { LocationSummaryRequestSchema } from '../shared/location-reports';
const mutations = new Set([
  'commercialQuotes.create',
  'commercialQuotes.newVersion',
  'commercialQuotes.accept',
  'commercialOrders.create',
  'commercialQuotes.transition',
  'commercialOrders.sources',
  'commercialOrders.confirm',
  'commercialOrders.reduceLine',
  'commercialOrders.cancel',
  'commercialOrders.convert',
  'commercialOrders.reserve',
  'commercialOrders.release',
  'commercialOrders.deliver',
  'businessUnits.rename',
  'preparedOrders.create',
  'preparedOrders.cancel',
  'deliveryNotes.create',
  'deliveryNotes.deliver',
  'deliveryNotes.cancel',
  'products.save',
  'products.setActive',
  'products.saveCategory',
  'products.saveBrand',
  'products.applyImport',
  'products.createLabel',
  'products.markLabelPrinted',
  'stock.opening',
  'stock.count',
  'stock.record',
  'checkout.saveDraft',
  'checkout.cancelDraft',
  'sales.complete',
  'sales.void',
  'sales.return',
  'receipts.create',
  'receipts.markPrinted',
  'suppliers.save',
  'suppliers.setActive',
  'purchases.saveDraft',
  'purchases.cancelDraft',
  'purchases.receive',
  'purchases.void',
  'supplierInvoices.create',
  'supplierReturns.create',
  'supplierReturns.cancel',
  'supplierReturns.send',
  'supplierReturns.credit',
  'supplierReturns.creditBalance',
  'supplierReturns.applyCreditBalance',
  'supplierReturns.reverseCreditApplication',
  'supplierReturns.replacement',
  'supplierReturns.nonfinancial',
  'supplierReturns.returnPhysical',
  'supplierInvoices.match',
  'supplierInvoices.costReview',
  'supplierInvoices.inventoryValuation',
  'supplierInvoices.inventoryGroup',
  'supplierInvoices.periodAdjustment',
  'supplierInvoices.reverse',
  'supplierInvoices.receive',
  'costs.setReference',
  'lots.enable',
  'lots.reconcile',
  'lots.setBlocked',
  'pricing.confirm',
  'promotions.save',
  'notifications.markRead',
  'supplierAccounts.pay',
  'customers.save',
  'customers.setCredit',
  'customers.setActive',
  'customerAccounts.collect',
  'locations.save',
  'locations.assignTerminal',
  'transfers.dispatch',
  'transfers.request',
  'transfers.closeRequest',
  'transfers.receive',
  'transfers.cancel',
]);
const productIdSchema = z.strictObject({ productId: z.uuid() });
const saleIdSchema = z.strictObject({ saleId: z.uuid() });
export class Application {
  private readonly catalog: CatalogRepository;
  private readonly stock: StockService;
  private readonly importer: CatalogImporter;
  private readonly drafts: DraftRepository;
  private readonly sales: SalesService;
  private readonly reports: MonthlyReports;
  private readonly receipts: ReceiptService;
  private readonly features: FeatureService;
  private readonly purchases: PurchaseService;
  private readonly costs: CostService;
  private readonly returns: ReturnService;
  private readonly lots: LotService;
  private readonly pricing: PriceChangeService;
  private readonly promotions: PromotionService;
  private readonly notifications: NotificationService;
  private readonly supplierAccounts: Pick<
    SupplierAccountService,
    'recordPurchase' | 'reversePurchase' | 'detail' | 'pay'
  >;
  private readonly supplierInvoices?: SupplierInvoiceService;
  private readonly customers: CustomerService;
  private readonly locations: LocationTransferService;
  constructor(
    private readonly db: Database.Database,
    private readonly auth: AuthService,
  ) {
    this.catalog = new CatalogRepository(db);
    this.stock = new StockService(db, this.catalog);
    this.importer = new CatalogImporter(db, this.catalog, this.stock);
    this.drafts = new DraftRepository(db);
    this.features = new FeatureService(db);
    this.lots = new LotService(db);
    this.pricing = new PriceChangeService(db, this.catalog);
    this.promotions = new PromotionService(db);
    this.notifications = new NotificationService(db);
    const hasInvoiceSchema = Boolean(
      db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_invoices'")
        .get(),
    );
    this.supplierAccounts = hasInvoiceSchema
      ? new SupplierAccountServiceV45(db, new CashService(db))
      : new SupplierAccountService(db, new CashService(db));
    if (hasInvoiceSchema) this.supplierInvoices = new SupplierInvoiceService(db);
    this.customers = new CustomerService(db, new CashService(db));
    this.locations = new LocationTransferService(db, this.catalog);
    this.sales = new SalesService(
      db,
      this.catalog,
      this.stock,
      this.drafts,
      () => this.features.isEnabled('STOCK_CONTROL'),
      this.lots,
      () => this.features.isEnabled('LOTS'),
      this.promotions,
      () => this.features.isEnabled('PROMOTIONS'),
      this.customers,
      () => this.features.isEnabled('CUSTOMER_CREDIT'),
    );
    this.receipts = new ReceiptService(db, (saleId) => this.sales.detail(saleId));
    this.purchases = new PurchaseService(
      db,
      this.catalog,
      this.stock,
      () => this.features.isEnabled('STOCK_CONTROL'),
      this.lots,
      () => this.features.isEnabled('LOTS'),
      this.supplierAccounts,
      () => this.features.isEnabled('SUPPLIER_ACCOUNTS'),
      this.supplierInvoices
        ? (purchaseId) => this.supplierInvoices!.assertReceiptCancelable(purchaseId)
        : undefined,
    );
    this.costs = new CostService(db);
    this.returns = new ReturnService(
      db,
      this.stock,
      this.sales,
      this.lots,
      () => this.features.isEnabled('LOTS'),
      this.customers,
    );
    this.reports = new MonthlyReports(db);
  }
  dispatch(
    operation: string,
    payload: unknown,
    token: string | null,
    trustedTerminalId?: string,
  ): unknown {
    if (operation === 'internal.reportRecipes') {
      const user = this.auth.authorize(token, 'dashboard.monthly');
      this.features.assertOperation('dashboard.monthly', user.role);
      const flags = this.features.status().enabled;
      if (payload === null) return recipeAccess(user, (k) => flags[k]);
      const query = reportQuery.parse(payload);
      return this.db.transaction(() => readRecipe(this.db, user, (k) => flags[k], query))();
    }
    if (operation === 'internal.documentAssistant') {
      const flow=DocumentFlow.parse(payload);
      const op=flow==='CAJA'?'preparedOrders.create':flow==='PED_RESERVA'?'commercialOrders.reserve':flow==='PED_REM'?'commercialOrders.deliver':
        movementFlow(flow)?'deliveryNotes.create':directFlow(flow)?'commercialOrders.create':'commercialOrders.convert';
      const actor=this.auth.authorize(token,op);
      this.features.assertOperation(op,actor.role);
      if(flow==='COT_ORC') this.features.assertOperation('commercialQuotes.accept',actor.role);
      if(flow==='CAJA') new PreparedOrderService(this.db,body=>this.sales.quote(body)).authorize(actor,true);
      const feature=flow==='CAJA'?'PREPARED_ORDERS':flow==='PED_REM'?'DELIVERY_NOTES_SALES':
        flow==='SALE'||flow==='PURCHASE'||flow==='TRANSFER'?deliveryNoteFeatures[flow]:null;
      if(feature && !this.features.isEnabled(feature)) throw new DomainError('FORBIDDEN','El circuito está desactivado.');
      return actor.id;
    }
    if (operation === 'internal.exploreScope') {
      const actor = this.auth.authorize(token, 'dashboard.monthly');
      const status = this.features.status();
      const enabled = new Set(
        status.features
          .filter((f) => f.enabled && f.entitled !== false && f.available !== false)
          .map((f) => f.key),
      );
      if (!enabled.has('MONTHLY_DASHBOARD'))
        throw new DomainError('FORBIDDEN', 'Resultados está desactivado.');
      const restricted = !['OWNER', 'ADMIN'].includes(actor.role);
      const currentUnit=enabled.has('BUSINESS_UNITS')?(actor.businessUnitId??PRIMARY_UNIT_ID):PRIMARY_UNIT_ID;
      return {
        id: actor.id,
        revision: actor.revision,
        features: status.revision,
        unit:restricted?currentUnit:null,
        locations: restricted ? (actor.locationIds ?? []) : [],
        margin: enabled.has('COSTS_MARGIN'),
        byLocation: enabled.has('LOCATIONS_TRANSFERS'),
      };
    }
    if (
      operation === 'internal.quoteAssistant' ||
      operation === 'internal.quoteWorkspace' ||
      operation === 'internal.referenceLookup'
    ) {
      const actor = this.auth.authorize(token, 'commercialQuotes.create');
      this.features.assertOperation('commercialQuotes.create', actor.role);
      if (!['OWNER', 'ADMIN', 'SUPERVISOR'].includes(actor.role) || !this.features.isEnabled('QUOTATIONS'))
        throw new DomainError('FORBIDDEN', 'Cotizaciones no está habilitado para este perfil.');
      if (operation === 'internal.referenceLookup')
        return lookupReferences(payload, this.db, actor, this.features.status());
      return operation === 'internal.quoteAssistant' ? actor.id : new PrivateQuotes(this.db,this.catalog,this.customers).run(payload,actor);
    }
    if (operation === 'internal.authorize') {
      const input = z.strictObject({ operation: z.string() }).parse(payload);
      if (!Object.hasOwn(RequestSchemas, input.operation))
        throw new DomainError('VALIDATION', 'OperaciÃ³n desconocida.');
      this.auth.authorize(token, input.operation);
      return null;
    }
    if (operation === 'internal.importPreview') {
      this.auth.authorize(token, 'products.previewImport');
      const input = z
        .strictObject({
          content: z.string().max(10 * 1024 * 1024),
          sourceName: z.string().max(180),
        })
        .parse(payload);
      return this.importer.preview(input.content, input.sourceName);
    }
    const request = validateRequest({ operation, payload });
    payload = request.payload;
    switch (operation) {
      case 'auth.status':
        return this.auth.status(token);
      case 'auth.bootstrap':
        return this.auth.bootstrap(BootstrapSchema.parse(payload));
      case 'auth.login':
        return this.auth.login(LoginSchema.parse(payload));
      case 'auth.logout':
        return this.auth.logout(token);
      case 'auth.changePassword':
        return this.auth.changePassword(token, ChangePasswordSchema.parse(payload));
      case 'auth.unlockUser':
        return this.auth.unlockUser(token, UnlockUserSchema.parse(payload));
      case 'users.list':
        return this.auth.listUsers(token);
      case 'users.save':
        return this.auth.saveUser(token, UserSaveSchema.parse(payload));
    }
    const actor = this.auth.authorize(token, operation);
    this.features.assertOperation(operation, actor.role);
    const redactSale = (sale: SaleDetail | null) => {
      if (!sale || actor.role !== 'SELLER') return sale;
      return {
        ...sale,
        items: sale.items.map((item) => ({
          ...item,
          costMethod: null,
          costRateMicrosPerBase: null,
          costCents: null,
          costEffectiveAt: null,
          categoryName: item.categoryName,
        })),
      };
    };
    const allowedLocations = ['OWNER', 'ADMIN'].includes(actor.role) ? undefined : actor.locationIds;
    const requireLocation = (locationId?: string | null) => {
      if (!allowedLocations?.length) return;
      const id = locationId ?? (this.db.prepare('SELECT id FROM locations WHERE is_default=1').get() as { id: string }).id;
      if (!mayOperateLocation(actor, id))
        throw new DomainError('FORBIDDEN', 'Tu usuario no puede operar en esta ubicación.');
    };
    const ownSale = (sale: SaleDetail | null) => {
      if (sale && actor.role === 'SELLER' && sale.actorUserId !== actor.id)
        throw new DomainError('FORBIDDEN', 'Solo podés consultar tus propias ventas.');
      if (sale && allowedLocations?.length) {
        const record = this.db.prepare('SELECT location_id AS locationId FROM sale_orders WHERE id=?')
          .get(sale.id) as { locationId: string | null };
        requireLocation(record.locationId);
      }
      return redactSale(sale);
    };
    const execute = (): unknown => {
      switch (operation) {
        case 'customerAdvances.receive':
        case 'supplierAdvances.receive':
        case 'customerAdvances.apply':
        case 'supplierAdvances.apply':
        case 'customerAdvances.refund':
        case 'supplierAdvances.refund':
        case 'customerAdvances.reverse':
        case 'supplierAdvances.reverse':
        case 'customerAdvances.summary':
        case 'customerAdvances.history':
        case 'supplierAdvances.history':
        case 'customerAdvances.list':
        case 'supplierAdvances.list':
        case 'supplierAdvances.summary': {
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM pragma_table_info('account_payments') WHERE name='is_advance'",
              )
              .get()
          )
            throw new DomainError(
              'VALIDATION',
              'El circuito de anticipos todavía no está disponible.',
            );
          const customer = operation.startsWith('customerAdvances.');
          const direction = customer ? 'IN' : 'OUT';
          const service = new AdvanceService(this.db);
          if (operation.endsWith('.history')) {
            const input = RequestSchemas['customerAdvances.history'].parse(payload);
            return {
              ...service.history(input.paymentId, direction, input.afterId),
              refunds: service.refundHistory(input.paymentId, direction, input.refundCursor),
            };
          }
          if (operation.endsWith('.list')) {
            const input = RequestSchemas['customerAdvances.list'].parse(payload);
            return service.list(input.partyId, direction, input.cursor);
          }
          if (operation.endsWith('.summary')) {
            const input = RequestSchemas['customerAdvances.summary'].parse(payload);
            const summary = service.summary(input.partyId);
            return { availableCents: customer ? summary.customerCents : summary.supplierCents };
          }
          if (operation.endsWith('.receive')) {
            const input = RequestSchemas['customerAdvances.receive'].parse(payload);
            if (input.direction !== direction)
              throw new DomainError('VALIDATION', 'El anticipo no corresponde a esta cuenta.');
            return service.receive(input, actor);
          }
          if (operation.endsWith('.apply')) {
            const input = RequestSchemas['customerAdvances.apply'].parse(payload);
            if (input.targetKind !== (customer ? 'SALE' : 'INVOICE'))
              throw new DomainError('VALIDATION', 'La obligación no corresponde a esta cuenta.');
            return service.apply(input, actor);
          }
          if (operation.endsWith('.refund')) {
            const input = RequestSchemas['customerAdvances.refund'].parse(payload);
            if (
              !this.db
                .prepare(
                  'SELECT 1 FROM account_payments WHERE id=? AND is_advance=1 AND direction=?',
                )
                .get(input.paymentId, direction)
            )
              throw new DomainError('VALIDATION', 'El anticipo no corresponde a esta cuenta.');
            return service.refund(input, actor);
          }
          const input = RequestSchemas['customerAdvances.reverse'].parse(payload);
          if (
            !this.db
              .prepare(
                'SELECT 1 FROM account_payment_allocations a JOIN account_payments p ON p.id=a.payment_id WHERE a.id=? AND p.is_advance=1 AND p.direction=?',
              )
              .get(input.allocationId, direction)
          )
            throw new DomainError('VALIDATION', 'La aplicación no corresponde a esta cuenta.');
          return service.reverse(input, actor);
        }
        case 'commercialOrders.sources': {
          this.features.assertOperation('commercialOrders.confirm',actor.role);
          const input = RequestSchemas[operation].parse(payload);
          for (const source of input.sources) requireLocation(source.locationId);
          return setSources(this.db,actor,input.id,input.expectedRevision,input.sources);
        }
        case 'commercialOrders.locations': {
          RequestSchemas[operation].parse(payload);
          const locations = this.db
            .prepare('SELECT id,name FROM locations WHERE active=1 ORDER BY name,id LIMIT 101')
            .all();
          if (locations.length > 100)
            throw new DomainError('VALIDATION', 'Hay más de 100 ubicaciones activas.');
          return locations;
        }
        case 'commercialOrders.deliver': {
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'",
              )
              .get()
          )
            throw new DomainError(
              'VALIDATION',
              'El circuito comercial todavía no está disponible.',
            );
          this.features.assertOperation('deliveryNotes.create', actor.role);
          const delivery = RequestSchemas[operation].parse(payload);
          requireLocation(delivery.locationId);
          if (delivery.advance) this.features.assertOperation('customerAdvances.apply', actor.role);
          return new CommercialDeliveryService(
            this.db,
            this.sales,
            new DeliveryNoteService(this.db),
          ).deliver(delivery, actor, trustedTerminalId);
        }
        case 'commercialQuotes.detail':
        case 'commercialOrders.detail': {
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'",
              )
              .get()
          )
            throw new DomainError(
              'VALIDATION',
              'El circuito comercial todavía no está disponible.',
            );
          const input = RequestSchemas[operation].parse(payload);
          const kind = operation === 'commercialQuotes.detail' ? 'QUOTE' : 'ORDER';
          if (
            !this.db
              .prepare('SELECT 1 FROM commercial_documents WHERE id=? AND kind=?')
              .get(input.id, kind)
          )
            throw new DomainError('NOT_FOUND', 'El documento no existe.');
          return new CommercialOrderQueries(this.db).detail(input.id, actor);
        }
        case 'commercialQuotes.list':
        case 'commercialOrders.list': {
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'",
              )
              .get()
          )
            throw new DomainError(
              'VALIDATION',
              'El circuito comercial todavía no está disponible.',
            );
          const input = RequestSchemas[operation].parse(payload);
          if (input.kind !== (operation === 'commercialQuotes.list' ? 'QUOTE' : 'ORDER'))
            throw new DomainError('VALIDATION', 'Tipo de documento inválido.');
          return new CommercialOrderQueries(this.db).list(input, actor);
        }
        case 'commercialOrders.reserve':
        case 'commercialOrders.release': {
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='stock_reservations'",
              )
              .get()
          )
            throw new DomainError(
              'VALIDATION',
              'El circuito comercial todavía no está disponible.',
            );
          const reservations = new DraftReservations(this.db);
          if (operation === 'commercialOrders.reserve') {
            const input = RequestSchemas[operation].parse(payload);
            requireLocation(input.locationId);
            return reservations.reserve(
              input.lineId,
              input.locationId,
              input.quantityBase,
              input.operationKey,
              input.expectedRevision,
              actor,
              input.lotId,
            );
          }
          const input = RequestSchemas[operation].parse(payload);
          requireLocation(input.locationId);
          return reservations.release(
            input.lineId,
            input.locationId,
            input.reason,
            actor,
            input.operationKey,
            input.expectedRevision,
          );
        }
        case 'commercialQuotes.create':
        case 'commercialQuotes.newVersion':
        case 'commercialQuotes.accept':
        case 'commercialQuotes.transition':
        case 'commercialOrders.confirm':
        case 'commercialOrders.reduceLine':
        case 'commercialOrders.cancel':
        case 'commercialOrders.convert':
        case 'commercialOrders.create': {
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='commercial_documents'",
              )
              .get()
          )
            throw new DomainError(
              'VALIDATION',
              'El circuito comercial todavía no está disponible.',
            );
          const service = new CommercialOrderService(this.db);
          if (operation === 'commercialQuotes.create')
            return service.createQuote(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'commercialQuotes.newVersion') {
            const { sourceId, expectedRevision, ...input } =
              RequestSchemas[operation].parse(payload);
            return service.newQuoteVersion(sourceId, expectedRevision, input, actor);
          }
          if (operation === 'commercialOrders.create')
            return service.createOrder(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'commercialOrders.convert') {
            const input = RequestSchemas[operation].parse(payload);
            const origin=this.db.prepare('SELECT kind FROM commercial_documents WHERE id=?').get(input.id) as {kind:string}|undefined;
            if(origin?.kind==='QUOTE') this.features.assertOperation('commercialQuotes.accept', actor.role);
            if(input.allocation)return service.allocate(input.id,input.operationKey,input.allocation,actor,input.customerReference);
            return service.convertQuote(input.id, input.operationKey, actor, input.customerReference);
          }
          if (operation === 'commercialQuotes.transition') {
            const input = RequestSchemas[operation].parse(payload);
            return service.transitionQuote(input.id, input.expectedRevision, input.target, actor);
          }
          if (operation === 'commercialOrders.confirm') {
            const input = RequestSchemas[operation].parse(payload);
            return this.db.transaction(()=>{
              if (input.sources) {
                for(const source of input.sources) requireLocation(source.locationId);
                setSources(this.db,actor,input.id,input.expectedRevision,input.sources);
              }
              return service.confirmOrder(input.id,input.expectedRevision+(input.sources ? 1 : 0),actor);
            }).immediate();
          }
          if (operation === 'commercialOrders.reduceLine') {
            const input = RequestSchemas[operation].parse(payload);
            return service.reduceLine(
              input.id,
              input.lineId,
              input.quantityBase,
              input.expectedRevision,
              input.reason,
              actor,
            );
          }
          if (operation === 'commercialOrders.cancel') {
            const input = RequestSchemas[operation].parse(payload);
            return service.cancelOrder(input.id, input.expectedRevision, input.reason, actor);
          }
          const input = RequestSchemas[operation].parse(payload);
          return service.acceptQuote(input.id, input.expectedRevision, actor);
        }
        case 'funds.accounts':
        case 'funds.paymentAccounts':
        case 'funds.unlinkedPayments':
        case 'funds.movements':
        case 'funds.open':
        case 'funds.depositFromCash':
        case 'funds.linkPayment':
        case 'funds.transfer':
        case 'funds.record':
        case 'funds.charge':
        case 'funds.refundCharge':
        case 'funds.reconcile':
        case 'funds.unreconcile': {
          if (
            !this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='fund_accounts'")
              .get()
          )
            throw new DomainError('VALIDATION', 'Fondos todavía no está disponible.');
          const service = new FundsService(this.db);
          if (operation === 'funds.accounts')
            return service.accounts(RequestSchemas[operation].parse(payload).cursor);
          if (operation === 'funds.paymentAccounts')
            return service.paymentAccounts(RequestSchemas[operation].parse(payload).cursor);
          if (operation === 'funds.unlinkedPayments')
            return service.unlinkedPayments(RequestSchemas[operation].parse(payload).cursor);
          if (operation === 'funds.movements') {
            const input = RequestSchemas[operation].parse(payload);
            return service.movements(input.id, input.cursor);
          }
          if (operation === 'funds.open')
            return service.open(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'funds.linkPayment')
            return service.linkPayment(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'funds.depositFromCash') {
            if (!trustedTerminalId)
              throw new DomainError('FORBIDDEN', 'Seleccioná una caja para esta sesión.');
            const input = RequestSchemas[operation].parse(payload);
            const previous = this.db
              .prepare(
                `SELECT s.id, s.terminal_id terminalId FROM fund_movements f
              JOIN register_movements m ON m.id=f.register_movement_id
              JOIN register_shifts s ON s.id=m.shift_id WHERE f.operation_key=?`,
              )
              .get(input.operationKey) as { id: string; terminalId: string } | undefined;
            if (previous && previous.terminalId !== trustedTerminalId)
              throw new DomainError('FORBIDDEN', 'La caja no corresponde a esta sesión.');
            const shiftId =
              previous?.id ?? new CashService(this.db).requireOpen(trustedTerminalId, actor).id;
            return service.depositFromCash({ ...input, shiftId }, actor);
          }
          if (operation === 'funds.transfer')
            return service.transfer(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'funds.record')
            return service.record(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'funds.charge' || operation === 'funds.refundCharge') {
            this.features.assertOperation('expenses.post', actor.role);
            if (operation === 'funds.charge')
              return service.charge(RequestSchemas[operation].parse(payload), actor);
            return service.refundCharge(RequestSchemas[operation].parse(payload), actor);
          }
          if (operation === 'funds.reconcile')
            return service.reconcile(RequestSchemas[operation].parse(payload), actor);
          return service.unreconcile(RequestSchemas[operation].parse(payload), actor);
        }
        case 'periodLocks.status':
          return new PeriodLockService(this.db).status();
        case 'periodLocks.close':
          return new PeriodLockService(this.db).close(
            RequestSchemas[operation].parse(payload),
            actor,
          );
        case 'periodLocks.reopen':
          return new PeriodLockService(this.db).reopen(
            RequestSchemas[operation].parse(payload),
            actor,
          );
        case 'supplierReturns.list':
        case 'supplierReturns.locations':
        case 'supplierReturns.detail':
        case 'supplierReturns.create':
        case 'supplierReturns.cancel':
        case 'supplierReturns.send':
        case 'supplierReturns.credit':
        case 'supplierReturns.creditBalance':
        case 'supplierReturns.applyCreditBalance':
        case 'supplierReturns.reverseCreditApplication':
        case 'supplierReturns.creditHistory':
        case 'supplierReturns.replacement':
        case 'supplierReturns.nonfinancial':
        case 'supplierReturns.returnPhysical': {
          const configured = this.db
            .prepare("SELECT 1 FROM business_features WHERE feature_key='SUPPLIER_RETURNS'")
            .get();
          if (
            !configured || !this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='supplier_returns'")
              .get()
          )
            throw new DomainError(
              'VALIDATION',
              'Devoluciones a proveedores todavía no está disponible.',
            );
          const service = new SupplierReturnsService(this.db);
          if (operation === 'supplierReturns.locations') {
            RequestSchemas[operation].parse(payload);
            return this.locations.listLocations();
          }
          if (operation === 'supplierReturns.list')
            return service.list(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'supplierReturns.detail')
            return service.detail(RequestSchemas[operation].parse(payload).returnId, actor);
          if (operation === 'supplierReturns.create')
            return service.createDraft(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'supplierReturns.cancel')
            return service.cancelDraft(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'supplierReturns.send')
            return service.send(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'supplierReturns.credit')
            return service.resolveCredit(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'supplierReturns.creditBalance')
            return service.resolveCreditBalance(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'supplierReturns.applyCreditBalance')
            return service.applyCreditBalance(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'supplierReturns.creditHistory')
            return service.creditHistory(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'supplierReturns.reverseCreditApplication')
            return service.reverseCreditApplication(
              RequestSchemas[operation].parse(payload),
              actor,
            );
          if (operation === 'supplierReturns.replacement')
            return service.resolveReplacement(RequestSchemas[operation].parse(payload), actor);
          if (operation === 'supplierReturns.returnPhysical')
            return service.returnPhysical(RequestSchemas[operation].parse(payload), actor);
          return service.resolveNonfinancial(RequestSchemas[operation].parse(payload), actor);
        }
        case 'supplierInvoices.create':
        case 'supplierInvoices.list':
        case 'supplierInvoices.detail':
        case 'supplierInvoices.match':
        case 'supplierInvoices.costReview':
        case 'supplierInvoices.inventoryValuation':
        case 'supplierInvoices.inventoryGroup':
        case 'supplierInvoices.periodAdjustment':
        case 'supplierInvoices.pendingInventoryGroup':
        case 'supplierInvoices.reverse': {
          if (!this.supplierInvoices)
            throw new DomainError('VALIDATION', 'Facturas de proveedores aún no está disponible.');
          if (operation === 'supplierInvoices.create')
            return this.supplierInvoices.create(SupplierInvoiceCreateSchema.parse(payload), actor);
          if (operation === 'supplierInvoices.list')
            return this.supplierInvoices.list(
              RequestSchemas['supplierInvoices.list'].parse(payload),
            );
          if (operation === 'supplierInvoices.detail') {
            const input = RequestSchemas['supplierInvoices.detail'].parse(payload);
            return this.supplierInvoices.detail(input.invoiceId, input.afterPosition);
          }
          if (operation === 'supplierInvoices.match')
            return this.supplierInvoices.match(SupplierInvoiceMatchSchema.parse(payload), actor);
          if (operation === 'supplierInvoices.costReview')
            return this.supplierInvoices.recordCostReview(
              RequestSchemas['supplierInvoices.costReview'].parse(payload),
              actor,
            );
          if (operation === 'supplierInvoices.inventoryValuation')
            return this.supplierInvoices.settleInventoryValue(
              RequestSchemas['supplierInvoices.inventoryValuation'].parse(payload),
              actor,
            );
          if (operation === 'supplierInvoices.inventoryGroup')
            return this.supplierInvoices.settleInventoryGroup(
              RequestSchemas['supplierInvoices.inventoryGroup'].parse(payload),
              actor,
            );
          if (operation === 'supplierInvoices.periodAdjustment')
            return this.supplierInvoices.recognizePeriodAdjustment(
              RequestSchemas['supplierInvoices.periodAdjustment'].parse(payload),
              actor,
            );
          if (operation === 'supplierInvoices.pendingInventoryGroup')
            return this.supplierInvoices.pendingInventoryGroup(
              RequestSchemas['supplierInvoices.pendingInventoryGroup'].parse(payload).productId,
            );
          return this.supplierInvoices.reverse(
            RequestSchemas['supplierInvoices.reverse'].parse(payload),
            actor,
          );
        }
        case 'supplierInvoices.receive':
          if (!this.supplierInvoices)
            throw new DomainError('VALIDATION', 'Facturas de proveedores aún no está disponible.');
          if ('allocations' in RequestSchemas['supplierInvoices.receive'].parse(payload))
            return receiveForSupplierInvoices(this.db, this.purchases, this.supplierInvoices, payload, actor);
          if (this.features.status().features.find(feature => feature.key === 'PURCHASE_INVOICING')?.mode === 'CLOSING')
            throw new DomainError('VALIDATION', 'En cierre vinculá la recepción con facturas pendientes.');
          return this.purchases.receive(
            PurchaseReceiveSchema.parse(payload),
            actor,
            'RECEIPT_ONLY',
          );
        case 'expenses.post':
          return new ExpenseService(this.db).post(ExpensePostSchema.parse(payload), actor);
        case 'presentations.list': {
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='product_presentations'",
              )
              .get()
          )
            throw new DomainError('VALIDATION', 'Las presentaciones todavía no están disponibles.');
          const p = RequestSchemas['presentations.list'].parse(payload);
          return new PresentationService(this.db).list(p.productId, p.after);
        }
        case 'presentations.save':
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='product_presentations'",
              )
              .get()
          )
            throw new DomainError('VALIDATION', 'Las presentaciones todavía no están disponibles.');
          return new PresentationService(this.db).save(
            RequestSchemas['presentations.save'].parse(payload),
            actor,
          );
        case 'priceLists.list':
          if (
            !this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='price_lists'")
              .get()
          )
            throw new DomainError('VALIDATION', 'Las listas todavía no están disponibles.');
          {
            const p = RequestSchemas['priceLists.list'].parse(payload);
            return new PriceListService(this.db).list(
              { limit: p.limit, ...(p.after ? { after: p.after } : {}) },
              actor,
            );
          }
        case 'priceLists.detail': {
          if (
            !this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='price_lists'")
              .get()
          )
            throw new DomainError('VALIDATION', 'Las listas todavía no están disponibles.');
          const p = RequestSchemas['priceLists.detail'].parse(payload);
          return new PriceListService(this.db).detail(p.id, actor, p.afterId);
        }
        case 'priceLists.save': {
          if (
            !this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='price_lists'")
              .get()
          )
            throw new DomainError('VALIDATION', 'Las listas todavía no están disponibles.');
          const p = RequestSchemas['priceLists.save'].parse(payload);
          const service = new PriceListService(this.db);
          return 'mode' in p ? service.patch(p, actor) : service.save(p, actor);
        }
        case 'priceLists.assign': {
          if (
            !this.db
              .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='price_lists'")
              .get()
          )
            throw new DomainError('VALIDATION', 'Las listas todavía no están disponibles.');
          const p = RequestSchemas['priceLists.assign'].parse(payload);
          return new PriceListService(this.db).assignToCustomer(
            p.customerId,
            p.listId,
            p.expectedRevision,
            actor,
          );
        }
        case 'installments.schedule':
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='obligation_installments'",
              )
              .get()
          )
            throw new DomainError('VALIDATION', 'Las cuotas todavía no están disponibles.');
          return new InstallmentService(this.db).schedule(
            RequestSchemas['installments.schedule'].parse(payload),
            actor,
          );
        case 'installments.list':
          if (
            !this.db
              .prepare(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='obligation_installments'",
              )
              .get()
          )
            throw new DomainError('VALIDATION', 'Las cuotas todavía no están disponibles.');
          return new InstallmentService(this.db).list(payload, actor);
        case 'expenses.reverse':
          return new ExpenseService(this.db).reverse(ExpenseReverseSchema.parse(payload), actor);
        case 'expenses.pay':
          return new ExpenseService(this.db).pay(ExpensePaySchema.parse(payload), actor);
        case 'expenses.refundPayment':
          return new ExpenseService(this.db).refundPayment(payload, actor);
        case 'expenses.payments': {
          const input = z
            .object({
              expenseId: z.uuid(),
              cursorAt: z.iso.datetime().optional(),
              cursorId: z.uuid().optional(),
            })
            .parse(payload);
          return new ExpenseService(this.db).payments(
            input.expenseId,
            input.cursorAt && input.cursorId
              ? { cursorAt: input.cursorAt, cursorId: input.cursorId }
              : undefined,
          );
        }
        case 'expenses.categories':
          return new ExpenseService(this.db).categories();
        case 'expenses.saveCategories':
          return new ExpenseService(this.db).saveCategories(payload, actor);
        case 'expenses.list':
          return new ExpenseService(this.db).list(payload);
        case 'businessUnits.status':
          return new BusinessUnitService(this.db).status(actor);
        case 'businessUnits.rename':
          return new BusinessUnitService(this.db).rename(
            payload as import('../shared/business-units').BusinessUnitRename,
            actor,
          );
        case 'preparedOrders.create':
          return new PreparedOrderService(this.db, (body) => this.sales.quote(body)).create(
            PreparedOrderCreateSchema.parse(payload),
            actor,
          );
        case 'preparedOrders.list':
          return new PreparedOrderService(this.db, (body) => this.sales.quote(body)).list(
            PreparedOrderListSchema.parse(payload),
            actor,
          );
        case 'preparedOrders.byNumber':
          return new PreparedOrderService(this.db, (body) => this.sales.quote(body)).byNumber(
            PreparedOrderNumberSchema.parse(payload).number,
            actor,
          );
        case 'preparedOrders.cancel':
          return new PreparedOrderService(this.db, (body) => this.sales.quote(body)).cancel(
            PreparedOrderCancelSchema.parse(payload),
            actor,
          );
        case 'control.execute':
          return new ControlService(this.db, this.supplierInvoices).execute(payload, actor);
        case 'deliveryNotes.list':
          return new DeliveryNoteService(this.db).list(
            DeliveryNoteListSchema.parse(payload),
            actor,
          );
        case 'deliveryNotes.sources':
          return new DeliveryNoteService(this.db).sources(
            DeliveryNoteSourcesSchema.parse(payload),
            actor,
          );
        case 'deliveryNotes.detail':
          return new DeliveryNoteService(this.db).detail(
            DeliveryNoteIdSchema.parse(payload).noteId,
            actor,
          );
        case 'deliveryNotes.create':
          return new DeliveryNoteService(this.db).create(
            DeliveryNoteCreateSchema.parse(payload),
            actor,
          );
        case 'deliveryNotes.deliver':
          return new DeliveryNoteService(this.db).act(
            DeliveryNoteActionSchema.parse(payload),
            actor,
            'deliver',
          );
        case 'deliveryNotes.cancel':
          return new DeliveryNoteService(this.db).act(
            DeliveryNoteActionSchema.parse(payload),
            actor,
            'cancel',
          );
        case 'products.get': {
          const product = this.catalog.get(productIdSchema.parse(payload).productId);
          if (actor.role === 'SELLER' && !product.active)
            throw new DomainError('INACTIVE', 'Este producto estÃ¡ inactivo.');
          return product;
        }
        case 'dashboard.monthly':
          return this.reports.month(MonthlyRequestSchema.parse(payload).month);
        case 'dashboard.compare':
          return this.reports.compare(ComparisonRequestSchema.parse(payload));
        case 'notifications.list':
          return this.notifications.list(actor);
        case 'notifications.markRead':
          return this.notifications.markRead(NotificationMarkReadSchema.parse(payload), actor);
        case 'products.search': {
          const input = ProductSearchSchema.parse(payload);
          return this.catalog.search(
            actor.role === 'SELLER' ? { ...input, activeOnly: true, status: 'ACTIVE' } : input,
          );
        }
        case 'products.save': {
          const input = ProductSaveSchema.parse(payload);
          return this.db
            .transaction(() => {
              const previous = input.id ? this.catalog.get(input.id) : null;
              if (previous)
                this.costs.invalidateForUnitChange(
                  previous.id,
                  previous.saleUnit,
                  input.saleUnit,
                  actor,
                );
              return this.catalog.save(input);
            })
            .immediate();
        }
        case 'products.setActive':
          return this.catalog.setActive(SetActiveSchema.parse(payload));
        case 'products.taxonomy': {
          const includeInactive = z
            .strictObject({ includeInactive: z.boolean().default(false) })
            .parse(payload).includeInactive;
          return {
            categories: this.catalog.listTaxonomy('categories', includeInactive),
            brands: this.catalog.listTaxonomy('brands', includeInactive),
          };
        }
        case 'products.saveCategory':
          return this.catalog.saveTaxonomy('categories', TaxonomySaveSchema.parse(payload));
        case 'products.saveBrand':
          return this.catalog.saveTaxonomy('brands', TaxonomySaveSchema.parse(payload));
        case 'products.findByBarcode':
          return this.catalog.findByBarcode(
            z.strictObject({ barcode: z.string() }).parse(payload).barcode,
          );
        case 'products.proposeInternalBarcode':
          return { barcode: this.catalog.proposeInternalBarcode() };
        case 'products.labels':
          return this.catalog.labels(ProductLabelListSchema.parse(payload));
        case 'products.createLabel':
          return this.catalog.createLabel(ProductLabelCreateSchema.parse(payload).productId);
        case 'products.markLabelPrinted':
          return this.catalog.markLabelPrinted(ProductLabelPrintSchema.parse(payload).labelId);
        case 'products.applyImport':
          return this.importer.apply(ApplyImportSchema.parse(payload));
        case 'pricing.preview':
          return this.pricing.preview(PricePreviewSchema.parse(payload));
        case 'pricing.confirm':
          return this.pricing.confirm(PriceConfirmSchema.parse(payload), actor);
        case 'promotions.list':
          return this.promotions.list();
        case 'promotions.get':
          return this.promotions.get(
            z.strictObject({ promotionId: z.uuid() }).parse(payload).promotionId,
          );
        case 'promotions.save':
          return this.promotions.save(PromotionSaveSchema.parse(payload), actor);
        case 'checkout.getDraft':
          return this.drafts.get(actor.id);
        case 'checkout.saveDraft':
          return this.drafts.save(SaveDraftSchema.parse(payload), actor.id);
        case 'checkout.cancelDraft':
          return this.drafts.cancel(
            z.strictObject({ expectedRevision: z.number().int().min(0) }).parse(payload)
              .expectedRevision,
            actor.id,
          );
        case 'stock.get':
          return this.stock.get(productIdSchema.parse(payload).productId);
        case 'stock.operation':
          return this.stock.operation(
            z.strictObject({ operationKey: z.uuid() }).parse(payload).operationKey,
          );
        case 'stock.search':
          return this.stock.search(StockSearchSchema.parse(payload));
        case 'stock.opening':
          requireLocation();
          return this.stock.opening(StockCountSchema.parse(payload));
        case 'stock.count':
          requireLocation();
          return this.stock.count(StockCountSchema.parse(payload));
        case 'stock.record':
          requireLocation();
          return this.stock.record(StockRecordSchema.parse(payload));
        case 'stock.listLow': {
          const input = z
            .strictObject({ limit: z.number(), cursor: z.string().optional() })
            .parse(payload);
          return this.stock.listLow({
            limit: input.limit,
            ...(input.cursor ? { cursor: input.cursor } : {}),
          });
        }
        case 'stock.movements':
          return this.stock.movements(StockMovementsSchema.parse(payload));
        case 'lots.status':
          return this.lots.status(productIdSchema.parse(payload).productId);
        case 'lots.trace':
          return traceLot(this.db, RequestSchemas['lots.trace'].parse(payload),
            ['OWNER', 'ADMIN'].includes(actor.role) ? undefined : actor.locationIds);
        case 'lots.enable': {
          const productId = productIdSchema.parse(payload).productId;
          this.lots.enable(productId, actor);
          return this.lots.status(productId);
        }
        case 'lots.reconcile': {
          requireLocation();
          const input = LotReconcileSchema.parse(payload);
          this.lots.reconcile({ ...input, actor });
          return this.lots.status(input.productId);
        }
        case 'lots.setBlocked': {
          const input = LotSetBlockedSchema.parse(payload);
          if (allowedLocations?.length) {
            const affected = this.db.prepare('SELECT location_id AS id FROM location_lot_balances WHERE lot_id=? AND quantity_base>0')
              .all(input.lotId) as { id: string }[];
            for (const location of affected) requireLocation(location.id);
          }
          return this.lots.setBlocked(input.lotId, input.blocked, actor);
        }
        case 'sales.quote': {
          const { customerId, ...body } = DraftBodySchema.extend({
            customerId: IdSchema.optional(),
          }).parse(payload);
          return customerId
            ? this.sales.quoteForCustomer(body, customerId)
            : this.sales.quote(body);
        }
        case 'sales.complete': {
          const input = CheckoutSchema.parse(payload);
          requireLocation(input.locationId);
          ownSale(this.sales.findByCheckoutKey(input.checkoutKey));
          if (actor.role === 'SELLER' && input.negativeStockOverride)
            throw new DomainError(
              'FORBIDDEN',
              'Un supervisor debe autorizar la venta con stock negativo.',
            );
          return redactSale(
            new PreparedOrderService(this.db, (body) => this.sales.quote(body)).settle(
              input,
              actor,
              (trusted) => this.sales.complete(trusted, actor),
            ),
          );
        }
        case 'sales.findByCheckoutKey':
          return ownSale(
            this.sales.findByCheckoutKey(
              z.strictObject({ checkoutKey: z.uuid() }).parse(payload).checkoutKey,
            ),
          );
        case 'sales.detail':
          return ownSale(this.sales.detail(saleIdSchema.parse(payload).saleId));
        case 'sales.list':
          return this.sales.list(SalesSearchSchema.parse(payload), allowedLocations);
        case 'sales.previewVoid': {
          const { saleId } = saleIdSchema.parse(payload);
          if (allowedLocations?.length) ownSale(this.sales.detail(saleId));
          return this.sales.previewVoid(saleId);
        }
        case 'sales.void': {
          const input = VoidSchema.parse(payload);
          if (allowedLocations?.length) ownSale(this.sales.detail(input.saleId));
          return this.sales.void(input, actor);
        }
        case 'sales.previewReturn': {
          const { saleId } = saleIdSchema.parse(payload);
          if (allowedLocations?.length) ownSale(this.sales.detail(saleId));
          return this.returns.preview(saleId);
        }
        case 'sales.return': {
          const input = ReturnConfirmSchema.parse(payload);
          if (allowedLocations?.length) ownSale(this.sales.detail(input.saleId));
          return this.returns.confirm(input, actor);
        }
        case 'sales.returns': {
          const { saleId } = saleIdSchema.parse(payload);
          if (allowedLocations?.length) ownSale(this.sales.detail(saleId));
          return this.returns.listForSale(saleId);
        }
        case 'receipts.create': {
          const input = ReceiptCreateSchema.parse(payload);
          ownSale(this.sales.detail(input.saleId));
          return this.receipts.create(input, actor);
        }
        case 'receipts.list':
          return this.receipts.list(ReceiptListSchema.parse(payload));
        case 'receipts.markPrinted': {
          const input = ReceiptMarkPrintedSchema.parse(payload);
          const receipt = this.receipts.get(input.receiptId);
          ownSale(this.sales.detail(receipt.saleId));
          return this.receipts.markPrinted(input.receiptId);
        }
        case 'suppliers.search':
          return this.purchases.searchSuppliers(SupplierSearchSchema.parse(payload));
        case 'suppliers.get':
          return this.purchases.supplier(
            z.strictObject({ supplierId: z.uuid() }).parse(payload).supplierId,
          );
        case 'suppliers.save':
          return this.purchases.saveSupplier(SupplierSaveSchema.parse(payload));
        case 'suppliers.setActive':
          return this.purchases.setSupplierActive(SupplierSetActiveSchema.parse(payload));
        case 'supplierAccounts.detail':
          return this.supplierAccounts.detail(
            z.strictObject({ supplierId: z.uuid() }).parse(payload).supplierId,
          );
        case 'supplierAccounts.pay':
          return this.supplierAccounts.pay(SupplierPaymentInputSchema.parse(payload), actor);
        case 'customers.search':
          return this.customers.search(CustomerSearchSchema.parse(payload));
        case 'customers.get':
          return this.customers.get(
            z.strictObject({ customerId: z.uuid() }).parse(payload).customerId,
          );
        case 'customers.save': {
          const input = CustomerSaveSchema.parse(payload);
          if (actor.role === 'SELLER' && input.id)
            throw new DomainError(
              'FORBIDDEN',
              'Tu perfil puede crear clientes desde caja, pero no editarlos.',
            );
          return this.customers.save(input);
        }
        case 'customers.setCredit':
          return this.customers.setCredit(CustomerCreditSchema.parse(payload));
        case 'customers.setActive':
          return this.customers.setActive(CustomerSetActiveSchema.parse(payload));
        case 'customerAccounts.register': return this.customers.register(RequestSchemas[operation].parse(payload));
        case 'customerAccounts.detail':
          return this.customers.detail(
            z.strictObject({ customerId: z.uuid() }).parse(payload).customerId,
          );
        case 'customerAccounts.collect':
          return this.customers.collect(CustomerCollectionInputSchema.parse(payload), actor);
        case 'locations.inventory':
          return this.locations.inventory(LocationInventorySchema.parse(payload), actor);
        case 'locations.list':
          return this.locations.listLocations(actor);
        case 'locations.save':
          return this.locations.saveLocation(LocationSaveSchema.parse(payload));
        case 'locations.assignTerminal':
          return this.locations.assignTerminal(TerminalLocationSchema.parse(payload));
        case 'locations.summary':
          return this.locations.summary(LocationSummaryRequestSchema.parse(payload));
        case 'transfers.requests':
          return this.locations.listRequests(actor);
        case 'transfers.request':
          return this.locations.createRequest(payload, actor);
        case 'transfers.closeRequest':
          return this.locations.closeRequest(payload, actor);
        case 'transfers.list':
          return this.locations.listTransfers(TransferListSchema.parse(payload), actor);
        case 'transfers.detail':
          return this.locations.detail(
            z.strictObject({ transferId: z.uuid() }).parse(payload).transferId, actor,
          );
        case 'transfers.dispatch':
          return this.locations.dispatch(TransferDispatchSchema.parse(payload), actor);
        case 'transfers.receive':
          return this.locations.receive(TransferReceiveSchema.parse(payload), actor);
        case 'transfers.cancel':
          return this.locations.cancel(TransferCancelSchema.parse(payload), actor);
        case 'purchases.getDraft':
          return this.purchases.getDraft(actor.id);
        case 'purchases.saveDraft':
          return this.purchases.saveDraft(PurchaseDraftSaveSchema.parse(payload), actor.id, null);
        case 'purchases.cancelDraft':
          return this.purchases.cancelDraft(
            z.strictObject({ expectedRevision: z.number().int().min(0) }).parse(payload)
              .expectedRevision,
            actor.id,
          );
        case 'purchases.receive':
          return this.purchases.receive(PurchaseReceiveSchema.parse(payload), actor);
        case 'purchases.findByReceiptKey':
          return this.purchases.findByReceiptKey(
            z.strictObject({ receiptKey: z.uuid() }).parse(payload).receiptKey,
          );
        case 'purchases.detail': {
          const id = z.strictObject({ purchaseId: z.uuid() }).parse(payload).purchaseId;
          const purchase = this.purchases.detail(id);
          if (!this.supplierInvoices || !['OWNER', 'ADMIN'].includes(actor.role)) return purchase;
          const linkedInvoices = this.purchases.linkedInvoices(id);
          return linkedInvoices.length ? { ...purchase, linkedInvoices } : purchase;
        }
        case 'purchases.list':
          return this.purchases.list(PurchaseSearchSchema.parse(payload));
        case 'purchases.previewVoid':
          return this.purchases.previewVoid(
            z.strictObject({ purchaseId: z.uuid() }).parse(payload).purchaseId,
          );
        case 'purchases.void':
          return this.purchases.void(PurchaseVoidSchema.parse(payload), actor);
        case 'purchases.lastCost':
          return this.purchases.lastCost(
            z.strictObject({ productId: z.uuid() }).parse(payload).productId,
          );
        case 'costs.get':
          return this.costs.get(productIdSchema.parse(payload).productId);
        case 'costs.setReference':
          return this.costs.setReference(CostReferenceSchema.parse(payload), actor);
        default:
          throw new DomainError('VALIDATION', 'La operaciÃ³n no estÃ¡ implementada.');
      }
    };
    if (!mutations.has(operation)) return execute();
    return this.db
      .transaction(() => {
        const changes = () =>
          (
            this.db.prepare('SELECT total_changes() AS n').get() as {
              n: number;
            }
          ).n;
        const before = changes();
        const sequence = (
          this.db.prepare('SELECT COALESCE(MAX(sequence),0) AS n FROM stock_movements').get() as {
            n: number;
          }
        ).n;
        const event = (
          this.db.prepare('SELECT COALESCE(MAX(rowid),0) AS n FROM sale_events').get() as {
            n: number;
          }
        ).n;
        const auditState = captureAuditState(this.db, operation, payload);
        let result = execute();
        if (changes() > before) {
          recordMutationAudit(this.db, actor, operation, payload, result, auditState);
          const entity =
            result && typeof result === 'object'
              ? (result as { id?: string; productId?: string })
              : null;
          recordAudit(this.db, actor, operation, entity?.id ?? entity?.productId ?? actor.id);
          this.db
            .prepare('UPDATE stock_movements SET actor_user_id=?,actor_name=? WHERE sequence>?')
            .run(actor.id, actor.name, sequence);
          this.db
            .prepare('UPDATE sale_events SET actor_user_id=?,actor_name=? WHERE rowid>?')
            .run(actor.id, actor.name, event);
          if (operation === 'sales.complete') {
            const sale = result as SaleDetail;
            this.db
              .prepare('UPDATE sales SET actor_user_id=?,actor_name=? WHERE id=?')
              .run(actor.id, actor.name, sale.id);
            result = redactSale(this.sales.detail(sale.id));
          } else if (operation === 'sales.void')
            result = redactSale(this.sales.detail((result as SaleDetail).id));
        }
        return result;
      })
      .immediate();
  }
}
