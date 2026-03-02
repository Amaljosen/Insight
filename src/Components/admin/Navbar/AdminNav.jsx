// AdminNav.jsx — App.css design system, hover-expand sidebar
import React, { useState, useEffect } from 'react';
import {
  Home, Briefcase, Users, BarChart3, Settings,
  Link2, ShieldCheck, LogOut, X, ChevronRight, Package,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import axiosInstance from '@src/providers/axiosInstance';
import '@src/App.css';

/* ─── Logout Modal ─────────────────────────────────────────────────────────── */
const LogoutModal = ({ onClose }) => {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const doLogout = async (endpoint) => {
    setBusy(true);
    try { await axiosInstance.post(endpoint); } catch {}
    finally { localStorage.clear(); navigate('/admin-login'); }
  };

  return (
    <div className="modal-wrap animate-fade-in reset" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ padding: '24px 24px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="stat-icon stat-icon-red" style={{ width: 36, height: 36 }}>
                <LogOut size={16} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>
                Sign out
              </h3>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ padding: 6 }}>
              <X size={16} />
            </button>
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
            Choose to sign out from this browser only, or end all active admin sessions.
          </p>
        </div>
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'space-between', padding: '12px 16px' }}
            onClick={() => doLogout('/auth/logout')}
            disabled={busy}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <LogOut size={15} style={{ color: 'var(--text-3)' }} />
              <span>This device only</span>
            </span>
            <ChevronRight size={14} style={{ color: 'var(--text-3)' }} />
          </button>
          <button
            className="btn btn-danger"
            style={{ width: '100%', padding: '12px 16px' }}
            onClick={() => doLogout('/auth/logout-all')}
            disabled={busy}
          >
            {busy
              ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> Signing out…</>
              : 'Sign out of all devices'}
          </button>
          <button className="btn btn-ghost" style={{ width: '100%' }} onClick={onClose} disabled={busy}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Nav Config ─────────────────────────────────────────────────────────── */
const NAV_ITEMS = [
  { path: '/admin-dashboard', icon: Home,      label: 'Dashboard' },
  { path: '/services',        icon: Briefcase, label: 'Services'  },
  { path: '/orders',          icon: Package,   label: 'Orders'    },
  { path: '/employees',       icon: Users,     label: 'Employees' },
  { path: '/amendment',       icon: Link2,     label: 'Amendment' },
  { path: '/settings',        icon: Settings,  label: 'Settings'  },
];

// Bottom nav shows a shorter list (5 items max for comfort)
const BOTTOM_NAV_ITEMS = [
  { path: '/admin-dashboard', icon: Home,      label: 'Home'     },
  { path: '/services',        icon: Briefcase, label: 'Services' },
  { path: '/orders',          icon: Package,   label: 'Orders'   },
  { path: '/employees',       icon: Users,     label: 'Staff'    },
  { path: '/settings',        icon: Settings,  label: 'More'     },
];

/* ─── Main ───────────────────────────────────────────────────────────────── */
export default function AdminNav({ isOpen, onOpenChange }) {
  const navigate      = useNavigate();
  const location      = useLocation();
  const [showLogout,  setShowLogout]  = useState(false);
  const [activeRoute, setActiveRoute] = useState(location.pathname);

  useEffect(() => { setActiveRoute(location.pathname); }, [location.pathname]);

  const go = path => { 
    setActiveRoute(path); 
    navigate(path); 
  };

  const storedName = localStorage.getItem('adminName') || localStorage.getItem('employeeName') || 'Admin';
  const initials   = storedName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const email      = localStorage.getItem('adminEmail') || localStorage.getItem('employeeEmail') || '';

  const isActive = path =>
    activeRoute === path ||
    (!['/admin-dashboard', '/employees', '/orders', '/settings', '/amendment'].includes(path) &&
      activeRoute.startsWith(path + '/'));

  return (
    <>
      {showLogout && <LogoutModal onClose={() => setShowLogout(false)} />}

      {/* ── Mobile Top Bar ────────────────────────────────────────────── */}
      <div className="mobile-top-bar reset">
        <div className="mobile-top-bar-logo">
          <div className="mobile-top-bar-logo-icon" style={{ background: 'var(--primary)' }}>
            <ShieldCheck size={14} color="white" />
          </div>
          <span className="mobile-top-bar-title">Admin Portal</span>
        </div>

        {/* Avatar / logout trigger */}
        <button
          onClick={() => setShowLogout(true)}
          style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
            color: 'white', font: '700 0.75rem var(--font-display)',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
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
        {/* Logo / brand */}
        <div className="sidebar-header">
          <div className="sidebar-logo" style={{ background: 'var(--primary)' }}>
            <ShieldCheck size={16} color="white" />
          </div>
          <span className="sidebar-brand">Admin Portal</span>
        </div>

        {/* Nav links */}
        <nav className="sidebar-nav">
          {/* Role chip — visible only when expanded */}
          <div style={{
            padding: '4px 10px 10px',
            opacity: isOpen ? 1 : 0,
            transition: 'opacity var(--t-fast)',
            pointerEvents: 'none',
            overflow: 'hidden',
          }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '3px 10px', borderRadius: 'var(--r-full)',
              background: 'var(--primary-light)', color: 'var(--primary)',
              fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.06em',
              textTransform: 'uppercase', border: '1px solid var(--primary-border)',
              whiteSpace: 'nowrap',
            }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--primary)', flexShrink: 0 }} />
              Administrator
            </span>
          </div>

          {NAV_ITEMS.map(({ path, icon: Icon, label }) => (
            <button
              key={path}
              onClick={() => go(path)}
              title={!isOpen ? label : ''}
              className={`nav-item${isActive(path) ? ' active' : ''}`}
            >
              <span className="nav-icon"><Icon size={18} /></span>
              <span className="nav-label">{label}</span>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="nav-divider" style={{ marginBottom: 10 }} />
          <button
            className="nav-item"
            onClick={() => setShowLogout(true)}
            title={!isOpen ? 'Sign out' : ''}
            style={{ color: 'var(--red)', marginBottom: 6 }}
          >
            <span className="nav-icon"><LogOut size={16} /></span>
            <span className="nav-label">Sign out</span>
          </button>
          <div className="sidebar-user">
            <div className="user-avatar" style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))' }}>{initials}</div>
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
                onClick={() => go(path)}
              >
                <div className="bottom-nav-icon">
                  <Icon size={active ? 20 : 19} strokeWidth={active ? 2.5 : 1.75} />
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