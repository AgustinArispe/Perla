import { useState } from 'react';
import { formatMoney } from '../../../domain/values';
import './document-draft.css';

const emptyLine = { product: '', quantity: '1', price: '' };
const initial = { party: '', reference: '', lines: [emptyLine] };
type Draft = typeof initial;

export function DocumentDraft({
  storageKey,
  kind,
  title,
}: {
  storageKey: string;
  kind: string;
  title: string;
}) {
  const key = 'perla:commercial-draft:' + storageKey;
  const [draft, setDraft] = useState<Draft>(
    () => JSON.parse(sessionStorage.getItem(key) ?? 'null') ?? initial,
  );
  const [error, setError] = useState('');
  function save(next: Draft) {
    setDraft(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
      setError('');
    } catch {
      setError('No se pudo conservar el borrador en esta pestaña.');
    }
  }
  const amounts = draft.lines.map((line) =>
    Math.round(Number(line.quantity) * Math.round(Number(line.price) * 100)),
  );
  const total = amounts.reduce((sum, value) => sum + value, 0);
  return (
    <form
      className="commercial-draft panel"
      onSubmit={(event) => {
        event.preventDefault();
        window.print();
      }}
    >
      <header>
        <h1>{title}</h1>
        <strong>Borrador {kind} · Sin validez fiscal</strong>
      </header>
      <div className="draft-party">
        <label className="field">
          {kind === 'COT proveedor' ? 'Proveedor' : 'Cliente'}
          <input
            required
            value={draft.party}
            onChange={(e) => save({ ...draft, party: e.target.value })}
          />
        </label>
        <label className="field">
          Referencia
          <input
            value={draft.reference}
            onChange={(e) => save({ ...draft, reference: e.target.value })}
          />
        </label>
      </div>
      {draft.lines.map((line, index) => {
        function update(change: Partial<typeof line>) {
          save({
            ...draft,
            lines: draft.lines.map((item, i) => (i === index ? { ...item, ...change } : item)),
          });
        }
        return (
          <div className="draft-line" key={index}>
            <label className="field">
              Artículo
              <input
                required
                value={line.product}
                onChange={(e) => update({ product: e.target.value })}
              />
            </label>
            <label className="field">
              Cantidad
              <input
                required
                type="number"
                min="0.001"
                step="0.001"
                value={line.quantity}
                onChange={(e) => update({ quantity: e.target.value })}
              />
            </label>
            <label className="field">
              Precio final unitario
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={line.price}
                onChange={(e) => update({ price: e.target.value })}
              />
            </label>
            <output>{formatMoney(amounts[index]!)}</output>
            <button
              type="button"
              className="button secondary"
              disabled={draft.lines.length === 1}
              onClick={() => save({ ...draft, lines: draft.lines.filter((_, i) => i !== index) })}
            >
              Quitar
            </button>
          </div>
        );
      })}
      <button
        className="button secondary"
        type="button"
        onClick={() => save({ ...draft, lines: [...draft.lines, emptyLine] })}
      >
        Agregar artículo
      </button>
      <h2>Total {formatMoney(total)}</h2>
      {error && <p role="alert">{error}</p>}
      <footer>
        <p>
          Este borrador se conserva en esta pestaña. Podés guardar una copia en PDF desde la
          impresión.
        </p>
        <button className="button primary">Imprimir o guardar PDF</button>
        <button
          type="button"
          className="button secondary"
          onClick={() => {
            if (window.confirm('¿Descartar este borrador y empezar otro?')) save(initial);
          }}
        >
          Nuevo borrador
        </button>
      </footer>
    </form>
  );
}
