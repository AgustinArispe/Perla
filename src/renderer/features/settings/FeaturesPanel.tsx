import { PerlaLoading } from '../../components/PerlaLoading';
import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { FeatureFlags, FeatureStatus } from '../../../shared/features';
import { errorMessage } from '../../api';
import { Dialog } from '../../components/Dialog';
import { webValue } from '../../web-client';

import { featureGroups } from './feature-groups';
import { toggleFeatureDraft } from './feature-draft';
import { featureLocation } from './feature-locations';

type ClosingFeature = 'REPLENISHMENT' | 'LOCATIONS_TRANSFERS' | 'CUSTOMER_ADVANCES' | 'SUPPLIER_ADVANCES' | 'SUPPLIER_RETURNS' | 'PURCHASE_INVOICING';

export function FeaturesPanel({
  onOpenPurchaseHistory,
}: {
  onOpenPurchaseHistory?: (() => void) | undefined;
}) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['business-features'],
    queryFn: () => webValue<FeatureStatus>('/settings/features'),
    retry: false,
  });
  const [savedFeatures, setSavedFeatures] = useState<{ name: string; location: string }[] | null>(null);
  const [draft, setDraft] = useState<FeatureFlags | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewRevision, setReviewRevision] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState<'all' | 'active' | 'available'>('all');
  const [search, setSearch] = useState('');
  const [compare, setCompare] = useState(false);
  const [invoiceClosingReview, setInvoiceClosingReview] = useState<{
    revision: number;
    feature: ClosingFeature;
    pending: { feature: string; count: number; description: string }[];
    dependencies: { feature: string; requires: string }[];
  } | null>(null);
  const [preview, setPreview] = useState<{
    dependencies: { feature: string; requires: string }[];
    pending: { feature: string; count: number; description: string }[];
  } | null>(null);
  const enabled = draft ?? query.data?.enabled;
  const changed = useMemo(
    () =>
      Boolean(
        enabled &&
        query.data &&
        Object.entries(enabled).some(
          ([key, value]) => query.data!.enabled[key as keyof FeatureFlags] !== value,
        ),
      ),
    [enabled, query.data],
  );
  function toggle(key: keyof FeatureFlags) {
    if (!enabled) return;
    const next = toggleFeatureDraft(enabled, key);
    setSavedFeatures(null);
    setDraft(next);
    setError('');
  }
  async function save() {
    if (!enabled || !query.data || busy || reviewRevision === null) return;
    setBusy(true);
    setError('');
    try {
      await webValue<FeatureStatus>('/settings/features', 'PUT', {
        expectedRevision: reviewRevision,
        enabled,
      });
      setSavedFeatures(query.data.features.filter(feature => enabled[feature.key] && !query.data!.enabled[feature.key]).map(feature => ({ name: feature.name, location: featureLocation(feature.key) })));
      setDraft(null);
      setReviewOpen(false);
      await client.invalidateQueries({ queryKey: ['business-features'] });
      await client.invalidateQueries({ queryKey: ['business-units'] });
    } catch (failure) {
      setError(errorMessage(failure));
      setReviewOpen(false);
    } finally {
      setBusy(false);
    }
  }
  async function setClosingMode(
    feature:
      | 'REPLENISHMENT'
      | 'LOCATIONS_TRANSFERS'
      | 'CUSTOMER_ADVANCES'
      | 'SUPPLIER_ADVANCES'
      | 'SUPPLIER_RETURNS'
      | 'PURCHASE_INVOICING',
    mode: 'CLOSING' | 'OFF',
    expectedRevision?: number,
  ) {
    if (!query.data || busy) return;
    setBusy(true);
    setError('');
    try {
      await webValue<FeatureStatus>('/settings/features', 'PUT', {
        expectedRevision: expectedRevision ?? query.data.revision,
        enabled: {},
        modes: { [feature]: mode },
      });
      setDraft(null);
      setReviewOpen(false);
      setInvoiceClosingReview(null);
      await client.invalidateQueries({ queryKey: ['business-features'] });
    } catch (failure) {
      setError(errorMessage(failure));
      setReviewOpen(false);
    } finally {
      setBusy(false);
    }
  }
  async function reviewClosing(feature: ClosingFeature) {
    if (!query.data || busy) return;
    setBusy(true);
    setError('');
    const revision = query.data.revision;
    try {
      const result = await webValue<NonNullable<typeof preview>>('/settings/features/preview', 'POST', {
        expectedRevision: revision,
        enabled: {},
        modes: { [feature]: 'OFF' },
      });
      setInvoiceClosingReview({ ...result, revision, feature });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  async function review() {
    if (!enabled || !query.data || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await webValue<NonNullable<typeof preview>>(
        '/settings/features/preview',
        'POST',
        {
          expectedRevision: query.data.revision,
          enabled,
        },
      );
      setPreview(result);
      setReviewRevision(query.data.revision);
      setReviewOpen(true);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="dashboard-panel settings-features" aria-labelledby="features-heading">
      <div className="panel-heading">
        <div>
          <h2 id="features-heading">Plan y agregados</h2>
          <p>Elegí las herramientas que necesitás para tu negocio.</p>
          {query.data?.plan && (
            <p>
              Tu plan: <strong>{query.data.plan.label}</strong>
            </p>
          )}
          <button type="button" className="button secondary small" onClick={() => setCompare(true)}>
            Comparar planes
          </button>
        </div>
      </div>
      {query.isPending && <PerlaLoading size="compact" label="Cargando funciones…" />}
      {query.isError && (
        <div className="alert error" role="alert">
          {errorMessage(query.error)}{' '}
          <button className="button secondary" onClick={() => void query.refetch()}>
            Reintentar
          </button>
        </div>
      )}
      {savedFeatures !== null && (
        <section className="feature-save-result" aria-label="Cambios guardados" role="status">
          <strong>Los cambios quedaron guardados.</strong>
          {savedFeatures.length > 0 ? <><p>Ya podés usar estas herramientas desde el menú:</p>
            <ul>{savedFeatures.map(feature => <li key={feature.name}><strong>{feature.name}</strong> · {feature.location}</li>)}</ul></> : <p>Los registros históricos se conservan.</p>}
        </section>
      )}
      <div className="feature-filters">
        <label>
          Buscar herramientas{' '}
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nombre o tarea"
          />
        </label>
        <div role="group" aria-label="Filtrar herramientas">
          {(
            [
              ['all', 'Todas'],
              ['active', 'En uso'],
              ['available', 'Disponibles'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className="button secondary small"
              aria-pressed={view === value}
              onClick={() => setView(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="feature-list">
        {query.data &&
          featureGroups.map((group) => {
            const features = query.data.features
              .filter((feature) => group.keys.includes(feature.key) && (feature.key !== 'PREPARED_ORDERS' || (query.data?.plan?.code === 'LEGACY' && !enabled?.CUSTOMER_ORDERS)))
              .filter((feature) =>
                `${feature.name} ${feature.description} ${group.title}`
                  .toLocaleLowerCase()
                  .includes(search.trim().toLocaleLowerCase()),
              )
              .filter(
                (feature) =>
                  view === 'all' ||
                  (view === 'active'
                    ? Boolean(enabled?.[feature.key]) || feature.mode === 'CLOSING'
                    : !enabled?.[feature.key] &&
                      feature.mode !== 'CLOSING' &&
                      feature.entitled !== false &&
                      feature.available !== false),
              );
            if (!features.length) return null;
            return (
              <section className="commerce-feature-group" key={group.title}>
                <h3>{group.title}</h3>
                {features.map((feature) => (
                  <div className="feature-row" key={feature.key}>
                    <div>
                      <strong>{feature.name}</strong>
                      <small>{feature.description}</small>
                      {!enabled?.[feature.key] && feature.entitled === false && (
                        <small>
                          Incluida desde Perla{' '}
                          {feature.minimumPlan === 'NACAR' ? 'Nácar' : 'Dorada'}.
                        </small>
                      )}
                      {!enabled?.[feature.key] &&
                        feature.entitled !== false &&
                        feature.available === false && (
                          <small>Aún no disponible para activar.</small>
                        )}
                      {feature.mode === 'CLOSING' && (
                        <small>
                          En cierre: podés resolver las operaciones pendientes, sin crear nuevas.
                        </small>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`feature-switch ${enabled?.[feature.key] ? 'enabled' : ''}`}
                      role="switch"
                      aria-checked={Boolean(enabled?.[feature.key])}
                      aria-label={feature.name}
                      disabled={
                        busy ||
                        (!enabled?.[feature.key] &&
                          (feature.entitled === false || feature.available === false))
                      }
                      onClick={() => toggle(feature.key)}
                    >
                      <span />
                      {enabled?.[feature.key] ? 'Activa' : 'Pausada'}
                    </button>
                    {(feature.key === 'REPLENISHMENT' ||
                      feature.key === 'LOCATIONS_TRANSFERS' ||
                      feature.key === 'CUSTOMER_ADVANCES' ||
                      feature.key === 'SUPPLIER_ADVANCES' ||
                      feature.key === 'SUPPLIER_RETURNS' ||
                      feature.key === 'PURCHASE_INVOICING') &&
                      feature.mode === 'CLOSING' && (
                        <button
                          className="button secondary small"
                          type="button"
                          disabled={busy || changed}
                          onClick={() =>
                            void reviewClosing(feature.key as ClosingFeature)
                          }
                        >
                          Finalizar cierre
                        </button>
                      )}
                    {feature.key === 'SUPPLIERS_PURCHASES' &&
                      !enabled?.SUPPLIERS_PURCHASES &&
                      onOpenPurchaseHistory && (
                        <button
                          className="button quiet small"
                          type="button"
                          onClick={onOpenPurchaseHistory}
                        >
                          Ver registros
                        </button>
                      )}
                  </div>
                ))}
              </section>
            );
          })}
      </div>
      {invoiceClosingReview && (
        <Dialog title={invoiceClosingReview.feature === 'PURCHASE_INVOICING' ? 'Finalizar cierre de facturas' : 'Finalizar cierre'} busy={busy} onClose={() => setInvoiceClosingReview(null)}>
          <div className="dialog-body">
            {error && <p className="alert error" role="alert">{error}</p>}
            {invoiceClosingReview.pending.length || invoiceClosingReview.dependencies.length ? (
              <>
                <p>Resolvé estos pendientes antes de finalizar el cierre:</p>
                <ul>{invoiceClosingReview.pending.map((item, index) => <li key={`${item.feature}-${index}`}>{item.description}: {item.count}</li>)}</ul>
                {invoiceClosingReview.dependencies.map((item) => <p key={`${item.feature}-${item.requires}`}>Hay funciones dependientes que requieren revisión.</p>)}
              </>
            ) : <p>No hay pendientes. Los registros históricos se conservan.</p>}
            <button className="button secondary" type="button" disabled={busy} onClick={() => setInvoiceClosingReview(null)}>Volver</button>{' '}
            <button className="button primary" type="button" disabled={busy || invoiceClosingReview.pending.length > 0 || invoiceClosingReview.dependencies.length > 0} onClick={() => void setClosingMode(invoiceClosingReview.feature, 'OFF', invoiceClosingReview.revision)}>Confirmar cierre</button>
          </div>
        </Dialog>
      )}
      {compare && (
        <Dialog title="Planes de Perla" onClose={() => setCompare(false)}>
          <div className="dialog-body">
            <p>
              <strong>Perla Negra</strong> · Caja, productos, stock y compras para el trabajo
              diario.
            </p>
            <p>
              <strong>Perla Nácar</strong> · Suma ubicaciones, traslados, cuentas corrientes y
              reposición.
            </p>
            <p>
              <strong>Perla Dorada</strong> · Suma presupuestos, pedidos, entregas parciales y
              herramientas administrativas.
            </p>
            <p>
              Las herramientas incluidas se activan según las necesidades del negocio. La emisión fiscal requiere configurar el emisor en ARCA.
            </p>
            <div className="dialog-actions">
              <button type="button" className="button secondary" onClick={() => setCompare(false)}>
                Cerrar
              </button>
            </div>
          </div>
        </Dialog>
      )}
      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}
      {changed && (
        <div className="feature-actions"><span className="feature-unsaved" role="status">Tenés cambios sin guardar</span>
          <button className="button secondary" type="button" onClick={() => setDraft(null)}>
            Descartar
          </button>
          <button
            className="button primary"
            type="button"
            disabled={busy}
            onClick={() => void review()}
          >
            Aplicar cambios
          </button>
        </div>
      )}
      {reviewOpen && (
        <Dialog title="Aplicar cambios" busy={busy} onClose={() => setReviewOpen(false)}>
          <div className="dialog-body">
            {preview?.pending.map((item) => (
              <p
                className="feature-impact"
                key={`${item.feature}-${item.description}`}
                role="alert"
              >
                {item.description}: {item.count}. Resolvé estos pendientes antes de pausar la
                función.
              </p>
            ))}
            {preview?.pending.some((item) => item.feature === 'SUPPLIER_RETURNS') &&
              preview.pending.every((item) => item.feature === 'SUPPLIER_RETURNS') &&
              !preview.dependencies.length && (
                <div>
                  <p>Esta acción aplica solo el cierre de devoluciones y descarta los demás cambios sin guardar.</p>
                  <button
                    className="button secondary"
                    type="button"
                    disabled={busy}
                    onClick={() => void setClosingMode('SUPPLIER_RETURNS', 'CLOSING')}
                  >
                    Poner devoluciones en cierre
                  </button>
                </div>
              )}
            {preview?.pending.some((item) => item.feature === 'PURCHASE_INVOICING') &&
              preview.pending.every((item) => item.feature === 'PURCHASE_INVOICING') &&
              !preview.dependencies.length && (
                <div>
                  <p>
                    Esta acción aplica solo el cierre de facturas de compra y descarta los demás
                    cambios sin guardar.
                  </p>
                  <button
                    className="button secondary"
                    type="button"
                    disabled={busy}
                    onClick={() => void setClosingMode('PURCHASE_INVOICING', 'CLOSING')}
                  >
                    Poner facturas de compra en cierre
                  </button>
                </div>
              )}
            {(['CUSTOMER_ADVANCES', 'SUPPLIER_ADVANCES'] as const).map((feature) =>
              preview?.pending.some((item) => item.feature === feature) &&
              preview.pending.every((item) => item.feature === feature) &&
              !preview.dependencies.length ? (
                <div key={feature}>
                  <p>Esta acción aplica solo el cierre de anticipos y descarta los demás cambios sin guardar.</p>
                  <button
                    className="button secondary"
                    type="button"
                    disabled={busy}
                    onClick={() => void setClosingMode(feature, 'CLOSING')}
                  >
                    Poner anticipos en cierre
                  </button>
                </div>
              ) : null,
            )}
            {preview?.pending.some((item) => item.feature === 'REPLENISHMENT') &&
              preview.pending.every((item) => item.feature === 'REPLENISHMENT') &&
              !preview.dependencies.length &&
              enabled?.STOCK_CONTROL &&
              enabled.SUPPLIERS_PURCHASES && (
                <div>
                  <p>
                    Esta acción aplica sólo el cierre de Reposición y descarta los demás cambios sin
                    guardar.
                  </p>
                  <button
                    className="button secondary"
                    type="button"
                    disabled={busy}
                    onClick={() => void setClosingMode('REPLENISHMENT', 'CLOSING')}
                  >
                    Poner Reposición en cierre
                  </button>
                </div>
              )}
            {preview?.pending.some((item) => item.feature === 'LOCATIONS_TRANSFERS') &&
              preview.pending.every((item) => item.feature === 'LOCATIONS_TRANSFERS') &&
              !preview.dependencies.length &&
              enabled?.STOCK_CONTROL && (
                <div>
                  <p>
                    Esta acción aplica sólo el cierre de traslados y descarta los demás cambios sin
                    guardar.
                  </p>
                  <button
                    className="button secondary"
                    type="button"
                    disabled={busy}
                    onClick={() => void setClosingMode('LOCATIONS_TRANSFERS', 'CLOSING')}
                  >
                    Poner traslados en cierre
                  </button>
                </div>
              )}
            {preview?.dependencies.map((item) => (
              <p className="feature-impact" key={`${item.feature}-${item.requires}`} role="alert">
                {query.data?.features.find((feature) => feature.key === item.feature)?.name ??
                  item.feature}{' '}
                necesita{' '}
                {query.data?.features.find((feature) => feature.key === item.requires)?.name ??
                  item.requires}{' '}
                activa para funcionar o completar su cierre.
              </p>
            ))}
            <p>
              Revisá todas las funciones que cambian, incluidas las dependencias. Los registros
              históricos se conservan.
            </p>
            <ul className="commerce-feature-changes">
              {query.data?.features
                .filter((feature) => query.data!.enabled[feature.key] !== enabled?.[feature.key])
                .map((feature) => (
                  <li key={feature.key}>
                    <strong>{feature.name}</strong>:{' '}
                    {enabled?.[feature.key] ? 'se activa' : 'se pausa'}
                  </li>
                ))}
            </ul>
            {enabled?.REPLENISHMENT && !query.data?.enabled.REPLENISHMENT && (
              <p>
                Reposición requiere Stock y Proveedores y compras; ambas funciones quedan activas.
              </p>
            )}
            {query.data?.enabled.REPLENISHMENT && !enabled?.REPLENISHMENT && (
              <p>
                Reposición se puede pausar después de recibir o cancelar los pedidos pendientes. El
                historial se conserva.
              </p>
            )}
            {query.data?.enabled.LOCATIONS_TRANSFERS && !enabled?.LOCATIONS_TRANSFERS && (
              <p>
                Recibí o cancelá los traslados en tránsito antes de pausar Ubicaciones y traslados.
              </p>
            )}
            {query.data?.enabled.CUSTOMERS && !enabled?.CUSTOMERS && (
              <p>Clientes solo puede pausarse cuando no quedan saldos pendientes por cobrar.</p>
            )}
            {!query.data?.enabled.CUSTOMER_CREDIT && enabled?.CUSTOMER_CREDIT && (
              <p>Cuenta corriente requiere Clientes; el directorio queda activo.</p>
            )}
            {!query.data?.enabled.LOCATIONS_TRANSFERS && enabled?.LOCATIONS_TRANSFERS && (
              <p>
                Ubicaciones y traslados requiere Control de stock; ambas funciones quedan activas.
              </p>
            )}
            {query.data?.enabled.STOCK_CONTROL && !enabled?.STOCK_CONTROL && (
              <p className="feature-impact">
                Al reactivar Stock, realizá un conteo para volver a usar las existencias actuales.
              </p>
            )}
            {!query.data?.enabled.SUPPLIER_ACCOUNTS && enabled?.SUPPLIER_ACCOUNTS && (
              <p className="feature-impact">
                También se activará Proveedores y compras para registrar las deudas.
              </p>
            )}
            {query.data?.enabled.SUPPLIER_ACCOUNTS && !enabled?.SUPPLIER_ACCOUNTS && (
              <p className="feature-impact">
                La cuenta sólo se puede pausar cuando no quedan compras pendientes.
              </p>
            )}
            <div className="dialog-actions">
              <button
                className="button secondary"
                type="button"
                disabled={busy}
                onClick={() => setReviewOpen(false)}
              >
                Volver
              </button>
              <button
                className="button primary"
                type="button"
                disabled={busy || Boolean(preview?.pending.length || preview?.dependencies.length)}
                onClick={() => void save()}
              >
                {busy ? 'Aplicando…' : 'Confirmar cambios'}
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </section>
  );
}
