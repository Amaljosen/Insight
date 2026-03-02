// ViewService.jsx — App.css design system
import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Calendar, FileText, CheckCircle, Clock, Package,
  Tag, DollarSign, Users, Shield, Layers, Edit2, Trash2,
  AlertCircle, ChevronRight, RefreshCw,
} from 'lucide-react';
import axiosInstance from '@src/providers/axiosInstance';
import { useNavigate, useParams } from 'react-router-dom';
import '@src/App.css';

const fmt    = n  => parseInt(n || 0).toLocaleString('en-IN');
const fmtDt  = d  => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';

// ─── DELETE CONFIRM ───────────────────────────────────────────────────────────
const DeleteModal = ({ name, onClose, onConfirm, busy }) => (
  <div className="modal-wrap animate-fade-in reset" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div className="stat-icon stat-icon-red" style={{ width: 36, height: 36 }}><Trash2 size={15}/></div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Delete Service?</h3>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
          Are you sure you want to delete <strong>"{name}"</strong>? This cannot be undone.
        </p>
      </div>
      <div style={{ padding: 24, display: 'flex', gap: 10 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn btn-danger" style={{ flex: 1 }} onClick={onConfirm} disabled={busy}>
          {busy ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }}/> Deleting…</> : 'Delete'}
        </button>
      </div>
    </div>
  </div>
);

