import { api, unwrap } from '../api';

async function collect<T>(
  load: (cursor?: string) => Promise<{ items: T[]; nextCursor?: string | null }>,
) {
  const rows: T[] = [];
  let cursor: string | undefined;
  do {
    const page = await load(cursor);
    rows.push(...page.items);
    cursor = page.nextCursor ?? undefined;
  } while (cursor);
  return rows;
}
const search = (cursor?: string) => ({ query: '', limit: 100, ...(cursor ? { cursor } : {}) });
export const activeCatalog = () =>
  collect(async (cursor) =>
    unwrap(await api().products.search({ ...search(cursor), activeOnly: true, status: 'ACTIVE' })),
  );
export const activeCustomers = () =>
  collect(async (cursor) =>
    unwrap(await api().customers.search({ ...search(cursor), activeOnly: true })),
  );
export const activeSuppliers = () =>
  collect(async (cursor) =>
    unwrap(await api().suppliers.search({ ...search(cursor), status: 'ACTIVE' })),
  );
