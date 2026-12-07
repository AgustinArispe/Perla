import {SetOrderSources} from './order-sources';
import { z } from 'zod';
import { PresentationSaveSchema } from './presentations';
import { PriceListDocumentSaveSchema, PriceListPatchSchema } from './price-lists';
import { InstallmentScheduleCommandSchema, ObligationInstallmentsSchema } from './payment-terms';
import {
  FundOpenSchema,
  FundLinkPaymentSchema,
  FundDepositSchema,
  FundTransferSchema,
  FundManualSchema,
  FundChargeSchema,
  FundChargeRefundSchema,
  FundMovementListSchema,
  FundReconcileSchema,
  FundUnreconcileSchema,
  PeriodCloseSchema,
  PeriodReopenSchema,
} from './funds';
import {
  SupplierReturnDraftSchema,
  SupplierReturnCancelSchema,
  SupplierReturnSendSchema,
  SupplierReturnNonfinancialSchema,
  SupplierReturnPhysicalSchema,
  SupplierReturnCreditSchema,
  SupplierReturnReplacementSchema,
  SupplierReturnListSchema,
  SupplierReturnDetailSchema,
  SupplierReturnCreditBalanceSchema,
  SupplierReturnCreditApplySchema,
  SupplierReturnCreditReverseSchema,
  SupplierReturnCreditHistorySchema,
} from './supplier-returns';
import {
  AdvanceReceiveSchema,
  AdvanceApplySchema,
  AdvanceRefundSchema,
  AdvanceReversalSchema,
} from './advances';
import {
  CommercialQuoteSchema,
  CommercialOrderSchema,
  CommercialListSchema,
  CommercialDocumentRevisionSchema,
  CommercialDeliverySchema,
} from './commercial-orders';
import {
  SupplierInvoiceCreateSchema,
  LinkedSupplierReceiptSchema,
  SupplierInvoiceMatchSchema,
  SupplierInvoiceCostReviewSchema,
  SupplierInvoiceInventoryValuationSchema,
  SupplierInvoiceInventoryGroupSchema,
  SupplierInvoicePeriodAdjustmentSchema,
} from './supplier-invoices';
import { BusinessUnitRenameSchema } from './business-units';
import {
  PreparedOrderCreateSchema,
  PreparedOrderListSchema,
  PreparedOrderNumberSchema,
  PreparedOrderCancelSchema,
} from './prepared-orders';
import {
  DeliveryNoteCreateSchema,
  DeliveryNoteListSchema,
  DeliveryNoteSourcesSchema,
  DeliveryNoteIdSchema,
  DeliveryNoteActionSchema,
} from './delivery-notes';
import { ControlRequestSchema } from './control';
import { LocationInventorySchema } from './locations';
import {
  BootstrapSchema,
  LoginSchema,
  UserSaveSchema,
  ChangePasswordSchema,
  UnlockUserSchema,
} from './auth';
import { CheckoutSchema, SaleQuoteSchema, VoidSchema, SalesSearchSchema } from './sales';
import { DomainError } from './errors';
import { ComparisonRequestSchema, MonthlyRequestSchema } from './reports';
import { NotificationMarkReadSchema } from './notifications';
import {
  StockCountSchema,
  StockRecordSchema,
  StockSearchSchema,
  StockMovementsSchema,
} from './stock';
import {
  ApplyImportSchema,
  ProductSearchSchema,
  ProductSaveSchema,
  TaxonomySaveSchema,
  SetActiveSchema,
  SaveDraftSchema,
  ProductLabelListSchema,
  ProductLabelCreateSchema,
  ProductLabelPrintSchema,
} from './catalog';
import { ReceiptCreateSchema, ReceiptListSchema, ReceiptMarkPrintedSchema } from './receipts';
import {
  PurchaseDraftSaveSchema,
  PurchaseReceiveSchema,
  PurchaseSearchSchema,
  PurchaseVoidSchema,
  SupplierSaveSchema,
  SupplierSearchSchema,
  SupplierSetActiveSchema,
} from './purchases';
import { CostReferenceSchema } from './costs';
import { ReturnConfirmSchema } from './returns';
import { LotReconcileSchema, LotSetBlockedSchema } from './lots';
import { PriceConfirmSchema, PricePreviewSchema } from './pricing';
import { PromotionSaveSchema } from './promotions';
import { SupplierPaymentInputSchema } from './supplier-accounts';
import {
  CustomerCollectionInputSchema,
  CustomerCreditSchema,
  CustomerSaveSchema,
  CustomerSearchSchema,
  CustomerSetActiveSchema,
} from './customers';
import {
  LocationSaveSchema,
  TerminalLocationSchema,
  TransferCancelSchema,
  TransferDispatchSchema,
  TransferListSchema,
  TransferReceiveSchema,
  TransferRequestSchema,
  TransferRequestCloseSchema,
} from './locations';
import { LocationSummaryRequestSchema } from './location-reports';
import {
  ExpensePostSchema,
  ExpenseReverseSchema,
  ExpensePaySchema,
  ExpenseListSchema,
  ExpensePaymentRefundSchema,
  ExpenseCategoriesSaveSchema,
} from './expenses';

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
export type Operation = keyof typeof RequestSchemas;
export function validateRequest(input: unknown): {
  operation: Operation;
  payload: unknown;
} {
  const envelope = z.strictObject({ operation: z.string(), payload: z.unknown() }).parse(input);
  if (!Object.hasOwn(RequestSchemas, envelope.operation))
    throw new DomainError('VALIDATION', 'La operación no está disponible.');
  const operation = envelope.operation as Operation;
  return {
    operation,
    payload: RequestSchemas[operation].parse(envelope.payload),
  };
}

export function isTrustedSender(
  url: string | undefined,
  mainFrame: boolean,
  rendererUrl: string,
  developmentUrl?: string,
): boolean {
  if (!mainFrame || !url) return false;
  try {
    return developmentUrl
      ? new URL(url).origin === new URL(developmentUrl).origin
      : url === rendererUrl;
  } catch {
    return false;
  }
}
