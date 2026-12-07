import { z } from 'zod';
export const OrderSource = z.strictObject({
  lineId: z.uuid(),
  unitId: z.uuid(),
  locationId: z.uuid(),
  route: z.enum(['REM', 'RDT']),
});
export type Source = z.infer<typeof OrderSource>;
export const SetOrderSources = z.strictObject({
  id: z.uuid(),
  expectedRevision: z.number().int().positive(),
  sources: z.array(OrderSource).min(1).max(100),
});
type Named = { id: string; name: string };
export interface StockPlan {
  seller: Named;
  units: Named[];
  locations: Named[];
  sources: Source[];
  stock: { lineId: string; locationId: string; available: number; reserved: number }[];
  tracked: string[];
}
export type InternalNote = {
  issued: string;
  operator: string;
  customerNote: number;
  recipient: string;
  number: number;
  kind: 'REM' | 'REE' | 'RDT';
  source: string;
  seller: string;
  location: string;
  orderId: string;
};
