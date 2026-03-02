// ServiceList.jsx — App.css design system
import React, { useState } from 'react';
import { Search, Eye, Edit2, Trash2, Package, X, FileText, Tag, DollarSign, Shield, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '@src/providers/axiosInstance';
import '@src/App.css';

/* ─── Delete Confirm Modal ──────────────────────────────────────────────────── */
const DeleteModal = ({ name, onClose, onConfirm, busy }) => (
  <div className="modal-wrap animate-fade-in reset" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div className="stat-icon stat-icon-red" style={{ width: 36, height: 36 }}><Trash2 size={15} /></div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Delete Service?</h3>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
          Are you sure you want to delete <strong>"{name}"</strong>? This cannot be undone.
        </p>
      </div>
      <div style={{ padding: 24, display: 'flex', gap: 10 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn btn-danger" style={{ flex: 1 }} onClick={onConfirm} disabled={busy}>
          {busy ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> Deleting…</> : 'Delete'}
        </button>
      </div>
    </div>
  </div>
);

/* ─── Service Detail Drawer ─────────────────────────────────────────────────── */
const ServiceDrawer = ({ service, onClose, navigate, getCategoryName, getSubcategoryName }) => {
  if (!service) return null;
  const fmt = n => parseInt(n || 0).toLocaleString('en-IN');

  return (
    <>
      <div className="overlay animate-fade-in" onClick={onClose} />
      <div className="drawer animate-fade-in" style={{ width: 'min(420px, 100vw)' }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="stat-icon stat-icon-primary" style={{ width: 36, height: 36, borderRadius: 'var(--r-sm)' }}>
              <Package size={15} />
            </div>
            <div>
              <p className="section-label">Service Details</p>
              <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', marginTop: 2 }}>{service.name}</p>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ padding: 8 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="thin-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Image */}
          {service.photoUrl && (
            <img src={service.photoUrl} alt={service.name}
              style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }} />
          )}

          {/* Description */}
          <div>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Description</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.7 }}>{service.description || '—'}</p>
          </div>

          {/* Pricing */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {[
              { label: 'Base',  val: `₹${fmt(service.individualPrice)}`,      bg: 'var(--surface-2)',    border: 'var(--border)'        },
              { label: 'Offer', val: `₹${fmt(service.offerPrice || service.individualPrice)}`, bg: 'var(--green-bg)', border: 'var(--green-border)' },
              { label: 'Final', val: `₹${fmt(service.finalIndividualPrice)}`, bg: 'var(--primary-light)', border: 'var(--primary-border)' },
            ].map(({ label, val, bg, border }) => (
              <div key={label} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 'var(--r-md)', padding: '10px 12px', textAlign: 'center' }}>
                <p style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</p>
                <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{val}</p>
              </div>
            ))}
          </div>

          {/* Info rows */}
          <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
            {[
              { label: 'Type',     val: service.serviceType === 'ONE_TIME' ? 'One Time' : service.serviceType === 'RECURRING' ? 'Recurring' : service.serviceType || '—' },
              { label: 'Category', val: getCategoryName(service.subCategoryId) },
              { label: 'Sub-cat',  val: getSubcategoryName(service.subCategoryId) },
              { label: 'GST',      val: service.isGstApplicable === 'true' ? `${service.gstPercentage}%` : 'N/A' },
              { label: 'Status',   val: service.status || 'active' },
            ].map(({ label, val }, i, arr) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-3)', fontWeight: 500 }}>{label}</span>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-1)', fontWeight: 600 }}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, flexShrink: 0 }}>
          <button className="btn btn-secondary" style={{ flex: 1, gap: 6 }} onClick={() => navigate(`/services/view/${service.serviceId}`)}>
            <Eye size={14} /> View Full
          </button>
          <button className="btn btn-primary" style={{ flex: 1, gap: 6 }} onClick={() => navigate(`/services/edit/${service.serviceId}`)}>
            <Edit2 size={14} /> Edit
          </button>
        </div>
      </div>
    </>
  );
};

