import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, MapPin, Plus, Save, Shield, Trash2, User } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { DataContext } from '../context/DataContext';
import { LANGUAGES } from '../data/translations';
import { useTranslation } from '../hooks/useTranslation';

export function ProfilePage() {
  const {
    user,
    language,
    setLanguage,
    budget,
    setBudget,
    addresses,
    addAddress,
    removeAddress,
    updateUserProfile,
    switchDemoRole,
    logoutUser,
  } = useContext(AppContext);
  const { categories } = useContext(DataContext);
  const { t } = useTranslation();

  const [form, setForm] = useState({
    name: user?.name || '',
    campus: user?.campus || '',
    defaultBudget: user?.defaultBudget || budget,
    dietaryPref: user?.dietaryPref || 'all',
    preferredLanguage: user?.preferredLanguage || language,
    preferredCategories: user?.preferredCategories || ['South Indian', 'Snacks'],
  });

  const [newAddr, setNewAddr] = useState({ label: '', detail: '', tag: 'Hostel' });

  const toggleCategory = (cat) => {
    setForm((prev) => {
      const exists = prev.preferredCategories.includes(cat);
      return {
        ...prev,
        preferredCategories: exists
          ? prev.preferredCategories.filter((c) => c !== cat)
          : [...prev.preferredCategories, cat],
      };
    });
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (user) {
      updateUserProfile(form);
    } else {
      setBudget(Number(form.defaultBudget) || 150);
      setLanguage(form.preferredLanguage);
    }
  };

  const handleAddAddr = (e) => {
    e.preventDefault();
    if (!newAddr.label.trim() || !newAddr.detail.trim()) return;
    addAddress(newAddr);
    setNewAddr({ label: '', detail: '', tag: 'Hostel' });
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">PREFERENCES &amp; DEMO ACCOUNT</span>
          <h1>{t('nav.profile')}</h1>
          <p>Manage dietary preferences, default daily budget, preferred interface language, and sample campus addresses.</p>
        </div>
      </section>

      <div className="container section-block">
        {!user ? (
          <div className="alert-banner alert-info" style={{ marginBottom: 22, justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              <strong>Browsing in Guest Mode.</strong> Sign in or create a demo student account to save personal profile details.
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/auth" className="btn btn-primary btn-sm">
                Sign In / Register
              </Link>
              <button
                type="button"
                className="btn btn-forest btn-sm"
                onClick={() => switchDemoRole('student')}
              >
                Quick Demo Student
              </button>
            </div>
          </div>
        ) : (
          <div
            className="card card-pad"
            style={{
              marginBottom: 22,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="stat-icon">
                <User size={20} />
              </span>
              <div>
                <strong style={{ fontSize: '1.1rem' }}>{user.name}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)' }}>
                  {user.email} · Role: <strong>{user.role.toUpperCase()}</strong> (Demo LocalStorage Auth)
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {user.role === 'admin' && (
                <Link to="/admin" className="btn btn-forest btn-sm">
                  <Shield size={14} /> Open Admin Dashboard
                </Link>
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={logoutUser}>
                <LogOut size={14} /> {t('nav.logout')}
              </button>
            </div>
          </div>
        )}

        <div className="grid-2">
          {/* Edit Profile & Preferences */}
          <form onSubmit={handleSaveProfile} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ fontSize: '1.2rem' }}>User Preferences</h2>

            {user && (
              <>
                <label className="field-group">
                  <span className="field-label">{t('auth.fullName')}</span>
                  <input
                    className="input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">{t('auth.college')}</span>
                  <input
                    className="input"
                    value={form.campus}
                    onChange={(e) => setForm({ ...form, campus: e.target.value })}
                  />
                </label>
              </>
            )}

            <div className="grid-2">
              <label className="field-group">
                <span className="field-label">{t('auth.defaultBudget')}</span>
                <input
                  type="number"
                  className="input"
                  value={form.defaultBudget}
                  onChange={(e) => setForm({ ...form, defaultBudget: Number(e.target.value) })}
                />
              </label>

              <label className="field-group">
                <span className="field-label">Preferred Language</span>
                <select
                  className="select"
                  value={form.preferredLanguage}
                  onChange={(e) => {
                    setForm({ ...form, preferredLanguage: e.target.value });
                    setLanguage(e.target.value);
                  }}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field-group">
              <span className="field-label">{t('finder.diet')}</span>
              <select
                className="select"
                value={form.dietaryPref}
                onChange={(e) => setForm({ ...form, dietaryPref: e.target.value })}
              >
                <option value="all">Both Veg &amp; Non-Veg</option>
                <option value="veg">Vegetarian Only</option>
                <option value="nonveg">Non-Vegetarian Preference</option>
              </select>
            </label>

            <div className="field-group">
              <span className="field-label">Preferred Food Categories</span>
              <div className="chip-row">
                {categories
                  .filter((c) => c !== 'All')
                  .map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`chip-btn ${form.preferredCategories.includes(cat) ? 'active' : ''}`}
                      onClick={() => toggleCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
              <Save size={16} /> {t('common.save')}
            </button>
          </form>

          {/* Saved Demo Addresses */}
          <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={18} color="var(--bb-secondary)" /> Saved Demo Addresses
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)' }}>
              Sample drop locations used during demo checkout (stored locally in your browser).
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bb-bg)',
                    border: '1px solid var(--bb-border)',
                  }}
                >
                  <div>
                    <strong>{addr.label}</strong> <span className="pill pill-forest">{addr.tag}</span>
                    <div style={{ fontSize: '0.78rem', color: 'var(--bb-text-muted)' }}>{addr.detail}</div>
                  </div>
                  {addresses.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => removeAddress(addr.id)}
                      aria-label={`Delete ${addr.label}`}
                    >
                      <Trash2 size={14} color="var(--bb-danger)" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddAddr}
              style={{
                paddingTop: 12,
                borderTop: '1px solid var(--bb-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <strong style={{ fontSize: '0.9rem' }}>Add New Sample Address</strong>
              <div className="grid-2">
                <input
                  className="input"
                  placeholder="Label (e.g. Hostel D)"
                  value={newAddr.label}
                  onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Tag (Hostel / Lab)"
                  value={newAddr.tag}
                  onChange={(e) => setNewAddr({ ...newAddr, tag: e.target.value })}
                />
              </div>
              <input
                className="input"
                placeholder="Landmark / Drop details"
                value={newAddr.detail}
                onChange={(e) => setNewAddr({ ...newAddr, detail: e.target.value })}
              />
              <button type="submit" className="btn btn-forest btn-sm">
                <Plus size={14} /> Add Demo Address
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
