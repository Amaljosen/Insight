// CreateAmendmentLink.jsx — App.css design system, all functionality preserved
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  User, Search, Check, Copy, Link2, ChevronDown, RefreshCw,
  AlertCircle, X, Clock, Phone, Mail, Hash, Upload, CheckCircle,
} from 'lucide-react';
import '@src/App.css';

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const employeeId = localStorage.getItem('employeeId');

const fmtDate = d =>
  !d ? '—' : new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtTime = d =>
  !d ? '' : new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

const AVATAR_COLORS = ['#7C3AED','#1D4ED8','#0D9488','#D97706','#B45309','#991B1B','#7F1D1D','#854D0E'];
const getAvatarBg = n => AVATAR_COLORS[(n?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];
const getInitials = n =>
  !n ? '?' : n.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────
const Avatar = ({ name, size = 'md' }) => {
  const sz = size === 'sm' ? 32 : 36;
  return (
    <div style={{
      width: sz, height: sz, borderRadius: '50%', flexShrink: 0,
      background: getAvatarBg(name), color: 'white',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: size === 'sm' ? '0.625rem' : '0.75rem',
      letterSpacing: '0.04em', border: '2px solid var(--surface)',
    }}>
      {getInitials(name)}
    </div>
  );
};

const STATUS_STYLES = {
  PAID:    { background: 'var(--green-bg)',  color: '#0A8C54', border: '1px solid var(--green-border)' },
  CREATED: { background: 'var(--amber-bg)',  color: 'var(--amber)', border: '1px solid var(--amber-border)' },
  FAILED:  { background: 'var(--red-bg)',    color: 'var(--red)',   border: '1px solid var(--red-border)' },
  EXPIRED: { background: 'var(--surface-3)', color: 'var(--text-3)', border: '1px solid var(--border)' },
};
const StatusBadge = ({ s }) => {
  const st = STATUS_STYLES[s] || STATUS_STYLES.EXPIRED;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '3px 10px', borderRadius: 'var(--r-full)',
      fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.06em',
      textTransform: 'uppercase', whiteSpace: 'nowrap',
      fontFamily: 'var(--font-body)', ...st,
    }}>
      {s || '—'}
    </span>
  );
};