/* ─── Main ───────────────────────────────────────────────────────────────── */
export default function ServiceList({ services = [], categories = [], subcategories = [], loading, onRefresh }) {
  const navigate = useNavigate();
  const [search,        setSearch]        = useState('');
  const [typeFilter,    setTypeFilter]    = useState('All');
  const [statusFilter,  setStatusFilter]  = useState('All');
  const [selectedSvc,   setSelectedSvc]   = useState(null);
  const [deleteSvc,     setDeleteSvc]     = useState(null);
  const [deleteBusy,    setDeleteBusy]    = useState(false);

  const getCategoryName = id => {
    const sub = subcategories.find(s => s.subCategoryId === id);
    if (!sub) return '—';
    const cat = categories.find(c => c.categoryId === sub.categoryId);
    return cat?.categoryName || '—';
  };

  const getSubcategoryName = id =>
    subcategories.find(s => s.subCategoryId === id)?.subCategoryName || '—';

  const getStatusClass = s => {
    switch (s) {
      case 'active':   return 'badge badge-green';
      case 'inactive': return 'badge badge-red';
      default:         return 'badge badge-amber';
    }
  };

  // Filter
  const filtered = services.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = (s.name || '').toLowerCase().includes(q) || (s.description || '').toLowerCase().includes(q);
    const matchType   = typeFilter === 'All' || s.serviceType === typeFilter;
    const matchStatus = statusFilter === 'All' || (s.status || 'active') === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const handleDelete = async () => {
    if (!deleteSvc) return;
    setDeleteBusy(true);
    try {
      await axiosInstance.delete(`/service/${deleteSvc.serviceId}`);
      onRefresh();
      setDeleteSvc(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting service');
    } finally { setDeleteBusy(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 64 }} />)}
    </div>
  );

  return (
    <>
      {deleteSvc && (
        <DeleteModal
          name={deleteSvc.name}
          onClose={() => setDeleteSvc(null)}
          onConfirm={handleDelete}
          busy={deleteBusy}
        />
      )}

      <ServiceDrawer
        service={selectedSvc}
        onClose={() => setSelectedSvc(null)}
        navigate={navigate}
        getCategoryName={getCategoryName}
        getSubcategoryName={getSubcategoryName}
      />

      {/* Filters bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <div className="search-wrap" style={{ flex: '1 1 220px', minWidth: 0 }}>
          <Search size={14} className="search-icon" />
          <input
            className="input"
            style={{ paddingLeft: 38, height: 38, fontSize: '0.875rem' }}
            placeholder="Search services…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          className="input"
          style={{ width: 'auto', height: 38, fontSize: '0.875rem', paddingTop: 0, paddingBottom: 0 }}
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
        >
          <option value="All">All Types</option>
          <option value="ONE_TIME">One Time</option>
          <option value="RECURRING">Recurring</option>
        </select>

        <select
          className="input"
          style={{ width: 'auto', height: 38, fontSize: '0.875rem', paddingTop: 0, paddingBottom: 0 }}
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, whiteSpace: 'nowrap' }}>
          {filtered.length} of {services.length}
        </p>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div className="stat-icon stat-icon-primary" style={{ width: 52, height: 52, margin: '0 auto 14px' }}>
            <Package size={22} />
          </div>
          <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>
            {search ? 'No results found' : 'No services yet'}
          </p>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginBottom: 14 }}>
            {search ? 'Try a different search term' : 'Add your first service to get started'}
          </p>
          {!search && (
            <button className="btn btn-primary btn-sm" style={{ gap: 6 }} onClick={() => navigate('/services/add')}>
              Add Service
            </button>
          )}
        </div>
      ) : (
        <div style={{ overflowX: 'auto', borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 620 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                {['Service', 'Category', 'Type', 'Price', 'Status', ''].map(h => (
                  <th key={h} style={{
                    padding: '10px 14px', textAlign: 'left',
                    fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-3)',
                    textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr
                  key={s.serviceId}
                  style={{
                    borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                    transition: 'background 0.13s', cursor: 'pointer',
                  }}
                  onClick={() => setSelectedSvc(s)}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Service name */}
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {s.photoUrl ? (
                        <img src={s.photoUrl} alt="" style={{ width: 36, height: 36, borderRadius: 'var(--r-sm)', objectFit: 'cover', flexShrink: 0, border: '1px solid var(--border)' }} />
                      ) : (
                        <div className="stat-icon stat-icon-primary" style={{ width: 36, height: 36, borderRadius: 'var(--r-sm)', flexShrink: 0 }}>
                          <Package size={15} />
                        </div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', maxWidth: 200 }}>{s.name}</p>
                        <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', maxWidth: 200 }}>{s.description}</p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td style={{ padding: '12px 14px' }}>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-1)', fontWeight: 500 }}>{getCategoryName(s.subCategoryId)}</p>
                    <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>{getSubcategoryName(s.subCategoryId)}</p>
                  </td>

                  {/* Type */}
                  <td style={{ padding: '12px 14px' }}>
                    <span className={`badge ${s.serviceType === 'RECURRING' ? 'badge-violet' : 'badge-blue'}`}>
                      {s.serviceType === 'ONE_TIME' ? 'One Time' : s.serviceType === 'RECURRING' ? 'Recurring' : s.serviceType || '—'}
                    </span>
                  </td>

                  {/* Price */}
                  <td style={{ padding: '12px 14px' }}>
                    <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>
                      ₹{parseInt(s.finalIndividualPrice || s.individualPrice || 0).toLocaleString('en-IN')}
                    </p>
                    {s.offerPrice && s.offerPrice !== s.individualPrice && (
                      <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', textDecoration: 'line-through', marginTop: 1 }}>
                        ₹{parseInt(s.individualPrice).toLocaleString('en-IN')}
                      </p>
                    )}
                  </td>

                  {/* Status */}
                  <td style={{ padding: '12px 14px' }}>
                    <span className={getStatusClass(s.status || 'active')}>
                      <span className="badge-dot" style={{ background: (s.status || 'active') === 'active' ? 'var(--green)' : 'var(--red)' }} />
                      {s.status || 'active'}
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '12px 14px' }} onClick={e => e.stopPropagation()}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: 6 }}
                        title="View"
                        onClick={e => { e.stopPropagation(); setSelectedSvc(s); }}
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: 6 }}
                        title="Edit"
                        onClick={e => { e.stopPropagation(); navigate(`/services/edit/${s.serviceId}`); }}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: 6, color: 'var(--red)' }}
                        title="Delete"
                        onClick={e => { e.stopPropagation(); setDeleteSvc(s); }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}