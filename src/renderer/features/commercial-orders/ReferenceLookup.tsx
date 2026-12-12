import { useEffect, useRef, useState } from 'react';
import {
  referenceKinds,
  referenceLookup,
  type ReferenceGroup,
} from '../../../shared/reference-lookup';
import { webRequest } from '../../web-client';
import { unwrap } from '../../api';
import { useAssistantStatus } from '../settings/AssistantSettingsPanel';

export function ReferenceLookup({ onCopy }: { onCopy: (id: string) => void }) {
  const { data } = useAssistantStatus();
  return data?.quotes ? <ReferenceSearch onCopy={onCopy} /> : null;
}
function ReferenceSearch({ onCopy }: { onCopy: (id: string) => void }) {
  const [text, setText] = useState(''),
    [groups, setGroups] = useState<ReferenceGroup[]>([]),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  function clear() {
    pending.current?.abort();
    setBusy(false);
    setGroups([]);
    setText('');
    setError('');
  }
  useEffect(() => {
    const timer = setTimeout(clear, 900000);
    window.addEventListener('pagehide', clear);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', clear);
    };
  }, [text, groups]);
  useEffect(() => () => pending.current?.abort(), []);
  async function search() {
    setError('');
    setGroups([]);
    const terms = text
      .trim()
      .split(/\r?\n/)
      .filter((s) => s.trim())
      .map((line) => {
        const [kind, ...rest] = line.trim().split(/\s+/);
        return {
          kind: kind?.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase(),
          query: rest.join(' '),
        };
      });
    const parsed = referenceLookup.safeParse({ terms });
    if (!parsed.success) {
      setError('Ingresá hasta 8 líneas con tipo y término, por ejemplo PROVEEDOR Norte.');
      return;
    }
    const controller = new AbortController();
    pending.current?.abort();
    pending.current = controller;
    setBusy(true);
    try {
      const results = unwrap(
        await webRequest<ReferenceGroup[]>(
          '/assistant/references',
          'POST',
          parsed.data,
          controller.signal,
        ),
      );
      if (!controller.signal.aborted) setGroups(results);
    } catch (e) {
      if (!controller.signal.aborted)
        setError(e instanceof Error ? e.message : 'No se pudo consultar.');
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return (
    <details className="perla-assistant">
      <summary>Buscar proveedores y documentos por lote</summary>
      <label>
        Una búsqueda por línea
        <textarea
          value={text}
          maxLength={1100}
          onChange={(e) => {
            pending.current?.abort();
            setBusy(false);
            setText(e.target.value);
            setGroups([]);
            setError('');
          }}
          placeholder={'PROVEEDOR Distribuidora Norte\nCOT Costa Azul\nREM 31'}
        />
      </label>
      <small>
        Hasta 8 líneas y 5 coincidencias por línea. Tipos admitidos · {referenceKinds.join(', ')}.
        Usá COT-PROV y PED-PROV para compras. CAJA busca pedidos preparados para caja.
      </small>
      <div>
        <button
          type="button"
          className="button primary"
          disabled={busy || !text.trim()}
          onClick={() => void search()}
        >
          {busy ? 'Buscando…' : 'Buscar referencias'}
        </button>{' '}
        <button type="button" className="button secondary" onClick={clear}>
          Limpiar búsqueda
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <div aria-live="polite">
        {groups.map((g, i) => (
          <section key={i}>
            <strong>
              {g.kind} · {g.query}
            </strong>
            {g.matches.length ? (
              <ul>
                {g.matches.map((m) => (
                  <li key={m.id}>
                    {m.label} · {m.evidence}{' '}
                    {g.kind === 'COT' && (
                      <button
                        className="button secondary small"
                        type="button"
                        onClick={() => onCopy(m.id)}
                      >
                        Preparar copia
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                {g.restricted
                  ? 'Consulta restringida para este perfil o módulo.'
                  : 'Sin coincidencias.'}
              </p>
            )}
            {g.more && <small>Hay más coincidencias. Precisá la referencia.</small>}
          </section>
        ))}
      </div>
    </details>
  );
}
