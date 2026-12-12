import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { AssistantStatus } from '../../../shared/assistant';
import { webValue } from '../../web-client';

export function useAssistantStatus() {
  return useQuery({
    queryKey: ['assistant-settings'],
    queryFn: () => webValue<AssistantStatus>('/assistant/settings'),
    retry: false,
    staleTime: 10000,
  });
}
export function AssistantSettingsPanel() {
  const { data, isError } = useAssistantStatus();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!data)
    return (
      <p role="status">
        {isError ? 'Configuración del asistente no disponible.' : 'Cargando configuración…'}
      </p>
    );
  const settings = data;
  async function save(
    change: Partial<
      Pick<AssistantStatus, 'metrics' | 'exploration' | 'quotes' | 'orc' | 'ped' | 'rem' | 'offerImport' | 'external' | 'perMinute'>
    >,
  ) {
    const { metrics, exploration, quotes, external, perMinute, revision } = settings;
    setBusy(true);
    setError('');
    try {
      const updated = await webValue<AssistantStatus>('/assistant/settings', 'PUT', {
        metrics,
        exploration,
        quotes,
        orc:settings.orc, ped:settings.ped, rem:settings.rem,offerImport:settings.offerImport,
        external,
        perMinute,
        revision,
        ...change,
      });
      client.setQueryData(['assistant-settings'], updated);
    } catch {
      setError('No se pudo guardar. Revisá los valores actuales.');
      await client.invalidateQueries({ queryKey: ['assistant-settings'] });
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <h2>Asistente de Perla</h2>
      <fieldset disabled={busy || !settings.canManage}>
        {(
          [
            ['metrics', 'Consultas en Resultados'],
            ['exploration', 'Consultas personalizadas dentro de Resultados'],
            ['quotes', 'Asistencia en cotizaciones'],
            ['orc','Borradores de órdenes de compra del cliente'],
            ['ped','Borradores de pedidos'],
            ['rem','Borradores de remitos'],
            ['offerImport','Importar ofertas de proveedores desde texto o archivos'],
            ['external', 'Interpretación con GPT-6 Luna'],
          ] as const
        ).map(([key, label]) => (
          <p key={key}>
            <label>
              <input
                type="checkbox"
                checked={settings[key]}
                onChange={(e) => void save({ [key]: e.target.checked })}
              />{' '}
              {label}
            </label>
          </p>
        ))}
        <label>
          Consultas del asistente por minuto y usuario{' '}
          <select
            value={settings.perMinute}
            onChange={(e) => void save({ perMinute: Number(e.target.value) })}
          >
            {Array.from({ length: 10 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
      </fieldset>
      <p>
        Clave de OpenAI {settings.configured ? 'configurada' : 'pendiente'}. Presupuesto reservado
        USD {(settings.reserved / 100).toFixed(2)} de {(settings.limit / 100).toFixed(2)}.
      </p>
      {error && <p role="alert">{error}</p>}
      {settings.canManage && settings.feedback && (
        <p>
          Evaluaciones voluntarias de COT · {settings.feedback.accepted} listas para usar y{' '}
          {settings.feedback.correction} con correcciones.
        </p>
      )}
    </section>
  );
}
