import { createHash } from 'node:crypto';
import { parse } from 'csv-parse/sync';

export type OpeningMapping = {
  externalId: string;
  name: string;
  direction: string;
  amount: string;
};
type Direction = 'RECEIVABLE' | 'PAYABLE' | 'CUSTOMER_CREDIT' | 'SUPPLIER_CREDIT';
type PreviewRow = {
  row: number;
  externalId: string;
  name: string;
  direction: Direction | null;
  amountCents: number | null;
  errors: string[];
};
const directions: Record<string, Direction> = {
  COBRAR: 'RECEIVABLE',
  PAGAR: 'PAYABLE',
  CREDITO_CLIENTE: 'CUSTOMER_CREDIT',
  CREDITO_PROVEEDOR: 'SUPPLIER_CREDIT',
};

/** Preview only: never modifies party, stock, balances or financial records. */
export function previewOnboardingCsv(input: Buffer, mapping: OpeningMapping) {
  if (input.length > 20 * 1024 * 1024) throw new Error('El archivo supera 20 MiB.');
  if (new Set(Object.values(mapping)).size !== 4)
    throw new Error('Cada campo necesita una columna diferente.');
  let content: string;
  try {
    content = new TextDecoder('utf-8', { fatal: true }).decode(input).replace(/^\uFEFF/, '');
  } catch {
    throw new Error('El archivo debe estar codificado en UTF-8.');
  }
  const delimiter = content.split(/\r?\n/, 1)[0]?.includes(';') ? ';' : ',';
  let rowCount = 0;
  const records = parse(content, {
    delimiter,
    columns(headers: string[]) {
      if (
        new Set(headers).size !== headers.length ||
        Object.values(mapping).some((key) => !headers.includes(key))
      )
        throw new Error('Revisá los encabezados duplicados o faltantes.');
      return headers;
    },
    skip_empty_lines: true,
    relax_column_count: false,
    on_record(record: Record<string, string>) {
      if (++rowCount > 25000) throw new Error('El archivo supera 25.000 filas.');
      return record;
    },
  }) as Record<string, string>[];
  if (records.length === 0) throw new Error('El archivo está sin filas de datos.');
  if (records.length > 25000) throw new Error('El archivo supera 25.000 filas.');
  const seen = new Set<string>();
  const namesById = new Map<string, string>();
  let totalReceivableCents = 0;
  let totalPayableCents = 0;
  let totalCustomerCreditCents = 0;
  let totalSupplierCreditCents = 0;
  const rows: PreviewRow[] = records.map((record, index) => {
    const externalId = (record[mapping.externalId] ?? '').trim();
    const name = (record[mapping.name] ?? '').trim();
    const direction = directions[(record[mapping.direction] ?? '').trim().toUpperCase()] ?? null;
    const amount = (record[mapping.amount] ?? '').trim();
    const errors: string[] = [];
    if (!externalId) errors.push('Falta el identificador.');
    if (externalId.length > 200) errors.push('El identificador no puede superar 200 caracteres.');
    const duplicateKey = `${externalId}\u0000${direction ?? ''}`;
    if (externalId && seen.has(duplicateKey)) errors.push('Identificador repetido en el archivo.');
    if (externalId) seen.add(duplicateKey);
    if (!name || name.length > 140) errors.push('El nombre debe tener entre 1 y 140 caracteres.');
    const normalizedName = name.normalize('NFKC').replace(/\s+/g, ' ').toLocaleLowerCase('es-AR');
    if (externalId && normalizedName) {
      const previousName = namesById.get(externalId);
      if (previousName && previousName !== normalizedName)
        errors.push('El identificador corresponde a nombres diferentes.');
      else namesById.set(externalId, normalizedName);
    }
    if (!direction) errors.push('Tipo de saldo desconocido.');
    // Explicit formats: 1234.56 or 1.234,56. A lone dot with three digits is
    // rejected because it could mean either a decimal or a thousands separator.
    const normalizedAmount = /^(?:\d{1,8}|\d{1,3}(?:\.\d{3})+),\d{1,2}$/.test(amount)
      ? amount.replaceAll('.', '').replace(',', '.')
      : amount;
    const match = /^(\d{1,8})(?:\.(\d{1,2}))?$/.exec(normalizedAmount);
    const amountCents = match
      ? Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
      : null;
    if (!amountCents) errors.push('El importe debe tener hasta dos decimales y ser positivo.');
    if (!errors.length && amountCents) {
      if (direction === 'RECEIVABLE') totalReceivableCents += amountCents;
      if (direction === 'PAYABLE') totalPayableCents += amountCents;
      if (direction === 'CUSTOMER_CREDIT') totalCustomerCreditCents += amountCents;
      if (direction === 'SUPPLIER_CREDIT') totalSupplierCreditCents += amountCents;
    }
    return { row: index + 2, externalId, name, direction, amountCents, errors };
  });
  const hash = createHash('sha256')
    .update(input)
    .update('\0')
    .update(JSON.stringify([mapping.externalId, mapping.name, mapping.direction, mapping.amount]))
    .digest('hex');
  const fileHash = createHash('sha256').update(input).digest('hex');
  return { hash, fileHash, rows, totalReceivableCents, totalPayableCents, totalCustomerCreditCents, totalSupplierCreditCents };
}
