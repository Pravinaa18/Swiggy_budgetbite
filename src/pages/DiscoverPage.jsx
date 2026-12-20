import { useContext, useMemo, useState } from 'react';
import { Heart, RotateCcw, Search, Star, Utensils } from 'lucide-react';
import { FoodCard } from '../components/FoodCard';
import { FoodDetailModal } from '../components/FoodDetailModal';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { filterMeals } from '../services/budgetOptimizer';

export function DiscoverPage() {
  const { foods, restaurants, categories, cuisines, favouriteRestaurants, toggleFavouriteRestaurant } =
    useContext(DataContext);
  const { t } = useTranslation();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cuisine, setCuisine] = useState('All');
  const [diet, setDiet] = useState('all');
  const [maxPrice, setMaxPrice] = useState(200);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('best-value');
  const [selectedFood, setSelectedFood] = useState(null);

  const filtered = useMemo(
    () =>
      filterMeals(foods, {
        budget: maxPrice,
        category,
        cuisine,
        diet,
        minRating,
        search,
        sortBy,
        enforceBudget: true,
      }),
    [foods, maxPrice, category, cuisine, diet, minRating, search, sortBy]
  );

  const resetAll = () => {
    setSearch('');
    setCategory('All');
    setCuisine('All');
    setDiet('all');
    setMaxPrice(200);
    setMinRating(0);
    setSortBy('best-value');
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">CAMPUS FOOD EXPLORATION</span>
          <h1>{t('nav.discover')}</h1>
          <p>
            Browse sample dishes across South Indian, North Indian, Chinese, Healthy bowls, Snacks,
            and Beverages. Pin favourite campus kitchens for fast access.
          </p>
        </div>
      </section>

      <div className="container section-block">
        {/* Restaurant Strip */}
        <div style={{ marginBottom: 28 }}>
          <div className="section-head" style={{ marginBottom: 12 }}>
            <h2 style={{ fontSize: '1.25rem' }}>Sample Campus Restaurants</h2>
            <span style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)' }}>
              Click heart to pin favourites · Click name to filter
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
              gap: 12,
            }}
          >
            {restaurants.map((rest) => {
              const isFav = favouriteRestaurants.includes(rest.id);
              return (
                <div
                  key={rest.id}
                  className="card"
                  style={{
                    padding: 14,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSearch(rest.name)}
                    style={{
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      flex: 1,
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--bb-primary)' }}>
                      {rest.name}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--bb-text-muted)', marginTop: 2 }}>
                      {rest.cuisine} · {rest.area}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 6, fontSize: '0.74rem' }}>
                      <span className="rating-chip">
                        <Star size={11} fill="currentColor" /> {rest.rating}
                      </span>
                      <span>~{rest.avgDeliveryMins} mins</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => toggleFavouriteRestaurant(rest.id)}
                    aria-label={`Favourite ${rest.name}`}
                  >
                    <Heart
                      size={16}
                      color={isFav ? '#E04141' : 'var(--bb-text-muted)'}
                      fill={isFav ? '#E04141' : 'none'}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="filter-panel">
          <div className="grid-4" style={{ marginBottom: 14 }}>
            <div className="field-group" style={{ gridColumn: 'span 2' }}>
              <label className="field-label" htmlFor="discover-search">
                Search Dish, Restaurant, or Cuisine
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--bb-text-muted)' }}
                />
                <input
                  id="discover-search"
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder="e.g. Dosa, Madras Campus Kitchen, Chinese..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="discover-cuisine">
                {t('finder.cuisine')}
              </label>
              <select
                id="discover-cuisine"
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
              <label className="field-label" htmlFor="discover-sort">
                {t('finder.sortBy')}
              </label>
              <select
                id="discover-sort"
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
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 18,
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 12,
              borderTop: '1px solid var(--bb-border)',
            }}
          >
            <div className="chip-row">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <select
                className="select"
                style={{ width: 'auto' }}
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                aria-label="Dietary preference"
              >
                <option value="all">{t('finder.all')} Diet</option>
                <option value="veg">{t('finder.veg')}</option>
                <option value="nonveg">{t('finder.nonVeg')}</option>
              </select>

              <select
                className="select"
                style={{ width: 'auto' }}
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                aria-label="Minimum rating"
              >
                <option value={0}>Any Rating</option>
                <option value={4.5}>4.5★ &amp; above</option>
                <option value={4.7}>4.7★ &amp; above</option>
              </select>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 180 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Max ₹{maxPrice}</span>
                <input
                  type="range"
                  className="range-slider"
                  min="30"
                  max="200"
                  step="10"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  aria-label="Maximum price filter"
                />
              </div>

              <button type="button" className="btn btn-ghost btn-sm" onClick={resetAll}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 14, fontSize: '0.88rem', color: 'var(--bb-text-muted)' }}>
          Showing <strong>{filtered.length}</strong> sample dishes
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <Utensils size={36} />
            <h3>{t('finder.noResultsTitle')}</h3>
            <p>{t('finder.noResultsBody')}</p>
            <button type="button" className="btn btn-forest" onClick={resetAll}>
              {t('finder.resetFilters')}
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {filtered.map((food) => (
              <FoodCard key={food.id} food={food} onSelect={setSelectedFood} />
            ))}
          </div>
        )}
      </div>

      <FoodDetailModal food={selectedFood} onClose={() => setSelectedFood(null)} />
    </div>
  );
}
