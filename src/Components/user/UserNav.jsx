// UserNav.jsx
import React, { useState, useEffect } from 'react';
import {
  Home, Briefcase, Package, FileText,
  UserCircle, Settings, Menu, X,
  LogOut, HelpCircle, ChevronRight,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import axiosInstance from '@src/providers/axiosInstance';
import { useAuth } from '@src/providers/AuthContext';
import '@src/App.css';

// ─── LOGOUT MODAL ────────────────────────────────────────────────────────────
const LogoutModal = ({ onClose }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [busy, setBusy] = useState(false);

  const doLogout = async (endpoint) => {
    setBusy(true);
    try { await axiosInstance.post(endpoint); } catch {}
    finally {
      logout();
      navigate('/login');
    }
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
            Choose to sign out from this browser only, or all your active sessions.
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

// ─── NAV ITEMS ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { path: '/user-dashboard', icon: Home,        label: 'Dashboard'       },
  { path: '/my-services',    icon: Package,     label: 'My Services'     },
  { path: '/services',       icon: Briefcase,   label: 'Browse'          },
  { path: '/profile',        icon: UserCircle,  label: 'Profile'         },
  { path: '/help',           icon: HelpCircle,  label: 'Help'            },
  { path: '/settings',       icon: Settings,    label: 'Settings'        },
];

// Bottom nav shows a shorter list (5 items max for comfort)
const BOTTOM_NAV_ITEMS = [
  { path: '/user-dashboard', icon: Home,       label: 'Home'     },
  { path: '/my-services',    icon: Package,    label: 'Services' },
  { path: '/services',       icon: Briefcase,  label: 'Browse'   },
  { path: '/profile',        icon: UserCircle, label: 'Profile'  },
  { path: '/settings',       icon: Settings,   label: 'More'     },
];

// ─── MAIN NAV ─────────────────────────────────────────────────────────────────
export default function UserNav({ isOpen, onOpenChange }) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [showLogout, setShowLogout] = useState(false);
  const [activeRoute, setActiveRoute] = useState(location.pathname);

  useEffect(() => { setActiveRoute(location.pathname); }, [location.pathname]);

  const go = (path) => {
    setActiveRoute(path);
    navigate(path);
  };

  const storedName = localStorage.getItem('userName') || 'User';
  const initials   = storedName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const email      = localStorage.getItem('userEmail') || '';

  return (
    <>
      {showLogout && <LogoutModal onClose={() => setShowLogout(false)} />}

      {/* ── Mobile Top Bar ────────────────────────────────────────────── */}
      <div className="mobile-top-bar reset">
        <div className="mobile-top-bar-logo">
          <div className="mobile-top-bar-logo-icon">
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
              <rect width="8" height="8" rx="2" fill="white" opacity="0.9" />
              <rect x="10" width="8" height="8" rx="2" fill="white" opacity="0.6" />
              <rect y="10" width="8" height="8" rx="2" fill="white" opacity="0.6" />
              <rect x="10" y="10" width="8" height="8" rx="2" fill="white" opacity="0.9" />
            </svg>
          </div>
          <span className="mobile-top-bar-title">ServicePortal</span>
        </div>

        {/* Avatar / logout trigger */}
        <button
          onClick={() => setShowLogout(true)}
          style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--violet))',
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
          <div className="sidebar-logo">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect width="8" height="8" rx="2" fill="white" opacity="0.9" />
              <rect x="10" width="8" height="8" rx="2" fill="white" opacity="0.6" />
              <rect y="10" width="8" height="8" rx="2" fill="white" opacity="0.6" />
              <rect x="10" y="10" width="8" height="8" rx="2" fill="white" opacity="0.9" />
            </svg>
          </div>
          <span className="sidebar-brand">ServicePortal</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ path, icon: Icon, label }) => (
            <button
              key={path}
              onClick={() => go(path)}
              title={!isOpen ? label : ''}
              className={`nav-item${activeRoute === path ? ' active' : ''}`}
            >
              <span className="nav-icon"><Icon size={18} /></span>
              <span className="nav-label">{label}</span>
            </button>
          ))}
        </nav>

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
            <div className="user-avatar">{initials}</div>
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
            const isActive = activeRoute === path;
            return (
              <button
                key={path}
                className={`bottom-nav-item${isActive ? ' active' : ''}`}
                onClick={() => go(path)}
              >
                <div className="bottom-nav-icon">
                  <Icon size={isActive ? 20 : 19} strokeWidth={isActive ? 2.5 : 1.75} />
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