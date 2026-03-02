// StaffDashboard.jsx — App.css design system, mirrors UserDashboard pattern
import React, { useEffect, useState, useCallback } from 'react';
import axiosInstance from '@src/providers/axiosInstance';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase, CheckCircle, Clock, FileText, Activity,
  RefreshCw, Package, ArrowRight, Bell, Shield,
  UserCheck, FileCheck, FileX, FileClock, FileUp,
  AlertCircle, Layers, TrendingUp, Eye,
  ChevronRight, Circle, Zap,
} from 'lucide-react';
import '@src/App.css';

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const employeeId = localStorage.getItem('employeeId');

const daysAgo = d => {
  const n = Math.floor((Date.now() - new Date(d)) / 86400000);
  return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n}d ago`;
};

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const SVC_STATUS = {
  ASSIGNED:    { badgeClass: 'badge badge-blue',    dot: 'var(--blue)',   label: 'Assigned'    },
  IN_PROGRESS: { badgeClass: 'badge badge-amber',   dot: 'var(--amber)',  label: 'In Progress' },
  COMPLETED:   { badgeClass: 'badge badge-green',   dot: 'var(--green)',  label: 'Completed'   },
  PENDING:     { badgeClass: 'badge badge-neutral',  dot: 'var(--text-3)', label: 'Pending'     },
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

// ─── ANIMATED NUMBER ──────────────────────────────────────────────────────────
const AnimNum = ({ value }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    let cur = 0;
    const step = Math.max(1, Math.ceil(value / 18));
    const t = setInterval(() => {
      cur = Math.min(cur + step, value);
      setN(cur);
      if (cur >= value) clearInterval(t);
    }, 40);
    return () => clearInterval(t);
  }, [value]);
  return <span>{n}</span>;
};

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
const MiniProgress = ({ value, color = 'blue' }) => (
  <div className="progress-track" style={{ width: 80 }}>
    <div
      className={`progress-fill progress-fill-${color}`}
      style={{ width: `${Math.min(value, 100)}%` }}
    />
  </div>
);

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function StaffDashboard() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading,      setLoading]      = useState(true);

  const storedName = localStorage.getItem('staffName') || localStorage.getItem('employeeName') || 'Staff';
  const role       = localStorage.getItem('role') || 'STAFF';
  const firstName  = storedName.split(' ')[0];

  const fetchData = useCallback(async () => {
    if (!employeeId) return;
    setLoading(true);
    try {
      const res = await axiosInstance.get(`staff/${employeeId}/applications/`);
      if (res.data.success) setApplications(res.data.applications || []);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Derived stats ─────────────────────────────────────────────────────────
  const stats = {
    total:      applications.length,
    assigned:   applications.filter(a => a.status === 'ASSIGNED').length,
    inProgress: applications.filter(a => a.status === 'IN_PROGRESS').length,
    completed:  applications.filter(a => a.status === 'COMPLETED').length,
  };

  // Collect all docs across all applications
  const allDocs = [];
  applications.forEach(app => {
    const steps = app.applicationTrackStep || [];
    steps.forEach(s => (s.serviceDocument || []).forEach(d => allDocs.push({ ...d, serviceName: app.serviceName })));
    const periods = app.servicePeriod || [];
    periods.forEach(p => {
      (p.serviceDocument || []).forEach(d => allDocs.push({ ...d, serviceName: app.serviceName }));
      (p.periodStep || []).forEach(s => (s.serviceDocument || []).forEach(d => allDocs.push({ ...d, serviceName: app.serviceName })));
    });
  });

  const docStats = {
    total:     allDocs.length,
    pending:   allDocs.filter(d => d.status === 'PENDING').length,
    forReview: allDocs.filter(d => d.status === 'FOR_REVIEW').length,
    verified:  allDocs.filter(d => d.status === 'VERIFIED').length,
    rejected:  allDocs.filter(d => d.status === 'REJECTED').length,
  };

  const reviewQueue = allDocs.filter(d => d.status === 'FOR_REVIEW').slice(0, 4);
  const needsAction = docStats.forReview + docStats.rejected;

  // Recent 5 applications
  const recent = [...applications]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // Completion % per app
  const getPct = app => {
    const periods  = app.servicePeriod || [];
    const appSteps = app.applicationTrackStep || [];
    if (periods.length > 0)
      return Math.round((periods.filter(p => p.status === 'COMPLETED').length / periods.length) * 100);
    if (appSteps.length > 0)
      return Math.round((appSteps.filter(s => s.status === 'COMPLETED').length / appSteps.length) * 100);
    return { COMPLETED: 100, IN_PROGRESS: 50, ASSIGNED: 10, PENDING: 0 }[app.status] ?? 0;
  };

  // ── SKELETON ─────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ padding: 'clamp(16px,4vw,28px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 12, marginBottom: 20 }}>
        {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 90 }}/>)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="skeleton" style={{ height: 280 }}/>
        <div className="skeleton" style={{ height: 200 }}/>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div className="animate-fade-up">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <p className="section-label">Dashboard</p>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '2px 8px', borderRadius: 'var(--r-full)',
                  background: 'var(--violet-bg)', color: 'var(--violet)',
                  fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.06em',
                  textTransform: 'uppercase', border: '1px solid var(--violet-border)',
                }}>
                  <Shield size={8}/>
                  {role === 'ADMIN' ? 'Admin' : 'Staff'}
                </span>
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.25rem,4vw,1.625rem)', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
                Good to see you, {firstName} 👋
              </h1>
              <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>
                Here's your workload overview for today.
              </p>
            </div>

            <div className="animate-fade-up d-1" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {needsAction > 0 && (
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ borderColor: 'var(--amber-border)', color: 'var(--amber)', background: 'var(--amber-bg)', gap: 6 }}
                  onClick={() => navigate('/services')}
                >
                  <Bell size={13} className="animate-pulse"/>
                  {needsAction} action{needsAction > 1 ? 's' : ''}
                </button>
              )}
              <button
                className="btn btn-ghost"
                onClick={fetchData}
                style={{ border: '1px solid var(--border)', background: 'var(--surface)', padding: 8 }}
                title="Refresh"
              >
                <RefreshCw size={15}/>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>

        {/* ── Stat Cards ──────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 20 }}>

          {/* Hero — violet gradient */}
          <div
            className="animate-fade-up"
            style={{
              background: 'linear-gradient(135deg, #3B1FA8 0%, var(--violet) 100%)',
              borderRadius: 'var(--r-lg)', padding: 'clamp(14px,3vw,20px)',
              gridColumn: 'span 2', position: 'relative', overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(107,60,233,0.25)', minHeight: 90,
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
              {stats.inProgress} in progress · {stats.completed} completed
            </p>
          </div>

          {[
            { label: 'Assigned',    val: stats.assigned,    iconClass: 'stat-icon-blue',   Icon: UserCheck  },
            { label: 'In Progress', val: stats.inProgress,  iconClass: 'stat-icon-amber',  Icon: Activity   },
            { label: 'Completed',   val: stats.completed,   iconClass: 'stat-icon-green',  Icon: CheckCircle},
            { label: 'Docs',        val: docStats.total,    iconClass: 'stat-icon-violet', Icon: FileText   },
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

        {/* ── Main 2-col grid ─────────────────────────────────────── */}
        <div className="staff-dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>

          {/* LEFT — Recent services */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Recent Services table card */}
            <div className="card animate-fade-up d-2" style={{ overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Briefcase size={14} style={{ color: 'var(--text-3)' }}/>
                  <span className="section-label">Recent Services</span>
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--violet)', fontSize: '0.8125rem', fontWeight: 600, padding: '4px 8px' }}
                  onClick={() => navigate('/services')}
                >
                  View all <ArrowRight size={13}/>
                </button>
              </div>

              {recent.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center' }}>
                  <div className="stat-icon stat-icon-violet" style={{ width: 52, height: 52, margin: '0 auto 14px' }}>
                    <Package size={22}/>
                  </div>
                  <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>No services assigned yet</p>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>Your assigned services will appear here.</p>
                </div>
              ) : (
                <div>
                  {recent.map((app, i) => {
                    const pct = getPct(app);
                    return (
                      <div
                        key={app.applicationId}
                        onClick={() => navigate(`/services/${app.applicationId}`)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px',
                          borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none',
                          cursor: 'pointer', transition: 'background 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        {/* Icon */}
                        <div className="stat-icon stat-icon-violet" style={{ width: 36, height: 36, borderRadius: 'var(--r-sm)', flexShrink: 0 }}>
                          <Package size={15}/>
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', marginBottom: 4 }}>
                            {app.serviceName}
                          </p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <MiniProgress value={pct} color={pct === 100 ? 'green' : 'blue'}/>
                            <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600 }}>{pct}%</span>
                          </div>
                        </div>

                        {/* Right */}
                        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                          <StatusBadge status={app.status}/>
                          <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>{daysAgo(app.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Document breakdown */}
            {docStats.total > 0 && (
              <div className="card animate-fade-up d-3" style={{ overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FileText size={13} style={{ color: 'var(--text-3)' }}/>
                    <span className="section-label">Document Overview</span>
                  </div>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600 }}>
                    {docStats.total} total
                  </span>
                </div>
                <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { label: 'Verified',   count: docStats.verified,  color: 'green', barClass: 'progress-fill-green', Icon: FileCheck,  textColor: 'var(--green)' },
                    { label: 'To Review',  count: docStats.forReview, color: 'blue',  barClass: 'progress-fill-blue',  Icon: FileUp,     textColor: 'var(--blue)'  },
                    { label: 'Awaiting',   count: docStats.pending,   color: 'amber', barClass: 'progress-fill-amber', Icon: FileClock,  textColor: 'var(--amber)' },
                    { label: 'Rejected',   count: docStats.rejected,  color: 'red',   barClass: 'progress-fill-red',   Icon: FileX,      textColor: 'var(--red)'   },
                  ].map(({ label, count, barClass, Icon, textColor }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Icon size={12} style={{ color: textColor, flexShrink: 0 }}/>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-2)', fontWeight: 500 }}>{label}</span>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: textColor }}>{count}</span>
                        </div>
                        <div className="progress-track" style={{ height: 4 }}>
                          <div className={`progress-fill ${barClass}`}
                            style={{ width: docStats.total > 0 ? `${(count / docStats.total) * 100}%` : '0%' }}/>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT — sidebar widgets */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Document review queue */}
            {reviewQueue.length > 0 ? (
              <div className="card animate-fade-up d-3" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--blue-bg)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Eye size={13} style={{ color: 'var(--blue)' }}/>
                  <span className="section-label" style={{ color: 'var(--blue)' }}>Documents to Review</span>
                  <span style={{
                    marginLeft: 'auto', width: 18, height: 18, borderRadius: '50%',
                    background: 'var(--blue)', color: 'white', fontSize: '0.5625rem',
                    fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>{docStats.forReview}</span>
                </div>
                <div>
                  {reviewQueue.map((doc, i) => (
                    <div
                      key={doc.documentId || i}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px',
                        borderBottom: i < reviewQueue.length - 1 ? '1px solid var(--border)' : 'none',
                        cursor: 'pointer', transition: 'background 0.15s',
                      }}
                      onClick={() => navigate('/services')}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <div className="stat-icon stat-icon-blue" style={{ width: 30, height: 30, flexShrink: 0, borderRadius: 'var(--r-sm)' }}>
                        <FileUp size={12}/>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {doc.documentType}
                        </p>
                        <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {doc.serviceName || 'Service'}
                        </p>
                      </div>
                      <ChevronRight size={13} style={{ color: 'var(--text-3)', flexShrink: 0 }}/>
                    </div>
                  ))}
                </div>
                <div style={{ padding: '10px 16px' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ width: '100%', justifyContent: 'center', borderColor: 'var(--blue-border)', color: 'var(--blue)', background: 'var(--blue-bg)' }}
                    onClick={() => navigate('/services')}
                  >
                    Review all documents <ArrowRight size={13}/>
                  </button>
                </div>
              </div>
            ) : (
              <div className="card animate-fade-up d-3" style={{ padding: 20, textAlign: 'center' }}>
                <div className="stat-icon stat-icon-green" style={{ margin: '0 auto 10px' }}>
                  <CheckCircle size={18}/>
                </div>
                <p style={{ fontWeight: 600, color: 'var(--text-1)', fontSize: '0.875rem' }}>All Clear</p>
                <p style={{ color: 'var(--text-3)', fontSize: '0.8125rem', marginTop: 4 }}>No documents pending review</p>
              </div>
            )}

            {/* Workload breakdown */}
            <div className="card animate-fade-up d-4" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={13} style={{ color: 'var(--text-3)' }}/>
                <span className="section-label">Workload</span>
              </div>
              <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Assigned',    val: stats.assigned,   total: stats.total, color: 'blue',   barClass: 'progress-fill-blue'  },
                  { label: 'In Progress', val: stats.inProgress, total: stats.total, color: 'amber',  barClass: 'progress-fill-amber' },
                  { label: 'Completed',   val: stats.completed,  total: stats.total, color: 'green',  barClass: 'progress-fill-green' },
                ].map(({ label, val, total, barClass }) => (
                  <div key={label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-2)', fontWeight: 500 }}>{label}</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-1)' }}>{val} / {total}</span>
                    </div>
                    <div className="progress-track">
                      <div className={`progress-fill ${barClass}`}
                        style={{ width: total > 0 ? `${(val / total) * 100}%` : '0%' }}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div className="card animate-fade-up d-5" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Zap size={13} style={{ color: 'var(--text-3)' }}/>
                <span className="section-label">Quick Actions</span>
              </div>
              <div style={{ padding: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'My Services',  Icon: Package,    path: '/services',   iconClass: 'stat-icon-violet' },
                  { label: 'Amendment',    Icon: Layers,     path: '/amendment',  iconClass: 'stat-icon-blue'   },
                  { label: 'Profile',      Icon: UserCheck,  path: '/profile',    iconClass: 'stat-icon-green'  },
                  { label: 'Help',         Icon: Activity,   path: '/help',       iconClass: 'stat-icon-amber'  },
                ].map(({ label, Icon, path, iconClass }) => (
                  <button
                    key={label}
                    onClick={() => navigate(path)}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                      padding: '14px 8px', borderRadius: 'var(--r-md)',
                      background: 'var(--surface-2)', border: '1px solid var(--border)',
                      cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'var(--font-body)',
                      minHeight: 72,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.borderColor = 'var(--border-2)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'var(--surface-2)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                  >
                    <div className={`stat-icon ${iconClass}`} style={{ width: 32, height: 32 }}>
                      <Icon size={15}/>
                    </div>
                    <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-2)' }}>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom Banner ────────────────────────────────────────── */}
        {applications.length > 0 && (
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
                <Activity size={17}/>
              </div>
              <div>
                <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'white', fontSize: '0.9375rem' }}>
                  {stats.inProgress > 0
                    ? `${stats.inProgress} service${stats.inProgress > 1 ? 's' : ''} currently in progress`
                    : stats.completed === stats.total && stats.total > 0
                    ? 'All services completed 🎉'
                    : 'No services in progress'}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8125rem', marginTop: 2 }}>
                  {needsAction > 0 ? `${needsAction} document${needsAction > 1 ? 's need' : ' needs'} your attention` : 'Everything is up to date'}
                </p>
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/services')}
              style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.15)', color: 'white', flexShrink: 0 }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
            >
              View all services <ArrowRight size={14}/>
            </button>
          </div>
        )}
      </div>

      {/* Responsive 2-col on ≥ 900px */}
      <style>{`
        @media (min-width: 900px) {
          .staff-dashboard-grid {
            grid-template-columns: 1fr 320px !important;
          }
        }
      `}</style>
    </div>
  );
}