import { useContext, useMemo, useState } from 'react';
import { Minus, Plus, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { buildPresetCombo } from '../services/budgetOptimizer';
import { createFoodFallbackSvg, formatINR } from '../utils/formatters';

export function ComboBuilderPage() {
  const { budget } = useContext(AppContext);
  const { foods } = useContext(DataContext);
  const { addMultipleToCart } = useContext(CartContext);
  const { t } = useTranslation();

  const [maxBudget, setMaxBudget] = useState(budget || 150);
  const [diet, setDiet] = useState('all');
  const [mode, setMode] = useState('best-value');
  const [comboItems, setComboItems] = useState(() =>
    buildPresetCombo(foods, 'best-value', budget || 150, 'all')
  );

  const runningTotal = useMemo(
    () => comboItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [comboItems]
  );

  const remaining = maxBudget - runningTotal;
  const overBudget = remaining < 0;

  const applyPreset = (newMode) => {
    setMode(newMode);
    if (newMode !== 'custom') {
      setComboItems(buildPresetCombo(foods, newMode, maxBudget, diet));
    }
  };

  const addComboItem = (food) => {
    setMode('custom');
    setComboItems((prev) => {
      const existing = prev.find((i) => i.id === food.id);
      if (existing) {
        return prev.map((i) => (i.id === food.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...food, quantity: 1 }];
    });
  };

  const changeQty = (foodId, delta) => {
    setMode('custom');
    setComboItems((prev) =>
      prev
        .map((i) => (i.id === foodId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (foodId) => {
    setMode('custom');
    setComboItems((prev) => prev.filter((i) => i.id !== foodId));
  };

  // Automatic suggestions for items that fit inside remaining balance
  const suggestedAddons = useMemo(() => {
    if (remaining <= 0) return [];
    const currentIds = new Set(comboItems.map((c) => c.id));
    return foods
      .filter((f) => f.price <= remaining && !currentIds.has(f.id))
      .filter((f) => (diet === 'veg' ? f.isVeg : diet === 'nonveg' ? !f.isVeg : true))
      .sort((a, b) => b.rating - a.rating || a.price - b.price)
      .slice(0, 4);
  }, [foods, remaining, comboItems, diet]);

  const filteredCatalog = useMemo(
    () =>
      foods.filter((f) => (diet === 'veg' ? f.isVeg : diet === 'nonveg' ? !f.isVeg : true)),
    [foods, diet]
  );

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">INTERACTIVE MEAL WORKSPACE</span>
          <h1>{t('combo.title')}</h1>
          <p>{t('combo.subtitle')}</p>
        </div>
      </section>

      <div className="container section-block">
        {/* Mode & Budget Controls */}
        <div className="filter-panel">
          <div className="grid-3" style={{ alignItems: 'end', marginBottom: 16 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="combo-budget">
                Max Combo Budget: <strong>{formatINR(maxBudget)}</strong>
              </label>
              <input
                id="combo-budget"
                type="range"
                className="range-slider"
                min="60"
                max="400"
                step="10"
                value={maxBudget}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMaxBudget(val);
                  if (mode !== 'custom') {
                    setComboItems(buildPresetCombo(foods, mode, val, diet));
                  }
                }}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="combo-diet">
                Dietary Filter
              </label>
              <select
                id="combo-diet"
                className="select"
                value={diet}
                onChange={(e) => {
                  const nextDiet = e.target.value;
                  setDiet(nextDiet);
                  if (mode !== 'custom') {
                    setComboItems(buildPresetCombo(foods, mode, maxBudget, nextDiet));
                  }
                }}
              >
                <option value="all">All (Veg &amp; Non-Veg)</option>
                <option value="veg">Vegetarian Only</option>
                <option value="nonveg">Non-Vegetarian</option>
              </select>
            </div>

            <div className="field-group">
              <span className="field-label">Combo Mode</span>
              <div className="chip-row">
                {[
                  { id: 'best-value', label: t('combo.modeBestValue') },
                  { id: 'lowest-cost', label: t('combo.modeLowestCost') },
                  { id: 'most-items', label: t('combo.modeMostItems') },
                  { id: 'custom', label: t('combo.modeCustom') },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`chip-btn ${mode === m.id ? 'active' : ''}`}
                    style={{ fontSize: '0.76rem', padding: '6px 11px' }}
                    onClick={() => applyPreset(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="split-layout">
          {/* Catalog Picker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card card-pad">
              <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Pick Dishes to Add</h2>
              <div className="grid-2" style={{ gap: 12 }}>
                {filteredCatalog.map((food) => {
                  const canAffordNow = food.price <= remaining;
                  return (
                    <div
                      key={food.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: 10,
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--bb-border)',
                        background: 'var(--bb-bg)',
                      }}
                    >
                      <img
                        src={food.image}
                        alt={food.name}
                        onError={(e) => {
                          e.currentTarget.src = createFoodFallbackSvg(food.name, food.category);
                        }}
                        style={{ width: 54, height: 54, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{food.name}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--bb-text-muted)' }}>
                          {food.restaurant} · <strong>{formatINR(food.price)}</strong>
                        </div>
                        <span className={`pill ${canAffordNow ? 'pill-success' : 'pill-warning'}`} style={{ marginTop: 4 }}>
                          {canAffordNow ? 'Fits balance' : 'Exceeds balance'}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => addComboItem(food)}
                        aria-label={`Add ${food.name} to combo`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Combo Workspace */}
          <aside className="sticky-aside" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h2 style={{ fontSize: '1.2rem' }}>Your Combo Tray</h2>
                {comboItems.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setMode('custom');
                      setComboItems([]);
                    }}
                  >
                    <Trash2 size={14} /> {t('combo.clearCombo')}
                  </button>
                )}
              </div>

              {comboItems.length === 0 ? (
                <div className="empty-state" style={{ padding: 28 }}>
                  <Sparkles size={26} />
                  <p>Select items on the left or pick an algorithmic preset above.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                  {comboItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: 10,
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bb-bg)',
                        border: '1px solid var(--bb-border)',
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{item.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--bb-text-muted)' }}>
                          {formatINR(item.price)} each
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 28, height: 28 }}
                          onClick={() => changeQty(item.id, -1)}
                          aria-label={`Decrease ${item.name}`}
                        >
                          <Minus size={13} />
                        </button>
                        <strong style={{ minWidth: 18, textAlign: 'center', fontSize: '0.88rem' }}>
                          {item.quantity}
                        </strong>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 28, height: 28 }}
                          onClick={() => changeQty(item.id, 1)}
                          aria-label={`Increase ${item.name}`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <strong style={{ minWidth: 46, textAlign: 'right' }}>
                        {formatINR(item.price * item.quantity)}
                      </strong>

                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: 4 }}
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={14} color="var(--bb-danger)" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="cost-row">
                <span>{t('combo.runningTotal')}</span>
                <strong>{formatINR(runningTotal)}</strong>
              </div>
              <div className="cost-row">
                <span>{t('combo.remainingBalance')}</span>
                <strong style={{ color: overBudget ? 'var(--bb-danger)' : 'var(--bb-success)' }}>
                  {overBudget ? `-${formatINR(Math.abs(remaining))} over` : formatINR(remaining)}
                </strong>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 14 }}
                disabled={comboItems.length === 0}
                onClick={() => addMultipleToCart(comboItems, 'Custom Combo')}
              >
                <ShoppingBag size={17} /> {t('combo.loadToCart')}
              </button>
            </div>

            {/* Auto-suggested Add-ons */}
            <div className="card card-pad">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <Sparkles size={16} color="var(--bb-secondary)" />
                <strong style={{ fontSize: '0.94rem' }}>{t('combo.suggestionsTitle')}</strong>
              </div>
              {suggestedAddons.length === 0 ? (
                <p style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)' }}>
                  {remaining <= 0
                    ? 'Your combo has reached or exceeded the budget limit.'
                    : 'No smaller items fit the remaining balance.'}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {suggestedAddons.map((addon) => (
                    <div
                      key={addon.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.84rem',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bb-primary-soft)',
                      }}
                    >
                      <div>
                        <strong>{addon.name}</strong> · {formatINR(addon.price)}
                      </div>
                      <button
                        type="button"
                        className="btn btn-forest btn-sm"
                        onClick={() => addComboItem(addon)}
                      >
                        <Plus size={13} /> Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
