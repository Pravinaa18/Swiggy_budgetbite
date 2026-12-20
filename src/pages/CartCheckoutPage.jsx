import { useContext, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { TrueCostBreakdown } from '../components/TrueCostBreakdown';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { DEMO_COUPONS } from '../data/mockData';
import { useTranslation } from '../hooks/useTranslation';
import { findSmartAlternatives } from '../services/budgetOptimizer';
import { createFoodFallbackSvg, formatINR } from '../utils/formatters';

export function CartCheckoutPage() {
  const { addresses, budget, showToast } = useContext(AppContext);
  const { foods, recordDemoOrder } = useContext(DataContext);
  const {
    cart,
    couponCode,
    setCouponCode,
    costSummary,
    trackedSwapSavings,
    updateQuantity,
    removeFromCart,
    replaceCartItem,
    clearCart,
  } = useContext(CartContext);
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState(couponCode || '');
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || '');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  // Suggest smart alternative for the priciest item in cart
  const priciestCartItem = useMemo(
    () => [...cart].sort((a, b) => b.price - a.price)[0] || null,
    [cart]
  );

  const smartAlt = useMemo(() => {
    if (!priciestCartItem) return null;
    return findSmartAlternatives(priciestCartItem, foods, 1)[0] || null;
  }, [priciestCartItem, foods]);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponCode(couponInput.trim().toUpperCase());
  };

  const handleConfirmDemoOrder = () => {
    if (cart.length === 0) return;
    const order = recordDemoOrder({
      items: cart,
      breakdown: {
        subtotal: costSummary.subtotal,
        deliveryFee: costSummary.deliveryFee,
        platformFee: costSummary.platformFee,
        taxes: costSummary.taxes,
        discount: costSummary.totalDiscount,
        finalTotal: costSummary.finalPayable,
      },
      couponCode: costSummary.couponValidation.valid ? couponCode : '',
      address: selectedAddress || { label: 'Campus Demo Drop Point', detail: 'Sample Address' },
      budgetAtOrder: budget,
      alternativeSavings: trackedSwapSavings,
    });
    clearCart();
    showToast(`Demo Order #${order.id} placed!`, 'success');
    navigate(`/order-success/${order.id}`, { state: { order } });
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">TRUE COST TRANSPARENCY</span>
          <h1>{t('cart.title')}</h1>
          <p>{t('cart.subtitle')}</p>
        </div>
      </section>

      <div className="container section-block">
        {cart.length === 0 ? (
          <div className="empty-state">
            <ShoppingBag size={40} />
            <h2>{t('cart.emptyTitle')}</h2>
            <p>{t('cart.emptyBody')}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to="/discover" className="btn btn-primary">
                {t('nav.discover')}
              </Link>
              <Link to="/optimizer" className="btn btn-forest">
                {t('nav.optimizer')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="split-layout">
            {/* Cart Items & Coupon + Address */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="card card-pad">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 14,
                  }}
                >
                  <h2 style={{ fontSize: '1.2rem' }}>
                    Basket Items ({costSummary.totalItems})
                  </h2>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setConfirmClearOpen(true)}
                  >
                    <Trash2 size={14} /> {t('cart.clearCart')}
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: 12,
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bb-bg)',
                        border: '1px solid var(--bb-border)',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '1 1 200px' }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.src = createFoodFallbackSvg(item.name, item.category);
                          }}
                          style={{ width: 56, height: 56, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div>
                          <strong style={{ fontSize: '0.96rem' }}>{item.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--bb-text-muted)' }}>
                            {item.restaurant} · {formatINR(item.price)} each
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 30, height: 30 }}
                          onClick={() => updateQuantity(item.id, -1)}
                          aria-label={`Decrease ${item.name}`}
                        >
                          <Minus size={14} />
                        </button>
                        <strong style={{ minWidth: 22, textAlign: 'center' }}>{item.quantity}</strong>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 30, height: 30 }}
                          onClick={() => updateQuantity(item.id, 1)}
                          aria-label={`Increase ${item.name}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <strong style={{ fontSize: '1.02rem', minWidth: 56, textAlign: 'right' }}>
                          {formatINR(item.price * item.quantity)}
                        </strong>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={15} color="var(--bb-danger)" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Smart Alternative Swap Prompt */}
              {smartAlt && (
                <div className="card card-pad" style={{ borderColor: 'var(--bb-secondary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <span className="pill pill-orange" style={{ marginBottom: 6 }}>
                        Smart Swap Suggestion · Save {formatINR(smartAlt.savings)}
                      </span>
                      <p style={{ fontSize: '0.88rem' }}>{smartAlt.explanation}</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-forest btn-sm"
                      onClick={() =>
                        replaceCartItem(smartAlt.original.id, smartAlt.alternative, smartAlt.savings)
                      }
                    >
                      <ArrowRightLeft size={14} /> Swap to {smartAlt.alternative.name}
                    </button>
                  </div>
                </div>
              )}

              {/* Coupon Validation */}
              <div className="card card-pad">
                <h3 style={{ fontSize: '1.08rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Tag size={17} color="var(--bb-secondary)" /> Demo Coupons
                </h3>
                <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                  <input
                    className="input"
                    placeholder={t('cart.couponPlaceholder')}
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-forest">
                    {t('cart.applyCoupon')}
                  </button>
                </form>

                {couponCode && (
                  <div
                    className={`alert-banner ${
                      costSummary.couponValidation.valid ? 'alert-success' : 'alert-warning'
                    }`}
                    style={{ marginBottom: 10, padding: '10px 12px', fontSize: '0.84rem' }}
                  >
                    {costSummary.couponValidation.valid ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <AlertCircle size={16} />
                    )}
                    <span>{costSummary.couponValidation.message}</span>
                  </div>
                )}

                <div className="chip-row">
                  {DEMO_COUPONS.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      className={`chip-btn ${couponCode === c.code ? 'active' : ''}`}
                      onClick={() => {
                        setCouponInput(c.code);
                        setCouponCode(c.code);
                      }}
                    >
                      {c.code} (Min ₹{c.minOrder})
                    </button>
                  ))}
                </div>
              </div>

              {/* Address Selection */}
              <div className="card card-pad">
                <h3 style={{ fontSize: '1.08rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={17} color="var(--bb-primary)" /> {t('cart.selectAddress')}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        padding: 12,
                        borderRadius: 'var(--radius-md)',
                        border:
                          selectedAddress?.id === addr.id
                            ? '2px solid var(--bb-primary)'
                            : '1px solid var(--bb-border)',
                        background:
                          selectedAddress?.id === addr.id ? 'var(--bb-primary-soft)' : 'var(--bb-bg)',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="demo-address"
                        checked={selectedAddress?.id === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        style={{ marginTop: 4 }}
                      />
                      <div>
                        <strong>{addr.label}</strong> <span className="pill pill-forest">{addr.tag}</span>
                        <div style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)' }}>
                          {addr.detail}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* True Cost Calculator + Place Demo Order */}
            <aside className="sticky-aside" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <TrueCostBreakdown allowConfig />

              <div className="card card-pad">
                <div className="alert-banner alert-warning" style={{ marginBottom: 14, fontSize: '0.82rem' }}>
                  <AlertCircle size={17} style={{ flexShrink: 0 }} />
                  <span>{t('cart.demoCheckoutWarn')}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '14px 18px', fontSize: '1rem' }}
                  onClick={handleConfirmDemoOrder}
                >
                  {t('cart.placeDemoOrder')} · {formatINR(costSummary.finalPayable)} <ArrowRight size={18} />
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear your cart?"
        message="This removes all selected items and clears any applied demo coupon."
        confirmLabel="Clear Cart"
        onConfirm={() => {
          clearCart();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
