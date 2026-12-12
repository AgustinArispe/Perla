import { z } from 'zod';

export const irisContextLimit = 20;
export const irisHistory = z
  .array(
    z.strictObject({
      role: z.enum(['user', 'assistant']),
      text: z.string().min(1).max(1200),
    }),
  )
  .max(2 * (irisContextLimit - 1));
export type IrisHistory = z.infer<typeof irisHistory>;
