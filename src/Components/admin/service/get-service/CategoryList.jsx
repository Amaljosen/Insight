// CategoryList.jsx — App.css design system
import React, { useState } from 'react';
import { Search, Edit2, Trash2, Plus, ChevronDown, ChevronRight, X, Folder, FolderOpen } from 'lucide-react';
import axiosInstance from '@src/providers/axiosInstance';
import '@src/App.css';

/* ─── Toast ──────────────────────────────────────────────────────────────── */
const toast = (msg, type = 'success') => {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed;top:20px;right:20px;z-index:9999;
    padding:12px 18px;border-radius:var(--r-md);
    font-family:var(--font-body);font-size:0.875rem;font-weight:600;
    display:flex;align-items:center;gap:8px;
    background:${type === 'success' ? 'var(--green)' : 'var(--red)'};color:#fff;
    box-shadow:var(--shadow-lg);animation:fadeUp 0.25s ease;
  `;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
};

/* ─── Delete Modal ───────────────────────────────────────────────────────── */
const DeleteModal = ({ name, type, onClose, onConfirm, busy }) => (
  <div className="modal-wrap animate-fade-in reset" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div className="stat-icon stat-icon-red" style={{ width: 36, height: 36 }}><Trash2 size={15} /></div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>
            Delete {type === 'category' ? 'Category' : 'Subcategory'}?
          </h3>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
          Delete <strong>"{name}"</strong>? This action cannot be undone.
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

/* ─── Form Modal ─────────────────────────────────────────────────────────── */
const FormModal = ({ title, value, onChange, onClose, onSubmit, busy, placeholder }) => (
  <div className="modal-wrap animate-fade-in reset" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div style={{ padding: '20px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>{title}</h3>
        <button className="btn btn-ghost btn-sm" style={{ padding: 6 }} onClick={onClose}><X size={15} /></button>
      </div>
      <div style={{ padding: 20 }}>
        <div className="field" style={{ marginBottom: 16 }}>
          <label className="label">Name <span className="required">*</span></label>
          <input
            autoFocus
            className="input"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            onKeyDown={e => e.key === 'Enter' && value.trim() && onSubmit()}
          />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={onSubmit} disabled={busy || !value.trim()}>
            {busy ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> Saving…</> : 'Save'}
          </button>
        </div>
      </div>
    </div>
  </div>
);

/* ─── Main ───────────────────────────────────────────────────────────────── */
export default function CategoryList({ categories = [], subcategories = [], services = [], loading, onRefresh }) {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState([]);

  // Modal state
  const [modal, setModal] = useState(null); // { type, mode, item, value }
  const [busy,  setBusy]  = useState(false);
  const [delItem, setDelItem] = useState(null);
  const [delBusy, setDelBusy] = useState(false);

  const openModal = (type, mode, item = null) =>
    setModal({ type, mode, item, value: mode === 'edit' ? (type === 'category' ? item.categoryName : item.subCategoryName) : '' });

  const closeModal = () => setModal(null);

  /* ── Helpers ──────────────────────────────────────────────────────── */
  const getSubs = id => subcategories.filter(s => s.categoryId === id);

  const svcCountForCat = id => {
    const subIds = getSubs(id).map(s => s.subCategoryId);
    return services.filter(s => subIds.includes(s.subCategoryId)).length;
  };

  const svcCountForSub = id => services.filter(s => s.subCategoryId === id).length;

  const toggleExpand = id =>
    setExpanded(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  /* ── API ──────────────────────────────────────────────────────────── */
  const handleSubmit = async () => {
    if (!modal || !modal.value.trim()) return;
    setBusy(true);
    try {
      const { type, mode, item, value } = modal;
      if (type === 'category') {
        if (mode === 'add') await axiosInstance.post('/category', { categoryName: value });
        else await axiosInstance.put(`/category/${item.categoryId}`, { categoryName: value });
        toast(`Category ${mode === 'add' ? 'created' : 'updated'} successfully`);
      } else if (type === 'subcategory') {
        if (mode === 'add') await axiosInstance.post('/subcategory', { categoryId: item.categoryId, subCategoryName: value });
        else await axiosInstance.put(`/subcategory/${item.subCategoryId}`, { subCategoryName: value });
        toast(`Subcategory ${mode === 'add' ? 'created' : 'updated'} successfully`);
      }
      onRefresh();
      closeModal();
    } catch (err) {
      toast(err.response?.data?.message || 'Something went wrong', 'error');
    } finally { setBusy(false); }
  };

  const handleDelete = async () => {
    if (!delItem) return;
    setDelBusy(true);
    try {
      const endpoint = delItem.type === 'category'
        ? `/category/${delItem.id}`
        : `/subcategory/${delItem.id}`;
      await axiosInstance.delete(endpoint);
      toast(`${delItem.type === 'category' ? 'Category' : 'Subcategory'} deleted`);
      onRefresh();
      setDelItem(null);
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed', 'error');
    } finally { setDelBusy(false); }
  };

  const filtered = categories.filter(c =>
    (c.categoryName || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 64 }} />)}
    </div>
  );

  return (
    <>
      {modal && !modal.deleteMode && (
        <FormModal
          title={`${modal.mode === 'add' ? 'Add' : 'Edit'} ${modal.type === 'category' ? 'Category' : 'Subcategory'}`}
          value={modal.value}
          onChange={e => setModal(p => ({ ...p, value: e.target.value }))}
          onClose={closeModal}
          onSubmit={handleSubmit}
          busy={busy}
          placeholder={modal.type === 'category' ? 'e.g. Tax & Compliance' : 'e.g. GST Filing'}
        />
      )}

      {delItem && (
        <DeleteModal
          name={delItem.name}
          type={delItem.type}
          onClose={() => setDelItem(null)}
          onConfirm={handleDelete}
          busy={delBusy}
        />
      )}

      {/* Toolbar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <div className="search-wrap" style={{ flex: '1 1 200px' }}>
          <Search size={14} className="search-icon" />
          <input
            className="input"
            style={{ paddingLeft: 38, height: 38, fontSize: '0.875rem' }}
            placeholder="Search categories…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button
          className="btn btn-primary btn-sm"
          style={{ gap: 6, whiteSpace: 'nowrap' }}
          onClick={() => openModal('category', 'add')}
        >
          <Plus size={13} /> Add Category
        </button>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600 }}>
          {filtered.length} of {categories.length}
        </p>
      </div>

      {/* Category list */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div className="stat-icon stat-icon-violet" style={{ width: 52, height: 52, margin: '0 auto 14px' }}>
            <Folder size={22} />
          </div>
          <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>
            {search ? 'No categories match' : 'No categories yet'}
          </p>
          {!search && (
            <button
              className="btn btn-primary btn-sm"
              style={{ gap: 6, marginTop: 12 }}
              onClick={() => openModal('category', 'add')}
            >
              <Plus size={13} /> Add First Category
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(cat => {
            const subs = getSubs(cat.categoryId);
            const isExp = expanded.includes(cat.categoryId);

            return (
              <div
                key={cat.categoryId}
                style={{ border: '1px solid var(--border)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}
              >
                {/* Category row */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 16px',
                  background: isExp ? 'var(--surface-2)' : 'var(--surface)',
                  borderBottom: isExp && subs.length > 0 ? '1px solid var(--border)' : 'none',
                }}>
                  {/* Expand toggle */}
                  <button
                    onClick={() => subs.length > 0 && toggleExpand(cat.categoryId)}
                    style={{
                      width: 28, height: 28, borderRadius: 'var(--r-sm)',
                      background: subs.length > 0 ? 'var(--surface-3)' : 'transparent',
                      border: 'none', cursor: subs.length > 0 ? 'pointer' : 'default',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--text-3)', flexShrink: 0, transition: 'all var(--t-fast)',
                    }}
                    onMouseEnter={e => subs.length > 0 && (e.currentTarget.style.background = 'var(--border)')}
                    onMouseLeave={e => e.currentTarget.style.background = subs.length > 0 ? 'var(--surface-3)' : 'transparent'}
                  >
                    {subs.length > 0
                      ? (isExp ? <ChevronDown size={14} /> : <ChevronRight size={14} />)
                      : <div style={{ width: 14 }} />}
                  </button>

                  {/* Icon */}
                  <div className={`stat-icon ${isExp ? 'stat-icon-primary' : 'stat-icon-violet'}`} style={{ width: 34, height: 34, borderRadius: 'var(--r-sm)', flexShrink: 0 }}>
                    {isExp ? <FolderOpen size={15} /> : <Folder size={15} />}
                  </div>

                  {/* Name */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{cat.categoryName}</p>
                    <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2 }}>
                      {subs.length} sub-categor{subs.length !== 1 ? 'ies' : 'y'} · {svcCountForCat(cat.categoryId)} service{svcCountForCat(cat.categoryId) !== 1 ? 's' : ''}
                    </p>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ gap: 4, color: 'var(--primary)', fontSize: '0.6875rem', fontWeight: 600, padding: '4px 8px' }}
                      onClick={() => openModal('subcategory', 'add', cat)}
                    >
                      <Plus size={11} /> Sub
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: 6 }}
                      onClick={() => openModal('category', 'edit', cat)}
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: 6, color: 'var(--red)' }}
                      onClick={() => setDelItem({ id: cat.categoryId, name: cat.categoryName, type: 'category' })}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Subcategories */}
                {isExp && subs.length > 0 && (
                  <div style={{ background: 'var(--surface-2)', padding: '8px 12px 8px 52px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {subs.map(sub => (
                      <div
                        key={sub.subCategoryId}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '10px 14px',
                          background: 'var(--surface)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--r-sm)',
                        }}
                      >
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)', flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)' }}>{sub.subCategoryName}</p>
                          <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>
                            {svcCountForSub(sub.subCategoryId)} service{svcCountForSub(sub.subCategoryId) !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: 5 }}
                            onClick={() => openModal('subcategory', 'edit', sub)}
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: 5, color: 'var(--red)' }}
                            onClick={() => setDelItem({ id: sub.subCategoryId, name: sub.subCategoryName, type: 'subcategory' })}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}