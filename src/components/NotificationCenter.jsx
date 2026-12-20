import { useContext, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { formatDateShort } from '../utils/formatters';

export function NotificationCenter() {
  const { notifications, markAllNotificationsRead, clearNotifications } = useContext(AppContext);
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="notif-wrapper">
      <button
        type="button"
        className="icon-btn"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          if (!open && unreadCount > 0) {
            markAllNotificationsRead();
          }
        }}
      >
        <Bell size={18} />
        {unreadCount > 0 && <span className="badge-count">{unreadCount}</span>}
      </button>

      {open && (
        <div className="notif-popover" role="region" aria-label="Notifications panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
              paddingBottom: 8,
              borderBottom: '1px solid var(--bb-border)',
            }}
          >
            <strong style={{ fontSize: '0.92rem' }}>Notifications</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={markAllNotificationsRead}
                title="Mark all read"
              >
                <CheckCheck size={14} />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={clearNotifications}
                title="Clear all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {notifications.length === 0 ? (
            <p style={{ fontSize: '0.84rem', color: 'var(--bb-text-muted)', textAlign: 'center', padding: '18px 0' }}>
              No notifications right now.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: 10,
                    borderRadius: 'var(--radius-sm)',
                    background: n.read ? 'var(--bb-bg)' : 'var(--bb-primary-soft)',
                    border: '1px solid var(--bb-border)',
                    fontSize: '0.82rem',
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{n.title}</div>
                  <div style={{ color: 'var(--bb-text-muted)' }}>{n.message}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--bb-text-subtle)', marginTop: 4 }}>
                    {formatDateShort(n.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
