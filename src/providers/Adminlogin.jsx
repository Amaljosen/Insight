// AdminLogin.jsx — mirrors UserLogin.jsx pattern exactly
import { useState } from 'react';
import axiosInstance from './axiosInstance';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Eye, EyeOff, ArrowRight, AlertCircle, Shield } from 'lucide-react';
import '@src/App.css';

export default function AdminLogin() {
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);

  const navigate          = useNavigate();
  const { loginEmployee } = useAuth();

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return; }
    setError(''); setLoading(true);
    try {
      const res = await axiosInstance.post('/staff/login', form);
      const { accessToken, role, employeeId } = res.data;

      loginEmployee(accessToken, role, employeeId);

      if (role === 'ADMIN') {
        navigate('/admin-dashboard');
      } else if (role === 'STAFF') {
        navigate('/staff/dashboard');
      } else {
        setError('Unrecognized role. Please contact support.');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid credentials. Please try again.');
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

      {/* ── Left Panel – Branding ──────────────────────────────────────────── */}
      <div
        className="login-panel-left"
        style={{
          display: 'none',
          flex: 1,
          background: 'linear-gradient(145deg, #1A1040 0%, #3B1FA8 55%, #6B3CE9 100%)',
          padding: '48px',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative circles */}
        <div style={{ position: 'absolute', right: -80, top: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }}/>
        <div style={{ position: 'absolute', right: -40, bottom: -120, width: 400, height: 400, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }}/>
        <div style={{ position: 'absolute', left: -60, top: '40%', width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }}/>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Shield size={20} color="white" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.125rem', color: 'white' }}>
            Admin Portal
          </span>
        </div>

        {/* Tagline */}
        <div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.1)', borderRadius: 'var(--r-full)',
            padding: '5px 14px', marginBottom: 20,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#A78BFA' }}/>
            <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Staff &amp; Admin Access
            </span>
          </div>
          <h2 style={{
            fontFamily: 'var(--font-display)', fontWeight: 700,
            fontSize: '2.25rem', color: 'white', lineHeight: 1.2, marginBottom: 16,
          }}>
            Manage services<br/>at full control.
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9375rem', lineHeight: 1.7 }}>
            Process applications, review documents,<br/>and update service progress in real time.
          </p>
        </div>

        {/* Feature list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'Document Review', desc: 'Verify and approve uploaded files' },
            { label: 'Step Management', desc: 'Update application progress steps' },
            { label: 'Secure Access',   desc: 'Role-based staff permissions' },
          ].map(({ label, desc }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: 'var(--r-sm)', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#A78BFA' }}/>
              </div>
              <div>
                <p style={{ color: 'white', fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1 }}>{label}</p>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.75rem', marginTop: 2 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Panel – Form ─────────────────────────────────────────────── */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px',
        minWidth: 0,
      }}>
        <div style={{ width: '100%', maxWidth: 400 }} className="animate-fade-up">

          {/* Mobile brand mark */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'var(--violet)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Shield size={18} color="white" />
            </div>
            <div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', display: 'block', lineHeight: 1.2 }}>
                Admin Portal
              </span>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Staff &amp; Admin Access
              </span>
            </div>
          </div>

          {/* Heading */}
          <div style={{ marginBottom: 32 }}>
            <h1 style={{
              fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 700,
              color: 'var(--text-1)', marginBottom: 6,
            }}>
              Welcome back
            </h1>
            <p style={{ color: 'var(--text-3)', fontSize: '0.9375rem' }}>
              Sign in to access your staff workspace
            </p>
          </div>

          {/* Role indicator */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 14px', borderRadius: 'var(--r-md)',
            background: 'var(--violet-bg)', border: '1px solid var(--violet-border)',
            marginBottom: 24,
          }}>
            <Shield size={14} style={{ color: 'var(--violet)', flexShrink: 0 }}/>
            <p style={{ fontSize: '0.8125rem', color: 'var(--violet)', fontWeight: 600 }}>
              Admin &amp; Staff login — restricted access
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="alert alert-red animate-fade-up" style={{ marginBottom: 20 }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }}/>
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
                placeholder="staff@company.com"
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
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{
                width: '100%', padding: '0.875rem', marginTop: 6,
                fontSize: '0.9375rem', borderRadius: 'var(--r-md)',
                background: 'var(--violet)', borderColor: 'var(--violet)',
              }}
              disabled={loading}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#5B2FCC'; e.currentTarget.style.borderColor = '#5B2FCC'; } }}
              onMouseLeave={e => { e.currentTarget.style.background = 'var(--violet)'; e.currentTarget.style.borderColor = 'var(--violet)'; }}
            >
              {loading
                ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}/> Signing in…</>
                : <><span>Sign in</span><ArrowRight size={16}/></>
              }
            </button>
          </form>

          {/* Divider + User login link */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }}/>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }}/>
          </div>

          <a
            href="/login"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              width: '100%', padding: '0.75rem',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--r-md)', textDecoration: 'none',
              color: 'var(--text-2)', fontWeight: 600, fontSize: '0.875rem',
              fontFamily: 'var(--font-body)', transition: 'all var(--t-fast)',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.borderColor = 'var(--border-2)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--surface-2)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
          >
            Client login portal →
          </a>

          {/* Footer */}
          <p style={{ marginTop: 28, textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-3)' }}>
            Need help?{' '}
            <a href="mailto:support@serviceportal.in" style={{ color: 'var(--violet)', fontWeight: 600, textDecoration: 'none' }}>
              Contact IT support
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