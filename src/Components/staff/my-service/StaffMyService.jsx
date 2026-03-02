// StaffMyService.jsx — App.css design system, exact UserDashboard pattern
// ALL original functionality preserved
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '@src/providers/axiosInstance';
import {
  Package, Clock, CheckCircle, AlertCircle, RefreshCw,
  Search, Eye, Layers, UserCheck, Filter,
  MessageSquare, HelpCircle, ExternalLink, Activity, Briefcase,
  ArrowRight, Bell,
} from 'lucide-react';
import '@src/App.css';

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const employeeId = localStorage.getItem('employeeId');

const fmtDate = d =>
  !d ? '—' : new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const SVC_STATUS = {
  ASSIGNED:    { badgeClass: 'badge badge-blue',    dot: 'var(--blue)',   label: 'Assigned'    },
  IN_PROGRESS: { badgeClass: 'badge badge-amber',   dot: 'var(--amber)',  label: 'In Progress' },
  COMPLETED:   { badgeClass: 'badge badge-green',   dot: 'var(--green)',  label: 'Completed'   },
  PENDING:     { badgeClass: 'badge badge-neutral',  dot: 'var(--text-3)', label: 'Pending'     },
};

const SVC_TYPE = {
  RECURRING: { badgeClass: 'badge badge-violet', label: 'Recurring' },
  ONE_TIME:  { badgeClass: 'badge badge-blue',   label: 'One-Time'  },
};

const StatusBadge = ({ status }) => {
  const s = SVC_STATUS[status] || SVC_STATUS.PENDING;
  return (
    <span className={s.badgeClass}>
      <span className="badge-dot" style={{ background: s.dot }}/>
      {s.label}
    </span>
  );
};

const TypeBadge = ({ type }) => {
  const t = SVC_TYPE[type] || SVC_TYPE.ONE_TIME;
  return <span className={t.badgeClass}>{t.label}</span>;
};

