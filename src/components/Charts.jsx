import { useState } from 'react';
import { formatINR } from '../utils/formatters';

export function BudgetVsActualChart({ data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const maxVal = Math.max(200, ...data.flatMap((d) => [d.budget, d.actual]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 14, fontSize: '0.8rem', fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#CFE0D5', display: 'inline-block' }} />
            Target Budget
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#F26B38', display: 'inline-block' }} />
            Actual Spent
          </span>
        </div>
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="pill pill-forest">
            {data[hoveredIdx].label}: Spent {formatINR(data[hoveredIdx].actual)} vs {formatINR(data[hoveredIdx].budget)} · Saved{' '}
            {formatINR(data[hoveredIdx].saved)}
          </div>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.max(1, data.length)}, minmax(0, 1fr))`,
          gap: 10,
          alignItems: 'end',
          height: 200,
          padding: '16px 8px 6px',
          borderBottom: '1px solid var(--bb-border)',
        }}
      >
        {data.map((item, idx) => {
          const budgetH = Math.max(8, Math.round((item.budget / maxVal) * 155));
          const actualH = item.actual > 0 ? Math.max(8, Math.round((item.actual / maxVal) * 155)) : 3;
          const over = item.actual > item.budget;
          return (
            <div
              key={item.label + idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 160 }}>
                <div
                  title={`Budget: ${formatINR(item.budget)}`}
                  style={{
                    width: 14,
                    height: budgetH,
                    background: '#CFE0D5',
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 250ms ease',
                  }}
                />
                <div
                  title={`Spent: ${formatINR(item.actual)}`}
                  style={{
                    width: 14,
                    height: actualH,
                    background: over ? '#C53939' : '#F26B38',
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 250ms ease',
                  }}
                />
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--bb-text-muted)' }}>
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const CAT_COLORS = ['#173D2B', '#F26B38', '#27834A', '#D9822B', '#3E8262', '#8B5E3C'];

export function CategoryBreakdownChart({ items = [] }) {
  const total = items.reduce((s, i) => s + i.amount, 0);

  if (items.length === 0 || total === 0) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--bb-text-muted)', fontSize: '0.88rem' }}>
        No spending recorded in this timeframe yet.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {items.map((item, idx) => {
        const pct = Math.round((item.amount / total) * 100);
        const color = CAT_COLORS[idx % CAT_COLORS.length];
        return (
          <div key={item.category} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
              <span style={{ fontWeight: 700 }}>{item.category}</span>
              <span>
                <strong>{formatINR(item.amount)}</strong>{' '}
                <span style={{ color: 'var(--bb-text-muted)' }}>({pct}%)</span>
              </span>
            </div>
            <div className="progress-track" style={{ height: 9 }}>
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: color,
                  borderRadius: 'var(--radius-pill)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
