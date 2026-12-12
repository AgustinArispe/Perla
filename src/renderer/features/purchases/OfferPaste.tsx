import { useEffect, useRef, useState } from 'react';
import { normalizeSearch } from '../../../domain/values';
import type { Product } from '../../../shared/catalog';
import type { Transcription } from '../../../shared/offer-import';
import { pageEvidence, fileLimit, type OfferFile } from '../../../shared/offer-file';
import { webRequest, webUpload } from '../../web-client';
import { unwrap, errorMessage } from '../../api';
import { activeCatalog } from '../../components/catalogPicker';
import { EntityPicker } from '../../components/EntityPicker';
import { useAssistantStatus } from '../settings/AssistantSettingsPanel';
import { controlValue } from '../control/client';
import type { Header } from './OfferConditions';
import type { Line } from './SupplierQuotations';

type Supplier = { id: string; name: string };
function match<T extends Supplier>(list: T[], name: string) {
  const exact = list.filter((item) => normalizeSearch(item.name) === normalizeSearch(name));
  return exact.length === 1 ? exact[0]! : null;
}
type Review = { draft: Transcription; products: (Product | null)[]; supplier: Supplier | null };
type Props = {
  suppliers: Supplier[];
  apply: (supplier: Supplier, reference: string, header: Header, lines: Line[]) => void;
};
export function OfferPaste(props: Props) {
  return (
    <>
      <ImportPanel {...props} fileMode />
      <ImportPanel {...props} fileMode={false} />
    </>
  );
}
function ImportPanel({ suppliers, apply, fileMode }: Props & { fileMode: boolean }) {
  const [attachment, setAttachment] = useState<OfferFile | null>(null);
  const [pageTexts, setPageTexts] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [filename, setFilename] = useState('');
  const fingerprint = useRef('');
  const panel = useRef<HTMLDetailsElement>(null);
  const { data } = useAssistantStatus();
  const [text, setText] = useState('');
  const [review, setReview] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef<AbortController | null>(null);
  function clear() {
    pending.current?.abort();
    fingerprint.current = '';
    setAttachment(null);
    setFilename('');
    setPageTexts([]);
    setChecked(false);
    setText('');
    setReview(null);
    setMessage('');
    setBusy(false);
  }
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    const timer = setTimeout(() => {
      clear();
    }, 900000);
    return () => clearTimeout(timer);
  }, [text, review, attachment, pageTexts]);
  if (!data?.offerImport) return null;
  async function matchDraft(draft: Transcription, controller: AbortController) {
    const catalog = (await activeCatalog()).filter((p) => p.trackStock);
    const products = draft.lines.map((l) => {
      const p = match(catalog, l.name);
      return p?.saleUnit === l.unit ? p : null;
    });
    if (!controller.signal.aborted)
      setReview({ draft, products, supplier: match(suppliers, draft.supplier) });
  }
  async function upload(file: File) {
    const previous = fingerprint.current;
    const controller = new AbortController();
    pending.current?.abort();
    pending.current = controller;
    setBusy(true);
    setMessage('');
    try {
      if (file.size > fileLimit || !file.size) throw Error('Elegí un archivo de hasta 5 MiB.');
      const ext = file.name.split('.').pop()?.toLowerCase(),
        format = ext === 'jpg' ? 'jpeg' : ext;
      if (!format || !['xlsx', 'pdf', 'jpeg', 'png'].includes(format))
        throw Error('Usá un XLSX, PDF, JPEG o PNG.');
      const digest = Array.from(
        new Uint8Array(await crypto.subtle.digest('SHA-256', await file.arrayBuffer())),
      ).join('.');
      if (controller.signal.aborted) return;
      if (previous === digest && attachment) {
        setMessage('Este archivo ya está abierto para revisión.');
        return;
      }
      setAttachment(null);
      setReview(null);
      setPageTexts([]);
      setChecked(false);
      fingerprint.current = '';
      setFilename(file.name);
      const result = await webUpload<OfferFile>(
        '/assistant/supplier-offer/file/' + format,
        file,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (result.draft) await matchDraft(result.draft, controller);
      if (controller.signal.aborted) return;
      setAttachment(result);
      fingerprint.current = digest;
      setPageTexts(result.pages.map((p) => p.text));
    } catch (e) {
      if (!controller.signal.aborted) {
        clear();
        setMessage(errorMessage(e));
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  const content = fileMode ? pageTexts.join('\n') : text;
  async function read(external: boolean) {
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage('');
    setReview(null);
    setChecked(false);
    try {
      const draft = unwrap(
        await webRequest<Transcription>(
          '/assistant/supplier-offer',
          'POST',
          { text: content, external },
          controller.signal,
        ),
      );
      if (attachment) {
        for (const line of draft.lines) {
          line.evidence = pageEvidence(attachment.pages, pageTexts, line);
        }
      }
      await matchDraft(draft, controller);
    } catch (e) {
      if (!controller.signal.aborted) setMessage(errorMessage(e));
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  async function transfer() {
    if (!review?.supplier) return;
    const { draft, supplier, products } = review;
    const controller = new AbortController();
    pending.current?.abort();
    pending.current = controller;
    setBusy(true);
    setMessage('');
    try {
      if (new Set(products.map((p) => p?.id)).size !== products.length)
        throw Error('Hay productos repetidos. Revisá si son escalas de una misma oferta.');
      const lines = draft.lines.map((l, i) => {
        const p = products[i];
        if (!p || p.saleUnit !== l.unit)
          throw Error('Elegí un producto compatible para cada línea.');
        const { pack, minimum, available, discount, charge, tiers, evidence } = l;
        return {
          product: { productId: p.id, name: p.name, unit: p.saleUnit, productRevision: p.revision },
          quantity: l.quantity,
          price: l.price,
          conditions: { pack, minimum, available, discount, charge, tiers, evidence },
        };
      });
      const { reference, validUntil, delivery, freight, tax, payment, minimumOrder } = draft;
      if (reference)
        await controlValue('replenishment', 'checkOffer', { supplierId: supplier.id, reference });
      if (controller.signal.aborted) return;
      apply(
        supplier,
        reference,
        { validUntil, delivery, freight, tax, payment, minimumOrder },
        lines,
      );
      setReview(null);
      setText('');
    } catch (e) {
      if (!controller.signal.aborted) setMessage(errorMessage(e));
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return (
    <details
      ref={panel}
      className="offer-paste"
      onToggle={() => {
        if (!panel.current?.open) clear();
      }}
    >
      <summary>{fileMode ? 'Importar Excel, PDF o foto' : 'Pegar oferta del proveedor'}</summary>
      {fileMode && (attachment || busy) && (
        <button type="button" className="button secondary" onClick={clear}>
          Descartar adjunto
        </button>
      )}
      <fieldset disabled={busy}>
        {fileMode ? (
          <>
            <label>
              Archivo de cotización
              <input
                type="file"
                accept=".xlsx,.pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void upload(file);
                }}
              />
            </label>
            <small>
              Hasta 5 MiB y 20 productos. Excel admite una hoja con Producto, Cantidad, Unidad y
              Precio unitario. PDF admite hasta cuatro páginas.
            </small>
            {attachment && (
              <>
                <h3>{filename}</h3>
                {attachment.pages.map((p, i) => (
                  <details key={i} open={attachment.pages.length === 1}>
                    <summary>
                      {p.label}
                      {p.ocr ? ' · Texto reconocido' : ''}
                    </summary>
                    {p.image && (
                      <img
                        style={{ maxWidth: '100%', height: 'auto' }}
                        alt={'Original · ' + p.label}
                        src={'data:image/jpeg;base64,' + p.image}
                      />
                    )}
                    {attachment.draft ? (
                      <pre style={{ whiteSpace: 'pre-wrap' }}>{p.text}</pre>
                    ) : (
                      <label>
                        Transcripción de {p.label}
                        <textarea
                          value={pageTexts[i] ?? ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            setPageTexts((ts) => ts.map((t, j) => (j === i ? value : t)));
                            setReview(null);
                            setChecked(false);
                            setMessage('');
                          }}
                        />
                      </label>
                    )}
                  </details>
                ))}
              </>
            )}
          </>
        ) : (
          <label>
            Texto original en pesos argentinos
            <textarea
              value={text}
              maxLength={4000}
              placeholder={
                'Proveedor: Norte\nReferencia: A-42\nFlete: 150\nIVA: incluido\n10 kg de tomate a $100'
              }
              onChange={(e) => {
                setText(e.target.value);
                setReview(null);
                setMessage('');
              }}
            />
          </label>
        )}
        {(!fileMode || (attachment && !attachment.draft)) && (
          <>
            <button
              className="button secondary"
              type="button"
              disabled={!content.trim() || content.length > 4000}
              onClick={() => void read(false)}
            >
              Leer formato local
            </button>
            {data.external && data.configured && (
              <>
                {' '}
                <button
                  className="button secondary"
                  type="button"
                  disabled={!content.trim() || content.length > 4000}
                  onClick={() => void read(true)}
                >
                  Interpretar con Luna
                </button>
                <small> Esta opción puede enviar el texto visible a OpenAI.</small>
              </>
            )}
            {fileMode && content.length > 4000 && (
              <p>Acortá la transcripción a 4.000 caracteres para interpretarla.</p>
            )}
          </>
        )}
        {busy && <p role="status">Revisando…</p>}
        {message && <p role="alert">{message}</p>}
        {review && (
          <>
            <h3>Revisar correspondencias</h3>
            <p>
              {review.draft.supplier || 'Proveedor pendiente'} ·{' '}
              {review.draft.reference || 'Referencia pendiente'}
            </p>
            {fileMode && (
              <p>
                {[
                  ['Flete', review.draft.freight],
                  [
                    'IVA',
                    review.draft.tax === '0'
                      ? 'incluido'
                      : review.draft.tax
                        ? Number(review.draft.tax) / 100 + '%'
                        : '',
                  ],
                  ['Mínimo de pedido', review.draft.minimumOrder],
                  ['Vigencia', review.draft.validUntil],
                  ['Entrega', review.draft.delivery],
                  ['Pago', review.draft.payment],
                ]
                  .filter(([, v]) => v)
                  .map(([label, v]) => label + ' ' + v)
                  .join(' · ')}
              </p>
            )}
            <EntityPicker
              label="Proveedor de la oferta"
              local
              queryKey="quote-suppliers"
              value={review.supplier}
              load={async () => suppliers}
              onChange={(supplier) => {
                setChecked(false);
                setReview({ ...review, supplier });
              }}
            />
            {review.draft.lines.map((l, i) => (
              <div key={i}>
                <blockquote>{l.evidence}</blockquote>
                <div className="offer-fields">
                  <EntityPicker<Product>
                    label={'Producto para ' + l.name}
                    local
                    queryKey={'offer-catalog-' + l.unit}
                    load={async () =>
                      (await activeCatalog()).filter((p) => p.trackStock && p.saleUnit === l.unit)
                    }
                    value={review.products[i] ?? null}
                    onChange={(product) => {
                      setChecked(false);
                      setReview({
                        ...review,
                        products: review.products.map((p, j) => (i === j ? product : p)),
                      });
                    }}
                  />
                  <span>
                    {l.quantity} {l.unit === 'KG' ? 'kg' : 'un.'} a $ {l.price}
                    {fileMode &&
                      [
                        ['Bulto', l.pack],
                        ['Mínimo', l.minimum],
                        ['Disponible', l.available],
                        ['Descuento (%)', l.discount],
                        ['Cargo', l.charge],
                        ['Escalas', l.tiers],
                      ]
                        .filter(([, v]) => v)
                        .map(([label, v]) => ' · ' + label + ' ' + v)
                        .join('')}
                  </span>
                </div>
              </div>
            ))}
            {fileMode && (
              <label>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                />
                Cotejé los productos, importes y condiciones con el original
              </label>
            )}
            <button
              type="button"
              className="button primary"
              disabled={
                (fileMode && !checked) || !review.supplier || review.products.some((p) => !p)
              }
              onClick={() => void transfer()}
            >
              Aplicar al editor
            </button>
          </>
        )}
      </fieldset>
    </details>
  );
}
