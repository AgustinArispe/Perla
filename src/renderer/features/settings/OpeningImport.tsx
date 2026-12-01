import { useState } from 'react';
import { api, unwrap } from '../../api';
import { webValue } from '../../web-client';
import { formatMoney } from '../../../domain/values';

type Row = {
  row: number;
  externalId: string;
  name: string;
  direction: string | null;
  amountCents: number | null;
  errors: string[];
};
type Preview = {
  token: string;
  rows: Row[];
  totalReceivableCents: number;
  totalPayableCents: number;
  totalCustomerCreditCents: number;
  totalSupplierCreditCents: number;
};
type Choice = { id: string; name: string };

/** Available only once opening balances are enabled by the server. */
export function OpeningImport() {
  const [file, setFile] = useState<File | null>(null);
  const [mapping, setMapping] = useState({
    externalId: 'id',
    name: 'nombre',
    direction: 'tipo',
    amount: 'importe',
  });
  const [preview, setPreview] = useState<Preview | null>(null);
  const [page, setPage] = useState(0);
  const [date, setDate] = useState(() =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(
      new Date(),
    ),
  );
  const [links, setLinks] = useState<Record<string, string>>({});
  const [choices, setChoices] = useState<Record<string, Choice[]>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const selectedParty = (externalId: string) =>
    Object.hasOwn(links, externalId) ? (links[externalId] ?? '') : '';
  async function inspect() {
    if (!file) return;
    setBusy(true);
    setMessage('');
    setPreview(null);
    setLinks({});
    setChoices({});
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('El archivo supera 20 MiB.');
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
        reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
        reader.readAsDataURL(file);
      });
      setPreview(
        await webValue<Preview>(
          /\.xlsx$/i.test(file.name) ? '/import/xlsx/preview' : '/openings/import/preview',
          'POST',
          {
            contentBase64: data,
            mapping,
            ...(/\.xlsx$/i.test(file.name) ? { kind: 'openings' } : {}),
          },
        ),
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
      const customer = row.direction === 'RECEIVABLE' || row.direction === 'CUSTOMER_CREDIT';
      const result = customer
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
    let confirmed = 0;
    try {
      let result: { applied: number; alreadyApplied: boolean; complete: boolean };
      do {
        result = await webValue('/openings/import/commit', 'POST', {
          token: preview.token,
          sourceName: file.name,
          businessDate: date,
          ...(confirmed === 0 ? { parties: links } : {}),
        });
        confirmed = result.applied;
        if (!result.complete)
          setMessage(`Importando: ${result.applied} saldos confirmados. No cierres esta ventana.`);
      } while (!result.complete);
      setMessage(
        `${result.alreadyApplied ? 'Importación ya registrada' : 'Importación completada'}: ${result.applied} saldos.`,
      );
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'No se pudo confirmar.';
      setMessage(
        `${detail} ${confirmed > 0 ? `Ya se confirmaron al menos ${confirmed} saldos. ` : ''}Podés volver a confirmar; si venció la vista previa, cargá el mismo archivo y vinculá los mismos terceros para continuar sin duplicar.`,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="surface" style={{ padding: 24 }}>
      <h2>Importar saldos iniciales</h2>
      <p>
        Elegí un CSV o XLSX y vinculá cada identificador con un cliente o proveedor existente. No se
        crean ventas ni movimientos de caja.
      </p>
      <label className="field">
        Archivo CSV o XLSX{' '}
        <input
          type="file"
          accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setPreview(null);
          }}
        />
      </label>
      <div className="form-grid">
        {(
          [
            ['externalId', 'Identificador'],
            ['name', 'Nombre'],
            ['direction', 'Tipo de saldo'],
            ['amount', 'Importe'],
          ] as const
        ).map(([key, label]) => (
          <label className="field" key={key}>
            {label}
            <input
              value={mapping[key]}
              onChange={(e) => {
                setMapping({ ...mapping, [key]: e.target.value });
                setPreview(null);
              }}
            />
          </label>
        ))}
      </div>
      <p>
        Tipos admitidos: COBRAR, PAGAR, CREDITO_CLIENTE y CREDITO_PROVEEDOR. Máximo 20 MiB y 25.000
        filas.
      </p>
      <label className="field">
        Fecha de apertura{' '}
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <button className="button secondary" disabled={!file || busy} onClick={() => void inspect()}>
        Revisar archivo
      </button>
      {preview && (
        <>
          <p>
            Por cobrar: {formatMoney(preview.totalReceivableCents)} · Por pagar:{' '}
            {formatMoney(preview.totalPayableCents)} · A favor de clientes:{' '}
            {formatMoney(preview.totalCustomerCreditCents)} · A favor del negocio:{' '}
            {formatMoney(preview.totalSupplierCreditCents)}
          </p>
          {preview.rows.slice(page * 50, page * 50 + 50).map((row) => (
            <article key={row.row} style={{ padding: '12px 0', borderTop: '1px solid #d4dce0' }}>
              <strong>
                Fila {row.row} · {row.name}
              </strong>{' '}
              <span>Identificador: {row.externalId}</span>{' '}
              <span>
                {row.direction} ·{' '}
                {row.amountCents === null ? 'Importe inválido' : formatMoney(row.amountCents)}
              </span>
              {row.errors.map((error) => (
                <p role="alert" key={error}>
                  {error}
                </p>
              ))}
              <div>
                <button
                  className="button secondary"
                  disabled={busy || !row.direction}
                  onClick={() => void find(row)}
                >
                  Buscar tercero
                </button>{' '}
                <select
                  aria-label={`Tercero de la fila ${row.row}`}
                  value={selectedParty(row.externalId)}
                  onChange={(e) => setLinks({ ...links, [row.externalId]: e.target.value })}
                >
                  <option value="">Seleccioná un tercero</option>
                  {(Object.hasOwn(choices, row.externalId) ? choices[row.externalId] : [])?.map(
                    (item) => (
                      <option value={item.id} key={item.id}>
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
              !date ||
              preview.rows.some((row) => row.errors.length > 0 || !selectedParty(row.externalId))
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
