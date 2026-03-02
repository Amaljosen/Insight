// GetBundleList.jsx — App.css design system
import React, { useState } from 'react';
import { Search, Edit2, Trash2, Package, X, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '@src/providers/axiosInstance';
import '@src/App.css';

/* ─── Delete Modal ───────────────────────────────────────────────────────── */
const DeleteModal = ({ name, onClose, onConfirm, busy }) => (
  <div className="modal-wrap animate-fade-in reset" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div className="stat-icon stat-icon-red" style={{ width: 36, height: 36 }}>
            <Trash2 size={15} />
          </div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>
            Delete Bundle?
          </h3>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
          Are you sure you want to delete <strong>"{name}"</strong>? This action cannot be undone.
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

/* ─── Bundle Detail Drawer ───────────────────────────────────────────────── */
const BundleDrawer = ({ bundle, onClose, onEdit }) => {
  if (!bundle) return null;
  const fmt = n => parseInt(n || 0).toLocaleString('en-IN');
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const discount = bundle.bundlePrice ? Math.round(((bundle.bundlePrice - bundle.bundleOfferPrice) / bundle.bundlePrice) * 100) : 0;

  return (
    <>
      <div className="overlay animate-fade-in" onClick={onClose} />
      <div className="drawer animate-fade-in" style={{ width: 'min(480px, 100vw)' }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="stat-icon stat-icon-primary" style={{ width: 36, height: 36, borderRadius: 'var(--r-sm)' }}>
              <Package size={15} />
            </div>
            <div>
              <p className="section-label" style={{ marginBottom: 2 }}>Bundle Details</p>
              <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{bundle.name}</p>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ padding: 8 }} onClick={onClose}><X size={16} /></button>
        </div>

        {/* Body */}
        <div className="thin-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 18 }}>

          {/* Description */}
          <div>
            <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Description</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.7 }}>{bundle.description || 'No description provided.'}</p>
          </div>

          {/* Pricing */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {[
              { label: 'Original',  val: `₹${fmt(bundle.bundlePrice)}`,      bg: 'var(--surface-2)',     border: 'var(--border)',         color: 'var(--text-1)'   },
              { label: 'Offer',     val: `₹${fmt(bundle.bundleOfferPrice)}`,  bg: 'var(--green-bg)',      border: 'var(--green-border)',   color: 'var(--green)'    },
              { label: 'Final',     val: `₹${fmt(bundle.finalBundlePrice)}`,  bg: 'var(--primary-light)', border: 'var(--primary-border)', color: 'var(--primary)'  },
            ].map(({ label, val, bg, border, color }) => (
              <div key={label} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 'var(--r-md)', padding: '10px 12px', textAlign: 'center' }}>
                <p style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</p>
                <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.9375rem', color, lineHeight: 1 }}>{val}</p>
              </div>
            ))}
          </div>

          {/* Meta info */}
          <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
            {[
              { label: 'Services',   val: `${bundle.services?.length || 0} included` },
              { label: 'GST',        val: bundle.isGstApplicable ? `${bundle.gstPercentage}% applicable` : 'Not applicable' },
              { label: 'Discount',   val: discount > 0 ? `${discount}% off` : '—' },
              { label: 'Created',    val: fmtDate(bundle.createdAt) },
            ].map(({ label, val }, i, arr) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-3)', fontWeight: 500 }}>{label}</span>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-1)', fontWeight: 600 }}>{val}</span>
              </div>
            ))}
          </div>

          {/* Services list */}
          {bundle.services?.length > 0 && (
            <div>
              <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                Included Services ({bundle.services.length})
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {bundle.services.map((svc, i) => (
                  <div key={svc.serviceId || i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)' }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--primary-light)', border: '1px solid var(--primary-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontSize: '0.5625rem', fontWeight: 700, color: 'var(--primary)' }}>{i + 1}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{svc.name}</p>
                      {svc.description && <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{svc.description}</p>}
                    </div>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.875rem', color: 'var(--primary)', flexShrink: 0 }}>
                      ₹{parseInt(svc.offerPrice || svc.individualPrice || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, flexShrink: 0 }}>
          <button className="btn btn-secondary" style={{ flex: 1, gap: 6 }} onClick={onClose}>
            Close
          </button>
          <button className="btn btn-primary" style={{ flex: 1, gap: 6 }} onClick={() => onEdit(bundle.bundleId)}>
            <Edit2 size={14} /> Edit Bundle
          </button>
        </div>
      </div>
    </>
  );
};

/* ─── Bundle Card ────────────────────────────────────────────────────────── */
const BundleCard = ({ bundle, onView, onEdit, onDelete }) => {
  const fmt = n => parseInt(n || 0).toLocaleString('en-IN');
  const discount = bundle.bundlePrice
    ? Math.round(((bundle.bundlePrice - bundle.bundleOfferPrice) / bundle.bundlePrice) * 100)
    : 0;

  return (
    <div className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: 0, overflow: 'hidden' }}>
      {/* Card top */}
      <div style={{ padding: '16px 18px 14px', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="stat-icon stat-icon-primary" style={{ width: 40, height: 40, borderRadius: 'var(--r-sm)', flexShrink: 0 }}>
              <Package size={17} />
            </div>
            <div>
              <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{bundle.name}</p>
              <p style={{ fontSize: '0.625rem', color: 'var(--text-3)', marginTop: 2, fontFamily: 'monospace' }}>
                {bundle.bundleId?.slice(0, 10)}…
              </p>
            </div>
          </div>
          {discount > 0 && (
            <span className="badge badge-green" style={{ flexShrink: 0 }}>
              {discount}% OFF
            </span>
          )}
        </div>

        <p style={{ fontSize: '0.8125rem', color: 'var(--text-2)', lineHeight: 1.65, marginBottom: 14, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {bundle.description || 'No description'}
        </p>

        {/* Pricing row */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 10 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-1)', lineHeight: 1 }}>
                ₹{fmt(bundle.bundleOfferPrice)}
              </span>
              {bundle.bundlePrice > bundle.bundleOfferPrice && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', textDecoration: 'line-through' }}>
                  ₹{fmt(bundle.bundlePrice)}
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.625rem', color: 'var(--text-3)', marginTop: 3, fontWeight: 600 }}>
              {bundle.isGstApplicable ? `Incl. ${bundle.gstPercentage}% GST` : 'No GST'}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--primary)' }}>
              ₹{fmt(bundle.finalBundlePrice)}
            </p>
            <p style={{ fontSize: '0.625rem', color: 'var(--text-3)', fontWeight: 600 }}>Final Price</p>
          </div>
        </div>

        {/* Meta */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="badge badge-blue">
            {bundle.services?.length || 0} service{bundle.services?.length !== 1 ? 's' : ''}
          </span>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>
            {bundle.createdAt ? new Date(bundle.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
          </span>
        </div>
      </div>

      {/* Card footer */}
      <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          className="btn btn-ghost btn-sm"
          style={{ flex: 1, gap: 6, justifyContent: 'center', color: 'var(--primary)', fontWeight: 600 }}
          onClick={() => onView(bundle)}
        >
          <Eye size={13} /> View Details
        </button>
        <button
          className="btn btn-ghost"
          style={{ padding: 8 }}
          title="Edit"
          onClick={() => onEdit(bundle.bundleId)}
        >
          <Edit2 size={14} />
        </button>
        <button
          className="btn btn-ghost"
          style={{ padding: 8, color: 'var(--red)' }}
          title="Delete"
          onClick={() => onDelete(bundle)}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

/* ─── Main ───────────────────────────────────────────────────────────────── */
export default function GetBundleList({ bundles = [], loading, onRefresh }) {
  const navigate = useNavigate();
  const [search,       setSearch]       = useState('');
  const [gstFilter,    setGstFilter]    = useState('all');
  const [sortBy,       setSortBy]       = useState('newest');
  const [selectedBundle, setSelectedBundle] = useState(null);
  const [deleteItem,   setDeleteItem]   = useState(null);
  const [deleteBusy,   setDeleteBusy]   = useState(false);

  const filtered = bundles.filter(b => {
    const q = search.toLowerCase();
    const matchSearch = !q || (b.name || '').toLowerCase().includes(q) || (b.description || '').toLowerCase().includes(q);
    const matchGst =
      gstFilter === 'all' ||
      (gstFilter === 'with_gst'    && b.isGstApplicable) ||
      (gstFilter === 'without_gst' && !b.isGstApplicable);
    return matchSearch && matchGst;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'newest':     return new Date(b.createdAt) - new Date(a.createdAt);
      case 'oldest':     return new Date(a.createdAt) - new Date(b.createdAt);
      case 'price_high': return (b.bundleOfferPrice || 0) - (a.bundleOfferPrice || 0);
      case 'price_low':  return (a.bundleOfferPrice || 0) - (b.bundleOfferPrice || 0);
      case 'name_asc':   return (a.name || '').localeCompare(b.name || '');
      case 'name_desc':  return (b.name || '').localeCompare(a.name || '');
      default: return 0;
    }
  });

  const handleDelete = async () => {
    if (!deleteItem) return;
    setDeleteBusy(true);
    try {
      await axiosInstance.delete(`/bundle/${deleteItem.bundleId}`);
      onRefresh();
      setDeleteItem(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting bundle');
    } finally { setDeleteBusy(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 180 }} />)}
    </div>
  );

  return (
    <>
      {deleteItem && (
        <DeleteModal
          name={deleteItem.name}
          onClose={() => setDeleteItem(null)}
          onConfirm={handleDelete}
          busy={deleteBusy}
        />
      )}

      <BundleDrawer
        bundle={selectedBundle}
        onClose={() => setSelectedBundle(null)}
        onEdit={id => navigate(`/bundle/edit/${id}`)}
      />

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <div className="search-wrap" style={{ flex: '1 1 220px' }}>
          <Search size={14} className="search-icon" />
          <input
            className="input"
            style={{ paddingLeft: 38, height: 38, fontSize: '0.875rem' }}
            placeholder="Search bundles by name or description…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          className="input"
          style={{ width: 'auto', height: 38, fontSize: '0.875rem', paddingTop: 0, paddingBottom: 0 }}
          value={gstFilter}
          onChange={e => setGstFilter(e.target.value)}
        >
          <option value="all">All GST Status</option>
          <option value="with_gst">With GST</option>
          <option value="without_gst">Without GST</option>
        </select>

        <select
          className="input"
          style={{ width: 'auto', height: 38, fontSize: '0.875rem', paddingTop: 0, paddingBottom: 0 }}
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="price_high">Price: High to Low</option>
          <option value="price_low">Price: Low to High</option>
          <option value="name_asc">Name: A → Z</option>
          <option value="name_desc">Name: Z → A</option>
        </select>

        <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, whiteSpace: 'nowrap' }}>
          {filtered.length} of {bundles.length}
        </p>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div className="stat-icon stat-icon-primary" style={{ width: 52, height: 52, margin: '0 auto 14px' }}>
            <Package size={22} />
          </div>
          <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>
            {search ? 'No bundles match your search' : 'No bundles yet'}
          </p>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginBottom: 14 }}>
            {search ? 'Try a different search term.' : 'Create your first bundle to get started.'}
          </p>
          {!search && (
            <button
              className="btn btn-primary btn-sm"
              style={{ gap: 6 }}
              onClick={() => navigate('/services/bundle/add')}
            >
              Create Bundle
            </button>
          )}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 14,
        }}>
          {filtered.map(bundle => (
            <BundleCard
              key={bundle.bundleId}
              bundle={bundle}
              onView={b => setSelectedBundle(b)}
              onEdit={id => navigate(`/bundle/edit/${id}`)}
              onDelete={b => setDeleteItem(b)}
            />
          ))}
        </div>
      )}
    </>
  );
}