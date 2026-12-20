import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, CheckCircle2, Copy, Gift, Tag } from 'lucide-react';
import { BudgetChallengeWidget } from '../components/BudgetChallengeWidget';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { DEMO_COUPONS } from '../data/mockData';
import { useTranslation } from '../hooks/useTranslation';
import { validateCoupon } from '../services/costCalculator';
import { formatDateShort, formatINR } from '../utils/formatters';

export function RewardsPage() {
  const { showToast } = useContext(AppContext);
  const { totalRewardPoints, rewardEvents } = useContext(DataContext);
  const { cart, costSummary, setCouponCode } = useContext(CartContext);
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleApplyAndGo = (code) => {
    setCouponCode(code);
    showToast(`Selected demo coupon ${code}`, 'success');
    navigate('/cart');
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">STUDENT PERKS &amp; CHALLENGES</span>
          <h1>{t('rewards.title')}</h1>
          <p>{t('rewards.subtitle')}</p>
        </div>
      </section>

      <div className="container section-block">
        <div className="grid-2" style={{ marginBottom: 24 }}>
          <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <span className="kicker kicker-dark" style={{ marginBottom: 4 }}>
                LOYALTY WALLET (DEMO)
              </span>
              <h2 style={{ fontSize: '1.25rem' }}>{t('rewards.pointsBalance')}</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--bb-text-muted)', marginTop: 4 }}>
                Earn +25 points for every demo order within your daily budget and +10 points for using coupons.
              </p>
            </div>
            <div
              style={{
                background: 'var(--bb-primary)',
                color: '#FFFFFF',
                padding: '16px 22px',
                borderRadius: 'var(--radius-lg)',
                textAlign: 'center',
                minWidth: 120,
              }}
            >
              <Award size={24} color="#FFB08E" style={{ margin: '0 auto 4px' }} />
              <div style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                {totalRewardPoints}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#CDE0D4' }}>Points</div>
            </div>
          </div>

          <BudgetChallengeWidget />
        </div>

        {/* Coupons Grid */}
        <div className="section-head">
          <div>
            <h2>{t('rewards.availableCoupons')}</h2>
            <p>All coupon rules are validated live against your current cart subtotal and veg/non-veg status.</p>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 32 }}>
          {DEMO_COUPONS.map((coupon) => {
            const check = validateCoupon(coupon.code, cart, costSummary.subtotal, DEMO_COUPONS);
            return (
              <article key={coupon.code} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <span className="pill pill-orange">
                    <Tag size={13} /> {coupon.code}
                  </span>
                  <span className="pill pill-forest">Min Order: {formatINR(coupon.minOrder)}</span>
                </div>

                <h3 style={{ fontSize: '1.1rem' }}>{coupon.title}</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--bb-text-muted)' }}>{coupon.description}</p>

                {cart.length > 0 && (
                  <div
                    className={`alert-banner ${check.valid ? 'alert-success' : 'alert-info'}`}
                    style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                  >
                    {check.valid ? <CheckCircle2 size={15} /> : <Gift size={15} />}
                    <span>{check.message}</span>
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      navigator.clipboard?.writeText(coupon.code);
                      showToast(`Copied ${coupon.code}`, 'info');
                    }}
                  >
                    <Copy size={14} /> Copy Code
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleApplyAndGo(coupon.code)}
                  >
                    Apply in Cart
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Rewards History */}
        <div className="card card-pad">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>{t('rewards.rewardsHistory')}</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Date</th>
                  <th>Points</th>
                </tr>
              </thead>
              <tbody>
                {rewardEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td>{ev.title}</td>
                    <td>{formatDateShort(ev.date)}</td>
                    <td>
                      <span className="pill pill-success">+{ev.points} pts</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
