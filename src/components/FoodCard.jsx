import { useContext, useState } from 'react';
import { Clock3, Heart, Plus, Check, Star } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { createFoodFallbackSvg, formatINR } from '../utils/formatters';

export function FoodCard({ food, onSelect, showBudgetFit = true }) {
  const { budget } = useContext(AppContext);
  const { addToCart, cart } = useContext(CartContext);
  const { favouriteFoods, toggleFavouriteFood } = useContext(DataContext);
  const { t } = useTranslation();
  const [imgSrc, setImgSrc] = useState(food.image);

  const isFav = favouriteFoods.includes(food.id);
  const inCart = cart.find((c) => c.id === food.id);
  const fitsBudget = food.price <= Number(budget);

  return (
    <article className="food-card">
      <div className="food-card-media">
        <img
          src={imgSrc || createFoodFallbackSvg(food.name, food.category)}
          alt={food.name}
          loading="lazy"
          onError={() => setImgSrc(createFoodFallbackSvg(food.name, food.category))}
          onClick={() => onSelect?.(food)}
          style={{ cursor: onSelect ? 'pointer' : 'default' }}
        />
        <div className="food-card-badges">
          {food.tag && <span className="food-tag-badge">{food.tag}</span>}
          {showBudgetFit && (
            <span className={`pill ${fitsBudget ? 'pill-success' : 'pill-warning'}`}>
              {fitsBudget ? t('finder.withinBudget') : t('finder.overBudget')}
            </span>
          )}
        </div>
        <button
          type="button"
          className={`fav-btn ${isFav ? 'active' : ''}`}
          onClick={() => toggleFavouriteFood(food.id)}
          aria-label={`Toggle favourite for ${food.name}`}
        >
          <Heart size={17} fill={isFav ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="food-card-body">
        <div className="food-card-rest">
          <span>{food.restaurant}</span>
          <span
            className={`veg-dot ${food.isVeg ? '' : 'nonveg'}`}
            title={food.isVeg ? t('finder.veg') : t('finder.nonVeg')}
            aria-label={food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
          />
        </div>

        <h3 className="food-card-title" onClick={() => onSelect?.(food)}>
          {food.name}
        </h3>

        <div className="food-card-meta">
          <span className="rating-chip">
            <Star size={12} fill="currentColor" /> {food.rating}
          </span>
          <span>
            <Clock3 size={13} /> {food.deliveryMins} {t('common.mins')}
          </span>
          <span>{food.category}</span>
        </div>

        <div className="food-card-footer">
          <div>
            <div className="food-price">{formatINR(food.price)}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--bb-text-muted)' }}>
              {t('common.samplePrice')}
            </div>
          </div>

          <button
            type="button"
            className={`btn btn-sm ${inCart ? 'btn-forest' : 'btn-primary'}`}
            onClick={() => addToCart(food)}
          >
            {inCart ? <Check size={15} /> : <Plus size={15} />}
            {inCart ? `${t('finder.added')} (${inCart.quantity})` : t('finder.addToCart')}
          </button>
        </div>
      </div>
    </article>
  );
}
