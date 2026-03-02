// UserLogin.jsx
import { useState } from 'react';
import axiosInstance from './axiosInstance';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import '@src/App.css';

export default function UserLogin() {
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);

  const navigate     = useNavigate();
  const { loginUser } = useAuth();

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return; }
    setError(''); setLoading(true);
    try {
      const res = await axiosInstance.post('/user/login', form);
      const { accessToken, role, userId } = res.data;
      if (role === 'USER') {
        loginUser(accessToken, role, userId);
        navigate('/user-dashboard');
      } else {
        setError('Access denied. Please use the correct login portal.');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Incorrect email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      fontFamily: 'var(--font-body)',
    }}>

      {/* Left panel – branding */}
      <div style={{
        display: 'none',
        flex: 1,
        background: 'linear-gradient(145deg, #1A2E6B 0%, #3563E9 60%, #5B8EF8 100%)',
        padding: '48px',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }} className="login-panel-left">
        {/* Decorative circles */}
        <div style={{
          position: 'absolute', right: -80, top: -80, width: 320, height: 320,
          borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none',
        }}/>
        <div style={{
          position: 'absolute', right: -40, bottom: -120, width: 400, height: 400,
          borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none',
        }}/>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
              <rect width="8" height="8" rx="2" fill="white" opacity="0.9" />
              <rect x="10" width="8" height="8" rx="2" fill="white" opacity="0.6" />
              <rect y="10" width="8" height="8" rx="2" fill="white" opacity="0.6" />
              <rect x="10" y="10" width="8" height="8" rx="2" fill="white" opacity="0.9" />
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.125rem', color: 'white' }}>
            ServicePortal
          </span>
        </div>

        {/* Tagline */}
        <div>
          <h2 style={{
            fontFamily: 'var(--font-display)', fontWeight: 700,
            fontSize: '2.25rem', color: 'white', lineHeight: 1.2, marginBottom: 16,
          }}>
            Your services,<br/>all in one place.
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9375rem', lineHeight: 1.7 }}>
            Track progress, upload documents,<br/>and stay updated in real time.
          </p>
        </div>

        {/* Bottom trust strip */}
        <div style={{ display: 'flex', gap: 24 }}>
          {['Secure', '24/7 Support', 'Fast Processing'].map(t => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.6)' }} />
              <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.8125rem' }}>{t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel – form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px',
        minWidth: 0,
      }}>
        <div style={{ width: '100%', maxWidth: 400 }} className="animate-fade-up">

          {/* Mobile brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'var(--primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect width="8" height="8" rx="2" fill="white" opacity="0.9" />
                <rect x="10" width="8" height="8" rx="2" fill="white" opacity="0.6" />
                <rect y="10" width="8" height="8" rx="2" fill="white" opacity="0.6" />
                <rect x="10" y="10" width="8" height="8" rx="2" fill="white" opacity="0.9" />
              </svg>
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>
              ServicePortal
            </span>
          </div>

          {/* Heading */}
          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 6 }}>
              Welcome back
            </h1>
            <p style={{ color: 'var(--text-3)', fontSize: '0.9375rem' }}>
              Sign in to manage your services
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="alert alert-red animate-fade-up" style={{ marginBottom: 20 }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="field">
              <label className="label" htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label className="label" htmlFor="password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  className="input"
                  placeholder="Your password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  style={{ paddingRight: 44 }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(p => !p)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-3)', display: 'flex', padding: 4,
                  }}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.875rem', marginTop: 6, fontSize: '0.9375rem', borderRadius: 'var(--r-md)' }}
              disabled={loading}
            >
              {loading
                ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} /> Signing in…</>
                : <><span>Sign in</span><ArrowRight size={16} /></>
              }
            </button>
          </form>

          {/* Footer */}
          <p style={{ marginTop: 32, textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-3)' }}>
            Need help?{' '}
            <a href="mailto:support@serviceportal.in" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
              Contact support
            </a>
          </p>
        </div>
      </div>

      {/* Show left panel on larger screens */}
      <style>{`
        @media (min-width: 960px) {
          .login-panel-left { display: flex !important; }
        }
      `}</style>
    </div>
  );
}