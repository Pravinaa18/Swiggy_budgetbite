import { Link } from 'react-router-dom';
import { useTranslation } from '../hooks/useTranslation';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <BrandLogo darkText={false} />
            <p style={{ marginTop: 12, fontSize: '0.88rem', color: '#C2D2C8', maxWidth: 320 }}>
              {t('brandTagline')}. Built for the Swiggy Food for Thought 2.0 Student Case Study Challenge.
            </p>
          </div>

          <div>
            <div className="footer-heading">Optimization</div>
            <div className="footer-links">
              <Link to="/smart-finder">{t('nav.smartFinder')}</Link>
              <Link to="/optimizer">{t('nav.optimizer')}</Link>
              <Link to="/combo-builder">{t('nav.comboBuilder')}</Link>
              <Link to="/group-order">{t('nav.groupOrder')}</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading">Account &amp; Insights</div>
            <div className="footer-links">
              <Link to="/analytics">{t('nav.analytics')}</Link>
              <Link to="/rewards">{t('nav.rewards')}</Link>
              <Link to="/orders">{t('nav.orders')}</Link>
              <Link to="/profile">{t('nav.profile')}</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading">Prototype Disclosure</div>
            <p style={{ fontSize: '0.82rem', color: '#B4C6BC', lineHeight: 1.6 }}>
              All restaurant names, prices, fee rules, coupons, and orders are local demonstration data
              persisted in browser LocalStorage. No live Swiggy API, LLM service, or real payments are connected.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>BudgetBite · Swiggy Food for Thought 2.0 Student Innovation Prototype</span>
          <span>Currency: INR (₹) · Languages: English, தமிழ், हिन्दी</span>
        </div>
      </div>
    </footer>
  );
}
