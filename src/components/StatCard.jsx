export function StatCard({ title, value, subtitle, icon: Icon, variant = 'forest' }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--bb-text-muted)' }}>
          {title}
        </span>
        {Icon && (
          <span className={`stat-icon ${variant}`}>
            <Icon size={18} />
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {subtitle && <div className="stat-sub">{subtitle}</div>}
    </div>
  );
}
