import { useEffect, useRef, useState } from 'react';

import type { Customer } from '../../../shared/customers';
import type { QuoteMatches } from '../../../shared/quote-workspace';
import { QuoteIntent } from '../../../shared/assistant';
import { moneyInput, normalizeSearch, parseQuantity } from '../../../domain/values';
import { unwrap } from '../../api';
import { webRequest } from '../../web-client';
import { useAssistantStatus } from '../settings/AssistantSettingsPanel';
import '../assistant.css';

import type { IrisHistory } from '../../../shared/iris';
import { useIrisEdit } from '../iris/editor';

type Line = import('../../../shared/quote-workspace').EditorLine;
type Draft = { customer: Customer | null; lines: Line[]; validUntil: string; conditions: string };
function unique<T>(items: T[], name: string, label: (item: T) => string) {
  const exact = items.filter((item) => normalizeSearch(label(item)) === normalizeSearch(name));
  const matches = exact.length ? exact : items;
  if (matches.length !== 1)
    throw new Error(
      matches.length
        ? 'Precisá «' + name + '». Opciones: ' + matches.slice(0, 5).map(label).join(', ')
        : 'No encontré «' + name + '». Revisá el nombre o elegilo en el editor.',
    );
  return matches[0]!;
}
export function QuoteAssistant({ draft, apply }: { draft: Draft; apply: (next: Draft) => void }) {
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [proposal, setProposal] = useState<{ base: string; next: Draft; undo: boolean } | null>(
    null,
  );
  const generation = useRef(0);
  const [ratingId, setRatingId] = useState<string | null>(null);
  const status = useAssistantStatus();
  const pending = useRef<AbortController | null>(null);
  const fingerprint = JSON.stringify(draft);
  function clear() {
    setRatingId(null);
    pending.current?.abort();
    generation.current++;
    setText('');
    setMessage('');
    setProposal(null);
    setBusy(false);
  }
  useEffect(() => {
    const timer = setTimeout(clear, 900000);
    return () => clearTimeout(timer);
  }, [text, proposal, message]);
  useEffect(
    () => () => {
      pending.current?.abort();
      generation.current++;
    },
    [],
  );
  async function prepare(
    instruction = text,
    direct = false,
    history?: IrisHistory,
    onModel?: (model: string) => void,
  ) {
    const feedbackId = crypto.randomUUID();
    setRatingId(null);
    const id = ++generation.current;
    setBusy(true);
    setProposal(null);
    setMessage('');
    try {
      const controller = new AbortController();
      pending.current = controller;
      const edit = QuoteIntent.parse(
        unwrap(
          await webRequest(
            '/assistant/quote',
            'POST',
            {
              version: 1,
              feedbackId,
              text: instruction,
              history,
              lines: draft.lines.map((l, i) =>
                ('Línea ' + (i + 1) + ' · ' + l.product.name).slice(0, 160),
              ),
            },
            controller.signal,
            onModel,
          ),
        ),
      );
      if (edit.question) throw new Error(edit.question);
      if (!edit.customer && !edit.conditions && !edit.validUntil && !edit.changes.length)
        throw new Error('Indicá qué querés cambiar.');
      const next = { ...draft, lines: [...draft.lines] };
      const products = edit.changes.filter((c) => c.action === 'add').map((c) => c.product);
      const matches =
        products.length || edit.customer
          ? unwrap(
              await webRequest<QuoteMatches>(
                '/quote-workspaces',
                'POST',
                { action: 'resolve', products, customer: edit.customer },
                controller.signal,
              ),
            )
          : null;
      if (edit.customer) {
        next.customer = unique(matches!.customers, edit.customer, (c) => c.name);
      }
      if (edit.validUntil) {
        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(edit.validUntil) ||
          new Date(edit.validUntil).toISOString().slice(0, 10) !== edit.validUntil
        )
          throw new Error('Revisá la vigencia.');
        next.validUntil = edit.validUntil;
      }
      if (edit.conditions) next.conditions = edit.conditions;
      for (const change of edit.changes) {
        if (id !== generation.current) return;
        const name = change.product;
        let line: Line;
        if (change.action === 'add') {
          const product = unique(matches!.products[name] ?? [], name, (p) => p.name);
          line = {
            lineId: crypto.randomUUID(),
            product,
            quantity: change.quantity,
            price: moneyInput(product.priceCents),
          };
          next.lines.push(line);
        } else {
          const position = /^(?:la\s+)?l[ií]nea\s+(\d+)(?:\s*·.*)?$/iu.exec(name.trim());
          const original = position ? draft.lines[Number(position[1]) - 1] : null;
          if (position && !original) throw new Error('Esa línea no existe en el editor.');
          line = original
            ? unique(
                next.lines.filter((l) => l.lineId === original.lineId),
                name,
                (l) => l.product.name,
              )
            : unique(
                next.lines.filter((l) => {
                  const query = normalizeSearch(name);
                  const product = normalizeSearch(l.product.name);
                  return (
                    product.includes(query) ||
                    product.includes(query.replace(/^(el|la|los|las)\s+/, ''))
                  );
                }),
                name,
                (l) => l.product.name,
              );
          const index = next.lines.indexOf(line);
          if (change.action === 'remove') {
            next.lines.splice(index, 1);
            continue;
          }
          line = { ...line, quantity: change.quantity };
          next.lines[index] = line;
        }
        if (change.unit !== 'unknown' && change.unit !== line.product.saleUnit)
          throw new Error(
            'Revisá la presentación de ' + name + '. Se vende por ' + line.product.saleUnit + '.',
          );
        if (parseQuantity(line.quantity, line.product.saleUnit) <= 0)
          throw new Error('La cantidad debe ser positiva.');
      }
      if (next.lines.length > 100) throw new Error('El presupuesto admite hasta 100 líneas.');
      if (id === generation.current) {
        if (direct) apply(next);
        else setProposal({ base: fingerprint, next, undo: false });
        setRatingId(feedbackId);
      }
    } catch (error) {
      if (direct) throw error;
      if (id === generation.current)
        setMessage(error instanceof Error ? error.message : 'No se pudo preparar la cotización.');
    } finally {
      if (id === generation.current) setBusy(false);
    }
  }
  const iris = useIrisEdit(async (instruction, history, onModel) => {
    await prepare(instruction, true, history, onModel);
    return 'Actualicé la cotización en la pizarra.';
  }, !!status.data?.quotes);
  if (iris || !status.data?.quotes) return null;
  return (
    <details className="perla-assistant">
      <summary>Preparar o modificar con el asistente</summary>
      <label>
        ¿Qué querés cotizar?
        <textarea
          maxLength={1200}
          value={text}
          disabled={busy}
          placeholder="Cotizá 2 kg de tomate y 1 kg de jamón cocido"
          onChange={(e) => {
            setText(e.target.value);
            setMessage('');
            setProposal(null);
          }}
        />
      </label>
      <small>
        Probá «Cambiá tomate a 3 kg». Para pedidos complejos se puede enviar el texto y los nombres
        de las líneas a OpenAI.
      </small>
      <div>
        <button
          type="button"
          className="button primary"
          disabled={busy || !text.trim()}
          onClick={() => void prepare()}
        >
          {busy ? 'Preparando…' : 'Ver propuesta'}
        </button>{' '}
        <button type="button" className="button secondary" onClick={clear}>
          Limpiar
        </button>
      </div>
      {message && <p role="alert">{message}</p>}
      {proposal && ratingId && (
        <div>
          <small>Evaluación opcional · ¿La propuesta quedó lista para usar?</small>{' '}
          {(['accepted', 'correction'] as const).map((rating) => (
            <button
              key={rating}
              className="button secondary small"
              type="button"
              onClick={async () => {
                const current = generation.current;
                setRatingId(null);
                try {
                  unwrap(
                    await webRequest('/assistant/quote-feedback', 'POST', { id: ratingId, rating }),
                  );
                  if (current === generation.current) setMessage('Evaluación registrada.');
                } catch {
                  if (current === generation.current)
                    setMessage('No se pudo registrar la evaluación.');
                }
              }}
            >
              {rating === 'accepted' ? 'Lista sin cambios' : 'Necesita correcciones'}
            </button>
          ))}
        </div>
      )}
      {proposal &&
        (proposal.base !== fingerprint ? (
          <p role="status">Cambió el editor. Volvé a preparar la propuesta.</p>
        ) : (
          <section aria-live="polite">
            {!proposal.undo && (
              <>
                <strong>Así quedaría el presupuesto</strong>
                <p>
                  {proposal.next.customer?.name ?? 'Sin cliente'} · Vigencia{' '}
                  {proposal.next.validUntil || 'pendiente'}
                </p>
                <ul>
                  {proposal.next.lines.map((line, i) => (
                    <li key={i}>
                      {line.product.name} · {line.quantity}{' '}
                      {line.product.saleUnit === 'KG' ? 'kg' : 'un.'} · $ {line.price} por{' '}
                      {line.product.saleUnit === 'KG' ? 'kg' : 'unidad'}
                    </li>
                  ))}
                </ul>
                {draft.lines
                  .filter((l) => !proposal.next.lines.some((n) => n.lineId === l.lineId))
                  .map((l, i) => (
                    <p key={i}>Se quitará {l.product.name}</p>
                  ))}
                <p>{proposal.next.conditions}</p>
                <small>Revisá cantidades, precios y condiciones antes de guardar.</small>
              </>
            )}
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                apply(proposal.next);
                setText('');
                setProposal(
                  proposal.undo
                    ? null
                    : { base: JSON.stringify(proposal.next), next: draft, undo: true },
                );
              }}
            >
              {proposal.undo ? 'Deshacer cambios' : 'Aplicar al editor'}
            </button>
          </section>
        ))}
    </details>
  );
}
