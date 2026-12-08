import type Database from 'better-sqlite3';
import { z } from 'zod';
import { FeatureKeySchema, type FeatureKey } from '../../shared/features';
import { DomainError } from '../../shared/errors';
import { defaultFeatureEnabled } from '../../domain/features';

export const CommercialPlanSchema = z.enum(['LEGACY', 'NEGRA', 'NACAR', 'DORADA']);
export type CommercialPlan = z.infer<typeof CommercialPlanSchema>;

// Every feature must be classified explicitly, including new features added later.
export const minimumPlan: Record<FeatureKey, Exclude<CommercialPlan, 'LEGACY'>> = {
  STOCK_CONTROL: 'NEGRA',
  MONTHLY_DASHBOARD: 'NEGRA',
  RECEIPTS: 'NEGRA',
  PRODUCT_LABELS: 'NEGRA',
  SUPPLIERS_PURCHASES: 'NEGRA',
  RETURNS: 'NEGRA',
  NOTIFICATIONS: 'NEGRA',
  REPLENISHMENT: 'NACAR',
  COSTS_MARGIN: 'NACAR',
  LOTS: 'NACAR',
  PROMOTIONS: 'NACAR',
  SUPPLIER_ACCOUNTS: 'NACAR',
  CUSTOMERS: 'NACAR',
  CUSTOMER_CREDIT: 'NACAR',
  LOCATIONS_TRANSFERS: 'NACAR',
  DELIVERY_NOTES_SALES: 'NACAR',
  DELIVERY_NOTES_PURCHASES: 'NACAR',
  DELIVERY_NOTES_INTERNAL: 'NACAR',
  PREPARED_ORDERS: 'NACAR',
  PURCHASE_INVOICING: 'NACAR',
  OPENING_IMPORTS: 'NACAR',
  BUSINESS_UNITS: 'DORADA',
  EXPENSES: 'DORADA',
  QUOTATIONS: 'DORADA',
  CUSTOMER_ORDERS: 'DORADA',
  STOCK_RESERVATIONS: 'DORADA',
  PARTIAL_DELIVERIES: 'DORADA',
  CUSTOMER_ADVANCES: 'DORADA',
  SUPPLIER_ADVANCES: 'DORADA',
  SUPPLIER_RETURNS: 'DORADA',
  MANUAL_TREASURY: 'DORADA',
  PERIOD_LOCKS: 'DORADA',
  PRODUCT_PRESENTATIONS: 'DORADA',
  CUSTOMER_PRICE_LISTS: 'DORADA',
  PAYMENT_TERMS: 'DORADA',
};
const rank = { NEGRA: 0, NACAR: 1, DORADA: 2 } as const;

export class CommercialPlanService {
  constructor(private readonly db: Database.Database) {}

  status(): { plan: CommercialPlan; revision: number } {
    const row = this.db.prepare('SELECT plan,revision FROM commercial_plan WHERE id=1').get() as
      { plan: CommercialPlan; revision: number } | undefined;
    if (!row) throw new DomainError('VALIDATION', 'La configuración de planes no está disponible.');
    return row;
  }

  isAllowed(key: FeatureKey, plan = this.status().plan): boolean {
    const parsedKey = FeatureKeySchema.parse(key);
    const parsedPlan = CommercialPlanSchema.parse(plan);
    return parsedPlan === 'LEGACY' || rank[parsedPlan] >= rank[minimumPlan[parsedKey]];
  }

  assertAllowed(key: FeatureKey): void {
    if (!this.isAllowed(key))
      throw new DomainError('FORBIDDEN', 'La función no está incluida en el plan contratado.');
  }

  /** Trusted provisioning boundary only. Do not expose directly to tenant users or HTTP. */
  changeTrusted(raw: { plan: CommercialPlan; expectedRevision: number }) {
    const input = z
      .strictObject({ plan: CommercialPlanSchema, expectedRevision: z.number().int().positive() })
      .parse(raw);
    return this.db
      .transaction(() => {
        const current = this.status();
        if (current.revision !== input.expectedRevision)
          throw new DomainError(
            'REVISION_CONFLICT',
            'El plan cambió. Actualizá antes de continuar.',
          );
        const rows = this.db
          .prepare('SELECT feature_key,enabled,mode FROM business_features')
          .all() as { feature_key: string; enabled: number; mode: string }[];
        const persisted = new Map(rows.map((row) => [row.feature_key, row]));
        const incompatible = FeatureKeySchema.options.filter((key) => {
          const row = persisted.get(key);
          return (
            (row ? row.enabled === 1 || row.mode === 'CLOSING' : defaultFeatureEnabled(key)) &&
            !this.isAllowed(key, input.plan)
          );
        });
        if (
          rows.some(
            (row) =>
              !FeatureKeySchema.safeParse(row.feature_key).success &&
              (row.enabled === 1 || row.mode === 'CLOSING'),
          )
        )
          throw new DomainError(
            'VALIDATION',
            'Hay funciones desconocidas activas; actualizá el sistema antes de cambiar el plan.',
          );
        if (incompatible.length)
          throw new DomainError(
            'VALIDATION',
            'Hay funciones activas o en cierre que no están incluidas en el plan.',
          );
        if (input.plan === current.plan) return current;
        this.db
          .prepare(
            'UPDATE commercial_plan SET plan=?,revision=revision+1,updated_at_utc=? WHERE id=1',
          )
          .run(input.plan, new Date().toISOString());
        return this.status();
      })
      .immediate();
  }
}

/** Missing plan schema is a legacy installation; its feature policy is unchanged. */
export function featureAllowedByPlan(db: Database.Database, feature: FeatureKey): boolean {
  if (
    !db.prepare("SELECT 1 FROM sqlite_master WHERE type IN ('view','table') AND name='commercial_plan'").get()
  )
    return true;
  return new CommercialPlanService(db).isAllowed(feature);
}
