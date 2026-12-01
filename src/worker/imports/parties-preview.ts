import { createHash } from 'node:crypto';
import { parse } from 'csv-parse/sync';

type PartyMapping = { externalId: string; name: string; role: string };

/** Read-only preview: identity links and all writes require explicit confirmation. */
export function previewPartiesCsv(input: Buffer, mapping: PartyMapping) {
  if (input.length > 20 * 1024 * 1024) throw new Error('El archivo supera 20 MiB.');
  if (new Set(Object.values(mapping)).size !== 3)
    throw new Error('Cada campo necesita una columna diferente.');
  let content: string;
  try {
    content = new TextDecoder('utf-8', { fatal: true }).decode(input).replace(/^\uFEFF/, '');
  } catch {
    throw new Error('El archivo debe estar codificado en UTF-8.');
  }
  const delimiter = content.split(/\r?\n/, 1)[0]?.includes(';') ? ';' : ',';
  let count = 0;
  const records = parse(content, {
    delimiter,
    columns(headers: string[]) {
      if (
        new Set(headers).size !== headers.length ||
        Object.values(mapping).some((h) => !headers.includes(h))
      )
        throw new Error('Revisá los encabezados duplicados o faltantes.');
      return headers;
    },
    skip_empty_lines: true,
    relax_column_count: false,
    on_record(record: Record<string, string>) {
      if (++count > 25000) throw new Error('El archivo supera 25.000 filas.');
      return record;
    },
  }) as Record<string, string>[];
  if (!records.length) throw new Error('El archivo está sin filas de datos.');
  const seen = new Set<string>();
  const names = new Map<string, string>();
  const rows = records.map((record, index) => {
    const externalId = (record[mapping.externalId] ?? '').trim();
    const name = (record[mapping.name] ?? '').trim();
    const inputRole = (record[mapping.role] ?? '').trim().toUpperCase();
    const role: 'CUSTOMER' | 'SUPPLIER' | null =
      inputRole === 'CLIENTE' ? 'CUSTOMER' : inputRole === 'PROVEEDOR' ? 'SUPPLIER' : null;
    const errors: string[] = [];
    if (!externalId || externalId.length > 200) errors.push('Identificador inválido.');
    if (name.length < 2 || name.length > 140) errors.push('Nombre inválido.');
    if (!role) errors.push('Tipo de tercero desconocido.');
    const key = `${externalId}\u0000${role ?? inputRole}`;
    if (externalId && seen.has(key)) errors.push('Identificador y tipo repetidos.');
    seen.add(key);
    const normalized = name.normalize('NFKC').replace(/\s+/g, ' ').toLocaleLowerCase('es-AR');
    if (externalId && normalized && names.has(externalId) && names.get(externalId) !== normalized)
      errors.push('El identificador corresponde a nombres diferentes.');
    else if (externalId && normalized) names.set(externalId, normalized);
    return { row: index + 2, externalId, name, role, errors };
  });
  const fileHash = createHash('sha256').update(input).digest('hex');
  const hash = createHash('sha256')
    .update(input)
    .update('\0')
    .update(JSON.stringify([mapping.externalId, mapping.name, mapping.role]))
    .digest('hex');
  return { fileHash, hash, rows };
}
