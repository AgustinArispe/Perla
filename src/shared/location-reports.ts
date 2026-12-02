import { z } from "zod";
import { MonthSchema } from "./reports";

export const LocationSummaryRequestSchema = z.strictObject({
  month: MonthSchema,
});
export type LocationSummaryRequest = z.infer<
  typeof LocationSummaryRequestSchema
>;
export interface LocationPerformance {
  marginCents: number;
  missingCostLines: number;
  wasteUnits: number;
  wasteGrams: number;
  cashDifferenceCents: number;
  closedShiftCount: number;
  expensesCents: number;
  estimatedResultCents: number;
}
export interface LocationSummaryItem extends LocationPerformance {
  id: string;
  name: string;
  active: boolean;
  kind: import("./locations").LocationKind;
  hasTerminal: boolean;
  netCents: number;
  saleCount: number;
  averageCents: number;
  quantityUnits: number;
  quantityGrams: number;
  lowStockCount: number;
  outgoingTransfers: number;
  incomingTransfers: number;
}
export interface LocationSummary {
  month: string;
  total: LocationPerformance & {
    netCents: number;
    saleCount: number;
    averageCents: number;
    lowStockCount: number;
    inTransitCount: number;
  };
  locations: LocationSummaryItem[];
  unattributedClosedShifts: number;
  generalExpensesCents: number;
}
