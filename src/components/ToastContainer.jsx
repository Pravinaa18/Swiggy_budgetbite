import { useContext } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { AppContext } from '../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useContext(AppContext);

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle2 size={17} /> : <Info size={17} />}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            style={{ background: 'none', border: 'none', color: 'inherit', display: 'grid' }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
