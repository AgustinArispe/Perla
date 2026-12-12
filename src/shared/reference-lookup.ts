import { z } from 'zod';
export const referenceKinds = [
  'PROVEEDOR',
  'CLIENTE',
  'PRODUCTO',
  'PRESENTACION',
  'COT',
  'ORC',
  'PED',
  'COT-PROV',
  'PED-PROV',
  'CAJA',
  'REM',
  'REE',
  'TRASLADO',
] as const;
export const referenceLookup = z.strictObject({
  terms: z
    .array(
      z.strictObject({ kind: z.enum(referenceKinds), query: z.string().trim().min(1).max(120) }),
    )
    .min(1)
    .max(8),
});
export type ReferenceTerm = z.infer<typeof referenceLookup>['terms'][number];
export type ReferenceCandidate = { id: string; label: string; evidence: string };
export type ReferenceGroup = ReferenceTerm & {
  matches: ReferenceCandidate[];
  more: boolean;
  restricted: boolean;
};
