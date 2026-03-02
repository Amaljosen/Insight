// AdminDashboard.jsx — App.css design system
// Mirrors UserDashboard / StaffDashboard patterns exactly
import React, { useEffect, useState, useCallback } from 'react';
import axiosInstance from '@src/providers/axiosInstance';
import { useNavigate } from 'react-router-dom';
import {
  Activity, ArrowRight, BarChart3, Bell, Briefcase,
  CheckCircle, Clock, FileText, Package, RefreshCw,
  Shield, ShieldCheck, TrendingUp, UserCheck, Users,
  Zap, ChevronRight, AlertCircle, DollarSign, Layers,
  Building, Eye,
} from 'lucide-react';
import '@src/App.css';

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmtMoney = v => `₹${parseInt(v || 0).toLocaleString('en-IN')}`;

const daysAgo = d => {
  const n = Math.floor((Date.now() - new Date(d)) / 86400000);
  return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n}d ago`;
};

const fmtDate = d =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—';

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const ORDER_STATUS = {
  PENDING:     { badgeClass: 'badge badge-amber',   dot: 'var(--amber)',  label: 'Unassigned' },
  ASSIGNED:    { badgeClass: 'badge badge-blue',    dot: 'var(--blue)',   label: 'Assigned'   },
  IN_PROGRESS: { badgeClass: 'badge badge-violet',  dot: 'var(--violet)', label: 'In Progress'},
  COMPLETED:   { badgeClass: 'badge badge-green',   dot: 'var(--green)',  label: 'Completed'  },
};

const StatusBadge = ({ status }) => {
  const s = ORDER_STATUS[status] || ORDER_STATUS.PENDING;
  return (
    <span className={s.badgeClass}>
      <span className="badge-dot" style={{ background: s.dot }}/>
      {s.label}
    </span>
  );
};

// ─── ANIMATED NUMBER ──────────────────────────────────────────────────────────
const AnimNum = ({ value, prefix = '' }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!value) return;
    let cur = 0;
    const step = Math.max(1, Math.ceil(value / 20));
    const t = setInterval(() => {
      cur = Math.min(cur + step, value);
      setN(cur);
      if (cur >= value) clearInterval(t);
    }, 35);
    return () => clearInterval(t);
  }, [value]);
  return <span>{prefix}{n.toLocaleString('en-IN')}</span>;
};

// ─── MINI PROGRESS ────────────────────────────────────────────────────────────
const MiniProgress = ({ value, color = 'blue' }) => (
  <div className="progress-track" style={{ width: 72 }}>
    <div
      className={`progress-fill progress-fill-${color}`}
      style={{ width: `${Math.min(value, 100)}%` }}
    />
  </div>
);

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [employees,    setEmployees]    = useState([]);
  const [services,     setServices]     = useState([]);
  const [departments,  setDepartments]  = useState([]);
  const [loading,      setLoading]      = useState(true);

  const storedName = localStorage.getItem('adminName') || localStorage.getItem('employeeName') || 'Admin';
  const firstName  = storedName.split(' ')[0];

  // ── Fetch all data ────────────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [appRes, empRes, svcRes, deptRes] = await Promise.allSettled([
        axiosInstance.get('/applications'),
        axiosInstance.get('/employee', { params: { page: 1, limit: 100 } }),
        axiosInstance.get('/service',  { params: { page: 1, limit: 100 } }),
        axiosInstance.get('/department', { params: { page: 1, limit: 50 } }),
      ]);

      if (appRes.status === 'fulfilled' && appRes.value.data.success)
        setApplications(appRes.value.data.applications || []);

      if (empRes.status === 'fulfilled') {
        const d = empRes.value.data;
        setEmployees(Array.isArray(d.data) ? d.data : []);
      }

      if (svcRes.status === 'fulfilled') {
        const d = svcRes.value.data;
        setServices(d.data || d.services || []);
      }

      if (deptRes.status === 'fulfilled') {
        const d = deptRes.value.data;
        setDepartments(
          Array.isArray(d.data) ? d.data :
          Array.isArray(d.departments) ? d.departments : []
        );
      }
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Derived stats ─────────────────────────────────────────────────────────
  const orderStats = {
    total:      applications.length,
    unassigned: applications.filter(a => a.status === 'PENDING').length,
    assigned:   applications.filter(a => a.status === 'ASSIGNED').length,
    completed:  applications.filter(a => a.status === 'COMPLETED').length,
  };

  const empStats = {
    total:  employees.length,
    active: employees.filter(e => e.status === 'ACTIVE').length,
  };

  // Estimated revenue from applications
  const totalRevenue = applications.reduce(
    (sum, a) => sum + parseFloat(a.amount || a.service?.finalIndividualPrice || 0), 0
  );

  // Department employee counts
  const deptCounts = {};
  employees.forEach(e => {
    const key = e.departmentId || e.department || '__other';
    deptCounts[key] = (deptCounts[key] || 0) + 1;
  });

  // Recent 6 orders
  const recentOrders = [...applications]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  // Employee initials helper
  const initials = name =>
    (name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const needsAction = orderStats.unassigned;

  // ── SKELETON ─────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ padding: 'clamp(16px,4vw,28px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12, marginBottom: 20 }}>
        {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 90 }}/>)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="skeleton" style={{ height: 320 }}/>
        <div className="skeleton" style={{ height: 200 }}/>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>

            <div className="animate-fade-up">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <p className="section-label">Admin Dashboard</p>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '2px 8px', borderRadius: 'var(--r-full)',
                  background: 'var(--primary-light)', color: 'var(--primary)',
                  fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.06em',
                  textTransform: 'uppercase', border: '1px solid var(--primary-border)',
                }}>
                  <ShieldCheck size={8}/> Administrator
                </span>
              </div>
              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.25rem,4vw,1.625rem)',
                fontWeight: 700, color: 'var(--text-1)', marginBottom: 4,
              }}>
                Good to see you, {firstName} 👋
              </h1>
              <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>
                Here's your platform overview for today.
              </p>
            </div>

            <div className="animate-fade-up d-1" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {needsAction > 0 && (
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ borderColor: 'var(--amber-border)', color: 'var(--amber)', background: 'var(--amber-bg)', gap: 6 }}
                  onClick={() => navigate('/orders')}
                >
                  <Bell size={13} className="animate-pulse"/>
                  {needsAction} unassigned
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
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))',
          gap: 12, marginBottom: 20,
        }}>

          {/* Hero — Revenue */}
          <div
            className="animate-fade-up"
            style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, #1A3FAF 100%)',
              borderRadius: 'var(--r-lg)',
              padding: 'clamp(14px,3vw,20px)',
              gridColumn: 'span 2',
              position: 'relative', overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(53,99,233,0.28)',
              minHeight: 90,
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            }}
          >
            <div style={{ position: 'absolute', right: -30, top: -30, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }}/>
            <div style={{ position: 'absolute', right: 30, bottom: -50, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }}/>
            <div>
              <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                Total Revenue
              </p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.375rem,5vw,2rem)', fontWeight: 700, color: '#fff', lineHeight: 1 }}>
                <AnimNum value={Math.round(totalRevenue)} prefix="₹"/>
              </p>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.55)', marginTop: 8 }}>
              {orderStats.total} total orders · {orderStats.completed} completed
            </p>
          </div>

          {/* Stat mini-cards */}
          {[
            { label: 'Orders',      val: orderStats.total,      Icon: Package,    iconClass: 'stat-icon-violet' },
            { label: 'Unassigned',  val: orderStats.unassigned, Icon: Clock,      iconClass: 'stat-icon-amber'  },
            { label: 'Employees',   val: empStats.total,        Icon: Users,      iconClass: 'stat-icon-blue'   },
            { label: 'Services',    val: services.length,       Icon: Briefcase,  iconClass: 'stat-icon-green'  },
          ].map(({ label, val, Icon, iconClass }, i) => (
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
        <div className="admin-dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>

          {/* ── LEFT COLUMN ─────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Recent Orders table card */}
            <div className="card animate-fade-up d-2" style={{ overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Package size={14} style={{ color: 'var(--text-3)' }}/>
                  <span className="section-label">Recent Orders</span>
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: 600, padding: '4px 8px' }}
                  onClick={() => navigate('/orders')}
                >
                  View all <ArrowRight size={13}/>
                </button>
              </div>

              {recentOrders.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center' }}>
                  <div className="stat-icon stat-icon-primary" style={{ width: 52, height: 52, margin: '0 auto 14px' }}>
                    <Package size={22}/>
                  </div>
                  <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>No orders yet</p>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>Orders will appear here once placed.</p>
                </div>
              ) : (
                /* Scrollable table */
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 540 }}>
                    <thead>
                      <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                        {['Order', 'Client', 'Value', 'Status', 'Date'].map(h => (
                          <th key={h} style={{
                            padding: '9px 14px', textAlign: 'left',
                            fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-3)',
                            textTransform: 'uppercase', letterSpacing: '0.07em',
                          }}>{h}</th>
                        ))}
                        <th style={{ padding: '9px 14px', width: 60 }}/>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((app, i) => (
                        <tr
                          key={app.applicationId}
                          style={{ borderBottom: i < recentOrders.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer', transition: 'background 0.13s' }}
                          onClick={() => navigate(`/orders/${app.applicationId}`)}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          {/* Order name */}
                          <td style={{ padding: '11px 14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div className="stat-icon stat-icon-primary" style={{ width: 32, height: 32, borderRadius: 'var(--r-sm)', flexShrink: 0 }}>
                                <Package size={13}/>
                              </div>
                              <div>
                                <p style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-1)', maxWidth: 160, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                                  {app.serviceName}
                                </p>
                                <p style={{ fontSize: '0.625rem', color: 'var(--text-3)', marginTop: 1, fontFamily: 'monospace' }}>
                                  {app.applicationId?.slice(0, 10)}…
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Client */}
                          <td style={{ padding: '11px 14px' }}>
                            <p style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-1)' }}>
                              {app.clientName || '—'}
                            </p>
                          </td>

                          {/* Value */}
                          <td style={{ padding: '11px 14px' }}>
                            <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-1)' }}>
                              {fmtMoney(app.amount || app.service?.finalIndividualPrice || 0)}
                            </p>
                          </td>

                          {/* Status */}
                          <td style={{ padding: '11px 14px' }}>
                            <StatusBadge status={app.status}/>
                          </td>

                          {/* Date */}
                          <td style={{ padding: '11px 14px' }}>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{daysAgo(app.createdAt)}</p>
                          </td>

                          {/* Arrow */}
                          <td style={{ padding: '11px 14px' }}>
                            <ChevronRight size={14} style={{ color: 'var(--text-3)' }}/>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Order status breakdown */}
            <div className="card animate-fade-up d-3" style={{ overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BarChart3 size={13} style={{ color: 'var(--text-3)' }}/>
                  <span className="section-label">Order Breakdown</span>
                </div>
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600 }}>{orderStats.total} total</span>
              </div>
              <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Completed',  count: orderStats.completed,  bar: 'progress-fill-green', color: 'var(--green)'  },
                  { label: 'Assigned',   count: orderStats.assigned,   bar: 'progress-fill-blue',  color: 'var(--blue)'   },
                  { label: 'Unassigned', count: orderStats.unassigned, bar: 'progress-fill-amber', color: 'var(--amber)'  },
                ].map(({ label, count, bar, color }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-2)', fontWeight: 500 }}>{label}</span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color }}>{count}</span>
                      </div>
                      <div className="progress-track" style={{ height: 5 }}>
                        <div className={`progress-fill ${bar}`}
                          style={{ width: orderStats.total > 0 ? `${(count / orderStats.total) * 100}%` : '0%' }}/>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* ── RIGHT SIDEBAR ────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Unassigned alert */}
            {orderStats.unassigned > 0 ? (
              <div className="card animate-fade-up d-2" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--amber-bg)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AlertCircle size={13} style={{ color: 'var(--amber)' }}/>
                  <span className="section-label" style={{ color: 'var(--amber)' }}>Action Required</span>
                  <span style={{
                    marginLeft: 'auto', width: 18, height: 18, borderRadius: '50%',
                    background: 'var(--amber)', color: 'white', fontSize: '0.5625rem',
                    fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>{orderStats.unassigned}</span>
                </div>
                <div style={{ padding: '14px 16px' }}>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 12 }}>
                    <strong style={{ color: 'var(--amber)' }}>{orderStats.unassigned}</strong> order{orderStats.unassigned > 1 ? 's' : ''} waiting to be assigned to staff members.
                  </p>
                  <button
                    className="btn btn-sm"
                    style={{ width: '100%', justifyContent: 'center', borderColor: 'var(--amber-border)', color: 'var(--amber)', background: 'var(--amber-bg)' }}
                    onClick={() => navigate('/orders')}
                  >
                    Assign Now <ArrowRight size={13}/>
                  </button>
                </div>
              </div>
            ) : (
              <div className="card animate-fade-up d-2" style={{ padding: 20, textAlign: 'center' }}>
                <div className="stat-icon stat-icon-green" style={{ margin: '0 auto 10px' }}>
                  <CheckCircle size={18}/>
                </div>
                <p style={{ fontWeight: 600, color: 'var(--text-1)', fontSize: '0.875rem' }}>All Clear</p>
                <p style={{ color: 'var(--text-3)', fontSize: '0.8125rem', marginTop: 4 }}>No unassigned orders</p>
              </div>
            )}

            {/* Employee overview */}
            <div className="card animate-fade-up d-3" style={{ overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Users size={13} style={{ color: 'var(--text-3)' }}/>
                  <span className="section-label">Employees</span>
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 600, padding: '2px 6px' }}
                  onClick={() => navigate('/employees')}
                >
                  View all <ChevronRight size={12}/>
                </button>
              </div>

              {/* Active vs inactive */}
              <div style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                  {[
                    { label: 'Active',   val: empStats.active,                 color: 'var(--green)',  bg: 'var(--green-bg)'  },
                    { label: 'Inactive', val: empStats.total - empStats.active, color: 'var(--red)',    bg: 'var(--red-bg)'    },
                    { label: 'Depts',    val: departments.length,              color: 'var(--violet)', bg: 'var(--violet-bg)' },
                  ].map(({ label, val, color, bg }) => (
                    <div key={label} style={{ flex: 1, background: bg, borderRadius: 'var(--r-md)', padding: '10px 12px', textAlign: 'center' }}>
                      <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem', color, lineHeight: 1 }}>{val}</p>
                      <p style={{ fontSize: '0.625rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 4, opacity: 0.8 }}>{label}</p>
                    </div>
                  ))}
                </div>

                {/* Department list */}
                {departments.slice(0, 4).map(d => {
                  const id = d.departmentId || d._id;
                  const cnt = deptCounts[id] || 0;
                  const pct = empStats.total > 0 ? Math.round((cnt / empStats.total) * 100) : 0;
                  return (
                    <div key={id} style={{ marginBottom: 9 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {d.labelColor && (
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.labelColor, flexShrink: 0 }}/>
                          )}
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-2)', fontWeight: 500 }}>{d.name || d.departmentName || '—'}</span>
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-1)' }}>{cnt}</span>
                      </div>
                      <div className="progress-track" style={{ height: 4 }}>
                        <div className="progress-fill progress-fill-blue" style={{ width: `${pct}%` }}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card animate-fade-up d-4" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Zap size={13} style={{ color: 'var(--text-3)' }}/>
                <span className="section-label">Quick Actions</span>
              </div>
              <div style={{ padding: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'Orders',     Icon: Package,    path: '/orders',    iconClass: 'stat-icon-primary' },
                  { label: 'Services',   Icon: Briefcase,  path: '/services',  iconClass: 'stat-icon-violet'  },
                  { label: 'Employees',  Icon: Users,      path: '/employees', iconClass: 'stat-icon-blue'    },
                  { label: 'Settings',   Icon: Shield,     path: '/settings',  iconClass: 'stat-icon-amber'   },
                ].map(({ label, Icon, path, iconClass }) => (
                  <button
                    key={label}
                    onClick={() => navigate(path)}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                      padding: '14px 8px', borderRadius: 'var(--r-md)',
                      background: 'var(--surface-2)', border: '1px solid var(--border)',
                      cursor: 'pointer', transition: 'all 0.15s',
                      fontFamily: 'var(--font-body)', minHeight: 72,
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

            {/* Services summary */}
            <div className="card animate-fade-up d-5" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Layers size={13} style={{ color: 'var(--text-3)' }}/>
                <span className="section-label">Services</span>
                <span style={{ marginLeft: 'auto', fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600 }}>{services.length} total</span>
              </div>
              <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {services.slice(0, 4).map(s => (
                  <div
                    key={s.serviceId}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: 'var(--surface-2)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.13s' }}
                    onClick={() => navigate(`/services/${s.serviceId}`)}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--surface-2)'}
                  >
                    {s.photoUrl ? (
                      <img src={s.photoUrl} alt="" style={{ width: 30, height: 30, borderRadius: 'var(--r-sm)', objectFit: 'cover', flexShrink: 0 }}/>
                    ) : (
                      <div className="stat-icon stat-icon-primary" style={{ width: 30, height: 30, borderRadius: 'var(--r-sm)', flexShrink: 0 }}>
                        <Package size={13}/>
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{s.name}</p>
                      <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>{fmtMoney(s.finalIndividualPrice)}</p>
                    </div>
                    <ChevronRight size={12} style={{ color: 'var(--text-3)', flexShrink: 0 }}/>
                  </div>
                ))}
                {services.length > 4 && (
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ width: '100%', justifyContent: 'center', marginTop: 2 }}
                    onClick={() => navigate('/services')}
                  >
                    View all {services.length} services
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ── Bottom Banner ────────────────────────────────────────── */}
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
              <TrendingUp size={17}/>
            </div>
            <div>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'white', fontSize: '0.9375rem' }}>
                {orderStats.unassigned > 0
                  ? `${orderStats.unassigned} order${orderStats.unassigned > 1 ? 's' : ''} waiting for assignment`
                  : orderStats.total > 0
                  ? 'All orders are assigned ✓'
                  : 'Platform is ready'}
              </p>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8125rem', marginTop: 2 }}>
                {empStats.active} active employee{empStats.active !== 1 ? 's' : ''} · {services.length} service{services.length !== 1 ? 's' : ''} live
              </p>
            </div>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/orders')}
            style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.15)', color: 'white', flexShrink: 0 }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
          >
            Manage Orders <ArrowRight size={14}/>
          </button>
        </div>

      </div>

      {/* Responsive 2-col at ≥ 900px */}
      <style>{`
        @media (min-width: 900px) {
          .admin-dashboard-grid {
            grid-template-columns: 1fr 320px !important;
          }
        }
      `}</style>
    </div>
  );
}