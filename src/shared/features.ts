import { z } from 'zod';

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

export type FeatureKey = z.infer<typeof FeatureKeySchema>;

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

export type FeatureState = z.infer<typeof FeatureStateSchema>;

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

export type FeatureFlags = z.infer<typeof FeatureFlagsSchema>;

export const FeatureStatusSchema = z.object({
  plan: z.object({ code: z.enum(['LEGACY', 'NEGRA', 'NACAR', 'DORADA']), label: z.string(), revision: z.number().int().nonnegative() }).optional(),
  revision: z.number().int().positive(),
  enabled: FeatureFlagsSchema,
  features: z.array(FeatureStateSchema),
});

export type FeatureStatus = z.infer<typeof FeatureStatusSchema>;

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

export type FeatureSelection = z.infer<typeof FeatureSelectionSchema>;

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

export type FeatureChangeInput = z.infer<typeof FeatureChangeInputSchema>;
