import { AlertTriangle } from 'lucide-react';

export function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-panel card-pad" style={{ maxWidth: 430 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <span className="stat-icon orange">
            <AlertTriangle size={20} />
          </span>
          <h3 style={{ fontSize: '1.15rem' }}>{title}</h3>
        </div>
        <p style={{ color: 'var(--bb-text-muted)', fontSize: '0.92rem', marginBottom: 20 }}>
          {message}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
