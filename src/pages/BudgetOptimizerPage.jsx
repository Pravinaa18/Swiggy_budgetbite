import { useContext, useMemo, useState } from 'react';
import { ArrowRightLeft, Info, Plus, Sparkles, TrendingDown } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { findSmartAlternatives, optimizeMealBudget } from '../services/budgetOptimizer';
import { createFoodFallbackSvg, formatINR } from '../utils/formatters';

export function BudgetOptimizerPage() {
  const { budget, setBudget } = useContext(AppContext);
  const { foods, cuisines } = useContext(DataContext);
  const { cart, addMultipleToCart, replaceCartItem } = useContext(CartContext);
  const { t } = useTranslation();

  const [diet, setDiet] = useState('all');
  const [preferredCuisine, setPreferredCuisine] = useState('All');
  const [mealType, setMealType] = useState('all');
  const [compareTargetId, setCompareTargetId] = useState('food-10'); // Butter Chicken ₹165 default comparison

  const { matches, eligibleSingles, pricierAlternative } = useMemo(
    () =>
      optimizeMealBudget(foods, {
        budget,
        diet,
        preferredCuisine,
        mealType,
        maxResults: 6,
      }),
    [foods, budget, diet, preferredCuisine, mealType]
  );

  // Pick expensive target either from cart (if any item > budget or pricey) or selected sample item
  const expensiveCartItem = useMemo(
    () => [...cart].sort((a, b) => b.price - a.price)[0] || null,
    [cart]
  );

  const selectedCompareFood = useMemo(() => {
    if (expensiveCartItem && foods.some((f) => f.id === expensiveCartItem.id)) {
      return expensiveCartItem;
    }
    return foods.find((f) => f.id === compareTargetId) || foods[0];
  }, [expensiveCartItem, foods, compareTargetId]);

  const alternatives = useMemo(
    () => findSmartAlternatives(selectedCompareFood, foods, 3),
    [selectedCompareFood, foods]
  );

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">CORE BUDGET INNOVATION</span>
          <h1>{t('optimizer.title')}</h1>
          <p>{t('optimizer.subtitle')}</p>
        </div>
      </section>

      <div className="container section-block">
        <div className="alert-banner alert-info" style={{ marginBottom: 22 }}>
          <Info size={18} style={{ flexShrink: 0 }} />
          <span>{t('optimizer.algoNotice')}</span>
        </div>

        {/* Optimizer Controls */}
        <div className="filter-panel">
          <div className="grid-4">
            <div className="field-group">
              <label className="field-label" htmlFor="opt-budget">
                Target Budget: <strong>{formatINR(budget)}</strong>
              </label>
              <input
                id="opt-budget"
                type="range"
                className="range-slider"
                min="40"
                max="350"
                step="5"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="opt-diet">
                {t('finder.diet')}
              </label>
              <select
                id="opt-diet"
                className="select"
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
              >
                <option value="all">{t('finder.all')}</option>
                <option value="veg">{t('finder.veg')}</option>
                <option value="nonveg">{t('finder.nonVeg')}</option>
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="opt-cuisine">
                {t('finder.cuisine')}
              </label>
              <select
                id="opt-cuisine"
                className="select"
                value={preferredCuisine}
                onChange={(e) => setPreferredCuisine(e.target.value)}
              >
                {cuisines.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="opt-meal">
                {t('finder.mealType')}
              </label>
              <select
                id="opt-meal"
                className="select"
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
              >
                <option value="all">All Meal Slots</option>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="snacks">Snacks</option>
                <option value="dinner">Dinner</option>
              </select>
            </div>
          </div>
        </div>

        {/* Your Smart Meal Match */}
        <div className="section-head">
          <div>
            <span className="kicker kicker-dark">COMPUTED RECOMMENDATIONS</span>
            <h2>{t('optimizer.matchSectionTitle')}</h2>
            <p>{t('optimizer.matchSectionDesc')}</p>
          </div>
          <span className="pill pill-forest">
            {eligibleSingles.length} individual dishes · {matches.length} top matches
          </span>
        </div>

        {matches.length === 0 ? (
          <div className="empty-state" style={{ marginBottom: 32 }}>
            <Sparkles size={34} />
            <h3>No meal combinations fit {formatINR(budget)} with current filters</h3>
            <p>Try increasing your budget or resetting cuisine/meal-slot filters.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setBudget(150);
                setDiet('all');
                setPreferredCuisine('All');
                setMealType('all');
              }}
            >
              Reset Optimizer Filters
            </button>
          </div>
        ) : (
          <div className="grid-3" style={{ marginBottom: 36 }}>
            {matches.map((combo, idx) => {
              const savingsVsPricier =
                pricierAlternative && pricierAlternative.price > combo.totalPrice
                  ? pricierAlternative.price - combo.totalPrice
                  : 0;

              return (
                <article key={combo.id} className={`combo-card ${idx === 0 ? 'highlighted' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className={`pill ${idx === 0 ? 'pill-orange' : 'pill-forest'}`}>
                      {idx === 0 ? 'Top Smart Match' : `Match #${idx + 1}`} · {combo.itemCount}{' '}
                      {t('optimizer.itemsCount')}
                    </span>
                    <span className="pill pill-success">
                      {t('optimizer.remainingBudget')}: {formatINR(combo.remainingBudget)}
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
                          <div style={{ fontSize: '0.74rem', color: 'var(--bb-text-muted)' }}>
                            {item.restaurant} · ★ {item.rating}
                          </div>
                        </div>
                        <strong>{formatINR(item.price)}</strong>
                      </div>
                    ))}
                  </div>

                  <div style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)' }}>
                    <strong style={{ color: 'var(--bb-primary)' }}>{t('optimizer.whyRecommended')}: </strong>
                    {combo.reason}
                  </div>

                  {savingsVsPricier > 0 && (
                    <div
                      style={{
                        background: 'var(--bb-success-soft)',
                        color: '#1C5B35',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                      }}
                    >
                      Costs {formatINR(savingsVsPricier)} less than {pricierAlternative.name} (
                      {formatINR(pricierAlternative.price)}).
                    </div>
                  )}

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
                      <div style={{ fontSize: '0.74rem', color: 'var(--bb-text-muted)' }}>Total Item Price</div>
                      <strong style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)' }}>
                        {formatINR(combo.totalPrice)}
                      </strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => addMultipleToCart(combo.items, 'Smart Meal Match')}
                    >
                      <Plus size={15} /> {t('optimizer.addComboToCart')}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Smart Alternative Recommendations */}
        <div className="card card-pad">
          <div className="section-head" style={{ marginBottom: 14 }}>
            <div>
              <span className="kicker kicker-dark">PRICE COMPARISON &amp; SWAPS</span>
              <h2>{t('optimizer.altTitle')}</h2>
              <p>{t('optimizer.altDesc')}</p>
            </div>

            {!expensiveCartItem && (
              <div className="field-group" style={{ minWidth: 260 }}>
                <label className="field-label" htmlFor="compare-food">
                  Inspect alternatives for dish:
                </label>
                <select
                  id="compare-food"
                  className="select"
                  value={selectedCompareFood?.id || ''}
                  onChange={(e) => setCompareTargetId(e.target.value)}
                >
                  {[...foods]
                    .sort((a, b) => b.price - a.price)
                    .map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({formatINR(f.price)})
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>

          {selectedCompareFood && (
            <div className="alert-banner alert-warning" style={{ marginBottom: 16 }}>
              <TrendingDown size={18} style={{ flexShrink: 0 }} />
              <span>
                Comparing against{' '}
                <strong>
                  {selectedCompareFood.name} ({formatINR(selectedCompareFood.price)})
                </strong>
                {expensiveCartItem ? ' from your current cart' : ' from sample menu'}.
              </span>
            </div>
          )}

          {alternatives.length === 0 ? (
            <p style={{ color: 'var(--bb-text-muted)', fontSize: '0.9rem' }}>
              This dish is already among the lowest-priced options in the sample catalog!
            </p>
          ) : (
            <div className="grid-3">
              {alternatives.map((alt) => (
                <div
                  key={alt.alternative.id}
                  style={{
                    background: 'var(--bb-bg)',
                    border: '1px solid var(--bb-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="pill pill-success">Save {formatINR(alt.savings)}</span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--bb-text-muted)' }}>
                      ★ {alt.alternative.rating}
                    </span>
                  </div>
                  <strong style={{ fontSize: '1.02rem' }}>{alt.alternative.name}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--bb-text-muted)' }}>
                    {alt.alternative.restaurant} · {formatINR(alt.alternative.price)} vs{' '}
                    <del>{formatINR(alt.original.price)}</del>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--bb-text)' }}>{alt.explanation}</p>

                  {expensiveCartItem ? (
                    <button
                      type="button"
                      className="btn btn-forest btn-sm"
                      style={{ marginTop: 'auto' }}
                      onClick={() =>
                        replaceCartItem(alt.original.id, alt.alternative, alt.savings)
                      }
                    >
                      <ArrowRightLeft size={14} /> {t('optimizer.swapButton')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ marginTop: 'auto' }}
                      onClick={() => addMultipleToCart([alt.alternative], alt.alternative.name)}
                    >
                      <Plus size={14} /> Add Affordable Pick
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
