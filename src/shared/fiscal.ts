import { z } from 'zod';

export const validCuit = (value: string) =>
  /^\d{11}$/.test(value) &&
  (11 -
    ([...value.slice(0, 10)].reduce(
      (sum, d, i) => sum + Number(d) * [5, 4, 3, 2, 7, 6, 5, 4, 3, 2][i]!,
      0,
    ) %
      11)) %
    11 ===
    Number(value[10]);
export const profileSchema = z.strictObject({
  cuit: z.string().refine(validCuit, 'Revisá el CUIT del emisor.'),
  name: z.string().trim().min(2).max(100),
  address: z.string().trim().min(3).max(180),
  iibb: z.string().trim().min(1).max(60),
  start: z.iso.date(),
  tax: z.enum(['RI', 'MONO', 'EXENTO']),
  point: z.number().int().min(1).max(99999),
  environment: z.enum(['homologacion', 'produccion']),
  enabled: z.boolean(),
});
export type Profile = z.infer<typeof profileSchema>;
export const receiverSchema = z
  .strictObject({
    name: z.string().trim().min(1).max(100),
    address: z.string().trim().min(1).max(180),
    condition: z.union([z.literal(1), z.literal(4), z.literal(5), z.literal(6)]),
    docType: z.union([z.literal(80), z.literal(96), z.literal(99)]),
    doc: z.string().max(11),
  })
  .refine(
    (r) =>
      r.docType === 80
        ? validCuit(r.doc)
        : r.condition === 5 && (r.docType === 99 ? r.doc === '0' : /^\d{7,8}$/.test(r.doc)),
    'Revisá el documento y la condición de IVA del receptor.',
  );
export type Receiver = z.infer<typeof receiverSchema>;
export {rates} from './vat';
export type SourceLine = {
  vatRateId?: number | null;
  id: string;
  name: string;
  unit: string;
  quantity: number;
  price: number;
  discount: number;
  total: number;
  originalLine: string | null;
};
export type Source = {
  remNumber?: number | null;
  id: string;
  number: number;
  name: string | null;
  total: number;
  kind: 'SALE' | 'RETURN';
  original: string | null;
};
export type Invoice = {
  commercialOrigins?:{id:string;kind:string;reference:string}[];
  remittance?:{id:string;number:number};
  source: Source;
  issuer: Profile;
  receiver: Receiver;
  date: string;
  type: number;
  items: (SourceLine & { rate: number })[];
  vat: { id: number; base: number; tax: number }[];
  assoc?: { type: number; point: number; number: number; date: string };
};
export type FiscalRow = {
  noteId?: string | null;
  id: string;
  payload: Invoice;
  state: 'BORRADOR' | 'PENDIENTE' | 'AUTORIZADA' | 'RECHAZADA';
  number: number | null;
  cae: string | null;
  expires: string | null;
  message: string | null;
};
export type FiscalView = { profile: Profile | null; invoices: FiscalRow[]; sources: Source[] };
