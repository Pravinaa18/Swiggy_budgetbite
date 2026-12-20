import { useContext, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  Shield,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { LANGUAGES } from '../data/translations';
import { useTranslation } from '../hooks/useTranslation';
import { BrandLogo } from './BrandLogo';
import { NotificationCenter } from './NotificationCenter';

export function Navbar() {
  const { language, setLanguage, user, isAdmin } = useContext(AppContext);
  const { costSummary } = useContext(CartContext);
  const { t } = useTranslation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/discover', label: t('nav.discover') },
    { to: '/smart-finder', label: t('nav.smartFinder') },
    { to: '/optimizer', label: t('nav.optimizer') },
    { to: '/combo-builder', label: t('nav.comboBuilder') },
    { to: '/group-order', label: t('nav.groupOrder') },
  ];

  const secondaryLinks = [
    { to: '/analytics', label: t('nav.analytics') },
    { to: '/orders', label: t('nav.orders') },
    { to: '/rewards', label: t('nav.rewards') },
    { to: '/profile', label: t('nav.profile') },
    ...(isAdmin ? [{ to: '/admin', label: t('nav.admin') }] : []),
  ];

  return (
    <header className="navbar-wrap">
      <div className="demo-ribbon">
        <strong>PROTOTYPE:</strong> {t('demoRibbon')}
      </div>

      <div className="navbar-inner">
        <Link to="/" aria-label="BudgetBite Home">
          <BrandLogo />
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {primaryLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}

          <div className="nav-more-wrap">
            <button
              type="button"
              className="nav-link"
              style={{ border: 'none', background: 'transparent', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              onClick={() => setMoreOpen((o) => !o)}
              aria-expanded={moreOpen}
            >
              {t('nav.more')} <ChevronDown size={14} />
            </button>

            {moreOpen && (
              <div className="nav-dropdown" onMouseLeave={() => setMoreOpen(false)}>
                {secondaryLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    onClick={() => setMoreOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                ))}
                {!isAdmin && (
                  <NavLink
                    to="/admin"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    onClick={() => setMoreOpen(false)}
                  >
                    <Shield size={14} /> {t('nav.admin')}
                  </NavLink>
                )}
              </div>
            )}
          </div>
        </nav>

        <div className="nav-actions">
          <select
            className="lang-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Interface language"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.short}
              </option>
            ))}
          </select>

          <NotificationCenter />

          <Link
            to={user ? '/profile' : '/auth'}
            className="icon-btn nav-profile-btn"
            aria-label={user ? t('nav.profile') : t('nav.login')}
            title={user ? user.name : t('nav.login')}
          >
            <User size={18} />
          </Link>

          <Link to="/cart" className="cart-nav-btn" aria-label={t('nav.cart')}>
            <ShoppingBag size={17} />
            <span className="cart-nav-label">{t('nav.cart')}</span>
            <span className="cart-pill-count">{costSummary.totalItems}</span>
          </Link>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          {[...primaryLinks, ...secondaryLinks, ...(isAdmin ? [] : [{ to: '/admin', label: t('nav.admin') }]), { to: '/cart', label: t('nav.cart') }].map(
            (item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </NavLink>
            )
          )}
        </div>
      )}
    </header>
  );
}
