import { parseArs, parseQuantity } from '../domain/values';
import type { Transcription } from './offer-import';
export const fileLimit = 5 * 1024 * 1024;
export type OfferPage = { label: string; text: string; image?: string; ocr?: boolean };
export type OfferFile = { pages: OfferPage[]; draft?: Transcription };
export class FileIssue extends Error {}
export function rejectFile(message: string): never {
  throw new FileIssue(message);
}
export const foreignMoney =
  /(?:\b(?:USD|EUR|BRL|USDT|d[oó]lares|euros|reales)\b|U\$S|US\$|€|R\$)/iu;

// Keep values from an interpreted page attached to a verifiable source line.
export function pageEvidence(
  pages: OfferPage[],
  texts: string[],
  line: Transcription['lines'][number],
) {
  const matches = texts.flatMap((t, i) => (t.includes(line.evidence) ? [i] : []));
  if (matches.length !== 1)
    rejectFile('El renglón debe identificarse en una sola página. Revisá las transcripciones.');
  const tokens = line.evidence.match(/\d+(?:[.,]\d+)*/g) ?? [];
  const contains = (wanted: string, parse: (s: string) => number) =>
    tokens.some((v) => {
      try {
        return parse(v) === parse(wanted);
      } catch {
        return false;
      }
    });
  if (
    !contains(line.price, parseArs) ||
    !contains(line.quantity, (v) => parseQuantity(v, line.unit))
  )
    rejectFile(
      'El precio o la cantidad de ' +
        line.name +
        ' no coincide con el renglón citado. Revisá la transcripción.',
    );
  const page = pages[matches[0]!]!;
  const evidence =
    page.label +
    ' · ' +
    (page.text.includes(line.evidence) ? '' : 'Transcripción revisada · ') +
    line.evidence;
  if (evidence.length > 400) rejectFile('Acortá la transcripción del renglón y revisá su página.');
  return evidence;
}
