import { z } from 'zod';
import { IdSchema } from './catalog';
import { MAX_QUANTITY } from '../domain/values';

export interface LotTraceInput {
  lotId: string;
  limit: number;
  before?: string | undefined;
  fromDate?: string | undefined;
  toDate?: string | undefined;
  locationId?: string | undefined;
}
export interface LotTraceEntry {
  id: string;
  kind: string;
  quantityBase: number;
  actorName: string;
  createdAt: string;
  documentId: string | null;
  documentNumber?: number | null;
  documentKind?: 'PURCHASE' | 'SALE' | 'RETURN' | 'TRANSFER' | null;
  locationId: string | null;
  locationName: string | null;
}

export const LotReconcileSchema = z.strictObject({
  productId: IdSchema,
  operationKey: IdSchema,
  lots: z
    .array(
      z.strictObject({
        code: z.string().trim().min(1).max(80),
        expiresOn: z.iso.date().nullable(),
        quantityBase: z.number().int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1)
    .max(100),
});

export const LotSetBlockedSchema = z.strictObject({
  lotId: IdSchema,
  blocked: z.boolean(),
});

export interface InventoryLot {
  id: string;
  productId: string;
  code: string;
  expiresOn: string | null;
  status: 'ACTIVE' | 'BLOCKED';
  quantityBase: number;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface LotProductStatus {
  productId: string;
  enabled: boolean;
  reconciled: boolean;
  stockQuantityBase: number | null;
  lots: InventoryLot[];
}

export type LotReconcileInput = z.infer<typeof LotReconcileSchema>;
export type LotSetBlockedInput = z.infer<typeof LotSetBlockedSchema>;
