// ViewOrder.jsx — App.css design system
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Package, Calendar, DollarSign, User, Mail, Phone,
  FileText, CheckCircle, Clock, AlertCircle, Download, Eye,
  RefreshCw, ShieldCheck, UserCheck, Info, ExternalLink,
  ChevronDown, ChevronUp, Hash, Type, Edit2, Layers,
} from 'lucide-react';
import axiosInstance from '@src/providers/axiosInstance';
import '@src/App.css';

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const fmt    = n  => parseInt(n || 0).toLocaleString('en-IN');
const fmtDt  = d  => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

/* ─── Field-type detector ────────────────────────────────────────────────── */
const getFieldType = v => {
  if (typeof v === 'object' && v !== null && v.url) return 'file';
  if (typeof v === 'boolean') return 'boolean';
  if (typeof v === 'string') {
    if (v.includes('@') && v.includes('.'))    return 'email';
    if (/^\d{10}$/.test(v))                   return 'phone';
    if (/^\d{12}$/.test(v))                   return 'aadhar';
    if (/^[A-Z]{5}\d{4}[A-Z]$/.test(v))       return 'pan';
  }
  return 'text';
};

/* ─── Field renderer ─────────────────────────────────────────────────────── */
const FieldValue = ({ k, v }) => {
  const type = getFieldType(v);
  if (type === 'file') return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div className="stat-icon stat-icon-primary" style={{ width: 36, height: 36, borderRadius: 'var(--r-sm)' }}>
        <FileText size={15}/>
      </div>
      <div style={{ flex: 1 }}>
        <a href={v.url} target="_blank" rel="noopener noreferrer"
          style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 4 }}>
          View File <ExternalLink size={12}/>
        </a>
        <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2 }}>
          {parseFloat(v.sizeInMb || 0).toFixed(2)} MB
        </p>
      </div>
      <a href={v.url} download className="btn btn-ghost" style={{ padding: 6 }} title="Download">
        <Download size={14}/>
      </a>
    </div>
  );
  if (type === 'email') return (
    <a href={`mailto:${v}`} style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem' }}>
      <Mail size={13}/> {v}
    </a>
  );
  if (type === 'phone') return (
    <a href={`tel:${v}`} style={{ color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem' }}>
      <Phone size={13}/> {v}
    </a>
  );
  if (type === 'boolean') return (
    <span className={`badge ${v ? 'badge-green' : 'badge-red'}`}>
      {v ? <CheckCircle size={10}/> : <AlertCircle size={10}/>} {v ? 'Yes' : 'No'}
    </span>
  );
  if (type === 'aadhar' || type === 'pan') return (
    <code style={{ fontSize: '0.875rem', background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '4px 10px', borderRadius: 'var(--r-sm)', fontFamily: 'monospace', color: 'var(--text-1)', wordBreak: 'break-all' }}>{v}</code>
  );
  return <p style={{ fontSize: '0.875rem', color: 'var(--text-1)', lineHeight: 1.7, wordBreak: 'break-word' }}>{String(v)}</p>;
};

/* ─── Tab Button ─────────────────────────────────────────────────────────── */
const Tab = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    style={{
      padding: '13px 16px',
      background: 'none', border: 'none',
      borderBottom: active ? '2px solid var(--primary)' : '2px solid transparent',
      color: active ? 'var(--primary)' : 'var(--text-3)',
      fontFamily: 'var(--font-body)', fontSize: '0.875rem',
      fontWeight: active ? 700 : 500, cursor: 'pointer',
      transition: 'all var(--t-fast)', whiteSpace: 'nowrap',
      marginBottom: -1,
    }}
  >{children}</button>
);

/* ─── Status Config ──────────────────────────────────────────────────────── */
const STATUS = {
  PENDING:   { badgeClass: 'badge badge-amber',  label: 'Unassigned', dot: 'var(--amber)' },
  ASSIGNED:  { badgeClass: 'badge badge-blue',   label: 'Assigned',   dot: 'var(--blue)'  },
  COMPLETED: { badgeClass: 'badge badge-green',  label: 'Completed',  dot: 'var(--green)' },
};

