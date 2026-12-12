import { normalizeSearch } from '../../../domain/values';
import type { Product } from '../../../shared/catalog';
import { api, unwrap } from '../../api';

function words(value: string) {
  return (
    normalizeSearch(value)
      .replace(/\s*[×x]\s*(?=\d)/g, 'x')
      .match(/[\p{L}\p{N}]+/gu)
      ?.filter((word) => !['de', 'del', 'la', 'el'].includes(word))
      .map((word) => (/^(?:simple|ordinario)s?$/.test(word) ? 'comun' : word)) ?? []
  );
}

function sameWord(left: string, right: string) {
  if (left === right) return true;
  if (left.length > right.length) [left, right] = [right, left];
  return (
    /^[a-z]{3,}$/.test(left) &&
    (right === left + 's' ||
      right === left + 'es' ||
      (left.endsWith('z') && right === left.slice(0, -1) + 'ces'))
  );
}

function closeSpelling(left: string, right: string) {
  if (left.length > right.length && /[aeiou]s$/.test(left)) left = left.slice(0, -1);
  if (right.length > left.length && /[aeiou]s$/.test(right)) right = right.slice(0, -1);
  if (left === right) return true;
  if (Math.min(left.length, right.length) < 4 || !/^[a-z]+$/.test(left + right)) return false;
  if (left.length > right.length) [left, right] = [right, left];
  const gap = right.length - left.length;
  if (gap > 2 || (gap === 2 && left.length < 5)) return false;
  const mismatch = [...left].findIndex((letter, i) => letter !== right[i]);
  if (mismatch < 0) return gap < 2;
  if (gap === 2)
    return (
      mismatch >= 2 &&
      left.length - mismatch >= 2 &&
      left.slice(mismatch) === right.slice(mismatch + 2)
    );
  return (
    left.slice(mismatch + (left.length === right.length ? 1 : 0)) === right.slice(mismatch + 1) ||
    (left.length === right.length &&
      left[mismatch] === right[mismatch + 1] &&
      left[mismatch + 1] === right[mismatch] &&
      left.slice(mismatch + 2) === right.slice(mismatch + 2))
  );
}

export async function productMatches(name: string, unit: 'KG' | 'UNIT' | 'unknown') {
  const any = /^cualquier\s+/iu.test(name);
  const requested = name.replace(/^cualquier\s+/iu, '');
  const terms = words(requested);
  const search = async (query: string) =>
    unwrap(await api().products.search({ query, activeOnly: true, limit: 40 })).items;
  const literal = await search(requested);
  const sku = literal.find(
    (product) => normalizeSearch(product.sku) === normalizeSearch(requested),
  );
  if (sku) return { candidates: [sku], any };
  const eligible = (product: Product) => unit === 'unknown' || product.saleUnit === unit;
  const exactName = literal.filter(
    (product) => eligible(product) && normalizeSearch(product.name) === normalizeSearch(requested),
  );
  if (exactName.length) return { candidates: exactName, any };
  const matches = (items: Product[], fuzzy: boolean) =>
    items.filter((product) => {
      if (!eligible(product) || !terms.length) return false;
      const tokens = words(product.name);
      return terms.every((term) =>
        tokens.some(
          (token) =>
            (/^\d+$/.test(term) && /^\d+x\d+x\d+$/.test(token) && token.split('x')[0] === term) ||
            sameWord(term, token) ||
            (fuzzy && closeSpelling(term, token)),
        ),
      );
    });
  const exact = matches(literal, false);
  if (exact.length) return { candidates: exact, any };
  const candidates = new Map(literal.map((product) => [product.id, product]));
  const anchors = terms
    .filter((term) => /[a-z]/.test(term))
    .sort((a, b) => b.length - a.length)
    .slice(0, 3);
  // A second lookup uses independent words and a short prefix, then checks the complete name.
  const queries = [
    ...new Set(
      anchors.flatMap((term) =>
        term.length >= 5 ? [term, term.slice(0, 3), term.slice(-3)] : [term],
      ),
    ),
  ].filter((term) => term !== requested);
  for (const results of await Promise.all(queries.map(search)))
    for (const product of results) candidates.set(product.id, product);
  const combined = [...candidates.values()];
  const strict = matches(combined, false);
  return { candidates: strict.length ? strict : matches(combined, true), any };
}
