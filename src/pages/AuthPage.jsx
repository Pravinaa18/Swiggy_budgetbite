import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { useTranslation } from '../hooks/useTranslation';

export function AuthPage() {
  const { loginUser, registerUser, switchDemoRole } = useContext(AppContext);
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: 'aarav@campus.edu',
    password: '',
    campus: 'Main Engineering Campus',
    defaultBudget: 150,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      const res = loginUser(form.email, form.password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate('/profile');
    } else {
      const res = registerUser(form);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate('/profile');
    }
  };

  return (
    <div className="container section-block">
      <div className="card card-pad" style={{ maxWidth: 520, margin: '0 auto' }}>
        <div className="alert-banner alert-warning" style={{ marginBottom: 18, fontSize: '0.82rem' }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{t('auth.demoDisclaimer')}</span>
        </div>

        <div className="chip-row" style={{ marginBottom: 18 }}>
          <button
            type="button"
            className={`chip-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            <LogIn size={14} style={{ marginRight: 5 }} /> {t('nav.login')}
          </button>
          <button
            type="button"
            className={`chip-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
              setForm((f) => ({ ...f, email: '', password: '' }));
            }}
          >
            <UserPlus size={14} style={{ marginRight: 5 }} /> Register Demo Account
          </button>
        </div>

        <h1 style={{ fontSize: '1.55rem', marginBottom: 14 }}>
          {mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}
        </h1>

        {error && (
          <div className="alert-banner alert-danger" style={{ marginBottom: 14 }}>
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {mode === 'register' && (
            <>
              <label className="field-group">
                <span className="field-label">{t('auth.fullName')}</span>
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Ananya Krishnan"
                />
              </label>

              <div className="grid-2">
                <label className="field-group">
                  <span className="field-label">{t('auth.college')}</span>
                  <input
                    className="input"
                    value={form.campus}
                    onChange={(e) => setForm({ ...form, campus: e.target.value })}
                  />
                </label>
                <label className="field-group">
                  <span className="field-label">{t('auth.defaultBudget')}</span>
                  <input
                    type="number"
                    className="input"
                    value={form.defaultBudget}
                    onChange={(e) => setForm({ ...form, defaultBudget: Number(e.target.value) })}
                  />
                </label>
              </div>
            </>
          )}

          <label className="field-group">
            <span className="field-label">{t('auth.email')}</span>
            <input
              type="email"
              className="input"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@campus.edu"
            />
          </label>

          <label className="field-group">
            <span className="field-label">{t('auth.password')}</span>
            <input
              type="password"
              className="input"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter demo password (e.g. demo123)"
            />
          </label>

          <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }}>
            {mode === 'login' ? t('nav.login') : 'Create Demo Account'}
          </button>
        </form>

        <div
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: '1px solid var(--bb-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--bb-text-muted)' }}>
            Quick 1-Click Demo Logins:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn btn-forest btn-sm"
              onClick={() => {
                switchDemoRole('student');
                navigate('/profile');
              }}
            >
              Demo Student (aarav@campus.edu)
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                switchDemoRole('admin');
                navigate('/admin');
              }}
            >
              <ShieldCheck size={14} /> Demo Admin
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate('/')}
            >
              {t('auth.guestMode')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
