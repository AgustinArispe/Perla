import { createPortal } from 'react-dom';
import { Dialog } from './Dialog';
import { formatMoney } from '../../domain/values';
import './picker.css';
import { PerlaLoading } from './PerlaLoading';
import { useEffect, useId, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Icon } from './Icon';
import { errorMessage } from '../api';

export function EntityPicker<T extends { id: string; name: string }>({
  label,
  value,
  onChange,
  load,
  queryKey,
  documents = false,
  local = false,
  detail,
  disabled = false,
}: {
  label: string;
  value: T | null;
  onChange: (value: T | null) => void;
  load: (query: string) => Promise<T[]>;
  queryKey: string;
  documents?: boolean;
  local?: boolean;
  detail?: (item: T) => string;
  disabled?: boolean;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const changeButton = useRef<HTMLButtonElement>(null);
  const focusAfterChoice = useRef(false);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const result = useQuery({
    queryKey: [queryKey, 'picker', local ? '' : query],
    queryFn: () => load(local ? '' : query),
    enabled: open,
    retry: false,
  });
  const [group, setGroup] = useState(''),
    [brand, setBrand] = useState(''),
    [unit, setUnit] = useState(''),
    [limit, setLimit] = useState(80);
  type Row = T & {
    category?: string | null;
    brand?: string | null;
    section?: string;
    sku?: string;
    barcode?: string | null;
    internalBarcode?: string | null;
    saleUnit?: string;
    priceCents?: number;
    phone?: string;
    email?: string;
    taxId?: string;
  };
  const rows: Row[] = open ? (result.data ?? []) : [];
  const category = (r: Row) =>
    documents
      ? r.section || 'Documentos'
      : 'category' in r
        ? r.category || 'Sin rubro'
        : r.name.trim().charAt(0).toUpperCase();
  const norm = (v: string) =>
    v
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const compare = (a: string, b: string) =>
    a.localeCompare(b, 'es', { numeric: true, sensitivity: 'base' });
  const unique = (a: string[]) => Array.from(new Set(a.filter(Boolean))).sort(compare);
  const groups = unique(rows.map(category)),
    brands = unique(rows.map((r) => r.brand || ''));
  const info = (r: Row) =>
    Array.from(
      new Set([r.sku, r.barcode, r.brand, r.phone, r.email, r.taxId, detail?.(r)].filter(Boolean)),
    ).join(' · ');
  const words = norm(query).trim().split(/\s+/);
  const matches = rows
    .filter(
      (r) =>
        (!group || category(r) === group) &&
        (!brand || r.brand === brand) &&
        (!unit || r.saleUnit === unit) &&
        (!local ||
          words.every((w) =>
            norm([r.name, info(r), category(r), r.internalBarcode].join(' ')).includes(w),
          )),
    )
    .sort((a, b) => (documents ? 0 : compare(category(a), category(b)) || compare(a.name, b.name)));
  const items = matches.slice(0, limit);
  function reset() {
    setGroup('');
    setBrand('');
    setUnit('');
    setQuery('');
    setIndex(0);
    setLimit(80);
  }
  function close() {
    reset();
    setOpen(false);
  }

  const activeIndex = Math.min(index, Math.max(0, items.length - 1));
  useEffect(() => {
    if (!open && focusAfterChoice.current) {
      focusAfterChoice.current = false;
      (value ? changeButton.current : input.current)?.focus();
    }
  }, [open, value]);
  useEffect(() => {
    if (open) document.getElementById(`${id}-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, id, activeIndex, result.data]);
  function choose(item: T) {
    focusAfterChoice.current = true;
    reset();
    onChange(item);
    setOpen(false);
  }
  return (
    <div className="entity-picker">
      <span className="entity-picker-label">{label}</span>
      {value ? (
        <div className="entity-selection">
          <span>
            <strong>{value.name}</strong>
            {detail && <small>{detail(value)}</small>}
          </span>
          <button
            ref={changeButton}
            type="button"
            className="button quiet small"
            disabled={disabled}
            onClick={() => setOpen(true)}
          >
            Cambiar
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={`Quitar ${label.toLowerCase()}`}
            disabled={disabled}
            onClick={() => {
              onChange(null);
              focusAfterChoice.current = true;
            }}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      ) : (
        <label className="search-field">
          <Icon name="search" size={18} />
          <input
            ref={input}
            aria-label={label}
            aria-haspopup="dialog"
            aria-expanded={open}
            placeholder={documents ? 'Buscar documento…' : 'Buscar o elegir…'}
            disabled={disabled}
            autoComplete="off"
            value=""
            onClick={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              if (['Enter', 'ArrowDown'].includes(e.key)) {
                e.preventDefault();
                e.stopPropagation();
                setOpen(true);
              }
            }}
          />
        </label>
      )}
      {open &&
        createPortal(
          <Dialog
            title={label}
            className="lookup"
            onClose={close}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <label className="search-field lookup-search">
              <Icon name="search" size={20} />
              <input
                type="search"
                role="combobox"
                aria-expanded="true"
                aria-controls={id}
                aria-label="Buscar en resultados"
                aria-activedescendant={items.length ? id + '-' + activeIndex : undefined}
                placeholder={
                  rows.some((r) => r.sku) ? 'Nombre, código o marca' : 'Escribí para buscar…'
                }
                value={query}
                maxLength={120}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                  setLimit(80);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    close();
                  }
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const item = items[activeIndex];
                    if (item && !result.isFetching) choose(item);
                  }
                  if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
                    e.preventDefault();
                    setIndex(
                      Math.max(
                        0,
                        Math.min(items.length - 1, activeIndex + (e.key === 'ArrowDown' ? 1 : -1)),
                      ),
                    );
                  }
                }}
              />
            </label>
            <div className="lookup-filters">
              {(groups.length > 0 || group) && (
                <label>
                  {documents
                    ? 'Filtrar por grupo'
                    : rows.some((r) => 'category' in r)
                      ? 'Rubro'
                      : 'Inicial'}
                  <select
                    value={group}
                    onChange={(e) => {
                      setGroup(e.target.value);
                      setIndex(0);
                    }}
                  >
                    <option value="">Todos</option>
                    {groups.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              )}
              {!!brands.length && (
                <label>
                  Marca
                  <select
                    value={brand}
                    onChange={(e) => {
                      setBrand(e.target.value);
                      setIndex(0);
                    }}
                  >
                    <option value="">Todas</option>
                    {brands.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              )}
              {rows.some((r) => r.saleUnit) && (
                <label>
                  Unidad
                  <select
                    value={unit}
                    onChange={(e) => {
                      setUnit(e.target.value);
                      setIndex(0);
                    }}
                  >
                    <option value="">Todas</option>
                    <option value="UNIT">Unidad</option>
                    <option value="KG">Kilo</option>
                  </select>
                </label>
              )}
              <button type="button" className="button secondary" onClick={reset}>
                Limpiar
              </button>
            </div>
            <small role="status">{matches.length} resultados</small>
            <div className="lookup-list" id={id} role="listbox" aria-label={label}>
              {result.isFetching ? (
                <PerlaLoading size="inline" label="Buscando…" />
              ) : result.isError ? (
                <p role="alert">
                  {errorMessage(result.error)}{' '}
                  <button type="button" onClick={() => void result.refetch()}>
                    Reintentar
                  </button>
                </p>
              ) : items.length ? (
                items.map((r, n) => (
                  <div key={r.id} role="presentation">
                    {(!n || category(items[n - 1]!) !== category(r)) && (
                      <div className="lookup-group">{category(r)}</div>
                    )}
                    <button
                      type="button"
                      role="option"
                      id={id + '-' + n}
                      aria-selected={n === activeIndex}
                      tabIndex={-1}
                      onClick={() => choose(r)}
                    >
                      <span>
                        <strong>{r.name}</strong>
                        <small>{info(r)}</small>
                      </span>
                      {typeof r.priceCents === 'number' && (
                        <span>
                          Venta · {formatMoney(r.priceCents)} / {r.saleUnit === 'KG' ? 'kg' : 'u.'}
                        </span>
                      )}
                    </button>
                  </div>
                ))
              ) : (
                <p>Sin resultados. Probá con otro término o limpiá los filtros.</p>
              )}
            </div>
            {matches.length > limit && (
              <button
                type="button"
                className="button secondary"
                onClick={() => setLimit(limit + 80)}
              >
                Mostrar más
              </button>
            )}
          </Dialog>,
          document.body,
        )}
    </div>
  );
}