// ─── ANIMATED NUMBER ─────────────────────────────────────────────────────────
const AnimNum = ({ value }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    let cur = 0;
    const step = Math.max(1, Math.ceil(value / 16));
    const t = setInterval(() => {
      cur = Math.min(cur + step, value);
      setN(cur);
      if (cur >= value) clearInterval(t);
    }, 40);
    return () => clearInterval(t);
  }, [value]);
  return <span>{n}</span>;
};

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function StaffMyService() {
  const [applications, setApplications] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [searchTerm,   setSearchTerm]   = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const navigate = useNavigate();

  useEffect(() => { fetchApplications(); }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true); setError(null);
      const res = await axiosInstance.get(`staff/${employeeId}/applications/`);
      if (res.data.success) setApplications(res.data.applications);
      else setApplications([]);
    } catch (err) {
      console.error(err);
      setError('Failed to load applications. Please try again.');
    } finally { setLoading(false); }
  };

  const filtered = applications.filter(app => {
    const matchSearch =
      app.applicationId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.serviceName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total:      applications.length,
    assigned:   applications.filter(a => a.status === 'ASSIGNED').length,
    inProgress: applications.filter(a => a.status === 'IN_PROGRESS').length,
    completed:  applications.filter(a => a.status === 'COMPLETED').length,
    recurring:  applications.filter(a => a.serviceType === 'RECURRING').length,
  };

  const filterTabs = [
    { key: 'All',         label: `All (${applications.length})` },
    { key: 'ASSIGNED',    label: `Assigned (${stats.assigned})` },
    { key: 'IN_PROGRESS', label: `In Progress (${stats.inProgress})` },
    { key: 'COMPLETED',   label: `Completed (${stats.completed})` },
  ];

  // ── SKELETON ──────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 12, marginBottom: 16 }}>
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 90 }}/>)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 80 }}/>)}
      </div>
    </div>
  );

  // ── ERROR ─────────────────────────────────────────────────────────────────
  if (error) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ textAlign: 'center', maxWidth: 360 }}>
        <div className="stat-icon stat-icon-red" style={{ margin: '0 auto 16px', width: 56, height: 56 }}>
          <AlertCircle size={24}/>
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 8 }}>
          Error Loading Data
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', marginBottom: 20, lineHeight: 1.6 }}>{error}</p>
        <button onClick={fetchApplications} className="btn btn-primary">
          <RefreshCw size={14}/> Try Again
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>

        {/* Title row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <div className="animate-fade-up">
            <p className="section-label" style={{ marginBottom: 4 }}>Staff Portal</p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.25rem,4vw,1.625rem)', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
              My Services
            </h1>
            <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>
              Manage and track your assigned service applications
            </p>
          </div>

          <div className="animate-fade-up d-1" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {stats.inProgress > 0 && (
              <button
                className="btn btn-secondary btn-sm"
                style={{ gap: 6, borderColor: 'var(--amber-border)', color: 'var(--amber)', background: 'var(--amber-bg)' }}
              >
                <Bell size={13} className="animate-pulse"/>
                {stats.inProgress} active
              </button>
            )}
            <button
              className="btn btn-ghost"
              onClick={fetchApplications}
              style={{ borderRadius: 'var(--r-sm)', border: '1px solid var(--border)', background: 'var(--surface)', padding: 8 }}
              title="Refresh"
            >
              <RefreshCw size={15}/>
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 12,
        }}>
          {/* Hero card */}
          <div
            className="animate-fade-up"
            style={{
              background: 'linear-gradient(135deg, #3B1FA8 0%, var(--violet) 100%)',
              borderRadius: 'var(--r-lg)', padding: 'clamp(14px,3vw,20px)',
              gridColumn: 'span 2',
              position: 'relative', overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(107,60,233,0.25)',
              minHeight: 90,
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            }}
          >
            <div style={{ position: 'absolute', right: -30, top: -30, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }}/>
            <div style={{ position: 'absolute', right: 30, bottom: -50, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }}/>
            <div>
              <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                Total Assigned
              </p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem,5vw,2rem)', fontWeight: 700, color: '#fff', lineHeight: 1 }}>
                <AnimNum value={stats.total}/>
              </p>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.55)', marginTop: 8 }}>
              {stats.recurring} recurring · {applications.filter(a=>a.serviceType==='ONE_TIME').length} one-time
            </p>
          </div>

          {[
            { label: 'Assigned',    val: stats.assigned,   iconClass: 'stat-icon-blue',   Icon: UserCheck  },
            { label: 'In Progress', val: stats.inProgress, iconClass: 'stat-icon-amber',  Icon: Activity   },
            { label: 'Completed',   val: stats.completed,  iconClass: 'stat-icon-green',  Icon: CheckCircle},
            { label: 'Recurring',   val: stats.recurring,  iconClass: 'stat-icon-violet', Icon: Layers     },
          ].map(({ label, val, iconClass, Icon }, i) => (
            <div
              key={label}
              className={`stat-card animate-fade-up d-${i + 1}`}
              style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 'clamp(12px,3vw,20px)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p className="stat-label">{label}</p>
                <div className={`stat-icon ${iconClass}`} style={{ width: 34, height: 34 }}><Icon size={15}/></div>
              </div>
              <div className="stat-value" style={{ fontSize: 'clamp(1.375rem,4vw,2rem)' }}>
                <AnimNum value={val}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Filter Tabs ───────────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 clamp(16px,4vw,32px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            {/* Tabs */}
            <div className="no-scrollbar" style={{ display: 'flex', gap: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              {filterTabs.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setStatusFilter(key)}
                  style={{
                    flexShrink: 0, padding: '14px 16px',
                    fontSize: '0.8125rem', fontWeight: 600,
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    color: statusFilter === key ? 'var(--violet)' : 'var(--text-3)',
                    borderBottom: `2px solid ${statusFilter === key ? 'var(--violet)' : 'transparent'}`,
                    transition: 'all 0.15s', whiteSpace: 'nowrap',
                    fontFamily: 'var(--font-body)',
                  }}
                >{label}</button>
              ))}
            </div>
            {/* Search */}
            <div className="search-wrap" style={{ flexShrink: 0, padding: '8px 0' }}>
              <Search size={14} className="search-icon"/>
              <input
                type="text"
                className="input"
                placeholder="Search…"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ width: 'min(220px, 100%)', paddingLeft: 36, minHeight: 36, padding: '6px 12px 6px 36px' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ───────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(16px,4vw,24px) clamp(16px,4vw,32px)' }}>

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
            <div className="stat-icon stat-icon-primary" style={{ margin: '0 auto 16px', width: 52, height: 52 }}>
              <Search size={22}/>
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-1)', marginBottom: 6 }}>
              No services found
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', marginBottom: 24, maxWidth: 360, margin: '0 auto 24px' }}>
              {searchTerm || statusFilter !== 'All'
                ? 'Try adjusting your search or filters.'
                : 'No services have been assigned to you yet.'}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              {(searchTerm || statusFilter !== 'All') && (
                <button
                  onClick={() => { setSearchTerm(''); setStatusFilter('All'); }}
                  className="btn btn-primary btn-sm"
                >
                  <Filter size={13}/> Clear Filters
                </button>
              )}
              <button onClick={() => navigate('/help')} className="btn btn-secondary btn-sm">
                <HelpCircle size={13}/> Get Help
              </button>
            </div>
          </div>
        ) : (
          <>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginBottom: 12 }}>
              Showing <strong style={{ color: 'var(--text-2)' }}>{filtered.length}</strong> of{' '}
              <strong style={{ color: 'var(--text-2)' }}>{applications.length}</strong> services
            </p>

            {/* Service list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map((app, i) => (
                <div
                  key={app.applicationId}
                  className={`card card-interactive animate-fade-up d-${Math.min(i + 1, 5)}`}
                  style={{ padding: 'clamp(14px,3vw,18px)' }}
                  onClick={() => navigate(`/services/${app.applicationId}`)}
                >
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'auto 1fr',
                    gap: '12px 16px',
                    alignItems: 'center',
                  }}>
                    {/* Icon */}
                    <div className="stat-icon stat-icon-violet" style={{ width: 42, height: 42, borderRadius: 'var(--r-md)' }}>
                      <Package size={18}/>
                    </div>

                    {/* Main info */}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
                          {app.serviceName}
                        </p>
                        <StatusBadge status={app.status}/>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 6 }}>
                        <TypeBadge type={app.serviceType}/>
                        {app.totalPeriods > 0 && (
                          <span className="badge badge-violet" style={{ gap: 3 }}>
                            <Layers size={9}/> {app.totalPeriods} periods
                          </span>
                        )}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                          ID: <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{app.applicationId?.slice(0,10)}…</span>
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{fmtDate(app.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action row */}
                  <div style={{ display: 'flex', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                    <button
                      onClick={e => { e.stopPropagation(); navigate(`/services/${app.applicationId}`); }}
                      className="btn btn-primary btn-sm"
                      style={{
                        flex: 1, background: 'var(--violet)', borderColor: 'var(--violet)',
                      }}
                    >
                      <Eye size={13}/> View Details
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); window.open(`/services/${app.applicationId}`, '_blank'); }}
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '0 12px' }}
                      title="Open in new tab"
                    >
                      <ExternalLink size={13}/>
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); navigate(`/services/${app.applicationId}`); }}
                      className="btn btn-ghost btn-sm"
                      style={{ marginLeft: 'auto', color: 'var(--text-3)', padding: '0 6px' }}
                    >
                      <ArrowRight size={14}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── Support Banner ────────────────────────────────────────────── */}
        {!loading && filtered.length > 0 && (
          <div
            className="animate-fade-up d-5"
            style={{
              marginTop: 16,
              background: 'var(--text-1)',
              borderRadius: 'var(--r-lg)',
              padding: 'clamp(14px,3vw,20px) clamp(16px,4vw,24px)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexWrap: 'wrap', gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="stat-icon" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', width: 40, height: 40 }}>
                <MessageSquare size={17}/>
              </div>
              <div>
                <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'white', fontSize: '0.9375rem' }}>
                  Need help with your services?
                </p>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8125rem', marginTop: 2 }}>
                  Avg response 2 min · 98% satisfaction
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="btn btn-primary btn-sm"
                style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.15)', color: 'white' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
              >
                <MessageSquare size={13}/> Chat Now
              </button>
              <button
                className="btn btn-secondary btn-sm"
                style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)' }}
                onClick={() => navigate('/help')}
              >
                <HelpCircle size={13}/> Help Center
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}