export default function ViewService() {
  const { serviceId } = useParams();
  const navigate      = useNavigate();
  const [loading,     setLoading]     = useState(true);
  const [service,     setService]     = useState(null);
  const [error,       setError]       = useState(null);
  const [showDel,     setShowDel]     = useState(false);
  const [delBusy,     setDelBusy]     = useState(false);

  const fetchService = async () => {
    setLoading(true); setError(null);
    try {
      const res = await axiosInstance.get(`/service/${serviceId}`);
      if (res.data.success) setService(res.data.service);
      else setError('Service not found');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load service details');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchService(); }, [serviceId]);

  const handleDelete = async () => {
    setDelBusy(true);
    try {
      await axiosInstance.delete(`/service/${serviceId}`);
      navigate('/services');
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting service');
      setDelBusy(false); setShowDel(false);
    }
  };

  const typeLabel = () => ({ ONE_TIME: 'One Time', RECURRING: 'Recurring' }[service?.serviceType] || service?.serviceType || 'Standard');
  const freqLabel = () => ({ DAILY: 'Daily', WEEKLY: 'Weekly', MONTHLY: 'Monthly', QUARTERLY: 'Quarterly', YEARLY: 'Yearly' }[service?.frequency] || service?.frequency || 'N/A');

  /* Loading */
  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: 'clamp(16px,4vw,32px)' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div className="skeleton" style={{ height: 60, marginBottom: 20 }}/>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 180 }}/>)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120 }}/>)}
          </div>
        </div>
      </div>
    </div>
  );

  /* Error */
  if (error || !service) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card" style={{ maxWidth: 440, width: '100%', padding: '40px 32px', textAlign: 'center' }}>
        <div className="stat-icon stat-icon-red" style={{ width: 56, height: 56, margin: '0 auto 18px' }}><AlertCircle size={22}/></div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem', color: 'var(--text-1)', marginBottom: 8 }}>Service Not Found</h3>
        <p style={{ color: 'var(--text-3)', fontSize: '0.875rem', marginBottom: 22 }}>{error || 'The requested service does not exist'}</p>
        <button className="btn btn-primary btn-block" onClick={() => navigate('/services')}>
          <ArrowLeft size={14}/> Back to Services
        </button>
      </div>
    </div>
  );

  const statusClass = service.status === 'active' ? 'badge-green' : service.status === 'inactive' ? 'badge-red' : 'badge-amber';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>
      {showDel && <DeleteModal name={service.name} onClose={() => setShowDel(false)} onConfirm={handleDelete} busy={delBusy}/>}

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: 'clamp(14px,3vw,20px) clamp(16px,4vw,32px)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button className="btn btn-ghost" style={{ padding: 8, border: '1px solid var(--border)' }} onClick={() => navigate('/services')}>
                <ArrowLeft size={15}/>
              </button>
              <div>
                <p className="section-label" style={{ marginBottom: 2 }}>Service Details</p>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1rem,4vw,1.375rem)', fontWeight: 700, color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {service.name}
                  <span className={`badge ${statusClass}`}>{service.status || 'active'}</span>
                </h1>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary btn-sm" style={{ gap: 6 }} onClick={fetchService}>
                <RefreshCw size={13}/>
              </button>
              <button className="btn btn-secondary btn-sm" style={{ gap: 6 }} onClick={() => navigate(`/services/edit/${serviceId}`)}>
                <Edit2 size={13}/> Edit
              </button>
              <button className="btn btn-sm" onClick={() => setShowDel(true)}
                style={{ background: 'var(--red-bg)', borderColor: 'var(--red-border)', color: 'var(--red)', gap: 6 }}>
                <Trash2 size={13}/> Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>
        <div className="view-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 20 }}>

          {/* ── LEFT ──────────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Overview card */}
            <div className="card animate-fade-up" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.0625rem', color: 'var(--text-1)' }}>Service Overview</h2>
              </div>
              <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                <p style={{ fontSize: '0.9375rem', color: 'var(--text-2)', lineHeight: 1.75 }}>{service.description}</p>
                {service.photoUrl && (
                  <img src={service.photoUrl} alt={service.name}
                    style={{ width: '100%', maxHeight: 280, objectFit: 'cover', borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}
                  />
                )}
              </div>
            </div>

            {/* Pricing */}
            <div className="card animate-fade-up d-1" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.0625rem', color: 'var(--text-1)' }}>Pricing Details</h2>
              </div>
              <div style={{ padding: '18px 20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                  {[
                    { label: 'Base Price', val: `₹${fmt(service.individualPrice)}`, Icon: DollarSign, bg: 'var(--surface-2)', border: 'var(--border)', iconClass: 'stat-icon-primary', color: 'var(--text-1)' },
                    { label: 'Offer Price', val: `₹${fmt(service.offerPrice || service.individualPrice)}`, Icon: Tag, bg: 'var(--green-bg)', border: 'var(--green-border)', iconClass: 'stat-icon-green', color: 'var(--green)' },
                    { label: 'Final Price', val: `₹${fmt(service.finalIndividualPrice)}`, Icon: Shield, bg: 'var(--primary-light)', border: 'var(--primary-border)', iconClass: 'stat-icon-primary', color: 'var(--primary)', sub: service.isGstApplicable === 'true' ? `Incl. ${service.gstPercentage}% GST` : undefined },
                  ].map(({ label, val, Icon, bg, border, iconClass, color, sub }) => (
                    <div key={label} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 'var(--r-md)', padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <div className={`stat-icon ${iconClass}`} style={{ width: 36, height: 36 }}><Icon size={15}/></div>
                        <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
                      </div>
                      <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.375rem', color, lineHeight: 1 }}>{val}</p>
                      {sub && <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 4 }}>{sub}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Input fields */}
            {service.inputFields?.length > 0 && (
              <div className="card animate-fade-up d-2" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.0625rem', color: 'var(--text-1)' }}>Required Information</h2>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600 }}>{service.inputFields.length} fields</span>
                </div>
                <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {service.inputFields.map(f => (
                    <div key={f.fieldId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                      <FileText size={13} style={{ color: 'var(--primary)', flexShrink: 0 }}/>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)' }}>{f.label}</p>
                        <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2 }}>Type: {f.type}{f.placeholder ? ` · ${f.placeholder}` : ''}</p>
                        {f.options?.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 5 }}>
                            {f.options.map((opt, i) => (
                              <span key={i} className="chip">{opt}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      <span className={`badge ${f.required ? 'badge-red' : 'badge-neutral'}`}>{f.required ? 'Required' : 'Optional'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Track steps */}
            {service.trackSteps?.length > 0 && (
              <div className="card animate-fade-up d-3" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.0625rem', color: 'var(--text-1)' }}>Service Process Steps</h2>
                </div>
                <div style={{ padding: '16px 20px' }}>
                  {[...service.trackSteps].sort((a, b) => a.order - b.order).map((step, i, arr) => (
                    <div key={step.stepId} style={{ display: 'flex', gap: 14 }}>
                      {/* Timeline */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: '50%',
                          background: i === 0 ? 'var(--primary)' : 'var(--surface-3)',
                          color: i === 0 ? 'white' : 'var(--text-3)',
                          border: i === 0 ? 'none' : '1.5px solid var(--border)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.75rem', fontWeight: 700, fontFamily: 'var(--font-display)',
                        }}>{i + 1}</div>
                        {i < arr.length - 1 && (
                          <div style={{ width: 1.5, flex: 1, minHeight: 20, background: 'var(--border)', margin: '4px 0' }}/>
                        )}
                      </div>
                      {/* Content */}
                      <div style={{ flex: 1, paddingBottom: i < arr.length - 1 ? 16 : 0 }}>
                        <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', marginBottom: 4 }}>{step.title}</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', lineHeight: 1.6 }}>{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT SIDEBAR ─────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Service info */}
            <div className="card animate-fade-up" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>Service Information</h3>
              </div>
              <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { Icon: Package, label: 'Service Type', val: typeLabel(), iconClass: 'stat-icon-primary' },
                  ...(service.serviceType === 'RECURRING' ? [
                    { Icon: Clock, label: 'Frequency', val: freqLabel(), iconClass: 'stat-icon-blue' },
                    ...(service.duration ? [{ Icon: Calendar, label: 'Duration', val: `${service.duration} ${service.durationUnit?.toLowerCase() || 'months'}`, iconClass: 'stat-icon-green' }] : []),
                  ] : []),
                  { Icon: Layers, label: 'Documents Required', val: service.documentsRequired === 'true' ? 'Yes' : 'No', iconClass: 'stat-icon-violet' },
                ].map(({ Icon, label, val, iconClass }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className={`stat-icon ${iconClass}`} style={{ width: 36, height: 36, borderRadius: 'var(--r-sm)', flexShrink: 0 }}><Icon size={14}/></div>
                    <div>
                      <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 2 }}>{label}</p>
                      <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)' }}>{val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timestamps */}
            <div className="card animate-fade-up d-1" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>Timestamps</h3>
              </div>
              <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Created On', val: fmtDt(service.createdAt) },
                  { label: 'Last Updated', val: fmtDt(service.updatedAt) },
                ].map(({ label, val }) => (
                  <div key={label}>
                    <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 3 }}>{label}</p>
                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)' }}>{val}</p>
                  </div>
                ))}
                <div>
                  <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 4 }}>Service ID</p>
                  <code style={{ fontSize: '0.6875rem', color: 'var(--text-2)', background: 'var(--surface-2)', padding: '4px 8px', borderRadius: 'var(--r-xs)', border: '1px solid var(--border)', wordBreak: 'break-all', display: 'block' }}>
                    {service.serviceId}
                  </code>
                </div>
              </div>
            </div>

            {/* Quick actions */}
            <div className="card animate-fade-up d-2" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p className="section-label" style={{ marginBottom: 2 }}>Quick Actions</p>
              <button className="btn btn-primary btn-block" style={{ gap: 7 }} onClick={() => navigate(`/services/edit/${serviceId}`)}>
                <Edit2 size={14}/> Edit Service
              </button>
              <button className="btn btn-secondary btn-block" style={{ gap: 7 }} onClick={() => navigate('/services')}>
                <ArrowLeft size={14}/> Back to Services
              </button>
              <button
                className="btn btn-block"
                style={{ background: 'var(--red-bg)', borderColor: 'var(--red-border)', color: 'var(--red)', gap: 7 }}
                onClick={() => setShowDel(true)}
              >
                <Trash2 size={14}/> Delete Service
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Responsive 2-col */}
      <style>{`
        @media (min-width: 900px) {
          .view-grid { grid-template-columns: 1fr 300px !important; }
        }
      `}</style>
    </div>
  );
}