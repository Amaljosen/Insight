// UserDashboard.jsx
import React, { useEffect, useState, useCallback } from 'react';
import axiosInstance from '@src/providers/axiosInstance';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, Bell, Briefcase, CheckCircle, Clock,
  FileText, Activity, RefreshCw, Package,
  BarChart3, Shield, CircleAlert, Sparkles, Upload,
} from 'lucide-react';

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmtMoney = v => `₹${parseInt(v || 0).toLocaleString('en-IN')}`;
const daysAgo  = d => {
  const n = Math.floor((Date.now() - new Date(d)) / 86400000);
  return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n}d ago`;
};

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const STATUS = {
  NOT_STARTED: { label: 'Pending',     badgeClass: 'badge badge-amber',  dot: '#D4870A' },
  IN_PROGRESS: { label: 'In Progress', badgeClass: 'badge badge-blue',   dot: 'var(--blue)' },
  COMPLETED:   { label: 'Completed',   badgeClass: 'badge badge-green',  dot: 'var(--green)' },
  ON_HOLD:     { label: 'On Hold',     badgeClass: 'badge badge-amber',  dot: '#D4870A' },
  CANCELLED:   { label: 'Cancelled',   badgeClass: 'badge badge-red',    dot: 'var(--red)' },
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

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const s = STATUS[status] || STATUS.NOT_STARTED;
  return (
    <span className={s.badgeClass}>
      <span className="badge-dot" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
};

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function UserDashboard() {
  const navigate = useNavigate();
  const userId   = localStorage.getItem('userId');

  const [services, setServices] = useState([]);
  const [loading,  setLoading]  = useState(true);

  const fetchData = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/my-services/${userId}`);
      if (res.data.success) setServices(res.data.services || []);
    } catch {}
    finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Derived values ────────────────────────────────────────────────────────
  const stats = {
    total:     services.length,
    active:    services.filter(s => s.status === 'IN_PROGRESS').length,
    completed: services.filter(s => s.status === 'COMPLETED').length,
    pending:   services.filter(s => s.status === 'NOT_STARTED').length,
  };

  const allDocs = [];
  services.forEach(svc => {
    svc.application?.applicationTrackStep?.forEach(s => (s.serviceDocument||[]).forEach(d => allDocs.push(d)));
    svc.application?.servicePeriod?.forEach(p => {
      (p.serviceDocument||[]).forEach(d => allDocs.push(d));
      (p.periodStep||[]).forEach(s => (s.serviceDocument||[]).forEach(d => allDocs.push(d)));
    });
  });

  const docStats = {
    pending:  allDocs.filter(d => d.status === 'PENDING').length,
    review:   allDocs.filter(d => d.status === 'UPLOADED').length,
    verified: allDocs.filter(d => d.status === 'VERIFIED').length,
    rejected: allDocs.filter(d => d.status === 'REJECTED').length,
  };
  const needAction = docStats.pending + docStats.rejected;
  const totalSpend = services.reduce((a, s) => a + parseFloat(s.service?.finalIndividualPrice || 0), 0);

  const recent = [...services]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const actionServices = services.filter(svc => {
    const docs = [];
    svc.application?.applicationTrackStep?.forEach(s => (s.serviceDocument||[]).forEach(d => docs.push(d)));
    svc.application?.servicePeriod?.forEach(p => {
      (p.serviceDocument||[]).forEach(d => docs.push(d));
      (p.periodStep||[]).forEach(s => (s.serviceDocument||[]).forEach(d => docs.push(d)));
    });
    const hasErr = svc.application?.applicationTrackStep?.some(s => s.status === 'ERROR')
      || svc.application?.servicePeriod?.some(p => p.periodStep?.some(s => s.status === 'ERROR'));
    return docs.some(d => d.status === 'PENDING' || d.status === 'REJECTED') || hasErr;
  }).slice(0, 4);

  const getPct = (svc) => {
    const appSteps = svc.application?.applicationTrackStep || [];
    const periods  = svc.application?.servicePeriod || [];
    let pct = { NOT_STARTED:0, IN_PROGRESS:50, COMPLETED:100, ON_HOLD:30, CANCELLED:0 }[svc.status] ?? 0;
    if (periods.length > 0) pct = Math.round((periods.filter(p => p.status === 'COMPLETED').length / periods.length) * 100);
    else if (appSteps.length > 0) pct = Math.round((appSteps.filter(s => s.status === 'COMPLETED').length / appSteps.length) * 100);
    return pct;
  };

  const name = localStorage.getItem('userName') || 'there';

  // ── SKELETON ──────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 16 }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 90 }} />
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="skeleton" style={{ height: 280 }} />
        <div className="skeleton" style={{ height: 180 }} />
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <div style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: 'clamp(16px, 4vw, 28px) clamp(16px, 4vw, 32px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div className="animate-fade-up">
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
              Dashboard
            </p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.25rem, 4vw, 1.625rem)', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
              Good to see you, {name.split(' ')[0]} 👋
            </h1>
            <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>
              Overview of your services and documents.
            </p>
          </div>

          <div className="animate-fade-up d-1" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {needAction > 0 && (
              <button
                className="btn btn-secondary btn-sm"
                style={{ gap: 6, borderColor: 'var(--amber-border)', color: 'var(--amber)', background: 'var(--amber-bg)' }}
                onClick={() => navigate('/my-services')}
              >
                <Bell size={13} className="animate-pulse" />
                {needAction} action{needAction > 1 ? 's' : ''}
              </button>
            )}
            <button
              className="btn btn-ghost"
              onClick={fetchData}
              style={{ borderRadius: 'var(--r-sm)', border: '1px solid var(--border)', background: 'var(--surface)', padding: '8px' }}
              title="Refresh"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: 'clamp(16px, 4vw, 28px) clamp(16px, 4vw, 32px)', maxWidth: 1280 }}>

        {/* ── Stat Cards ───────────────────────────────────────────────────── */}
        {/* Hero card + 4 stat cards
            Mobile:  hero spans 2 cols, stats in 2x2 grid
            Desktop: hero spans 2 cols, 4 stats beside it */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 12,
          marginBottom: 20,
        }}>

          {/* Total Spend – hero card */}
          <div
            className="animate-fade-up"
            style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, #2449C8 100%)',
              borderRadius: 'var(--r-lg)', padding: 'clamp(14px, 3vw, 20px)',
              gridColumn: 'span 2',
              position: 'relative', overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(53,99,233,0.25)',
              minHeight: 90,
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            }}
          >
            <div style={{ position: 'absolute', right: -30, top: -30, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
            <div style={{ position: 'absolute', right: 30, bottom: -50, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
            <div>
              <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                Total Invested
              </p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 5vw, 2rem)', fontWeight: 700, color: '#fff', lineHeight: 1 }}>
                {fmtMoney(totalSpend)}
              </p>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.55)', marginTop: 8 }}>
              {stats.total} service{stats.total !== 1 ? 's' : ''} purchased
            </p>
          </div>

          {[
            { label: 'Active',    val: stats.active,    iconClass: 'stat-icon-blue',   Icon: Activity    },
            { label: 'Completed', val: stats.completed, iconClass: 'stat-icon-green',  Icon: CheckCircle },
            { label: 'Pending',   val: stats.pending,   iconClass: 'stat-icon-amber',  Icon: Clock       },
            { label: 'Documents', val: allDocs.length,  iconClass: 'stat-icon-violet', Icon: FileText    },
          ].map(({ label, val, iconClass, Icon }, i) => (
            <div
              key={label}
              className={`stat-card animate-fade-up d-${i + 1}`}
              style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 'clamp(12px, 3vw, 20px)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p className="stat-label">{label}</p>
                <div className={`stat-icon ${iconClass}`} style={{ width: 34, height: 34 }}><Icon size={15} /></div>
              </div>
              <div>
                <div className="stat-value" style={{ fontSize: 'clamp(1.375rem, 4vw, 2rem)' }}>
                  <AnimNum value={val} />
                </div>
                {needAction > 0 && label === 'Documents' && (
                  <p style={{ fontSize: '0.6875rem', color: 'var(--amber)', fontWeight: 600, marginTop: 4 }}>
                    {needAction} need action
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* ── Main Grid
              Mobile:  single column stack
              Desktop: 1fr + 300px sidebar ────────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',  /* mobile: single col */
          gap: 16,
        }}
          /* desktop override via inline media — we use a wrapper with class */
        >
          {/* We use a CSS class for desktop 2-col */}
          <div className="dashboard-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr)',
            gap: 16,
          }}>
            {/* Recent Services Table */}
            <div className="card animate-fade-up d-2" style={{ overflow: 'hidden' }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 18px', borderBottom: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Briefcase size={14} style={{ color: 'var(--text-3)' }} />
                  <span className="section-label">Recent Services</span>
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: 600, padding: '4px 8px' }}
                  onClick={() => navigate('/my-services')}
                >
                  View all <ArrowRight size={13} />
                </button>
              </div>

              {recent.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', textAlign: 'center' }}>
                  <Package size={28} style={{ color: 'var(--border-2)', marginBottom: 10 }} />
                  <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4, fontSize: '0.9375rem' }}>No services yet</p>
                  <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate('/services')}>
                    Browse Services
                  </button>
                </div>
              ) : (
                <div>
                  {recent.map((svc, i) => {
                    const pct = getPct(svc);
                    const svcDocs = [];
                    svc.application?.applicationTrackStep?.forEach(s => (s.serviceDocument||[]).forEach(d => svcDocs.push(d)));
                    svc.application?.servicePeriod?.forEach(p => {
                      (p.serviceDocument||[]).forEach(d => svcDocs.push(d));
                      (p.periodStep||[]).forEach(s => (s.serviceDocument||[]).forEach(d => svcDocs.push(d)));
                    });
                    const svcPending = svcDocs.filter(d => d.status === 'PENDING' || d.status === 'REJECTED').length;

                    return (
                      <div
                        key={svc.myServiceId}
                        onClick={() => navigate('/my-services')}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12,
                          padding: '12px 18px',
                          borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none',
                          cursor: 'pointer', transition: 'background 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        {/* Thumb */}
                        <div style={{ width: 38, height: 38, borderRadius: 'var(--r-sm)', overflow: 'hidden', flexShrink: 0, background: 'var(--surface-3)' }}>
                          <img
                            src={svc.service?.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(svc.service?.name || 'S')}&background=E8ECF4&color=4A5168&size=80`}
                            alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                            <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                              {svc.service?.name}
                            </p>
                            {svcPending > 0 && (
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--amber)', flexShrink: 0 }} className="animate-pulse" />
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="progress-track" style={{ flex: 1, maxWidth: 100 }}>
                              <div
                                className={`progress-fill ${pct === 100 ? 'progress-fill-green' : 'progress-fill-blue'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600 }}>{pct}%</span>
                          </div>
                        </div>

                        {/* Right — hide date on tiny screens to keep clean */}
                        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                          <StatusBadge status={svc.status} />
                          <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>{daysAgo(svc.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column widgets — stack below on mobile, sidebar on desktop */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Actions */}
              {actionServices.length > 0 ? (
                <div className="card animate-fade-up d-3" style={{ overflow: 'hidden' }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '12px 16px', borderBottom: '1px solid var(--border)',
                    background: 'var(--amber-bg)',
                  }}>
                    <CircleAlert size={13} style={{ color: 'var(--amber)' }} />
                    <span className="section-label" style={{ color: 'var(--amber)' }}>Action Required</span>
                  </div>
                  <div>
                    {actionServices.map((svc, i) => (
                      <div
                        key={svc.myServiceId}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
                          borderBottom: i < actionServices.length - 1 ? '1px solid var(--border)' : 'none',
                          cursor: 'pointer',
                        }}
                        onClick={() => navigate('/my-services')}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <div style={{ width: 32, height: 32, borderRadius: 'var(--r-sm)', overflow: 'hidden', flexShrink: 0, background: 'var(--surface-3)' }}>
                          <img
                            src={svc.service?.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(svc.service?.name || 'S')}&background=E8ECF4&color=4A5168&size=60`}
                            alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                            {svc.service?.name}
                          </p>
                          <p style={{ fontSize: '0.6875rem', color: 'var(--amber)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                            <Upload size={9} /> Upload docs
                          </p>
                        </div>
                        <ArrowRight size={13} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
                      </div>
                    ))}
                  </div>
                  <div style={{ padding: '10px 16px' }}>
                    <button
                      className="btn btn-secondary btn-block"
                      style={{ borderColor: 'var(--amber-border)', color: 'var(--amber)', background: 'var(--amber-bg)', fontSize: '0.8125rem' }}
                      onClick={() => navigate('/my-services')}
                    >
                      Resolve all issues
                    </button>
                  </div>
                </div>
              ) : (
                <div className="card animate-fade-up d-3" style={{ padding: 20, textAlign: 'center' }}>
                  <div className="stat-icon stat-icon-green" style={{ margin: '0 auto 10px' }}>
                    <Shield size={18} />
                  </div>
                  <p style={{ fontWeight: 600, color: 'var(--text-1)', fontSize: '0.875rem' }}>All Clear</p>
                  <p style={{ color: 'var(--text-3)', fontSize: '0.8125rem', marginTop: 4 }}>No actions needed</p>
                </div>
              )}

              {/* Documents breakdown */}
              {allDocs.length > 0 && (
                <div className="card animate-fade-up d-4" style={{ overflow: 'hidden' }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FileText size={13} style={{ color: 'var(--text-3)' }} />
                    <span className="section-label">Documents</span>
                    <span style={{ marginLeft: 'auto', fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600 }}>
                      {allDocs.length} total
                    </span>
                  </div>
                  <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      { label: 'Verified',  count: docStats.verified, barClass: 'progress-fill-green', textColor: 'var(--green)' },
                      { label: 'In Review', count: docStats.review,   barClass: 'progress-fill-blue',  textColor: 'var(--blue)'  },
                      { label: 'Pending',   count: docStats.pending,  barClass: 'progress-fill-amber', textColor: 'var(--amber)' },
                      { label: 'Rejected',  count: docStats.rejected, barClass: 'progress-fill-red',   textColor: 'var(--red)'   },
                    ].map(({ label, count, barClass, textColor }) => (
                      <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 26, textAlign: 'right', flexShrink: 0 }}>
                          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: textColor }}>{count}</span>
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-2)', fontWeight: 500 }}>{label}</span>
                          </div>
                          <div className="progress-track" style={{ height: 4 }}>
                            <div className={`progress-fill ${barClass}`}
                              style={{ width: allDocs.length > 0 ? `${(count / allDocs.length) * 100}%` : '0%' }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick nav — 2×2 grid, always */}
              <div className="card animate-fade-up d-5" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={13} style={{ color: 'var(--text-3)' }} />
                  <span className="section-label">Quick Access</span>
                </div>
                <div style={{ padding: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {[
                    { label: 'Browse',    Icon: BarChart3, path: '/services',    iconClass: 'stat-icon-primary' },
                    { label: 'Services',  Icon: Package,   path: '/my-services', iconClass: 'stat-icon-violet' },
                    { label: 'Documents', Icon: FileText,  path: '/documents',   iconClass: 'stat-icon-blue'   },
                    { label: 'Help',      Icon: Sparkles,  path: '/help',        iconClass: 'stat-icon-amber'  },
                  ].map(({ label, Icon, path, iconClass }) => (
                    <button
                      key={label}
                      onClick={() => navigate(path)}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                        padding: '14px 8px', borderRadius: 'var(--r-md)',
                        background: 'var(--surface-2)', border: '1px solid var(--border)',
                        cursor: 'pointer', transition: 'all 0.15s',
                        fontFamily: 'var(--font-body)',
                        minHeight: 72,
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.borderColor = 'var(--border-2)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'var(--surface-2)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                    >
                      <div className={`stat-icon ${iconClass}`} style={{ width: 32, height: 32 }}>
                        <Icon size={15} />
                      </div>
                      <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-2)' }}>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom Banner ────────────────────────────────────────────── */}
        {services.length > 0 && (
          <div
            className="animate-fade-up d-5"
            style={{
              marginTop: 16,
              background: 'var(--text-1)',
              borderRadius: 'var(--r-lg)',
              padding: 'clamp(14px, 3vw, 20px) clamp(16px, 4vw, 24px)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexWrap: 'wrap', gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="stat-icon" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', width: 40, height: 40 }}>
                <Activity size={17} />
              </div>
              <div>
                <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'white', fontSize: '0.9375rem' }}>
                  {stats.active > 0
                    ? `${stats.active} service${stats.active > 1 ? 's' : ''} being processed`
                    : stats.completed === stats.total && stats.total > 0
                    ? 'All services completed 🎉'
                    : 'Get started with a service'}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8125rem', marginTop: 2 }}>
                  {needAction > 0 ? `${needAction} document${needAction > 1 ? 's need' : ' needs'} your attention` : 'Everything is up to date'}
                </p>
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/my-services')}
              style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.15)', color: 'white', flexShrink: 0 }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/*
        Inline responsive style for the dashboard grid:
        We can't use CSS file here without adding a class, so we inject a style tag.
        On ≥ 900px: show two-column layout (recent | sidebar).
      */}
      <style>{`
        @media (min-width: 900px) {
          .dashboard-grid {
            grid-template-columns: 1fr 300px !important;
          }
        }
      `}</style>
    </div>
  );
}