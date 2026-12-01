import type { FeatureFlags } from '../shared/features';
import { authorizedNavigation } from './navigation';

/** Resolve only navigation destinations already authorized by the application. */
export function resolveNavigation(
  allowed: ReadonlySet<string>,
  options: { features?: FeatureFlags | undefined; consultant: boolean; desktop: boolean; seller: boolean },
) {
  return authorizedNavigation(allowed)
    .map((entry) => ({
      ...entry,
      areas: entry.areas.filter(([, label]) =>
        (label !== 'Presupuestos' || Boolean(options.features?.QUOTATIONS) && !options.seller && !options.consultant) &&
        (label !== 'Pedidos de clientes' || Boolean(options.features?.CUSTOMER_ORDERS) && !options.seller && !options.consultant) &&
        (label !== 'Vencimientos' || !options.features || options.features.LOTS) &&
        (label !== 'Conteos' || !options.features || options.features.STOCK_CONTROL) &&
        (label !== 'Recibir' || ((!options.features || options.features.SUPPLIERS_PURCHASES) && !options.consultant)) &&
        (label !== 'Diferencias de caja' || (!options.desktop && !options.seller)),
      ),
    }))
    .filter((entry) => entry.areas.length > 0);
}
