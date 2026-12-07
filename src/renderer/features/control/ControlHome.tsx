import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Icon } from '../../components/Icon';
import { controlValue } from './client';
import { errorMessage } from '../../api';
import './home-menu.css';

import { homeAreas, type MenuEntry } from '../../document-navigation';
const descriptions: Record<string, string> = {
  Caja: 'Registrá una venta y cobrá.',
  'Órdenes para caja': 'Continuá con las ventas preparadas.',
  Ventas: 'Consultá ventas, comprobantes y remitos.',
  Turnos: 'Abrí, cerrá y revisá tus cajas.',
  Productos: 'Organizá tu catálogo y sus precios.',
  Stock: 'Controlá existencias y reponé mercadería.',
  Compras: 'Recibí mercadería y gestioná proveedores.',
  Ubicaciones: 'Mové productos entre sucursales y depósitos.',
  Clientes: 'Encontrá clientes y consultá sus cuentas.',
  'Cobros y pagos': 'Gestioná vencimientos y saldos pendientes.',
  Fondos: 'Administrá tus cuentas y movimientos de dinero.',
  Promociones: 'Prepará las ofertas de tu negocio.',
  Resultados: 'Abrí los informes de tu negocio.',
  Configuración: 'Ajustá el negocio y sus puestos de trabajo.',
  'Plan y agregados': 'Elegí las herramientas que necesitás.',
  Usuarios: 'Administrá personas y permisos.',
  Actividad: 'Consultá el registro de operaciones.',
  'Copias de seguridad': 'Guardá y recuperá tu información.',
};
const searchTerms: Record<string, string> = {
  Caja: 'vender cobrar escanear ticket',
  Productos: 'articulos catalogo precios etiquetas',
  Stock: 'inventario reponer reposicion conteo vencimientos',
  Compras: 'proveedores recibir mercaderia pedidos',
  Ubicaciones: 'sucursales depositos trasladar transferir',
  Clientes: 'contactos cuenta corriente deuda',
  'Cobros y pagos': 'cobrar pagar deuda vencimiento',
  'Plan y agregados': 'extensiones modulos herramientas activar',
  'Copias de seguridad': 'backup respaldo restaurar',
};
export function ControlHome({
  entries,
  onOpen,
  onObservation,
}: {
  entries: readonly MenuEntry[];
  onOpen: (target: string, label: string) => void;
  onObservation?: (orderId: string) => void;
}) {
  const [search, setSearch] = useState('');
  const normalize = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const term = normalize(search.trim());
  const visible = entries.filter(
    (entry) =>
      entry.title !== 'Inicio' &&
      normalize(
        [
          entry.code,
          entry.group,
          entry.title,
          descriptions[entry.title],
          searchTerms[entry.title],
          ...entry.areas.map(([, label]) => label),
        ].join(' '),
      ).includes(term),
  );
  return (
    <div className="home-menu">
      <header className="home-menu-heading">
        <h1>¿Qué necesitás hacer?</h1>
        <div className="home-menu-search">
          <Icon name="search" size={20} />
          <span className="sr-only">Buscar en el menú</span>
          <input
            type="search"
            aria-label="Buscar en el menú"
            placeholder="Buscá una tarea o herramienta…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setSearch('');
            }}
          />
          {search && (
            <button
              type="button"
              className="home-menu-clear"
              aria-label="Limpiar búsqueda"
              onClick={() => setSearch('')}
            >
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
      </header>
      {!term && onObservation && <ObservationShortcuts onOpen={onObservation} />}
      <nav className="home-menu-directory" aria-label="Menú de inicio">
        {homeAreas.map(([group, icon]) => {
          const items = visible.filter((entry) => entry.group === group);
          if (!items.length) return null;
          return (
            <section className="home-menu-section" key={group} aria-label={group}>
              <h2>
                <Icon name={icon} size={24} />
                {group}
              </h2>
              <div className="home-menu-grid">
                {items.map((entry) => (
                  <article
                    className={
                      'home-menu-entry' + (entry.title === 'Caja' ? ' home-menu-entry-primary' : '')
                    }
                    key={entry.title}
                  >
                    <button
                      className="home-menu-main"
                      onClick={() => {
                        const area = entry.areas[0];
                        if (area) onOpen(...area);
                      }}
                    >
                      <span className="home-menu-symbol">
                        {entry.code || <Icon name={entry.icon} size={20} />}
                      </span>
                      <span className="home-menu-entry-copy">
                        <strong>{entry.title === group ? entry.areas[0]![1] : entry.title}</strong>
                      </span>
                      {entry.areas.length === 1 && <Icon name="arrow" size={16} />}
                    </button>
                    {entry.areas.length > 1 && (
                      <details
                        className="home-menu-options"
                        key={entry.title + term}
                        open={term ? true : undefined}
                      >
                        <summary title={'Más opciones de ' + entry.title}>
                          <span className="sr-only">Más opciones de {entry.title}</span>
                          <Icon name="arrow" size={14} />
                        </summary>
                        <div
                          className="home-menu-shortcuts"
                          aria-label={'Opciones de ' + entry.title}
                        >
                          {entry.areas.map(([target, label]) => (
                            <button key={target + label} onClick={() => onOpen(target, label)}>
                              {label}
                              <Icon name="arrow" size={14} />
                            </button>
                          ))}
                        </div>
                      </details>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </nav>
      {!visible.length && (
        <div className="home-menu-empty" role="status">
          <p>No encontramos esa herramienta. Probá con otro nombre.</p>
          <button type="button" className="button secondary" onClick={() => setSearch('')}>
            Ver todo el menú
          </button>
        </div>
      )}
    </div>
  );
}

function ObservationShortcuts({ onOpen }: { onOpen: (orderId: string) => void }) {
  const observed = useQuery({
    queryKey: ['control', 'replenishment', 'observed'],
    queryFn: () =>
      controlValue<{ id: string; number: number; locationName: string; observations: number }[]>(
        'replenishment',
        'observed',
        {},
      ),
    retry: false,
  });
  if (!observed.data?.length) return null;
  return (
    <section className="dashboard-panel" aria-labelledby="home-observations">
      <h2 id="home-observations">Mercadería por revisar</h2>
      <div className="header-actions">
        {observed.data?.map((order) => (
          <button
            type="button"
            className="button secondary"
            key={order.id}
            onClick={() => onOpen(order.id)}
          >
            Pedido N.º {order.number} · {order.locationName} · {order.observations}{' '}
            {order.observations === 1 ? 'lote' : 'lotes'}
          </button>
        ))}
      </div>
    </section>
  );
}

export function WorkspacePreference({ owner }: { owner: boolean }) {
  const [start, setStart] = useState('Inicio');
  const [saved, setSaved] = useState(false);
  const [preferenceError, setPreferenceError] = useState('');
  return (
    <details className="panel">
      <summary>Página al ingresar</summary>
      <div className="movement-filters">
        <label className="field">
          Abrir
          <select
            value={start}
            onChange={(e) => {
              setStart(e.target.value);
              setSaved(false);
            }}
          >
            {[
              'Inicio',
              'Caja',
              'Productos',
              'Stock',
              'Compras',
              ...(owner ? ['Resumen mensual'] : []),
            ].map((page) => (
              <option key={page} value={page}>
                {page === 'Resumen mensual' ? 'Resultados' : page}
              </option>
            ))}
          </select>
        </label>
        <button
          className="button secondary"
          onClick={() => {
            void controlValue('workspace', 'savePreference', { start })
              .then(() => setSaved(true))
              .catch((e) => setPreferenceError(errorMessage(e)));
          }}
        >
          Guardar preferencia
        </button>
        {saved && <span role="status">Guardado</span>}
        {preferenceError && <div role="alert">{preferenceError}</div>}
      </div>
    </details>
  );
}
