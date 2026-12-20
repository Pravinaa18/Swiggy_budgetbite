import { useContext, useMemo, useState } from 'react';
import { BarChart3, Calendar, PiggyBank, TrendingUp, Wallet } from 'lucide-react';
import { BudgetVsActualChart, CategoryBreakdownChart } from '../components/Charts';
import { StatCard } from '../components/StatCard';
import { AppContext } from '../context/AppContext';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { computeSpendingAnalytics } from '../services/analyticsService';
import { formatINR } from '../utils/formatters';

export function AnalyticsPage() {
  const { budget } = useContext(AppContext);
  const { orders } = useContext(DataContext);
  const { t } = useTranslation();
  const [timeframe, setTimeframe] = useState('week');

  const analytics = useMemo(
    () => computeSpendingAnalytics({ orders, dailyBudget: budget, timeframe }),
    [orders, budget, timeframe]
  );

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">DATA-DRIVEN INSIGHTS</span>
          <h1>{t('analytics.title')}</h1>
          <p>{t('analytics.subtitle')}</p>
        </div>
      </section>

      <div className="container section-block">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 22,
          }}
        >
          <div className="chip-row">
            {[
              { id: 'week', label: t('analytics.thisWeek') },
              { id: 'month', label: t('analytics.thisMonth') },
              { id: 'all', label: t('analytics.allTime') },
            ].map((tf) => (
              <button
                key={tf.id}
                type="button"
                className={`chip-btn ${timeframe === tf.id ? 'active' : ''}`}
                onClick={() => setTimeframe(tf.id)}
              >
                <Calendar size={13} style={{ marginRight: 5 }} />
                {tf.label}
              </button>
            ))}
          </div>

          <span className="pill pill-forest">
            Computed from {analytics.filteredCount} demo orders in LocalStorage
          </span>
        </div>

        {/* KPI Cards */}
        <div className="grid-4" style={{ marginBottom: 24 }}>
          <StatCard
            title={t('analytics.dailySpend')}
            value={formatINR(analytics.dailySpend)}
            subtitle={`${t('analytics.budgetUsage')}: ${analytics.budgetUsagePct}% of ${formatINR(budget)}`}
            icon={Wallet}
            variant="forest"
          />
          <StatCard
            title={t('analytics.weeklySpend')}
            value={formatINR(analytics.weeklySpend)}
            subtitle="Last 7 days demo orders"
            icon={BarChart3}
            variant="orange"
          />
          <StatCard
            title={t('analytics.monthlySpend')}
            value={formatINR(analytics.monthlySpend)}
            subtitle="Last 30 days demo orders"
            icon={TrendingUp}
            variant="forest"
          />
          <StatCard
            title={t('analytics.totalSaved')}
            value={formatINR(analytics.totalSavingsInView)}
            subtitle={`${t('analytics.avgMealCost')}: ${formatINR(analytics.avgMealCost)}`}
            icon={PiggyBank}
            variant="green"
          />
        </div>

        <div className="grid-2">
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.18rem', marginBottom: 6 }}>{t('analytics.budgetVsActual')}</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--bb-text-muted)', marginBottom: 16 }}>
              7-day comparison of your {formatINR(budget)} daily limit vs demo order totals. Hover bars for details.
            </p>
            <BudgetVsActualChart data={analytics.dailySeries} />
          </div>

          <div className="card card-pad">
            <h2 style={{ fontSize: '1.18rem', marginBottom: 6 }}>{t('analytics.categoryBreakdown')}</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--bb-text-muted)', marginBottom: 16 }}>
              Calculated directly from food items ordered in the selected timeframe.
            </p>
            <CategoryBreakdownChart items={analytics.categoryBreakdown} />
          </div>
        </div>
      </div>
    </div>
  );
}
