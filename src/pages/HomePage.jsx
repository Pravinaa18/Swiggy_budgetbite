import { useContext, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  PiggyBank,
  Receipt,
  SlidersHorizontal,
  Sparkles,
  Store,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import { BudgetChallengeWidget } from '../components/BudgetChallengeWidget';
import { FoodCard } from '../components/FoodCard';
import { FoodDetailModal } from '../components/FoodDetailModal';
import { StatCard } from '../components/StatCard';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { computeSpendingAnalytics } from '../services/analyticsService';
import { filterMeals, optimizeMealBudget } from '../services/budgetOptimizer';
import { createFoodFallbackSvg, formatDateShort, formatINR } from '../utils/formatters';

export function HomePage() {
  const { user, budget, setBudget } = useContext(AppContext);
  const { foods, restaurants, orders, favouriteRestaurants, toggleFavouriteRestaurant } =
    useContext(DataContext);
  const { addMultipleToCart } = useContext(CartContext);
  const { t } = useTranslation();

  const [selectedFood, setSelectedFood] = useState(null);
  const [heroImgError, setHeroImgError] = useState(false);

  const analytics = useMemo(
    () => computeSpendingAnalytics({ orders, dailyBudget: budget, timeframe: 'week' }),
    [orders, budget]
  );

  const matchingMeals = useMemo(
    () => filterMeals(foods, { budget, sortBy: 'best-value', enforceBudget: true }),
    [foods, budget]
  );

  const optimizerResult = useMemo(
    () =>
      optimizeMealBudget(foods, {
        budget,
        diet: user?.dietaryPref || 'all',
        maxResults: 3,
      }),
    [foods, budget, user?.dietaryPref]
  );

  const spotlightCombo = optimizerResult.matches[0];
  const favRestaurantList = restaurants.filter((r) => favouriteRestaurants.includes(r.id));

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-banner">
        <div className="hero-bg-photo" />
        <div className="container hero-grid">
          <div>
            <span className="kicker">
              <Sparkles size={14} /> {t('hero.eyebrow')}
            </span>
            <h1 className="hero-title">
              {t('hero.titleStart')} <br />
              <span>{t('hero.titleHighlight')}</span>
            </h1>
            <p className="hero-subtitle">{t('hero.subtitle')}</p>

            <div className="hero-cta-row">
              <Link to="/smart-finder" className="btn btn-primary">
                {t('hero.ctaFinder')} <ArrowRight size={17} />
              </Link>
              <Link
                to="/optimizer"
                className="btn btn-outline"
                style={{ background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.3)' }}
              >
                <Sparkles size={16} /> {t('hero.ctaOptimizer')}
              </Link>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>{foods.length}+</strong>
                <span>{t('hero.metricMeals')}</span>
              </div>
              <div className="hero-metric">
                <strong>100%</strong>
                <span>{t('hero.metricTransparent')}</span>
              </div>
              <div className="hero-metric">
                <strong>Local</strong>
                <span>{t('hero.metricRuleEngine')}</span>
              </div>
            </div>
          </div>

          <div className="hero-spotlight-card">
            <div className="hero-photo-frame">
              <img
                src={
                  heroImgError
                    ? createFoodFallbackSvg('Campus Smart Combo', 'South Indian')
                    : 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80'
                }
                alt="Sample campus meal platter"
                onError={() => setHeroImgError(true)}
              />
              <span className="hero-photo-badge">
                <Sparkles size={13} color="#FF9F7A" /> {t('hero.spotlightBadge')}
              </span>
            </div>

            {spotlightCombo ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.96rem' }}>
                    {spotlightCombo.items.map((i) => i.name).join(' + ')}
                  </strong>
                  <span className="pill pill-success">{formatINR(spotlightCombo.totalPrice)}</span>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)' }}>
                  {spotlightCombo.reason}
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-forest btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => addMultipleToCart(spotlightCombo.items, 'Smart Match Combo')}
                  >
                    Add Match to Cart
                  </button>
                  <Link to="/optimizer" className="btn btn-outline btn-sm">
                    Compare
                  </Link>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '0.88rem', color: 'var(--bb-text-muted)' }}>
                Adjust your budget slider below to compute your best campus meal match.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Budget Quick Control Strip */}
      <div className="container">
        <section className="budget-control-bar" aria-label="Quick Budget Control">
          <div>
            <span className="kicker kicker-dark" style={{ marginBottom: 4 }}>
              {t('dashboard.greeting')}, {user ? user.name : t('dashboard.guestName')}
            </span>
            <h2 style={{ fontSize: '1.25rem' }}>{t('dashboard.quickFinderTitle')}</h2>
            <p style={{ fontSize: '0.83rem', color: 'var(--bb-text-muted)', marginTop: 4 }}>
              {t('dashboard.quickFinderSub')}
            </p>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--bb-text-muted)' }}>
                {t('dashboard.todayBudget')}
              </span>
              <strong style={{ fontSize: '1.65rem', fontFamily: 'var(--font-display)', color: 'var(--bb-secondary-hover)' }}>
                {formatINR(budget)}
              </strong>
            </div>
            <input
              type="range"
              className="range-slider"
              min="40"
              max="350"
              step="5"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              aria-label="Daily food budget slider"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--bb-text-muted)', marginTop: 4 }}>
              <span>₹40</span>
              <span>₹150</span>
              <span>₹350</span>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bb-primary-soft)',
              borderRadius: 'var(--radius-md)',
              padding: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="stat-icon green">
                <TrendingDown size={20} />
              </span>
              <div>
                <strong style={{ fontSize: '1rem', display: 'block' }}>
                  {matchingMeals.length} {t('dashboard.optionsFit')}
                </strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--bb-text-muted)' }}>
                  {optimizerResult.matches.length} smart combos computed
                </span>
              </div>
            </div>
            <Link to="/smart-finder" className="btn btn-forest btn-sm">
              <SlidersHorizontal size={14} /> Filter
            </Link>
          </div>
        </section>
      </div>

      {/* Main Dashboard Metrics */}
      <section className="section-block">
        <div className="container">
          <div className="grid-4" style={{ marginBottom: 24 }}>
            <StatCard
              title={t('dashboard.todayBudget')}
              value={formatINR(budget)}
              subtitle={`${t('dashboard.remaining')}: ${formatINR(Math.max(0, budget - analytics.dailySpend))}`}
              icon={Wallet}
              variant="forest"
            />
            <StatCard
              title={t('dashboard.dailyProgress')}
              value={`${analytics.budgetUsagePct}%`}
              subtitle={`${t('dashboard.spentToday')}: ${formatINR(analytics.dailySpend)}`}
              icon={TrendingDown}
              variant="orange"
            />
            <StatCard
              title={t('dashboard.weeklySavings')}
              value={formatINR(analytics.weeklySavings)}
              subtitle="From coupons & smart swaps"
              icon={PiggyBank}
              variant="green"
            />
            <StatCard
              title={t('dashboard.recentOrders')}
              value={orders.length}
              subtitle="Persisted demo order log"
              icon={Receipt}
              variant="forest"
            />
          </div>

          <div className="grid-2">
            <BudgetChallengeWidget />

            <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="kicker kicker-dark" style={{ marginBottom: 4 }}>
                    QUICK ACCESS
                  </span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Campus Optimization Tools</h3>
                </div>
              </div>
              <div className="grid-2" style={{ gap: 10 }}>
                <Link to="/smart-finder" className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                  <SlidersHorizontal size={16} color="var(--bb-secondary)" /> {t('nav.smartFinder')}
                </Link>
                <Link to="/optimizer" className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                  <Sparkles size={16} color="var(--bb-secondary)" /> {t('nav.optimizer')}
                </Link>
                <Link to="/combo-builder" className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                  <TrendingDown size={16} color="var(--bb-primary)" /> {t('nav.comboBuilder')}
                </Link>
                <Link to="/group-order" className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                  <Store size={16} color="var(--bb-primary)" /> {t('nav.groupOrder')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Meals Within Budget */}
      <section className="section-block" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker kicker-dark">LIVE BUDGET MATCHES</span>
              <h2>{t('dashboard.recommendedMeals')}</h2>
              <p>Sample campus meals priced at or under {formatINR(budget)}.</p>
            </div>
            <Link to="/discover" className="btn btn-outline btn-sm">
              {t('dashboard.viewAll')} <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid-3">
            {matchingMeals.slice(0, 6).map((food) => (
              <FoodCard key={food.id} food={food} onSelect={setSelectedFood} />
            ))}
          </div>
        </div>
      </section>

      {/* Affordable Combinations */}
      <section className="section-block" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker kicker-dark">ALGORITHMIC PAIRINGS</span>
              <h2>{t('dashboard.affordableCombos')}</h2>
              <p>Calculated dynamically from our sample menu within {formatINR(budget)}.</p>
            </div>
            <Link to="/optimizer" className="btn btn-forest btn-sm">
              Open Optimizer <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid-3">
            {optimizerResult.matches.map((combo, index) => (
              <div key={combo.id} className={`combo-card ${index === 0 ? 'highlighted' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pill pill-orange">
                    {combo.itemCount} {t('optimizer.itemsCount')}
                  </span>
                  <span className="pill pill-success">
                    {formatINR(combo.remainingBudget)} left
                  </span>
                </div>

                <div className="combo-items-list">
                  {combo.items.map((item) => (
                    <div key={item.id} className="combo-mini-item">
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = createFoodFallbackSvg(item.name, item.category);
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{item.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--bb-text-muted)' }}>
                          {item.restaurant}
                        </div>
                      </div>
                      <strong>{formatINR(item.price)}</strong>
                    </div>
                  ))}
                </div>

                <p style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)' }}>{combo.reason}</p>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: 12,
                    borderTop: '1px solid var(--bb-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--bb-text-muted)' }}>Combo Total</div>
                    <strong style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)' }}>
                      {formatINR(combo.totalPrice)}
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => addMultipleToCart(combo.items, 'Recommended Combo')}
                  >
                    Add Combo
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Favourite Restaurants & Recent Demo Orders */}
      <section className="section-block" style={{ paddingTop: 10 }}>
        <div className="container grid-2">
          <div className="card card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: '1.15rem' }}>{t('dashboard.favRestaurants')}</h3>
              <Link to="/discover" className="btn btn-ghost btn-sm">
                Explore
              </Link>
            </div>

            {favRestaurantList.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--bb-text-muted)' }}>
                No favourite restaurants pinned yet. Visit Discover Food to heart your go-to spots.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {favRestaurantList.map((rest) => (
                  <div
                    key={rest.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bb-bg)',
                      border: '1px solid var(--bb-border)',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '0.94rem' }}>{rest.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--bb-text-muted)' }}>
                        {rest.cuisine} · {rest.area} · ★ {rest.rating} · ~{rest.avgDeliveryMins} mins
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => toggleFavouriteRestaurant(rest.id)}
                      aria-label={`Unfavourite ${rest.name}`}
                    >
                      <Heart size={16} color="#E04141" fill="#E04141" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: '1.15rem' }}>{t('dashboard.recentOrders')}</h3>
              <Link to="/orders" className="btn btn-ghost btn-sm">
                {t('dashboard.viewAll')}
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {orders.slice(0, 3).map((ord) => (
                <div
                  key={ord.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bb-bg)',
                    border: '1px solid var(--bb-border)',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>
                      #{ord.id} · {ord.items.map((i) => i.name).join(', ')}
                    </strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--bb-text-muted)' }}>
                      {formatDateShort(ord.createdAt)} · {ord.status}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ fontSize: '1rem' }}>{formatINR(ord.breakdown?.finalTotal)}</strong>
                    <div style={{ fontSize: '0.72rem', color: 'var(--bb-success)' }}>
                      Saved {formatINR((ord.breakdown?.discount || 0) + (ord.alternativeSavings || 0))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FoodDetailModal food={selectedFood} onClose={() => setSelectedFood(null)} />
    </div>
  );
}
