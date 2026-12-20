import { useContext, useState } from 'react';
import { Clock3, Flame, Plus, Sparkles, Star, X } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { findSmartAlternatives } from '../services/budgetOptimizer';
import { createFoodFallbackSvg, formatINR } from '../utils/formatters';

export function FoodDetailModal({ food, onClose }) {
  const { foods } = useContext(DataContext);
  const { addToCart } = useContext(CartContext);
  const [imgSrc, setImgSrc] = useState(food?.image);

  if (!food) return null;

  const alternatives = findSmartAlternatives(food, foods, 2);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={food.name}>
      <div className="modal-panel">
        <div style={{ position: 'relative', height: 220, background: 'var(--bb-surface-alt)' }}>
          <img
            src={imgSrc || createFoodFallbackSvg(food.name, food.category)}
            alt={food.name}
            onError={() => setImgSrc(createFoodFallbackSvg(food.name, food.category))}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            style={{
              position: 'absolute',
              top: 14,
              right: 14,
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255,255,255,0.94)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span className="pill pill-orange">{food.restaurant}</span>
            <span className={`pill ${food.isVeg ? 'pill-success' : 'pill-danger'}`}>
              {food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            </span>
          </div>

          <div>
            <h2 style={{ fontSize: '1.45rem', marginBottom: 6 }}>{food.name}</h2>
            <p style={{ color: 'var(--bb-text-muted)', fontSize: '0.92rem' }}>{food.description}</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <span className="pill pill-forest">
              <Star size={13} fill="currentColor" /> {food.rating} Rating
            </span>
            <span className="pill pill-forest">
              <Clock3 size={13} /> {food.deliveryMins} mins est.
            </span>
            <span className="pill pill-forest">
              <Flame size={13} /> ~{food.calories} kcal
            </span>
            <span className="pill pill-forest">{food.cuisine}</span>
          </div>

          {alternatives.length > 0 && (
            <div
              style={{
                background: 'var(--bb-bg)',
                border: '1px solid var(--bb-border)',
                borderRadius: 'var(--radius-md)',
                padding: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  color: 'var(--bb-primary)',
                  marginBottom: 8,
                }}
              >
                <Sparkles size={15} color="var(--bb-secondary)" /> Lower-Cost Alternatives Available
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {alternatives.map((alt) => (
                  <div
                    key={alt.alternative.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      fontSize: '0.84rem',
                    }}
                  >
                    <div>
                      <strong>{alt.alternative.name}</strong> · {formatINR(alt.alternative.price)}{' '}
                      <span className="pill pill-success">Save {formatINR(alt.savings)}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        addToCart(alt.alternative);
                        onClose();
                      }}
                    >
                      Add Alternative
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 12,
              borderTop: '1px solid var(--bb-border)',
            }}
          >
            <div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                {formatINR(food.price)}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--bb-text-muted)' }}>
                Sample menu price (excludes demo delivery & taxes)
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                addToCart(food);
                onClose();
              }}
            >
              <Plus size={16} /> Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
