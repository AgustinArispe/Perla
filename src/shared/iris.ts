import { z } from 'zod';
import { reportIds } from './report-recipes';

import { irisHistory } from './iris-history';
import { planFields } from './exploration';
export { irisContextLimit, irisHistory, type IrisHistory } from './iris-history';

export const irisTools = z.enum([
  'ORC',
  'COT',
  'PED',
  'REM',
  'editar',
  'ventas',
  'referencias',
  'compras',
  'ayuda',
  'pizarra',
  'mensual',
  ...reportIds.options,
]);
export const irisRequest = z.strictObject({
  text: z.string().trim().min(1).max(1200),
  board: z.enum(['ORC', 'COT', 'PED', 'REM', 'ventas', 'informe', 'vacia']),
  tools: z.array(irisTools).min(1).max(24),
  history: irisHistory.optional(),
  visiblePlan: planFields.optional(),
  state: z
    .strictObject({ pendingChoice: z.boolean(), pendingCircuit: z.boolean(), canSave: z.boolean() })
    .optional(),
});
export const irisResponse = z.strictObject({
  tool: irisTools,
  instruction: z.string().max(1200),
  chart: z.boolean(),
  plan: planFields.nullable(),
});
export type IrisResponse = z.infer<typeof irisResponse>;
