import { createPortal } from 'react-dom';
import { Dialog } from './Dialog';
import type { FormEventHandler } from 'react';

type Props = {
  title: string;
  subject: string;
  description: string;
  label: string;
  confirmLabel: string;
  reason: string;
  setReason: (reason: string) => void;
  onConfirm: FormEventHandler<HTMLFormElement>;
  onClose: () => void;
  error: string;
  busy: boolean;
  retry?: boolean;
  destructive?: boolean;
};

export function ReasonDialog({
  title,
  subject,
  description,
  label,
  confirmLabel,
  reason,
  setReason,
  onConfirm,
  onClose,
  error,
  busy,
  retry = false,
  destructive = true,
}: Props) {
  return createPortal(
    <Dialog
      size="compact"
      className="reason-dialog no-print"
      title={title}
      busy={busy}
      onClose={onClose}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <form onSubmit={onConfirm} className="reason-body">
        <div className="reason-context">
          <strong>{subject}</strong>
          <p>{description}</p>
        </div>
        <label className="field">
          {label}
          <textarea
            required
            rows={3}
            minLength={3}
            maxLength={240}
            value={reason}
            disabled={busy || retry}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        <div className="reason-hint">
          <span>Mínimo 3 caracteres</span>
          <span>{reason.length} / 240</span>
        </div>
        {error && (
          <p role="alert" className="alert error">
            {error}
          </p>
        )}
        <div className="reason-buttons">
          <button type="button" className="button secondary" disabled={busy} onClick={onClose}>
            {retry ? 'Cerrar detalle' : 'Volver'}
          </button>
          <button
            type="submit"
            className={'button ' + (destructive ? 'danger' : 'primary')}
            disabled={busy || reason.trim().length < 3}
          >
            {busy ? 'Guardando…' : retry ? 'Reintentar confirmación' : confirmLabel}
          </button>
        </div>
      </form>
    </Dialog>,
    document.body,
  );
}
