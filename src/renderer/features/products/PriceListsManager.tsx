import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Dialog } from '../../components/Dialog';
import { EntityPicker } from '../../components/EntityPicker';
import { api, unwrap } from '../../api';
import { webValue } from '../../web-client';
import { formatMoney } from '../../../domain/values';
import { addPriceListItem, type EditablePriceItem } from './price-list-editor';

type PriceList = { id: string; name: string; active: boolean; revision: number };
type Page = { items: PriceList[]; nextCursor: { name: string; id: string } | null };
type ProductOption = { id: string; name: string };
type CustomerOption = { id: string; name: string; revision: number };
type PriceListDetail = PriceList & {
  validFrom: string | null;
  validUntil: string | null;
  allowPromotion: boolean;
  items: {
    id: string;
    productId: string;
    productName: string;
    presentationId: string | null;
    presentationName: string | null;
    priceCents: number;
  }[];
  nextCursor: string | null;
};

export function PriceListsManager({
  onClose,
  presentationsEnabled,
}: {
  onClose: () => void;
  presentationsEnabled: boolean;
}) {
  const client = useQueryClient();
  const [cursors, setCursors] = useState<({ name: string; id: string } | undefined)[]>([undefined]);
  const cursor = cursors.at(-1);
  const lists = useQuery({
    queryKey: ['price-lists', cursor],
    queryFn: () => webValue<Page>('/price-lists/list', 'POST', cursor ? { after: cursor } : {}),
    retry: false,
  });
  const [name, setName] = useState('');
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [allowPromotion, setAllowPromotion] = useState(false);
  const [product, setProduct] = useState<ProductOption | null>(null);
  const [presentationId, setPresentationId] = useState('');
  const [presentationCursor, setPresentationCursor] = useState<
    { name: string; id: string } | undefined
  >();
  const presentations = useQuery({
    queryKey: ['price-list-presentations', product?.id, presentationCursor],
    enabled: presentationsEnabled && Boolean(product),
    queryFn: () =>
      webValue<{
        items: { id: string; name: string; active: boolean }[];
        nextCursor: { name: string; id: string } | null;
      }>('/presentations/list', 'POST', {
        productId: product!.id,
        ...(presentationCursor ? { after: presentationCursor } : {}),
      }),
  });
  const [price, setPrice] = useState('');
  const [items, setItems] = useState<EditablePriceItem[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<PriceList | null>(null);
  const [editCursors, setEditCursors] = useState<(string | undefined)[]>([undefined]);
  const [editNext, setEditNext] = useState<string | null>(null);
  const [upserts, setUpserts] = useState<EditablePriceItem[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [active, setActive] = useState(true);
  async function editList(
    list: PriceList,
    afterId?: string,
    cursors: (string | undefined)[] = [undefined],
    initialize = false,
  ) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const page = await webValue<PriceListDetail>('/price-lists/detail', 'POST', {
        id: list.id,
        ...(afterId ? { afterId } : {}),
      });
      if (page.revision !== list.revision)
        throw new Error('La lista cambió mientras se cargaba. Volvé a intentarlo.');
      if (initialize) {
        setEditing(page);
        setName(page.name);
        setActive(page.active);
        setValidFrom(page.validFrom ?? '');
        setValidUntil(page.validUntil ?? '');
        setAllowPromotion(page.allowPromotion);
        setUpserts([]);
        setRemoved([]);
      }
      setEditCursors(cursors);
      setEditNext(page.nextCursor);
      setItems(
        page.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          name: `${item.productName}${item.presentationName ? ` · ${item.presentationName}` : ''}`,
          presentationId: item.presentationId,
          priceCents: item.priceCents,
        })),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo leer la lista.');
    } finally {
      setBusy(false);
    }
  }
  const [assignment, setAssignment] = useState<PriceList | null>(null);
  const [customer, setCustomer] = useState<CustomerOption | null>(null);
  async function assignList(remove = false) {
    if (!customer) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await webValue('/price-lists/assign', 'POST', {
        customerId: customer.id,
        listId: remove ? null : (assignment?.id ?? null),
        expectedRevision: customer.revision,
      });
      await client.invalidateQueries({ queryKey: ['customers'] });
      setNotice(
        remove ? `Lista quitada de ${customer.name}.` : `Lista asignada a ${customer.name}.`,
      );
      setCustomer(null);
      setAssignment(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar el cliente.');
    } finally {
      setBusy(false);
    }
  }
  function addItem() {
    if (!product) return;
    try {
      const presentation = presentationId
        ? presentations.data?.items.find((item) => item.id === presentationId && item.active)
        : undefined;
      if (presentationId && !presentation) throw new Error('Elegí una presentación disponible.');
      if (editing) {
        const next = addPriceListItem(upserts, product, price, presentation);
        if (next.length > 100) throw new Error('Podés guardar hasta 100 cambios por vez.');
        setUpserts(next);
      } else setItems(addPriceListItem(items, product, price, presentation));
      setProduct(null);
      setPresentationId('');
      setPresentationCursor(undefined);
      setPrice('');
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Revisá el precio.');
    }
  }
  async function save() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await webValue('/price-lists/save', 'POST', {
        ...(editing ? { mode: 'PATCH', id: editing.id, expectedRevision: editing.revision } : {}),
        name,
        active,
        validFrom: validFrom || null,
        validUntil: validUntil || null,
        allowPromotion,
        ...(editing
          ? {
              upsert: upserts.map(({ productId, presentationId, priceCents }) => ({
                productId,
                presentationId,
                priceCents,
              })),
              remove: removed,
            }
          : {
              items: items.map(({ productId, presentationId, priceCents }) => ({
                productId,
                presentationId,
                priceCents,
              })),
            }),
      });
      setName('');
      setValidFrom('');
      setValidUntil('');
      setAllowPromotion(false);
      setItems([]);
      setUpserts([]);
      setRemoved([]);
      setEditing(null);
      setActive(true);
      setCursors([undefined]);
      setNotice(editing ? 'Lista actualizada.' : 'Lista creada.');
      await client.invalidateQueries({ queryKey: ['price-lists'] });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar la lista.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title="Listas de precios" onClose={onClose} wide busy={busy}>
      <div className="dialog-body">
        <p>Creá precios para clientes con condiciones particulares.</p>
        {lists.isPending && <p>Cargando listas…</p>}
        {lists.isError && <p role="alert">{lists.error.message}</p>}
        {lists.data?.items.map((list) => (
          <p key={list.id}>
            <strong>{list.name}</strong> · {list.active ? 'Activa' : 'Inactiva'}{' '}
            <button
              className="button secondary small"
              disabled={busy}
              onClick={() => void editList(list, undefined, [undefined], true)}
            >
              Editar
            </button>{' '}
            <button
              className="button secondary small"
              disabled={!list.active || busy}
              onClick={() => {
                setAssignment(list);
                setCustomer(null);
                setError('');
              }}
            >
              Asignar a cliente
            </button>
          </p>
        ))}
        {lists.data?.items.length === 0 && <p>Todavía no hay listas.</p>}
        <div>
          <button
            className="button secondary"
            disabled={cursors.length === 1}
            onClick={() => setCursors(cursors.slice(0, -1))}
          >
            Anterior
          </button>{' '}
          <button
            className="button secondary"
            disabled={!lists.data?.nextCursor}
            onClick={() => {
              if (lists.data?.nextCursor) setCursors([...cursors, lists.data.nextCursor]);
            }}
          >
            Siguiente
          </button>
        </div>
        {assignment && (
          <section>
            <h3>Asignar «{assignment.name}»</h3>
            <EntityPicker<CustomerOption>
              label="Buscar cliente"
              value={customer}
              onChange={setCustomer}
              queryKey="price-list-customer"
              load={async (query) =>
                unwrap(await api().customers.search({ query, activeOnly: true, limit: 30 })).items
              }
            />
            <button
              className="button secondary"
              disabled={!customer || busy}
              onClick={() => void assignList()}
            >
              Asignar lista
            </button>{' '}
            <button
              className="button secondary"
              disabled={!customer || busy}
              onClick={() => void assignList(true)}
            >
              Quitar lista del cliente
            </button>{' '}
            <button
              className="button quiet"
              onClick={() => {
                setAssignment(null);
                setCustomer(null);
              }}
            >
              Cancelar
            </button>
          </section>
        )}
        <h3>{editing ? 'Editar lista' : 'Nueva lista'}</h3>
        <label className="field">
          Nombre
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} />
        </label>
        <label className="field">
          Vigente desde · opcional
          <input
            type="date"
            value={validFrom}
            onChange={(event) => setValidFrom(event.target.value)}
          />
        </label>
        <label className="field">
          Vigente hasta · opcional
          <input
            type="date"
            value={validUntil}
            onChange={(event) => setValidUntil(event.target.value)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={allowPromotion}
            onChange={(event) => setAllowPromotion(event.target.checked)}
          />{' '}
          Permitir promociones sobre estos precios
        </label>
        <label>
          <input
            type="checkbox"
            checked={active}
            onChange={(event) => setActive(event.target.checked)}
          />{' '}
          Lista activa
        </label>
        <EntityPicker<ProductOption>
          label="Buscar artículo"
          value={product}
          onChange={(value) => {
            setProduct(value);
            setPresentationId('');
            setPresentationCursor(undefined);
          }}
          queryKey="price-list-product"
          load={async (query) =>
            unwrap(await api().products.search({ query, activeOnly: true, limit: 30 })).items
          }
        />
        {presentationsEnabled && product && (
          <div>
            <label className="field">
              Presentación{' '}
              <select
                value={presentationId}
                onChange={(event) => setPresentationId(event.target.value)}
              >
                <option value="">Producto base</option>
                {presentations.data?.items
                  .filter((item) => item.active)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
              </select>
            </label>
            {presentations.isError && <p role="alert">No se pudieron cargar las presentaciones.</p>}
            {presentationCursor && (
              <button
                className="button secondary small"
                onClick={() => {
                  setPresentationCursor(undefined);
                  setPresentationId('');
                }}
              >
                Primera página
              </button>
            )}{' '}
            {presentations.data?.nextCursor && (
              <button
                className="button secondary small"
                onClick={() => {
                  setPresentationCursor(presentations.data!.nextCursor!);
                  setPresentationId('');
                }}
              >
                Más presentaciones
              </button>
            )}
          </div>
        )}
        <label className="field">
          Precio del artículo
          <input
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
        </label>
        <button className="button secondary" disabled={!product || !price.trim()} onClick={addItem}>
          Agregar artículo
        </button>
        {editing && (
          <p>
            Página {editCursors.length}. Los cambios se conservan al navegar y se aplican al
            guardar.
          </p>
        )}
        {items
          .filter((item) => !item.id || !removed.includes(item.id))
          .map((item) => (
            <p key={`${item.productId}:${item.presentationId ?? ''}`}>
              {item.name} · {formatMoney(item.priceCents)}{' '}
              <button
                className="button quiet small"
                onClick={() => {
                  if (editing && item.id) {
                    if (removed.length >= 100) {
                      setError('Podés guardar hasta 100 bajas por vez.');
                      return;
                    }
                    setRemoved([...removed, item.id]);
                  } else
                    setItems(
                      items.filter(
                        (entry) =>
                          entry.productId !== item.productId ||
                          entry.presentationId !== item.presentationId,
                      ),
                    );
                }}
              >
                Quitar {item.name}
              </button>
            </p>
          ))}
        {editing && (
          <>
            <button
              className="button secondary small"
              disabled={busy || editCursors.length === 1}
              onClick={() => {
                const next = editCursors.slice(0, -1);
                void editList(editing, next.at(-1), next);
              }}
            >
              Página anterior
            </button>{' '}
            <button
              className="button secondary small"
              disabled={busy || !editNext}
              onClick={() => {
                if (editNext) void editList(editing, editNext, [...editCursors, editNext]);
              }}
            >
              Página siguiente
            </button>
            {upserts.map((item) => (
              <p key={`new-${item.productId}:${item.presentationId ?? ''}`}>
                {item.name} · {formatMoney(item.priceCents)}{' '}
                <button
                  className="button quiet small"
                  onClick={() => setUpserts(upserts.filter((entry) => entry !== item))}
                >
                  Quitar cambio
                </button>
              </p>
            ))}
            <p>
              {upserts.length} precios para agregar o actualizar · {removed.length} para quitar
            </p>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
      </div>
      <div className="dialog-footer">
        <button
          className="button primary"
          disabled={busy || !name.trim()}
          onClick={() => void save()}
        >
          {editing ? 'Guardar cambios' : 'Crear lista'}
        </button>
      </div>
    </Dialog>
  );
}
