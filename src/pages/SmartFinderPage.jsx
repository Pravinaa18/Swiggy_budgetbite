import { useContext, useMemo, useState } from 'react';
import { RotateCcw, SlidersHorizontal, Utensils } from 'lucide-react';
import { FoodCard } from '../components/FoodCard';
import { FoodDetailModal } from '../components/FoodDetailModal';
import { AppContext } from '../context/AppContext';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { filterMeals } from '../services/budgetOptimizer';
import { formatINR } from '../utils/formatters';

const MEAL_TYPES = [
  { id: 'all', label: 'All Meals' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'dinner', label: 'Dinner' },
];

export function SmartFinderPage() {
  const { budget, setBudget } = useContext(AppContext);
  const { foods, categories, cuisines } = useContext(DataContext);
  const { t } = useTranslation();

  const [cuisine, setCuisine] = useState('All');
  const [diet, setDiet] = useState('all');
  const [category, setCategory] = useState('All');
  const [maxTime, setMaxTime] = useState(30);
  const [minRating, setMinRating] = useState(4.0);
  const [mealType, setMealType] = useState('all');
  const [sortBy, setSortBy] = useState('best-value');
  const [selectedFood, setSelectedFood] = useState(null);

  const results = useMemo(
    () =>
      filterMeals(foods, {
        budget,
        cuisine,
        diet,
        category,
        maxTime,
        minRating,
        mealType,
        sortBy,
        enforceBudget: true,
      }),
    [foods, budget, cuisine, diet, category, maxTime, minRating, mealType, sortBy]
  );

  const handleReset = () => {
    setBudget(150);
    setCuisine('All');
    setDiet('all');
    setCategory('All');
    setMaxTime(30);
    setMinRating(4.0);
    setMealType('all');
    setSortBy('best-value');
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">PRECISION FILTERING</span>
          <h1>{t('finder.title')}</h1>
          <p>{t('finder.subtitle')}</p>
        </div>
      </section>

      <div className="container section-block">
        <div className="filter-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SlidersHorizontal size={18} color="var(--bb-secondary)" />
              <strong style={{ fontSize: '1.05rem' }}>Meal Preferences &amp; Budget</strong>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>
              <RotateCcw size={14} /> {t('finder.resetFilters')}
            </button>
          </div>

          <div className="grid-4" style={{ marginBottom: 16 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="finder-budget">
                {t('finder.budgetLabel')}: <strong>{formatINR(budget)}</strong>
              </label>
              <input
                id="finder-budget"
                type="range"
                className="range-slider"
                min="30"
                max="300"
                step="5"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--bb-text-muted)' }}>
                <span>₹30</span>
                <span>₹150</span>
                <span>₹300</span>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="finder-cuisine">
                {t('finder.cuisine')}
              </label>
              <select
                id="finder-cuisine"
                className="select"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
              >
                {cuisines.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="finder-diet">
                {t('finder.diet')}
              </label>
              <select
                id="finder-diet"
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
              <label className="field-label" htmlFor="finder-category">
                {t('finder.category')}
              </label>
              <select
                id="finder-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="finder-time">
                {t('finder.maxTime')}: {maxTime} mins
              </label>
              <input
                id="finder-time"
                type="range"
                className="range-slider"
                min="10"
                max="40"
                step="2"
                value={maxTime}
                onChange={(e) => setMaxTime(Number(e.target.value))}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="finder-rating">
                {t('finder.minRating')}
              </label>
              <select
                id="finder-rating"
                className="select"
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
              >
                <option value={0}>Any Rating</option>
                <option value={4.0}>4.0★ +</option>
                <option value={4.5}>4.5★ +</option>
                <option value={4.7}>4.7★ +</option>
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="finder-sort">
                {t('finder.sortBy')}
              </label>
              <select
                id="finder-sort"
                className="select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="best-value">{t('finder.sortBestValue')}</option>
                <option value="lowest-price">{t('finder.sortLowestPrice')}</option>
                <option value="highest-rating">{t('finder.sortHighestRating')}</option>
                <option value="fastest">{t('finder.sortFastest')}</option>
              </select>
            </div>

            <div className="field-group">
              <span className="field-label">{t('finder.mealType')}</span>
              <div className="chip-row">
                {MEAL_TYPES.map((mt) => (
                  <button
                    key={mt.id}
                    type="button"
                    className={`chip-btn ${mealType === mt.id ? 'active' : ''}`}
                    style={{ padding: '6px 10px', fontSize: '0.76rem' }}
                    onClick={() => setMealType(mt.id)}
                  >
                    {mt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span style={{ fontSize: '0.92rem', color: 'var(--bb-text-muted)' }}>
            Found <strong>{results.length}</strong> sample meals within <strong>{formatINR(budget)}</strong>
          </span>
        </div>

        {results.length === 0 ? (
          <div className="empty-state">
            <Utensils size={36} />
            <h3>{t('finder.noResultsTitle')}</h3>
            <p>{t('finder.noResultsBody')}</p>
            <button type="button" className="btn btn-primary" onClick={handleReset}>
              {t('finder.resetFilters')}
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {results.map((food) => (
              <FoodCard key={food.id} food={food} onSelect={setSelectedFood} />
            ))}
          </div>
        )}
      </div>

      <FoodDetailModal food={selectedFood} onClose={() => setSelectedFood(null)} />
    </div>
  );
}
