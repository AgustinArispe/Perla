import { lazy, Suspense } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { PerlaLoading } from '../../components/PerlaLoading';

const FundsPanel = lazy(() =>
  import('./FundsPanel').then((module) => ({ default: module.FundsPanel })),
);
const FundsHistory = lazy(() =>
  import('./FundsHistory').then((module) => ({ default: module.FundsHistory })),
);

/** Un único destino operativo; el servidor controla permisos e historial. */
export function FundsWorkspace({
  enabled,
  expensesEnabled,
}: {
  enabled: boolean;
  expensesEnabled: boolean;
}) {
  return (
    <div className="admin-workspace">
      <PageHeader
        title="Fondos"
        context={
          enabled
            ? 'Cuentas y movimientos de dinero del negocio.'
            : 'Consulta de cuentas y movimientos anteriores.'
        }
      />
      {!enabled && (
        <p role="status">Fondos está desactivado. Podés consultar los movimientos anteriores.</p>
      )}
      <Suspense fallback={<PerlaLoading size="compact" label="Cargando fondos…" />}>
        {enabled ? <FundsPanel expensesEnabled={expensesEnabled} /> : <FundsHistory />}
      </Suspense>
    </div>
  );
}
