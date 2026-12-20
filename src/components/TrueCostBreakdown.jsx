import { useContext, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, RotateCcw, Sliders } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { useTranslation } from '../hooks/useTranslation';
import { formatINR } from '../utils/formatters';

export function TrueCostBreakdown({ allowConfig = true }) {
  const { budget } = useContext(AppContext);
  const { costSummary, feeRules, setFeeRules, resetFeeRules, cart } = useContext(CartContext);
  const { t } = useTranslation();
  const [showConfig, setShowConfig] = useState(false);

  const handleRuleChange = (field, value) => {
    setFeeRules((prev) => ({ ...prev, [field]: Math.max(0, Number(value) || 0) }));
  };

  return (
    <div className="card card-pad">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
        <div>
          <span className="kicker kicker-dark" style={{ marginBottom: 4 }}>
            TRANSPARENT CHECKOUT
          </span>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{t('cost.title')}</h3>
        </div>
        {allowConfig && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowConfig((s) => !s)}
          >
            <Sliders size={14} /> {showConfig ? t('common.close') : 'Fees'}
          </button>
        )}
      </div>

      <p style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)', marginBottom: 14 }}>
        {t('cost.sampleRulesNote')}
      </p>

      {showConfig && allowConfig && (
        <div
          style={{
            background: 'var(--bb-bg)',
            border: '1px solid var(--bb-border)',
            borderRadius: 'var(--radius-md)',
            padding: 14,
            marginBottom: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.84rem' }}>{t('cost.configureFees')}</strong>
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFeeRules}>
              <RotateCcw size={13} /> Reset
            </button>
          </div>
          <div className="grid-2" style={{ gap: 10 }}>
            <label className="field-group">
              <span className="field-label">Delivery Fee (₹)</span>
              <input
                type="number"
                className="input"
                value={feeRules.deliveryFee}
                onChange={(e) => handleRuleChange('deliveryFee', e.target.value)}
              />
            </label>
            <label className="field-group">
              <span className="field-label">Free Delivery Above (₹)</span>
              <input
                type="number"
                className="input"
                value={feeRules.freeDeliveryThreshold}
                onChange={(e) => handleRuleChange('freeDeliveryThreshold', e.target.value)}
              />
            </label>
            <label className="field-group">
              <span className="field-label">Platform Fee (₹)</span>
              <input
                type="number"
                className="input"
                value={feeRules.platformFee}
                onChange={(e) => handleRuleChange('platformFee', e.target.value)}
              />
            </label>
            <label className="field-group">
              <span className="field-label">GST (%)</span>
              <input
                type="number"
                className="input"
                value={feeRules.gstPercent}
                onChange={(e) => handleRuleChange('gstPercent', e.target.value)}
              />
            </label>
          </div>
        </div>
      )}

      <div>
        <div className="cost-row">
          <span>{t('cost.subtotal')}</span>
          <strong>{formatINR(costSummary.subtotal)}</strong>
        </div>
        <div className="cost-row">
          <span>
            {t('cost.deliveryFee')}{' '}
            {costSummary.subtotal > 0 && costSummary.deliveryFee === 0 && (
              <span className="pill pill-success">FREE</span>
            )}
          </span>
          <strong>{formatINR(costSummary.deliveryFee)}</strong>
        </div>
        <div className="cost-row">
          <span>{t('cost.platformFee')}</span>
          <strong>{formatINR(costSummary.platformFee)}</strong>
        </div>
        <div className="cost-row">
          <span>{t('cost.taxes')} ({feeRules.gstPercent}%)</span>
          <strong>{formatINR(costSummary.taxes)}</strong>
        </div>
        <div className="cost-row discount">
          <span>{t('cost.discount')}</span>
          <strong>-{formatINR(costSummary.totalDiscount)}</strong>
        </div>
        <div className="cost-row total">
          <span>{t('cost.finalPayable')}</span>
          <span>{formatINR(costSummary.finalPayable)}</span>
        </div>
      </div>

      {cart.length > 0 && (
        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {costSummary.withinBudget ? (
            <div className="alert-banner alert-success">
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <div>
                <strong>{t('cost.budgetStatusOk')}</strong> ({formatINR(budget)}). You have{' '}
                <strong>{formatINR(costSummary.budgetDelta)}</strong> remaining after all sample charges.
              </div>
            </div>
          ) : (
            <div className="alert-banner alert-danger">
              <AlertTriangle size={18} style={{ flexShrink: 0 }} />
              <div>
                <strong>{t('cost.budgetStatusOver')}</strong> ({formatINR(budget)}) by{' '}
                <strong>{formatINR(Math.abs(costSummary.budgetDelta))}</strong> after delivery &amp; taxes.
                Consider swapping an item or applying a coupon.
              </div>
            </div>
          )}

          {costSummary.freeDeliveryRemaining > 0 && (
            <div className="alert-banner alert-info" style={{ padding: '10px 12px', fontSize: '0.82rem' }}>
              <Info size={16} style={{ flexShrink: 0 }} />
              <span>
                Add {formatINR(costSummary.freeDeliveryRemaining)} more to unlock free demo delivery (above{' '}
                {formatINR(feeRules.freeDeliveryThreshold)}).
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
