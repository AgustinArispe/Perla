import { useState } from 'react';
import { api, unwrap } from '../../api';
import { webValue } from '../../web-client';

type Row = {
  row: number;
  externalId: string;
  name: string;
  role: 'CUSTOMER' | 'SUPPLIER' | null;
  errors: string[];
};
type Preview = { token: string; rows: Row[] };
type Choice = { id: string; name: string };

export function PartyImport() {
  const [file, setFile] = useState<File | null>(null);
  const [mapping, setMapping] = useState({ externalId: 'codigo', name: 'nombre', role: 'tipo' });
  const [preview, setPreview] = useState<Preview | null>(null);
  const [links, setLinks] = useState<Record<string, string | null>>({});
  const [choices, setChoices] = useState<Record<string, Choice[]>>({});
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function inspect() {
    if (!file) return;
    setBusy(true);
    setMessage('');
    setPreview(null);
    setLinks({});
    setChoices({});
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('El archivo supera 20 MiB.');
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
        reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
        reader.readAsDataURL(file);
      });
      setPreview(
        await webValue<Preview>(/\.xlsx$/i.test(file.name) ? '/import/xlsx/preview' : '/parties/import/preview', 'POST', {
          contentBase64: base64,
          mapping,
          ...(/\.xlsx$/i.test(file.name) ? { kind: 'parties' } : {}),
        }),
      );
      setPage(0);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo analizar el archivo.');
    } finally {
      setBusy(false);
    }
  }
  async function find(row: Row) {
    setBusy(true);
    setMessage('');
    try {
      const result =
        row.role === 'CUSTOMER'
          ? unwrap(await api().customers.search({ query: row.name, activeOnly: true, limit: 50 }))
          : unwrap(await api().suppliers.search({ query: row.name, status: 'ACTIVE', limit: 50 }));
      setChoices((current) => ({
        ...current,
        [row.externalId]: result.items.map((item) => ({ id: item.id, name: item.name })),
      }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudieron buscar terceros.');
    } finally {
      setBusy(false);
    }
  }
  async function commit() {
    if (!preview || !file) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await webValue<{ applied: number; alreadyApplied: boolean }>(
        '/parties/import/commit',
        'POST',
        {
          token: preview.token,
          sourceName: file.name,
          links,
        },
      );
      setMessage(
        `${result.alreadyApplied ? 'Importación ya registrada' : 'Importación completada'}: ${result.applied} filas.`,
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo confirmar.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="surface" style={{ padding: 24 }}>
      <h2>Importar clientes y proveedores</h2>
      <p>
        Seleccioná un CSV o XLSX y decidí para cada código si creás una ficha o vinculás una existente. El
        tipo debe ser CLIENTE o PROVEEDOR.
      </p>
      <label className="field">
        Archivo CSV o XLSX
        <input
          type="file"
          accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setPreview(null);
          }}
        />
      </label>
      <div className="form-grid">
        {(
          [
            ['externalId', 'Identificador'],
            ['name', 'Nombre'],
            ['role', 'Tipo'],
          ] as const
        ).map(([key, label]) => (
          <label className="field" key={key}>
            {label}
            <input
              value={mapping[key]}
              onChange={(event) => {
                setMapping({ ...mapping, [key]: event.target.value });
                setPreview(null);
              }}
            />
          </label>
        ))}
      </div>
      <button className="button secondary" disabled={!file || busy} onClick={() => void inspect()}>
        Revisar archivo
      </button>
      {preview && (
        <>
          <p>{preview.rows.length} filas · Máximo 25.000</p>
          {preview.rows.slice(page * 50, page * 50 + 50).map((row) => (
            <article key={row.row} style={{ padding: '12px 0', borderTop: '1px solid #d4dce0' }}>
              <strong>
                Fila {row.row} · {row.externalId} · {row.name}
              </strong>{' '}
              <span>
                {row.role === 'CUSTOMER'
                  ? 'Cliente'
                  : row.role === 'SUPPLIER'
                    ? 'Proveedor'
                    : 'Tipo inválido'}
              </span>
              {row.errors.map((error) => (
                <p role="alert" key={error}>
                  {error}
                </p>
              ))}
              <div>
                <button
                  className="button secondary"
                  disabled={busy || !row.role}
                  onClick={() => void find(row)}
                >
                  Buscar tercero
                </button>{' '}
                <select
                  aria-label={`Acción para fila ${row.row}`}
                  value={
                    Object.hasOwn(links, row.externalId)
                      ? (links[row.externalId] ?? '__CREATE__')
                      : ''
                  }
                  onChange={(event) => {
                    const value = event.target.value;
                    setLinks((current) => {
                      const next = { ...current };
                      if (!value) delete next[row.externalId];
                      else next[row.externalId] = value === '__CREATE__' ? null : value;
                      return next;
                    });
                  }}
                >
                  <option value="">Elegí qué hacer</option>
                  <option value="__CREATE__">Crear ficha nueva</option>
                  {(Object.hasOwn(choices, row.externalId) ? choices[row.externalId] : [])?.map(
                    (item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </article>
          ))}
          <div>
            <button
              className="button secondary"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </button>{' '}
            Página {page + 1}{' '}
            <button
              className="button secondary"
              disabled={(page + 1) * 50 >= preview.rows.length}
              onClick={() => setPage(page + 1)}
            >
              Siguiente
            </button>
          </div>
          <button
            className="button primary"
            disabled={
              busy ||
              preview.rows.some(
                (row) => row.errors.length > 0 || !Object.hasOwn(links, row.externalId),
              )
            }
            onClick={() => void commit()}
          >
            Confirmar importación
          </button>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
