// StaffNav.jsx — mirrors UserNav.jsx pattern exactly, using App.css classes
import React, { useState, useEffect } from 'react';
import {
  Home, Briefcase, UserCircle, Settings,
  LogOut, X, HelpCircle, Link2, Shield,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import '@src/App.css';

// ─── LOGOUT MODAL ─────────────────────────────────────────────────────────────
const LogoutModal = ({ onClose }) => {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const doLogout = () => {
    setBusy(true);
    localStorage.clear();
    navigate('/admin-login');
  };

  return (
    <div className="modal-wrap animate-fade-in reset" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ padding: '24px 24px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="stat-icon stat-icon-red" style={{ width: 36, height: 36 }}>
                <LogOut size={16}/>
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>
                Sign out
              </h3>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ padding: 6 }}>
              <X size={16}/>
            </button>
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
            Are you sure you want to sign out of the staff portal?
          </p>
        </div>
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            className="btn btn-danger"
            style={{ width: '100%', padding: '12px 16px' }}
            onClick={doLogout}
            disabled={busy}
          >
            {busy
              ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }}/> Signing out…</>
              : <><LogOut size={15}/> Sign out</>}
          </button>
          <button className="btn btn-ghost" style={{ width: '100%' }} onClick={onClose} disabled={busy}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── NAV ITEMS ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { path: '/staff/dashboard', icon: Home,       label: 'Dashboard'   },
  { path: '/services',        icon: Briefcase,  label: 'My Services' },
  { path: '/amendment',       icon: Link2,      label: 'Amendment'   },
  { path: '/profile',         icon: UserCircle, label: 'Profile'     },
  { path: '/settings',        icon: Settings,   label: 'Settings'    },
];

const BOTTOM_NAV_ITEMS = [
  { path: '/staff/dashboard', icon: Home,       label: 'Home'      },
  { path: '/services',        icon: Briefcase,  label: 'Services'  },
  { path: '/amendment',       icon: Link2,      label: 'Amendment' },
  { path: '/profile',         icon: UserCircle, label: 'Profile'   },
  { path: '/settings',        icon: Settings,   label: 'More'      },
];

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function StaffNav({ isOpen, onOpenChange }) {
  const navigate     = useNavigate();
  const location     = useLocation();
  const [showLogout,  setShowLogout]  = useState(false);
  const [activeRoute, setActiveRoute] = useState(location.pathname);

  useEffect(() => { setActiveRoute(location.pathname); }, [location.pathname]);

  const go = (path) => { setActiveRoute(path); navigate(path); };

  const storedName = localStorage.getItem('staffName') || localStorage.getItem('employeeName') || 'Staff';
  const initials   = storedName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const email      = localStorage.getItem('staffEmail') || localStorage.getItem('employeeEmail') || '';
  const role       = localStorage.getItem('role') || 'STAFF';

  const isActive = (path) =>
    activeRoute === path ||
    (!['/staff/dashboard', '/profile', '/settings', '/amendment'].includes(path) &&
      activeRoute.startsWith(path + '/'));

  return (
    <>
      {showLogout && <LogoutModal onClose={() => setShowLogout(false)}/>}

      {/* ── Mobile Top Bar ────────────────────────────────────────────── */}
      <div className="mobile-top-bar reset">
        <div className="mobile-top-bar-logo">
          <div className="mobile-top-bar-logo-icon" style={{ background: 'var(--violet)' }}>
            <Shield size={14} color="white"/>
          </div>
          <span className="mobile-top-bar-title">
            {role === 'ADMIN' ? 'Admin Portal' : 'Staff Portal'}
          </span>
        </div>
        <button
          onClick={() => setShowLogout(true)}
          style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--violet), #3B1FA8)',
            color: 'white', font: '700 0.75rem var(--font-display)',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {initials}
        </button>
      </div>

      {/* ── Desktop Sidebar ───────────────────────────────────────────── */}
      <div
        className={`sidebar reset ${isOpen ? 'open' : ''}`}
        onMouseEnter={() => onOpenChange(true)}
        onMouseLeave={() => onOpenChange(false)}
      >
        <div className="sidebar-header">
          <div className="sidebar-logo" style={{ background: 'var(--violet)' }}>
            <Shield size={16} color="white"/>
          </div>
          <span className="sidebar-brand">
            {role === 'ADMIN' ? 'Admin Portal' : 'Staff Portal'}
          </span>
        </div>

        <nav className="sidebar-nav">
          {/* Role chip — shown when expanded */}
          <div style={{
            padding: '4px 10px 10px',
            opacity: isOpen ? 1 : 0,
            transition: 'opacity 0.15s ease',
            pointerEvents: 'none',
            overflow: 'hidden',
          }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '3px 10px', borderRadius: 'var(--r-full)',
              background: 'var(--violet-bg)', color: 'var(--violet)',
              fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.06em',
              textTransform: 'uppercase', border: '1px solid var(--violet-border)',
              whiteSpace: 'nowrap',
            }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--violet)', flexShrink: 0 }}/>
              {role === 'ADMIN' ? 'Administrator' : 'Staff Member'}
            </span>
          </div>

          {NAV_ITEMS.map(({ path, icon: Icon, label }) => (
            <button
              key={path}
              onClick={() => go(path)}
              title={!isOpen ? label : ''}
              className={`nav-item${isActive(path) ? ' active' : ''}`}
              style={isActive(path) ? { color: 'var(--violet)', background: 'var(--violet-bg)' } : {}}
            >
              <span className="nav-icon"><Icon size={18}/></span>
              <span className="nav-label">{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="nav-divider" style={{ marginBottom: 10 }}/>
          <button
            className="nav-item"
            onClick={() => setShowLogout(true)}
            title={!isOpen ? 'Sign out' : ''}
            style={{ color: 'var(--red)', marginBottom: 6 }}
          >
            <span className="nav-icon"><LogOut size={16}/></span>
            <span className="nav-label">Sign out</span>
          </button>
          <div className="sidebar-user">
            <div className="user-avatar" style={{ background: 'linear-gradient(135deg, var(--violet), #3B1FA8)' }}>
              {initials}
            </div>
            <div className="user-info">
              <div className="user-name">{storedName}</div>
              <div className="user-email">{email}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile Bottom Nav ─────────────────────────────────────────── */}
      <nav className="bottom-nav reset">
        <div className="bottom-nav-inner">
          {BOTTOM_NAV_ITEMS.map(({ path, icon: Icon, label }) => {
            const active = isActive(path);
            return (
              <button
                key={path}
                className={`bottom-nav-item${active ? ' active' : ''}`}
                style={active ? { color: 'var(--violet)' } : {}}
                onClick={() => go(path)}
              >
                <div className="bottom-nav-icon">
                  <Icon size={active ? 20 : 19} strokeWidth={active ? 2.5 : 1.75}/>
                </div>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}