/* ─── Main ───────────────────────────────────────────────────────────────── */
export default function ViewOrder() {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const [order,    setOrder]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [tab,      setTab]      = useState('details');
  const [expanded, setExpanded] = useState({});

  const fetchOrder = async () => {
    setLoading(true); setError('');
    try {
      const res = await axiosInstance.get(`/application/${applicationId}`);
      if (res.data.success) setOrder(res.data.application);
      else setError('Order not found');
    } catch { setError('Failed to load order details'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrder(); }, [applicationId]);

  const toggleField = key => setExpanded(p => ({ ...p, [key]: !p[key] }));

  /* ── LOADING ─────────────────────────────────────────────────────────── */
  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: 'clamp(16px,4vw,28px)' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div className="skeleton" style={{ height: 64, marginBottom: 16 }}/>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 180 }}/>)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120 }}/>)}
          </div>
        </div>
      </div>
    </div>
  );

  /* ── ERROR ───────────────────────────────────────────────────────────── */
  if (error || !order) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card" style={{ maxWidth: 440, width: '100%', padding: '40px 32px', textAlign: 'center' }}>
        <div className="stat-icon stat-icon-red" style={{ width: 56, height: 56, margin: '0 auto 18px' }}><AlertCircle size={22}/></div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem', color: 'var(--text-1)', marginBottom: 8 }}>Order Not Found</h3>
        <p style={{ color: 'var(--text-3)', fontSize: '0.875rem', marginBottom: 22 }}>{error}</p>
        <button className="btn btn-primary btn-block" onClick={() => navigate('/orders')}>
          <ArrowLeft size={14}/> Back to Orders
        </button>
      </div>
    </div>
  );

  const stt = STATUS[order.status] || STATUS.PENDING;
  const formFields = Object.entries(order.formData || {});
  const periods    = order.servicePeriod || [];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* ── Sticky Page Header ───────────────────────────────────────── */}
      <div style={{
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        padding: 'clamp(14px,3vw,20px) clamp(16px,4vw,32px)',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>

            {/* Left */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button className="btn btn-ghost" style={{ padding: 8, border: '1px solid var(--border)' }} onClick={() => navigate('/orders')}>
                <ArrowLeft size={15}/>
              </button>
              <div>
                <p className="section-label" style={{ marginBottom: 2 }}>Order Details</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1rem,3vw,1.375rem)', fontWeight: 700, color: 'var(--text-1)' }}>
                    {order.service?.name || order.serviceName}
                  </h1>
                  <span className={stt.badgeClass}>
                    <span className="badge-dot" style={{ background: stt.dot }}/>{stt.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Right */}
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost btn-sm" style={{ gap: 6 }} onClick={fetchOrder}>
                <RefreshCw size={13}/>
              </button>
              <button className="btn btn-secondary btn-sm" style={{ gap: 6 }}>
                <Download size={13}/> Export
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>

        {/* ── Tabs ────────────────────────────────────────────────── */}
        <div style={{ borderBottom: '1px solid var(--border)', display: 'flex', gap: 2, overflowX: 'auto', marginBottom: 20 }}>
          <Tab active={tab === 'details'} onClick={() => setTab('details')}>Order Details</Tab>
          <Tab active={tab === 'form'}    onClick={() => setTab('form')}>Form Data ({formFields.length})</Tab>
          <Tab active={tab === 'periods'} onClick={() => setTab('periods')}>Periods ({periods.length})</Tab>
          <Tab active={tab === 'log'}     onClick={() => setTab('log')}>Activity Log</Tab>
        </div>

        {/* ── DETAILS TAB ─────────────────────────────────────────── */}
        {tab === 'details' && (
          <div className="order-view-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>

            {/* LEFT */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Service overview */}
              <div className="card animate-fade-up" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Service Overview</h2>
                </div>
                <div style={{ padding: '18px 20px' }}>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    {/* Image */}
                    <div style={{ width: 220, flexShrink: 0 }}>
                      {order.service?.photoUrl ? (
                        <img src={order.service.photoUrl} alt=""
                          style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}/>
                      ) : (
                        <div className="stat-icon stat-icon-primary" style={{ width: 64, height: 64, borderRadius: 'var(--r-md)' }}>
                          <Package size={26}/>
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem', color: 'var(--text-1)', marginBottom: 8 }}>
                        {order.service?.name || order.serviceName}
                      </h3>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.75, marginBottom: 16 }}>
                        {order.service?.description || 'No description available.'}
                      </p>

                      {/* Meta chips */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {[
                          { label: order.service?.serviceType === 'ONE_TIME' ? 'One Time' : order.service?.serviceType === 'RECURRING' ? 'Recurring' : order.service?.serviceType || '—', Icon: Package },
                          { label: order.service?.frequency || 'N/A',                                                    Icon: RefreshCw },
                          { label: order.service?.isGstApplicable === 'true' ? `${order.service?.gstPercentage}% GST` : 'No GST', Icon: ShieldCheck },
                        ].filter(x => x.label !== 'N/A').map(({ label, Icon }) => (
                          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)' }}>
                            <Icon size={12} style={{ color: 'var(--text-3)' }}/>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-2)' }}>{label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing breakdown */}
              <div className="card animate-fade-up d-1" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Pricing Breakdown</h2>
                </div>
                <div style={{ padding: '18px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 10 }}>
                  {[
                    { label: 'Base Price',  val: `₹${fmt(order.service?.individualPrice)}`,     bg: 'var(--surface-2)',    border: 'var(--border)',        color: 'var(--text-1)'   },
                    { label: 'Offer Price', val: `₹${fmt(order.service?.offerPrice || order.service?.individualPrice)}`, bg: 'var(--green-bg)', border: 'var(--green-border)', color: 'var(--green)'    },
                    { label: 'Final Price', val: `₹${fmt(order.service?.finalIndividualPrice)}`, bg: 'var(--primary-light)', border: 'var(--primary-border)', color: 'var(--primary)', sub: order.service?.isGstApplicable === 'true' ? `Incl. ${order.service?.gstPercentage}% GST` : undefined },
                  ].map(({ label, val, bg, border, color, sub }) => (
                    <div key={label} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 'var(--r-md)', padding: '14px 16px' }}>
                      <p style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>{label}</p>
                      <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.375rem', color, lineHeight: 1 }}>{val}</p>
                      {sub && <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 4 }}>{sub}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Assignment info */}
              <div className="card animate-fade-up d-2" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Assignment</h2>
                </div>
                <div style={{ padding: '18px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14 }}>
                  {/* Admin note */}
                  <div>
                    <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Admin Note</p>
                    <div style={{ background: 'var(--amber-bg)', border: '1px solid var(--amber-border)', borderRadius: 'var(--r-md)', padding: '12px 14px' }}>
                      <p style={{ fontSize: '0.875rem', color: 'var(--amber)', lineHeight: 1.65 }}>{order.adminNote || 'No notes provided.'}</p>
                    </div>
                  </div>
                  {/* Assigned employee */}
                  <div>
                    <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Assigned Employee</p>
                    {order.employee ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'var(--primary-light)', border: '1px solid var(--primary-border)', borderRadius: 'var(--r-md)' }}>
                        <div className="user-avatar" style={{ background: 'var(--primary)', flexShrink: 0 }}>
                          {(order.employee.name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{order.employee.name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2 }}>ID: {order.employee.employeeId}</p>
                        </div>
                      </div>
                    ) : (
                      <div style={{ padding: '12px 14px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', textAlign: 'center' }}>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Not assigned yet</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="card animate-fade-up d-3" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Order Timeline</h2>
                </div>
                <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {[
                    { Icon: CheckCircle, iconClass: 'stat-icon-green', label: 'Order Created',    sub: 'Successfully placed', date: order.createdAt },
                    ...(order.updatedAt && order.updatedAt !== order.createdAt ? [{ Icon: RefreshCw, iconClass: 'stat-icon-blue', label: 'Last Updated', sub: 'Order details updated', date: order.updatedAt }] : []),
                    ...(order.employee ? [{ Icon: UserCheck, iconClass: 'stat-icon-violet', label: 'Assigned', sub: `Assigned to ${order.employee.name}`, date: order.updatedAt }] : []),
                  ].map(({ Icon, iconClass, label, sub, date }, i, arr) => (
                    <div key={label} style={{ display: 'flex', gap: 14 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                        <div className={`stat-icon ${iconClass}`} style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }}>
                          <Icon size={15}/>
                        </div>
                        {i < arr.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 20, background: 'var(--border)', margin: '4px 0' }}/>}
                      </div>
                      <div style={{ flex: 1, paddingBottom: i < arr.length - 1 ? 18 : 0 }}>
                        <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', marginBottom: 2 }}>{label}</p>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginBottom: 2 }}>{sub}</p>
                        <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>{fmtDt(date)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT SIDEBAR */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Order info */}
              <div className="card animate-fade-up" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>Order Information</h3>
                </div>
                <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Order ID',    val: order.applicationId, mono: true },
                    { label: 'Client',      val: order.clientName || '—' },
                    { label: 'Status',      val: stt.label },
                    { label: 'Order Date',  val: fmtDate(order.createdAt) },
                    { label: 'Last Update', val: fmtDate(order.updatedAt) },
                  ].map(({ label, val, mono }) => (
                    <div key={label}>
                      <p style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>{label}</p>
                      {mono ? (
                        <code style={{ fontSize: '0.6875rem', background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '4px 8px', borderRadius: 'var(--r-xs)', display: 'block', wordBreak: 'break-all', color: 'var(--text-2)' }}>{val}</code>
                      ) : (
                        <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)' }}>{val}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="card animate-fade-up d-1" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <p className="section-label" style={{ marginBottom: 4 }}>Quick Actions</p>
                <button className="btn btn-secondary btn-block" style={{ gap: 6, justifyContent: 'flex-start' }}>
                  <Mail size={14}/> Email Customer
                </button>
                <button className="btn btn-secondary btn-block" style={{ gap: 6, justifyContent: 'flex-start' }}>
                  <Download size={14}/> Download Files
                </button>
                <button className="btn btn-secondary btn-block" style={{ gap: 6, justifyContent: 'flex-start' }}>
                  <FileText size={14}/> Generate Invoice
                </button>
                <button
                  className="btn btn-secondary btn-block"
                  style={{ gap: 6, justifyContent: 'flex-start' }}
                  onClick={() => navigate('/orders')}
                >
                  <ArrowLeft size={14}/> Back to Orders
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── FORM DATA TAB ────────────────────────────────────────── */}
        {tab === 'form' && (
          <div className="card animate-fade-up" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Customer Form Data</h2>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600 }}>{formFields.length} fields</span>
            </div>
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {formFields.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-3)', padding: '40px 0', fontSize: '0.875rem' }}>No form data submitted.</p>
              ) : (
                formFields.map(([key, value]) => (
                  <div key={key} style={{ border: '1px solid var(--border)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
                    <button
                      onClick={() => toggleField(key)}
                      style={{
                        width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '12px 16px', background: expanded[key] ? 'var(--surface-2)' : 'var(--surface)',
                        border: 'none', cursor: 'pointer', transition: 'background var(--t-fast)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="stat-icon stat-icon-primary" style={{ width: 30, height: 30, borderRadius: 'var(--r-xs)' }}>
                          {getFieldType(value) === 'file' ? <FileText size={12}/> : getFieldType(value) === 'email' ? <Mail size={12}/> : getFieldType(value) === 'phone' ? <Phone size={12}/> : <Type size={12}/>}
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)' }}>{key}</p>
                          <p style={{ fontSize: '0.625rem', color: 'var(--text-3)', marginTop: 1 }}>Type: {getFieldType(value)}</p>
                        </div>
                      </div>
                      {expanded[key] ? <ChevronUp size={15} style={{ color: 'var(--text-3)' }}/> : <ChevronDown size={15} style={{ color: 'var(--text-3)' }}/>}
                    </button>
                    {expanded[key] && (
                      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--surface-2)' }}>
                        <FieldValue k={key} v={value}/>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── PERIODS TAB ─────────────────────────────────────────── */}
        {tab === 'periods' && (
          <div className="card animate-fade-up" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Service Periods</h2>
            </div>
            <div style={{ padding: '16px 20px' }}>
              {periods.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-3)', padding: '40px 0', fontSize: '0.875rem' }}>No service periods for this order.</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12 }}>
                  {periods.map((p, i) => (
                    <div key={p.periodId} style={{ border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: '14px 16px', background: 'var(--surface-2)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{p.periodLabel}</p>
                          <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2 }}>Period {i + 1}</p>
                        </div>
                        <span className={`badge ${p.status === 'COMPLETED' ? 'badge-green' : p.status === 'IN_PROGRESS' ? 'badge-blue' : 'badge-amber'}`}>{p.status}</span>
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{fmtDate(p.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── ACTIVITY LOG TAB ─────────────────────────────────────── */}
        {tab === 'log' && (
          <div className="card animate-fade-up" style={{ padding: '40px 32px', textAlign: 'center' }}>
            <div className="stat-icon stat-icon-primary" style={{ width: 52, height: 52, margin: '0 auto 16px' }}><Info size={22}/></div>
            <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 6 }}>Activity Log Coming Soon</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Full audit trail and activity tracking will be available in the next update.</p>
          </div>
        )}
      </div>

      {/* Responsive 2-col */}
      <style>{`
        @media (min-width: 900px) {
          .order-view-grid { grid-template-columns: 1fr 300px !important; }
        }
      `}</style>
    </div>
  );
}