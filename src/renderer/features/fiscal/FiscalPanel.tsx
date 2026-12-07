import { groupedVat, vatLabel } from '../../../shared/vat';
import './vat-summary.css';
import './fiscal.css';
import { QuickFilters } from '../documents/QuickFilters';
import { EntityPicker } from '../../components/EntityPicker';
import { DocumentLines } from '../documents/DocumentLines';
import { Dialog } from '../../components/Dialog';
import { NoteDetail } from '../delivery-notes/DeliveryNotesPage';
import { DocumentHeader } from '../documents/DocumentHeader';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { webValue } from '../../web-client';
import { formatMoney } from '../../../domain/values';
import {
  rates,
  type Profile,
  type FiscalView,
  type FiscalRow,
  type Receiver,
  type SourceLine,
} from '../../../shared/fiscal';
const call = <T,>(action: string, input: unknown = {}) =>
  webValue<T>('/fiscal/' + action, 'POST', { input });
const empty: Profile = {
  name: '',
  cuit: '',
  address: '',
  iibb: '',
  start: '',
  point: 1,
  tax: 'MONO',
  environment: 'homologacion',
  enabled: false,
};
const consumer: Receiver = {
  name: 'Consumidor final',
  address: 'NR',
  docType: 99,
  doc: '0',
  condition: 5,
};
const labels = {
  1: 'Responsable inscripto',
  4: 'IVA exento',
  5: 'Consumidor final',
  6: 'Monotributista',
};
export function FiscalPanel({
  setup = false,
  initialSale,
}: {
  setup?: boolean;
  initialSale?: { id: string; number: number } | null;
}) {
  const [mode, setMode] = useState<'list' | 'create' | 'setup'>(
    setup ? 'setup' : initialSale ? 'create' : 'list',
  );
  const [status, setStatus] = useState('');
  const [documentKind, setDocumentKind] = useState<'INVOICE' | 'CREDIT'>('INVOICE');
  const [preview, setPreview] = useState<FiscalRow | null>(null);
  const [noteId, setNoteId] = useState<string | null>(null);
  const cache = useQueryClient();
  const [query, search] = useState(initialSale ? String(initialSale.number) : ''),
    [page, paginate] = useState(0);
  const view = useQuery({
    queryKey: ['fiscal', query, page, documentKind, status],
    placeholderData: (previous) =>
      previous ? { profile: previous.profile, invoices: [], sources: [] } : undefined,
    queryFn: () =>
      call<FiscalView>('view', { query, page, documentKind, ...(status ? { state: status } : {}) }),
  });
  const [edit, setEdit] = useState<Profile | null>(null),
    [source, setSource] = useState(initialSale?.id ?? ''),
    [receiver, setReceiver] = useState(consumer),
    [rateIds, setRates] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false),
    [message, notice] = useState(''),
    [confirm, setConfirm] = useState('');
  const lines = useQuery({
    queryKey: ['fiscal-lines', source],
    queryFn: () => call<SourceLine[]>('lines', source),
    enabled: !!source,
  });
  const data = view.data,
    profile = data?.profile,
    cfg = edit ?? profile ?? empty;
  const [picked, setPicked] = useState<FiscalView['sources'][number] | null>(null);
  const selected = picked?.id === source ? picked : data?.sources.find((s) => s.id === source);
  const taxableLines = (lines.data ?? []).map((l) => ({
    total: l.total,
    rate: rateIds[l.id] ?? l.vatRateId ?? -1,
  }));
  const missingVat =
    profile?.tax === 'RI' &&
    selected?.kind === 'SALE' &&
    taxableLines.some((l) => !Object.hasOwn(rates, l.rate));

  const option = (r: FiscalView['sources'][number]) => ({
    id: r.id,
    name:
      (r.kind === 'SALE' ? 'Venta ' : 'Devolución ') +
      r.number +
      (r.remNumber ? ' · REM ' + r.remNumber : '') +
      ' · ' +
      (r.name ?? 'Mostrador'),
    section: r.kind === 'SALE' ? 'Ventas' : 'Devoluciones',
    record: r,
  });
  const change = (v: Partial<Profile>) => {
    notice('');
    setEdit({ ...cfg, ...v });
  };
  const changeReceiver = (v: Partial<Receiver>) => setReceiver({ ...receiver, ...v });
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    notice('');
    try {
      await fn();
    } catch (e) {
      notice(e instanceof Error ? e.message : 'Revisá la operación.');
    } finally {
      await cache.invalidateQueries({ queryKey: ['fiscal'] });
      setBusy(false);
    }
  }
  async function pdf(row: FiscalRow) {
    const f = await call<{ name: string; base64: string }>('pdf', row.id);
    const url = URL.createObjectURL(
      new Blob([Uint8Array.from(atob(f.base64), (c) => c.charCodeAt(0))], {
        type: 'application/pdf',
      }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return (
    <section className="doc-register">
      {preview && (
        <Dialog
          wide
          title={
            (preview.payload.assoc ? 'Nota de crédito' : 'Factura de venta') +
            ' · ' +
            preview.payload.receiver.name
          }
          onClose={() => {
            setPreview(null);
            setConfirm('');
          }}
        >
          <div className="fiscal-review">
            <strong>
              {preview.payload.issuer.environment === 'produccion'
                ? 'Producción · emisión fiscal'
                : 'Homologación · prueba'}{' '}
              · Tipo{' '}
              {
                ({ 1: 'A', 3: 'A', 6: 'B', 8: 'B', 11: 'C', 13: 'C' } as Record<number, string>)[
                  preview.payload.type
                ]
              }
            </strong>
            <span>
              {preview.payload.issuer.name} · CUIT {preview.payload.issuer.cuit} · Punto{' '}
              {preview.payload.issuer.point}
            </span>
            <span>
              {preview.payload.receiver.docType === 99
                ? 'Sin documento'
                : preview.payload.receiver.doc}{' '}
              · {labels[preview.payload.receiver.condition]} · {preview.payload.receiver.address}
            </span>
          </div>
          {preview.payload.commercialOrigins?.length ? (
            <p>
              {preview.payload.commercialOrigins.map((d) => d.kind + ' ' + d.reference).join(' · ')}
            </p>
          ) : null}
          {(preview.payload.remittance || preview.noteId) && (
            <button
              className="button secondary"
              onClick={() => {
                setNoteId(preview.payload.remittance?.id ?? preview.noteId!);
                setPreview(null);
              }}
            >
              Abrir remito {preview.payload.remittance?.number}
            </button>
          )}
          <DocumentLines
            total={preview.payload.source.total}
            items={preview.payload.items.map((item) => ({
              ...item,
              attributes: {
                Descuento: formatMoney(item.discount),
                ...(preview.payload.issuer.tax === 'RI' ? { IVA: rates[item.rate] + ' %' } : {}),
              },
            }))}
          />
          <VatSummary rows={preview.payload.vat} />
          <div className="fiscal-foot">
            {preview.cae && <strong>CAE {preview.cae}</strong>}
            {message && <span role="status">{message}</span>}
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => void run(() => pdf(preview))}
            >
              Descargar PDF
            </button>
            {confirm === preview.id && (
              <button
                className="button primary"
                disabled={busy || !profile?.enabled}
                onClick={() =>
                  void run(async () => {
                    const result = await call<FiscalRow>('issue', preview.id);
                    setPreview(result);
                    setConfirm('');
                    notice(result.message || result.state);
                  })
                }
              >
                {busy
                  ? 'Consultando ARCA…'
                  : preview.state === 'PENDIENTE'
                    ? 'Consultar y reintentar'
                    : preview.payload.issuer.environment === 'produccion'
                      ? 'Emitir en producción'
                      : 'Emitir en prueba'}
              </button>
            )}
          </div>
        </Dialog>
      )}
      {noteId && <NoteDetail id={noteId} onClose={() => setNoteId(null)} />}
      <DocumentHeader
        code={documentKind === 'CREDIT' && mode === 'list' ? 'NC' : 'FAV'}
        area="Ventas a clientes"
        title={
          mode === 'setup'
            ? 'Configuración fiscal'
            : mode === 'create' && profile
              ? documentKind === 'CREDIT'
                ? 'Nueva nota de crédito'
                : 'Nueva factura'
              : documentKind === 'CREDIT'
                ? 'Notas de crédito'
                : 'Facturas de venta'
        }
      >
        {mode !== 'list' && (
          <button
            className="button secondary"
            onClick={() => {
              setMode('list');
              search('');
              paginate(0);
            }}
          >
            Volver al listado
          </button>
        )}
        {mode === 'list' && data && (
          <>
            <button className="button secondary" onClick={() => setMode('setup')}>
              Configurar emisor
            </button>
            {profile && (
              <button
                className="button primary"
                onClick={() => {
                  search('');
                  paginate(0);
                  setMode('create');
                }}
              >
                {documentKind === 'CREDIT' ? 'Nueva nota de crédito' : 'Nueva factura'}
              </button>
            )}
          </>
        )}
      </DocumentHeader>
      {!preview && message && <p role="status">{message}</p>}
      {view.error && <p role="alert">{view.error.message}</p>}
      {(mode === 'setup' || (mode === 'create' && data && !profile)) && (
        <div className="panel fiscal-form">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run(async () => {
                await call('configure', cfg);
                setEdit(null);
                setMode(initialSale ? 'create' : 'setup');
                notice('Configuración guardada.');
              });
            }}
          >
            <fieldset disabled={busy}>
              <legend>Emisor y punto de venta</legend>
              <div className="filters">
                {(
                  [
                    ['name', 'Razón social'],
                    ['cuit', 'CUIT (11 dígitos)'],
                    ['address', 'Domicilio comercial'],
                    ['iibb', 'Ingresos brutos'],
                    ['start', 'Inicio de actividades'],
                  ] as const
                ).map(([key, label]) => (
                  <label className="field" key={key}>
                    {label}
                    <input
                      required
                      type={key === 'start' ? 'date' : 'text'}
                      value={cfg[key]}
                      onChange={(e) => change({ [key]: e.target.value })}
                    />
                  </label>
                ))}
                <label className="field">
                  Condición de IVA
                  <select
                    value={cfg.tax}
                    onChange={(e) => change({ tax: e.target.value as Profile['tax'] })}
                  >
                    <option value="MONO">Monotributo</option>
                    <option value="RI">Responsable inscripto</option>
                    <option value="EXENTO">Exento</option>
                  </select>
                </label>
                <label className="field">
                  Punto de venta WSFE
                  <input
                    type="number"
                    min={1}
                    max={99999}
                    required
                    value={cfg.point || ''}
                    onChange={(e) => change({ point: Number(e.target.value) })}
                  />
                </label>
                <label className="field">
                  Ambiente
                  <select
                    value={cfg.environment}
                    onChange={(e) =>
                      change({
                        environment: e.target.value as Profile['environment'],
                        enabled: false,
                      })
                    }
                  >
                    <option value="homologacion">Homologación</option>
                    <option value="produccion">Producción</option>
                  </select>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={cfg.enabled}
                    onChange={(e) => change({ enabled: e.target.checked })}
                  />{' '}
                  Habilitar emisión en {cfg.environment}
                </label>
              </div>
              <section className="fiscal-guide">
                <strong>Conectar con ARCA · {cfg.environment}</strong>
                <ol>
                  <li>
                    {cfg.environment === 'produccion'
                      ? 'Generá el certificado en Administración de Certificados Digitales. Delegá wsfe al certificado en Administrador de Relaciones.'
                      : 'Generá el certificado de prueba y autorizá wsfe en WSASS.'}{' '}
                    <a
                      href="https://www.arca.gob.ar/ws/documentacion/certificados.asp"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Guía de ARCA
                    </a>
                  </li>
                  <li>
                    Instalá cert.pem y key.pem en el servidor, dentro de{' '}
                    <code>
                      {cfg.environment}/{cfg.cuit || 'CUIT'}/
                    </code>{' '}
                    de la carpeta de certificados.
                  </li>
                  <li>Guardá el punto de venta de Web Services y probá la conexión sin emitir.</li>
                </ol>
                {(!profile || edit) && <small>Guardá los cambios para probar la conexión.</small>}
              </section>
              <button className="button primary">Guardar configuración</button>{' '}
              {profile && (
                <button
                  className="button secondary"
                  type="button"
                  disabled={!!edit}
                  onClick={() =>
                    void run(async () => {
                      const r = await call<{ last: number; validTo: string }>('test');
                      notice(
                        'ARCA · ' +
                          profile.environment +
                          ' · Punto ' +
                          profile.point +
                          ' verificado · Última factura ' +
                          (profile.tax === 'RI' ? 'B' : 'C') +
                          ' Nº ' +
                          r.last +
                          ' · Certificado hasta ' +
                          new Date(r.validTo).toLocaleDateString('es-AR'),
                      );
                    })
                  }
                >
                  Probar conexión
                </button>
              )}
            </fieldset>
          </form>
        </div>
      )}
      {mode === 'create' && profile && (
        <>
          <form
            className="panel fiscal-form"
            onSubmit={(e) => {
              e.preventDefault();
              void run(async () => {
                await call('draft', {
                  sourceId: source,
                  receiver,
                  rateIds:
                    profile.tax === 'RI' && selected?.kind === 'SALE'
                      ? Object.fromEntries(
                          (lines.data ?? []).map((l) => [l.id, rateIds[l.id] ?? l.vatRateId]),
                        )
                      : {},
                });
                setStatus('');
                setPicked(null);
                setReceiver(consumer);
                setRates({});
                setDocumentKind(selected?.kind === 'RETURN' ? 'CREDIT' : 'INVOICE');
                setMode('list');
                search('');
                paginate(0);
                setSource('');
                notice(
                  profile.enabled
                    ? 'Borrador guardado. Elegí Revisar y emitir.'
                    : 'Borrador guardado. Habilitá la emisión en Configurar emisor.',
                );
              });
            }}
          >
            <fieldset disabled={busy}>
              <legend>
                {profile.name} · Punto {profile.point} · {profile.environment}
              </legend>
              <EntityPicker
                documents
                label={documentKind === 'CREDIT' ? 'Devolución' : 'Venta o remito'}
                local
                queryKey={'fiscal-origin-' + documentKind}
                value={selected ? option(selected) : null}
                detail={(x) => formatMoney(x.record.total)}
                load={async () => {
                  const rows: FiscalView['sources'] = [];
                  for (let page = 0; ; page++) {
                    const batch = (
                      await call<FiscalView>('view', { query: '', page, documentKind })
                    ).sources;
                    rows.push(...batch);
                    if (batch.length < 50)
                      return rows
                        .filter((r) => r.kind === (documentKind === 'CREDIT' ? 'RETURN' : 'SALE'))
                        .map(option);
                  }
                }}
                onChange={(x) => {
                  setPicked(x?.record ?? null);
                  setSource(x?.id ?? '');
                  setRates({});
                  setReceiver({ ...consumer, name: x?.record.name ?? consumer.name });
                }}
              />
              {selected?.kind === 'RETURN' ? (
                <p>La nota de crédito toma los datos fiscales de la factura original.</p>
              ) : (
                <div className="filters">
                  <label className="field">
                    IVA del receptor
                    <select
                      value={receiver.condition}
                      onChange={(e) => {
                        const condition = Number(e.target.value) as Receiver['condition'];
                        changeReceiver({
                          condition,
                          docType: condition === 5 ? 99 : 80,
                          doc: condition === 5 ? '0' : '',
                        });
                      }}
                    >
                      {Object.entries(labels).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Nombre o razón social
                    <input
                      required
                      value={receiver.name}
                      onChange={(e) => changeReceiver({ name: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    Domicilio del receptor
                    <input
                      required
                      value={receiver.address}
                      onChange={(e) => changeReceiver({ address: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    Documento
                    <select
                      value={receiver.docType}
                      onChange={(e) =>
                        changeReceiver({
                          docType: Number(e.target.value) as Receiver['docType'],
                          doc: e.target.value === '99' ? '0' : '',
                        })
                      }
                    >
                      <option value={80}>CUIT</option>
                      {receiver.condition === 5 && (
                        <>
                          <option value={96}>DNI</option>
                          <option value={99}>Sin identificar</option>
                        </>
                      )}
                    </select>
                  </label>
                  {receiver.docType !== 99 && (
                    <label className="field">
                      Número de documento
                      <input
                        required
                        inputMode="numeric"
                        value={receiver.doc}
                        onChange={(e) => changeReceiver({ doc: e.target.value })}
                      />
                    </label>
                  )}
                </div>
              )}
              {lines.error && <p role="alert">{lines.error.message}</p>}
              {source && lines.data && (
                <DocumentLines
                  items={lines.data.map((l) => ({
                    ...l,
                    attributes: {
                      Descuento: formatMoney(l.discount),
                      ...(profile.tax === 'RI' && selected?.kind === 'SALE'
                        ? {
                            IVA: (
                              <select
                                aria-label={'IVA de ' + l.name}
                                required
                                value={rateIds[l.id] ?? l.vatRateId ?? ''}
                                onChange={(e) =>
                                  setRates({ ...rateIds, [l.id]: Number(e.target.value) })
                                }
                              >
                                <option disabled value="">
                                  Elegí la alícuota
                                </option>
                                {Object.entries(rates).map(([k, v]) => (
                                  <option key={k} value={k}>
                                    {v}%
                                  </option>
                                ))}
                              </select>
                            ),
                          }
                        : {}),
                    },
                  }))}
                />
              )}
              {profile.tax === 'RI' &&
                selected?.kind === 'SALE' &&
                (missingVat ? (
                  <p role="status">Elegí el IVA de los productos pendientes.</p>
                ) : (
                  <VatSummary rows={groupedVat(taxableLines)} />
                ))}
              <button className="button primary" disabled={!selected || !lines.data || missingVat}>
                Guardar borrador
              </button>
            </fieldset>
          </form>
        </>
      )}
      {mode === 'list' && (
        <>
          <div className="fiscal-summary">
            {profile ? (
              <>
                <strong>
                  {profile.name} · PV {profile.point}
                </strong>
                <span>
                  {profile.environment === 'produccion' ? 'Producción' : 'Homologación · prueba'} ·{' '}
                  {profile.enabled ? 'Emisión habilitada' : 'Solo borradores'}
                </span>
              </>
            ) : (
              'Configurá el emisor para preparar tu primera factura.'
            )}
          </div>
          <div className="register-filters">
            <label className="field">
              Buscar por número o cliente
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  search(e.target.value);
                  paginate(0);
                }}
              />
            </label>
            <label className="field">
              Tipo de comprobante
              <select
                value={documentKind}
                onChange={(e) => {
                  setDocumentKind(e.target.value as typeof documentKind);
                  paginate(0);
                  setConfirm('');
                }}
              >
                <option value="INVOICE">Facturas</option>
                <option value="CREDIT">Notas de crédito</option>
              </select>
            </label>
          </div>
          <QuickFilters
            value={status}
            options={{
              '': 'Todas',
              BORRADOR: 'Borradores',
              PENDIENTE: 'Pendientes de autorización',
              AUTORIZADA: 'Autorizadas',
              RECHAZADA: 'Rechazadas',
            }}
            onChange={(v) => {
              setStatus(v);
              paginate(0);
            }}
          />
          <div className="register-grid">
            <table>
              <thead>
                <tr>
                  <th>Documento</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th className="register-amount">Total</th>
                  <th>Estado</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {data?.invoices.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>
                        {[1, 3].includes(row.payload.type)
                          ? 'A'
                          : [6, 8].includes(row.payload.type)
                            ? 'B'
                            : 'C'}{' '}
                        ·{' '}
                        {row.number
                          ? String(row.payload.issuer.point).padStart(5, '0') +
                            '–' +
                            String(row.number).padStart(8, '0')
                          : 'Sin numerar'}
                      </strong>
                      <small>
                        {row.payload.assoc ? 'Devolución' : 'Venta'} {row.payload.source.number}
                      </small>
                    </td>
                    <td>{row.payload.date.replace(/^(\d{4})-?(\d{2})-?(\d{2})$/, '$3/$2/$1')}</td>
                    <td>{row.payload.receiver.name}</td>
                    <td className="register-amount">{formatMoney(row.payload.source.total)}</td>
                    <td>
                      {row.state}
                      <small>
                        {row.payload.issuer.environment}
                        {row.cae && ' · CAE ' + row.cae} {row.message}
                      </small>
                    </td>
                    <td>
                      <div className="header-actions">
                        <button
                          className="button secondary small"
                          onClick={() => {
                            notice('');
                            setConfirm('');
                            setPreview(row);
                          }}
                        >
                          Ver detalle
                        </button>
                        {row.noteId && (
                          <button
                            className="button secondary small"
                            onClick={() => setNoteId(row.noteId!)}
                          >
                            Ver remito
                          </button>
                        )}
                        <button
                          className="button secondary small"
                          disabled={busy}
                          onClick={() => void run(() => pdf(row))}
                        >
                          Descargar {row.state === 'AUTORIZADA' ? 'comprobante' : 'borrador'} PDF
                        </button>
                        {['BORRADOR', 'PENDIENTE'].includes(row.state) &&
                          profile?.enabled &&
                          row.payload.issuer.environment === profile.environment && (
                            <button
                              disabled={busy}
                              className="button primary"
                              onClick={() => {
                                notice('');
                                setPreview(row);
                                setConfirm(row.id);
                              }}
                            >
                              {row.state === 'PENDIENTE'
                                ? 'Consultar y reintentar'
                                : 'Revisar y emitir'}
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!view.isPlaceholderData && data?.invoices.length === 0 && (
              <p className="register-empty">
                {query || status
                  ? 'Sin coincidencias.'
                  : documentKind === 'INVOICE'
                    ? 'Todavía no hay facturas registradas.'
                    : 'Todavía no hay notas de crédito.'}
              </p>
            )}
          </div>
        </>
      )}
      <div className="header-actions">
        {mode === 'list' && page > 0 && (
          <button
            onClick={() => {
              paginate(page - 1);
              setSource('');
            }}
          >
            Anterior
          </button>
        )}
        {mode === 'list' && data?.invoices.length === 50 && (
          <button
            onClick={() => {
              paginate(page + 1);
              setSource('');
            }}
          >
            Siguiente
          </button>
        )}
      </div>
    </section>
  );
}

function VatSummary({ rows }: { rows: ReturnType<typeof groupedVat> }) {
  if (!rows.length) return null;
  return (
    <div className="invoice-vat" aria-live="polite">
      {rows.map((r) => (
        <div key={r.id}>
          <span>IVA {vatLabel(r.id)}</span>
          <span>Neto {formatMoney(r.base)}</span>
          <strong>IVA {formatMoney(r.tax)}</strong>
        </div>
      ))}
      {rows.length > 1 && (
        <div>
          <strong>Total</strong>
          <span>Neto {formatMoney(rows.reduce((n, r) => n + r.base, 0))}</span>
          <strong>IVA {formatMoney(rows.reduce((n, r) => n + r.tax, 0))}</strong>
        </div>
      )}
    </div>
  );
}