// ─── ANIMATED NUMBER ──────────────────────────────────────────────────────────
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
  return <>{n}</>;
};

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function CreateAmendmentLink() {
  const [users,         setUsers]         = useState([]);
  const [selectedUser,  setSelectedUser]  = useState(null);
  const [search,        setSearch]        = useState('');
  const [openDrop,      setOpenDrop]      = useState(false);
  const [form,          setForm]          = useState({ note: '', amount: '' });
  const [loading,       setLoading]       = useState(false);
  const [successLink,   setSuccessLink]   = useState(null);
  const [error,         setError]         = useState('');
  const [payments,      setPayments]      = useState([]);
  const [tLoading,      setTLoading]      = useState(false);
  const [copied,        setCopied]        = useState(null);
  const [tableSearch,   setTableSearch]   = useState('');
  const dropRef      = useRef(null);
  const searchRef    = useRef(null);
  const tSearchRef   = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const h = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setOpenDrop(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const fetchPayments = async () => {
    setTLoading(true);
    try {
      const r = await axios.get(
        `https://insightsconsult-backend.onrender.com/payments/${employeeId}?search=plink_&page=1&limit=5`
      );
      setPayments(r.data.data || r.data || []);
    } catch {}
    finally { setTLoading(false); }
  };

  useEffect(() => {
    axios.get('https://insightsconsult-backend.onrender.com/users')
      .then(r => setUsers(r.data)).catch(() => {});
    fetchPayments();
  }, []);

  const filtered = users.filter(u =>
    `${u.name} ${u.email} ${u.phoneNumber}`.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPayments = payments.filter(p => {
    if (!tableSearch.trim()) return true;
    const q = tableSearch.toLowerCase();
    return [p.user?.name, p.user?.email, p.user?.phoneNumber, p.status, p.type, p.paymentLink, String(p.amount || '')]
      .some(v => (v || '').toLowerCase().includes(q));
  });

  const handleSubmit = async e => {
    e?.preventDefault();
    if (!selectedUser) { setError('Please select a user.'); return; }
    if (!form.amount || Number(form.amount) <= 0) { setError('Amount must be greater than 0.'); return; }
    setLoading(true); setError('');
    try {
      const r = await axios.post(
        'https://insightsconsult-backend.onrender.com/create/amendment-link',
        {
          employeeId,
          userId: selectedUser === 'other' ? null : selectedUser?.userId,
          note: form.note,
          amount: Number(form.amount),
        }
      );
      setSuccessLink(r.data);
      setForm({ note: '', amount: '' });
      setSelectedUser(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally { setLoading(false); }
  };

  const doCopy = (text, id) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const stats = [
    { label: 'Total Shown', val: filteredPayments.length,                              color: 'var(--text-1)',    icon: '↗' },
    { label: 'Paid',        val: filteredPayments.filter(p => p.status === 'PAID').length,    color: 'var(--green)',    icon: '✓' },
    { label: 'Pending',     val: filteredPayments.filter(p => p.status === 'CREATED').length, color: 'var(--amber)',   icon: '⏳' },
    { label: 'Failed',      val: filteredPayments.filter(p => p.status === 'FAILED').length,  color: 'var(--red)',      icon: '✕' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <p className="section-label" style={{ marginBottom: 4 }}>Internal Tool</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.25rem,4vw,1.625rem)', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
            Amendment Links
          </h1>
          <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>
            Generate Razorpay payment links for amendment orders — instantly.
          </p>
        </div>
      </div>

      {/* ── Main ────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>
        <div className="amendment-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 20 }}>

          {/* ── FORM CARD ─────────────────────────────────────────── */}
          <div className="animate-fade-up">
            <div className="card" style={{ overflow: 'hidden' }}>
              {/* Card header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <div className="stat-icon stat-icon-primary" style={{ width: 38, height: 38 }}>
                  <Link2 size={16}/>
                </div>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', lineHeight: 1.2 }}>
                    Create New Link
                  </h2>
                  <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2 }}>Fill details and generate</p>
                </div>
              </div>

              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 18 }}>

                {/* ── User dropdown ──────────────────────────────── */}
                <div ref={dropRef} style={{ position: 'relative' }}>
                  <label className="label" style={{ marginBottom: 6, display: 'block' }}>User <span style={{ color: 'var(--red)' }}>*</span></label>

                  {/* Trigger */}
                  <button
                    type="button"
                    onClick={() => { setOpenDrop(v => !v); setTimeout(() => searchRef.current?.focus(), 50); }}
                    style={{
                      width: '100%', minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '0 12px', borderRadius: 'var(--r-sm)',
                      border: `1.5px solid ${openDrop ? 'var(--primary)' : 'var(--border)'}`,
                      background: openDrop ? 'var(--surface)' : 'var(--surface-2)',
                      boxShadow: openDrop ? '0 0 0 3px var(--primary-muted)' : 'none',
                      cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'var(--font-body)',
                    }}
                  >
                    {!selectedUser ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 26, height: 26, borderRadius: '50%', border: '1.5px dashed var(--border-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <User size={13} style={{ color: 'var(--text-3)' }}/>
                        </div>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Select a user…</span>
                      </div>
                    ) : selectedUser === 'other' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <User size={13} style={{ color: 'var(--text-2)' }}/>
                        </div>
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)' }}>Other / External</span>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar name={selectedUser.name} size="sm"/>
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>
                          {selectedUser.name}
                        </span>
                      </div>
                    )}
                    <ChevronDown size={16} style={{ color: 'var(--primary)', transition: 'transform 0.2s', transform: openDrop ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink: 0 }}/>
                  </button>

                  {/* Dropdown */}
                  {openDrop && (
                    <div
                      style={{
                        position: 'absolute', zIndex: 50, width: '100%', marginTop: 6,
                        background: 'var(--surface)', border: '1px solid var(--border)',
                        borderRadius: 'var(--r-md)', boxShadow: 'var(--shadow-lg)', overflow: 'hidden',
                        animation: 'fadeUp 0.15s ease',
                      }}
                    >
                      {/* Search */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'var(--primary-light)', borderBottom: '1px solid var(--primary-border)' }}>
                        <Search size={13} style={{ color: 'var(--primary)', flexShrink: 0 }}/>
                        <input
                          ref={searchRef} autoFocus
                          style={{ flex: 1, fontSize: '0.875rem', outline: 'none', background: 'transparent', color: 'var(--text-1)', border: 'none', fontFamily: 'var(--font-body)' }}
                          placeholder="Search name, email, phone…"
                          value={search} onChange={e => setSearch(e.target.value)}
                        />
                        {search && (
                          <button type="button" onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--text-3)', display: 'flex' }}>
                            <X size={12}/>
                          </button>
                        )}
                      </div>

                      {/* List */}
                      <div className="thin-scrollbar" style={{ maxHeight: 220, overflowY: 'auto' }}>
                        {filtered.length === 0 && (
                          <p style={{ textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-3)', padding: '20px 0' }}>No users found</p>
                        )}
                        {filtered.map(u => {
                          const active = selectedUser?.userId === u.userId;
                          return (
                            <button
                              key={u.userId} type="button"
                              onClick={() => { setSelectedUser(u); setOpenDrop(false); setSearch(''); }}
                              style={{
                                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                                padding: '10px 14px', textAlign: 'left',
                                background: active ? 'var(--primary-light)' : 'transparent',
                                borderLeft: `2px solid ${active ? 'var(--primary)' : 'transparent'}`,
                                border: 'none', cursor: 'pointer', transition: 'all 0.12s',
                                fontFamily: 'var(--font-body)',
                              }}
                              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'var(--surface-2)'; e.currentTarget.style.borderLeftColor = 'var(--primary-border)'; } }}
                              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderLeftColor = 'transparent'; } }}
                            >
                              <Avatar name={u.name} size="sm"/>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 3 }}>
                                  <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</p>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.625rem', color: 'var(--text-3)', fontFamily: 'monospace', flexShrink: 0 }}>
                                    <Hash size={9} style={{ color: 'var(--primary)' }}/> {u.userId}
                                  </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                                  {u.email && (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.6875rem', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>
                                      <Mail size={9} style={{ color: 'var(--primary)', flexShrink: 0 }}/> {u.email}
                                    </span>
                                  )}
                                  {u.phoneNumber && (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.6875rem', color: 'var(--text-3)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                                      <Phone size={9} style={{ color: 'var(--primary)', flexShrink: 0 }}/> {u.phoneNumber}
                                    </span>
                                  )}
                                </div>
                              </div>
                              {active && <Check size={14} style={{ color: 'var(--primary)', flexShrink: 0 }}/>}
                            </button>
                          );
                        })}

                        {/* Other / External */}
                        <button
                          type="button"
                          onClick={() => { setSelectedUser('other'); setOpenDrop(false); setSearch(''); }}
                          style={{
                            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                            padding: '10px 14px', textAlign: 'left',
                            borderTop: '1px solid var(--border)',
                            background: selectedUser === 'other' ? 'var(--surface-3)' : 'transparent',
                            borderLeft: `2px solid ${selectedUser === 'other' ? 'var(--border-2)' : 'transparent'}`,
                            border: 'none', cursor: 'pointer', transition: 'all 0.12s',
                            fontFamily: 'var(--font-body)',
                          }}
                          onMouseEnter={e => { if (selectedUser !== 'other') e.currentTarget.style.background = 'var(--surface-2)'; }}
                          onMouseLeave={e => { if (selectedUser !== 'other') e.currentTarget.style.background = 'transparent'; }}
                        >
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--surface-3)', border: '1.5px dashed var(--border-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <User size={13} style={{ color: 'var(--text-3)' }}/>
                          </div>
                          <div>
                            <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', lineHeight: 1.2 }}>Other / External</p>
                            <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>Unlisted user</p>
                          </div>
                          {selectedUser === 'other' && <Check size={14} style={{ color: 'var(--text-2)', marginLeft: 'auto', flexShrink: 0 }}/>}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Note ──────────────────────────────────────── */}
                <div className="field">
                  <label className="label">Note</label>
                  <input
                    type="text" className="input"
                    placeholder="Brief note for this amendment…"
                    value={form.note}
                    onChange={e => setForm({ ...form, note: e.target.value })}
                  />
                </div>

                {/* ── Amount ───────────────────────────────────── */}
                <div className="field">
                  <label className="label">Amount <span style={{ color: 'var(--red)' }}>*</span></label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)', fontWeight: 700, fontSize: '0.9375rem', pointerEvents: 'none', fontFamily: 'var(--font-display)' }}>₹</span>
                    <input
                      type="text" inputMode="numeric" className="input"
                      style={{ paddingLeft: 28 }}
                      placeholder="0"
                      value={form.amount}
                      onChange={e => { if (/^\d*$/.test(e.target.value)) setForm({ ...form, amount: e.target.value }); }}
                      onKeyDown={e => { if (['.', ',', 'e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); }}
                    />
                  </div>
                  <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 3 }}>Whole numbers only — no decimals</p>
                </div>

                {/* Error */}
                {error && (
                  <div className="alert alert-red" style={{ fontSize: '0.875rem' }}>
                    <AlertCircle size={14} style={{ flexShrink: 0 }}/> {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="button" onClick={handleSubmit} disabled={loading}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '0.875rem', fontSize: '0.9375rem', borderRadius: 'var(--r-md)', marginTop: 2 }}
                >
                  {loading ? (
                    <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}/> Generating…</>
                  ) : (
                    <><Link2 size={15}/> Generate Payment Link</>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* ── RIGHT SIDE: Stats + Table ─────────────────────── */}
          <div className="animate-fade-up d-1" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Stat cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12 }}>
              {stats.map(s => (
                <div key={s.label} className="stat-card" style={{ padding: 16 }}>
                  <p className="stat-label">{s.label}</p>
                  <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 700, color: s.color, lineHeight: 1, marginTop: 6 }}>
                    <AnimNum value={s.val}/>
                  </p>
                </div>
              ))}
            </div>

            {/* Payments table card */}
            <div className="card" style={{ overflow: 'hidden', flex: 1 }}>

              {/* Table header */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', lineHeight: 1.2 }}>Recent Payments</h2>
                  <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 3 }}>
                    {tableSearch
                      ? `${filteredPayments.length} result${filteredPayments.length !== 1 ? 's' : ''} for "${tableSearch}"`
                      : 'Latest 5 amendment payment links'}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {/* Search */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 8, height: 34, padding: '0 10px',
                    borderRadius: 'var(--r-sm)',
                    border: `1.5px solid ${tableSearch ? 'var(--primary)' : 'var(--border)'}`,
                    background: tableSearch ? 'var(--primary-light)' : 'var(--surface-2)',
                    boxShadow: tableSearch ? '0 0 0 3px var(--primary-muted)' : 'none',
                    transition: 'all 0.2s', width: tableSearch ? 200 : 160,
                  }}>
                    <Search size={13} style={{ color: tableSearch ? 'var(--primary)' : 'var(--text-3)', flexShrink: 0 }}/>
                    <input
                      ref={tSearchRef} type="text" value={tableSearch}
                      onChange={e => setTableSearch(e.target.value)}
                      placeholder="Search payments…"
                      style={{ flex: 1, fontSize: '0.75rem', outline: 'none', background: 'transparent', color: 'var(--text-1)', border: 'none', minWidth: 0, fontFamily: 'var(--font-body)' }}
                    />
                    {tableSearch && (
                      <button
                        type="button"
                        onClick={() => { setTableSearch(''); tSearchRef.current?.focus(); }}
                        style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--primary-border)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                      >
                        <X size={9} style={{ color: 'var(--primary)' }}/>
                      </button>
                    )}
                  </div>

                  {/* Refresh */}
                  <button
                    onClick={fetchPayments} disabled={tLoading}
                    className="btn btn-secondary btn-sm"
                    style={{ gap: 6 }}
                  >
                    <RefreshCw size={13} style={{ animation: tLoading ? 'spin 0.65s linear infinite' : 'none' }}/>
                    Refresh
                  </button>
                </div>
              </div>

              {/* ── MOBILE cards ─────────────────────────────────── */}
              <div className="mobile-payment-cards" style={{ display: 'none' }}>
                {tLoading ? (
                  <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[1,2,3].map(i => (
                      <div key={i} className="skeleton" style={{ height: 100 }}/>
                    ))}
                  </div>
                ) : filteredPayments.length === 0 ? (
                  <EmptyState tableSearch={tableSearch} onClear={() => setTableSearch('')}/>
                ) : (
                  <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {filteredPayments.map(p => {
                      const id = p.paymentId || p.id;
                      return (
                        <div key={id} className="card" style={{ padding: '14px', background: 'var(--surface-2)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {p.user?.name && <Avatar name={p.user.name} size="sm"/>}
                              <div>
                                <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)', lineHeight: 1.2 }}>{p.user?.name || '—'}</p>
                                <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2 }}>{p.user?.email || ''}</p>
                              </div>
                            </div>
                            <StatusBadge s={p.status}/>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>₹{p.amount}</span>
                            {p.type && <span className="badge badge-blue">{p.type}</span>}
                          </div>
                          {p.paymentLink && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)', padding: '7px 10px', marginBottom: 10 }}>
                              <span style={{ fontSize: '0.6875rem', fontFamily: 'monospace', color: 'var(--text-3)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {p.paymentLink}
                              </span>
                              <button
                                type="button"
                                onClick={() => doCopy(p.paymentLink, id)}
                                className={`btn btn-sm ${copied === id ? '' : 'btn-secondary'}`}
                                style={{ padding: '3px 8px', gap: 4, flexShrink: 0, ...(copied === id ? { background: 'var(--green-bg)', color: 'var(--green)', borderColor: 'var(--green-border)' } : {}) }}
                              >
                                {copied === id ? <><Check size={11}/>Copied</> : <><Copy size={11}/>Copy</>}
                              </button>
                            </div>
                          )}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '0.6875rem', color: 'var(--text-2)', fontWeight: 600 }}>{fmtDate(p.createdAt)}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.6875rem', color: 'var(--text-3)' }}>
                              <Clock size={10} style={{ color: 'var(--primary)' }}/> {fmtTime(p.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ── DESKTOP table ─────────────────────────────────── */}
              <div className="desktop-payment-table">
                {tLoading ? (
                  <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 16 }}/>)}
                  </div>
                ) : filteredPayments.length === 0 ? (
                  <EmptyState tableSearch={tableSearch} onClear={() => setTableSearch('')}/>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                    <thead>
                      <tr style={{ background: 'var(--primary-light)', borderBottom: '1px solid var(--primary-border)' }}>
                        {['User', 'Amount', 'Type', 'Status', 'Payment Link', 'Created At'].map(h => (
                          <th
                            key={h} className="section-label"
                            style={{ padding: '10px 14px', textAlign: 'left', whiteSpace: 'nowrap', color: 'var(--primary)', fontWeight: 700 }}
                          >{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPayments.map((p, i) => {
                        const id = p.paymentId || p.id;
                        return (
                          <tr
                            key={id}
                            style={{ borderBottom: i < filteredPayments.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.12s' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          >
                            {/* User */}
                            <td style={{ padding: '12px 14px' }}>
                              {p.user?.name ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                  <Avatar name={p.user.name} size="sm"/>
                                  <div style={{ minWidth: 0 }}>
                                    <p style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-1)', lineHeight: 1.2 }}>{p.user.name}</p>
                                    <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 130 }}>{p.user.email || ''}</p>
                                  </div>
                                </div>
                              ) : <span style={{ color: 'var(--border-2)' }}>—</span>}
                            </td>
                            {/* Amount */}
                            <td style={{ padding: '12px 14px' }}>
                              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 800, color: 'var(--primary)' }}>₹{p.amount}</span>
                            </td>
                            {/* Type */}
                            <td style={{ padding: '12px 14px' }}>
                              {p.type ? <span className="badge badge-blue">{p.type}</span> : <span style={{ color: 'var(--border-2)' }}>—</span>}
                            </td>
                            {/* Status */}
                            <td style={{ padding: '12px 14px' }}><StatusBadge s={p.status}/></td>
                            {/* Link */}
                            <td style={{ padding: '12px 14px' }}>
                              {p.paymentLink ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontSize: '0.6875rem', fontFamily: 'monospace', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 150 }}>
                                    {p.paymentLink}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => doCopy(p.paymentLink, id)}
                                    className="btn btn-ghost btn-sm"
                                    style={{
                                      padding: '4px 8px', gap: 4, flexShrink: 0, minHeight: 28,
                                      ...(copied === id ? { color: 'var(--green)', background: 'var(--green-bg)' } : {}),
                                    }}
                                  >
                                    {copied === id ? <Check size={11}/> : <Copy size={11}/>}
                                  </button>
                                </div>
                              ) : <span style={{ color: 'var(--border-2)' }}>—</span>}
                            </td>
                            {/* Date */}
                            <td style={{ padding: '12px 14px' }}>
                              <div>
                                <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-1)', whiteSpace: 'nowrap' }}>{fmtDate(p.createdAt)}</p>
                                <p style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2, whiteSpace: 'nowrap' }}>
                                  <Clock size={10} style={{ color: 'var(--primary)', flexShrink: 0 }}/> {fmtTime(p.createdAt)}
                                </p>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── SUCCESS MODAL ─────────────────────────────────────────── */}
      {successLink && (
        <div
          className="modal-wrap animate-fade-in"
          onClick={() => { setSuccessLink(null); fetchPayments(); }}
          style={{ zIndex: 90 }}
        >
          <div
            className="modal"
            style={{ maxWidth: 460, overflow: 'hidden' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '32px 28px 24px', textAlign: 'center' }}>
              {/* Success icon */}
              <div style={{
                width: 64, height: 64, borderRadius: '50%', margin: '0 auto 20px',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--violet) 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(53,99,233,0.3)',
              }}>
                <CheckCircle size={30} style={{ color: 'white' }}/>
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.375rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 6 }}>
                Link Generated!
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', lineHeight: 1.6 }}>
                Your amendment payment link is ready to share with the client.
              </p>
            </div>

            <div style={{ padding: '0 28px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Link box */}
              <div style={{ background: 'var(--primary-light)', border: '1px solid var(--primary-border)', borderRadius: 'var(--r-md)', padding: 16 }}>
                <p className="section-label" style={{ marginBottom: 10, color: 'var(--primary)' }}>Payment Link</p>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <p style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-1)', flex: 1, wordBreak: 'break-all', lineHeight: 1.6 }}>
                    {successLink.paymentLink}
                  </p>
                  <button
                    type="button"
                    onClick={() => doCopy(successLink.paymentLink, 'modal')}
                    className="btn btn-sm"
                    style={{
                      flexShrink: 0, gap: 5, marginTop: 2,
                      ...(copied === 'modal'
                        ? { background: 'var(--green-bg)', color: 'var(--green)', borderColor: 'var(--green-border)' }
                        : { background: 'var(--surface)', borderColor: 'var(--primary-border)', color: 'var(--primary)' }),
                    }}
                  >
                    {copied === 'modal' ? <><Check size={13}/>Copied!</> : <><Copy size={13}/>Copy</>}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => { setSuccessLink(null); fetchPayments(); }}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.875rem', fontSize: '0.9375rem', borderRadius: 'var(--r-md)' }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Responsive: show mobile cards < 768, desktop table >= 768 */}
      <style>{`
        @media (max-width: 767px) {
          .mobile-payment-cards { display: block !important; }
          .desktop-payment-table { display: none !important; }
        }
        @media (min-width: 900px) {
          .amendment-grid {
            grid-template-columns: 340px 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
const EmptyState = ({ tableSearch, onClear }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '56px 24px', textAlign: 'center' }}>
    <div className="stat-icon stat-icon-primary" style={{ width: 52, height: 52, margin: '0 auto 14px' }}>
      <Search size={22}/>
    </div>
    <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-2)' }}>
      {tableSearch ? `No results for "${tableSearch}"` : 'No payments found'}
    </p>
    {tableSearch && (
      <button type="button" onClick={onClear} className="btn btn-ghost btn-sm" style={{ marginTop: 10, color: 'var(--primary)' }}>
        Clear search
      </button>
    )}
  </div>
);