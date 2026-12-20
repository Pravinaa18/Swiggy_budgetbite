import { useContext } from 'react';
import { Award, ShieldCheck, Trophy } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { DataContext } from '../context/DataContext';
import { computeSpendingAnalytics } from '../services/analyticsService';
import { formatINR } from '../utils/formatters';

export function BudgetChallengeWidget() {
  const { budget } = useContext(AppContext);
  const { orders } = useContext(DataContext);

  const analytics = computeSpendingAnalytics({ orders, dailyBudget: budget, timeframe: 'week' });
  const remaining = Math.max(0, Number(budget) - analytics.dailySpend);
  const pct = Math.min(100, analytics.budgetUsagePct);
  const isOver = analytics.dailySpend > Number(budget);

  const underBudgetDays = analytics.dailySeries.filter(
    (d) => d.actual > 0 && d.actual <= d.budget
  ).length;

  const achievements = [
    {
      id: 'first-under',
      label: 'Smart Saver',
      earned: underBudgetDays >= 1,
      desc: 'Stayed under budget for 1+ day',
    },
    {
      id: 'streak-3',
      label: '3-Day Budget Streak',
      earned: underBudgetDays >= 3,
      desc: '3 days within daily limit',
    },
    {
      id: 'saver-100',
      label: '₹100+ Saved',
      earned: analytics.weeklySavings >= 100,
      desc: 'Saved ₹100+ this week',
    },
  ];

  return (
    <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <span className="kicker kicker-dark" style={{ marginBottom: 4 }}>
            BEAT YOUR BUDGET CHALLENGE
          </span>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Daily Spending Target</h3>
        </div>
        <span className={`pill ${isOver ? 'pill-danger' : 'pill-success'}`}>
          {isOver ? 'Over Limit' : 'On Track'}
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
        <span>
          Spent today: <strong>{formatINR(analytics.dailySpend)}</strong> / {formatINR(budget)}
        </span>
        <strong style={{ color: isOver ? 'var(--bb-danger)' : 'var(--bb-success)' }}>
          {isOver
            ? `+${formatINR(analytics.dailySpend - budget)} over`
            : `${formatINR(remaining)} left`}
        </strong>
      </div>

      <div className="progress-track" aria-label={`Daily budget usage ${pct}%`}>
        <div
          className={`progress-fill ${isOver ? 'danger' : pct > 80 ? 'warning' : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 4 }}>
        {achievements.map((ach) => (
          <span
            key={ach.id}
            title={ach.desc}
            className={`pill ${ach.earned ? 'pill-orange' : ''}`}
            style={
              ach.earned
                ? undefined
                : {
                    background: 'var(--bb-surface-alt)',
                    color: 'var(--bb-text-muted)',
                    border: '1px solid var(--bb-border)',
                  }
            }
          >
            {ach.id === 'streak-3' ? (
              <Trophy size={13} />
            ) : ach.id === 'saver-100' ? (
              <Award size={13} />
            ) : (
              <ShieldCheck size={13} />
            )}
            {ach.label}
          </span>
        ))}
      </div>
    </div>
  );
}
