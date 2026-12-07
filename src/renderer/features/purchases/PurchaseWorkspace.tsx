import { PageHeading } from '../../components/PageHeader';
import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { PurchaseDraft } from './PurchaseDraft';
import { PurchaseHistory } from './PurchaseHistory';
import { SupplierList } from './SupplierList';
import { SupplierInvoicesPanel } from './SupplierInvoicesPanel';
import { SupplierReturnsPanel } from './SupplierReturnsPanel';

export function PurchaseWorkspace({
  initialView = 'receive',
  embedded = false,
  directFromHistory = false,
  historyOnly = false,
  lotsEnabled = false,
  accountsEnabled = false,
  invoicingEnabled = false,
  supplierReturnsEnabled = false,
  supplierReturnsClosing = false,
  onOpenSupplierOrders,
}: {
  embedded?: boolean;
  initialView?: 'receive' | 'history' | 'suppliers' | 'invoices';
  directFromHistory?: boolean;
  historyOnly?: boolean;
  lotsEnabled?: boolean;
  accountsEnabled?: boolean;
  invoicingEnabled?: boolean;
  supplierReturnsEnabled?: boolean;
  supplierReturnsClosing?: boolean;
  onOpenSupplierOrders?: () => void;
}) {
  const [view, setView] = useState<'receive' | 'history' | 'suppliers' | 'invoices' | 'returns'>(
    initialView,
  );
  return (
    <>
      <PageHeading className="page-heading purchase-page-heading">
        <div>
          <h1>Compras</h1>
        </div>
        {!embedded && (
          <div className="purchase-tabs" role="tablist" aria-label="Secciones de compras">
            {!historyOnly && (
              <button
                className={view === 'receive' ? 'active' : ''}
                onClick={() => setView('receive')}
              >
                <Icon name="plus" size={18} /> Recibir
              </button>
            )}
            <button
              className={view === 'history' ? 'active' : ''}
              onClick={() => setView('history')}
            >
              <Icon name="history" size={18} /> Historial
            </button>
            {!historyOnly && (
              <button
                className={view === 'suppliers' ? 'active' : ''}
                onClick={() => setView('suppliers')}
              >
                <Icon name="users" size={18} /> Proveedores
              </button>
            )}
            {onOpenSupplierOrders && !historyOnly && (
              <button type="button" onClick={onOpenSupplierOrders}>
                Pedidos a proveedores
              </button>
            )}
            {invoicingEnabled && !historyOnly && (
              <button
                className={view === 'invoices' ? 'active' : ''}
                onClick={() => setView('invoices')}
              >
                Facturas recibidas
              </button>
            )}
            {supplierReturnsEnabled && !historyOnly && (
              <button
                className={view === 'returns' ? 'active' : ''}
                onClick={() => setView('returns')}
              >
                Devoluciones
              </button>
            )}
          </div>
        )}
      </PageHeading>
      {embedded && directFromHistory && !historyOnly && ['receive','history'].includes(view) && <div className="header-actions"><button type="button" className="button secondary" onClick={()=>setView(view==='history'?'receive':'history')}>{view==='history'?'Registrar compra sin pedido':'Volver al historial'}</button></div>}
      {embedded &&
        !historyOnly &&
        (invoicingEnabled || supplierReturnsEnabled || onOpenSupplierOrders) && (
          <div className="header-actions" aria-label="Documentos de compras">
            {view === 'invoices' || view === 'returns' ? (
              <button
                type="button"
                className="button secondary"
                onClick={() => setView(initialView === 'invoices' ? 'receive' : initialView)}
              >
                Volver a compras
              </button>
            ) : (
              <>
                {onOpenSupplierOrders && (
                  <button type="button" className="button secondary" onClick={onOpenSupplierOrders}>
                    Pedidos a proveedores
                  </button>
                )}
                {invoicingEnabled && (
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setView('invoices')}
                  >
                    Facturas de proveedores
                  </button>
                )}
                {supplierReturnsEnabled && (
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setView('returns')}
                  >
                    Devoluciones a proveedores
                  </button>
                )}
              </>
            )}
          </div>
        )}
      {view === 'returns' && supplierReturnsEnabled ? (
        <SupplierReturnsPanel lotsEnabled={lotsEnabled} closing={supplierReturnsClosing} />
      ) : view === 'invoices' && invoicingEnabled ? (
        <SupplierInvoicesPanel />
      ) : view === 'receive' ? (
        <PurchaseDraft lotsEnabled={lotsEnabled} invoicingEnabled={invoicingEnabled} />
      ) : view === 'history' ? (
        <PurchaseHistory accountsEnabled={accountsEnabled} />
      ) : (
        <SupplierList accountsEnabled={accountsEnabled} />
      )}
    </>
  );
}
