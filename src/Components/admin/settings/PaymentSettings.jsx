// PaymentSettings.jsx — App.css design system
import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Save, Pencil, X, CreditCard, AlertCircle, CheckCircle } from 'lucide-react';
import axiosInstance from '@src/providers/axiosInstance';
import '@src/App.css';

/* ─── Toggle Switch ──────────────────────────────────────────────────────── */
const Toggle = ({ enabled, onChange }) => (
  <button
    type="button"
    onClick={onChange}
    style={{
      width: 44, height: 24, borderRadius: 12, padding: 2,
      background: enabled ? 'var(--primary)' : 'var(--surface-3)',
      border: 'none', cursor: 'pointer',
      display: 'flex', alignItems: 'center',
      transition: 'background var(--t-base)',
      flexShrink: 0,
    }}
  >
    <span style={{
      width: 20, height: 20, borderRadius: '50%', background: '#fff',
      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
      transform: enabled ? 'translateX(20px)' : 'translateX(0)',
      transition: 'transform var(--t-base)',
      display: 'block',
    }}/>
  </button>
);

/* ─── Main ───────────────────────────────────────────────────────────────── */
const PaymentSettings = () => {
  const [isRazorpayEnabled, setIsRazorpayEnabled] = useState(false);
  const [razorpayKeyId,     setRazorpayKeyId]     = useState('');
  const [razorpaySecret,    setRazorpaySecret]    = useState('');
  const [showSecret,        setShowSecret]        = useState(false);
  const [loading,           setLoading]           = useState(false);
  const [fetching,          setFetching]          = useState(true);
  const [error,             setError]             = useState('');
  const [success,           setSuccess]           = useState('');
  const [paymentMethods,    setPaymentMethods]    = useState([]);
  const [editingId,         setEditingId]         = useState(null);

  /* ── Fetch ─────────────────────────────────────────────────────────── */
  const fetchPaymentMethods = async () => {
    setFetching(true);
    try {
      const res = await axiosInstance.get('settings/payment');
      if (res.data?.success) setPaymentMethods(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch payment methods', err);
    } finally { setFetching(false); }
  };

  useEffect(() => { fetchPaymentMethods(); }, []);

  /* ── Reset ──────────────────────────────────────────────────────────── */
  const resetForm = () => {
    setEditingId(null);
    setIsRazorpayEnabled(false);
    setRazorpayKeyId('');
    setRazorpaySecret('');
    setShowSecret(false);
    setError('');
  };

  /* ── Populate edit ──────────────────────────────────────────────────── */
  const handleEdit = item => {
    setEditingId(item.paymentSettingId);
    setIsRazorpayEnabled(item.isRazorpayEnabled);
    setRazorpayKeyId(item.razorpayKeyId || '');
    setRazorpaySecret('');
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ── Submit ─────────────────────────────────────────────────────────── */
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!razorpayKeyId.trim()) { setError('Razorpay Key ID is required'); return; }
    if (!editingId && !razorpaySecret.trim()) { setError('Razorpay Secret Key is required'); return; }

    setLoading(true);
    try {
      const payload = {
        isRazorpayEnabled,
        razorpayKeyId,
        ...(razorpaySecret.trim() && { razorpaySecret }),
      };

      if (editingId) {
        await axiosInstance.put(`settings/payment/${editingId}`, payload, { headers: { 'Content-Type': 'application/json' } });
        setSuccess('Payment settings updated successfully');
      } else {
        await axiosInstance.post('settings/payment', payload, { headers: { 'Content-Type': 'application/json' } });
        setSuccess('Payment settings saved successfully');
      }

      resetForm();
      fetchPaymentMethods();
      setTimeout(() => setSuccess(''), 3500);
    } catch {
      setError(editingId ? 'Failed to update payment settings' : 'Failed to save payment settings');
    } finally { setLoading(false); }
  };

  const fmtDate = iso => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="animate-fade-up">
            <p className="section-label" style={{ marginBottom: 4 }}>Configuration</p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.25rem,4vw,1.625rem)', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
              Payment Settings
            </h1>
            <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>Configure your Razorpay payment gateway integration.</p>
          </div>
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>

        {/* Alerts - Full width above columns */}
        <div style={{ marginBottom: 20 }}>
          {error && (
            <div className="alert alert-red animate-fade-up">
              <AlertCircle size={15} style={{ flexShrink: 0 }}/>
              <p style={{ fontSize: '0.875rem' }}>{error}</p>
            </div>
          )}
          {success && (
            <div className="alert alert-green animate-fade-up">
              <CheckCircle size={15} style={{ flexShrink: 0 }}/>
              <p style={{ fontSize: '0.875rem' }}>{success}</p>
            </div>
          )}
        </div>

        {/* Two-column layout for desktop */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.2fr',
          gap: 24,
          alignItems: 'start',
        }}>
          
          {/* Left Column - Form Card */}
          <div className="card animate-fade-up" style={{ overflow: 'hidden', height: 'fit-content' }}>

            {/* Card header */}
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="stat-icon stat-icon-primary" style={{ width: 32, height: 32 }}>
                <CreditCard size={14}/>
              </div>
              <div>
                <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>
                  Razorpay Configuration
                </p>
                <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>
                  {editingId ? 'Editing existing payment setting' : 'Add a new payment gateway'}
                </p>
              </div>
            </div>

            {/* Edit mode banner */}
            {editingId && (
              <div style={{ padding: '10px 20px', background: 'var(--primary-light)', borderBottom: '1px solid var(--primary-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Pencil size={13} style={{ color: 'var(--primary)' }}/>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 600 }}>Editing existing payment setting</p>
                </div>
                <button
                  onClick={resetForm}
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--primary)', padding: '4px 8px', gap: 4 }}
                >
                  <X size={12}/> Cancel Edit
                </button>
              </div>
            )}

            {/* Fields */}
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 18 }}>

              {/* Enable Razorpay toggle */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)' }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-1)', marginBottom: 3 }}>Enable Razorpay</p>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>Activate Razorpay payment processing</p>
                </div>
                <Toggle enabled={isRazorpayEnabled} onChange={() => setIsRazorpayEnabled(v => !v)}/>
              </div>

              {/* Key ID */}
              <div className="field">
                <label className="label">
                  Razorpay Key ID <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="rzp_live_xxxxxxxxxxxx"
                  value={razorpayKeyId}
                  onChange={e => setRazorpayKeyId(e.target.value)}
                />
                <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 4 }}>
                  Your Razorpay API key (starts with rzp_live_ or rzp_test_)
                </p>
              </div>

              {/* Secret Key */}
              <div className="field">
                <label className="label">
                  Razorpay Secret Key{' '}
                  {editingId
                    ? <span style={{ fontSize: '0.625rem', color: 'var(--text-3)', fontWeight: 400 }}>(leave blank to keep existing)</span>
                    : <span className="required">*</span>}
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showSecret ? 'text' : 'password'}
                    className="input"
                    style={{ paddingRight: 44 }}
                    placeholder={editingId ? 'Enter new secret to update' : 'Enter your secret key'}
                    value={razorpaySecret}
                    onChange={e => setRazorpaySecret(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret(v => !v)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'var(--text-3)' }}
                  >
                    {showSecret ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
                <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 4 }}>
                  Keep this key confidential — never share it publicly.
                </p>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 10, paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                {editingId && (
                  <button className="btn btn-secondary" style={{ gap: 6 }} onClick={resetForm} disabled={loading}>
                    <X size={14}/> Cancel
                  </button>
                )}
                <button
                  className="btn btn-primary"
                  style={{ gap: 6, flex: editingId ? 'unset' : 1 }}
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }}/> {editingId ? 'Updating…' : 'Saving…'}</>
                  ) : (
                    <><Save size={14}/> {editingId ? 'Update Settings' : 'Save Settings'}</>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Methods List */}
          <div className="card animate-fade-up d-1" style={{ overflow: 'hidden', height: 'fit-content' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>
                Added Payment Methods
              </p>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 600 }}>
                {paymentMethods.length} {paymentMethods.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>

            {fetching ? (
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[...Array(2)].map((_, i) => <div key={i} className="skeleton" style={{ height: 52 }}/>)}
              </div>
            ) : paymentMethods.length === 0 ? (
              <div style={{ padding: '48px 24px', textAlign: 'center' }}>
                <div className="stat-icon stat-icon-primary" style={{ width: 52, height: 52, margin: '0 auto 14px' }}>
                  <CreditCard size={22}/>
                </div>
                <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>No payment methods yet</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>
                  Add your Razorpay credentials above to get started.
                </p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 480 }}>
                  <thead>
                    <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                      {['Gateway', 'Status', 'Key ID', 'Last Updated', ''].map(h => (
                        <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paymentMethods.map((item, i) => (
                      <tr
                        key={item.paymentSettingId}
                        style={{ borderBottom: i < paymentMethods.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background var(--t-fast)', background: editingId === item.paymentSettingId ? 'var(--primary-light)' : 'transparent' }}
                        onMouseEnter={e => editingId !== item.paymentSettingId && (e.currentTarget.style.background = 'var(--surface-2)')}
                        onMouseLeave={e => editingId !== item.paymentSettingId && (e.currentTarget.style.background = 'transparent')}
                      >
                        {/* Gateway */}
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div className="stat-icon stat-icon-primary" style={{ width: 32, height: 32, borderRadius: 'var(--r-sm)', flexShrink: 0 }}>
                              <CreditCard size={13}/>
                            </div>
                            <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)' }}>Razorpay</p>
                          </div>
                        </td>

                        {/* Status */}
                        <td style={{ padding: '12px 16px' }}>
                          <span className={`badge ${item.isRazorpayEnabled ? 'badge-green' : 'badge-neutral'}`}>
                            <span className="badge-dot" style={{ background: item.isRazorpayEnabled ? 'var(--green)' : 'var(--text-3)' }}/>
                            {item.isRazorpayEnabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </td>

                        {/* Key ID */}
                        <td style={{ padding: '12px 16px' }}>
                          <code style={{ fontSize: '0.75rem', background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '3px 8px', borderRadius: 'var(--r-xs)', color: 'var(--text-2)', fontFamily: 'monospace' }}>
                            {(item.razorpayKeyId || '').slice(0, 10)}••••
                          </code>
                        </td>

                        {/* Last updated */}
                        <td style={{ padding: '12px 16px' }}>
                          <p style={{ fontSize: '0.8125rem', color: 'var(--text-2)' }}>{fmtDate(item.updatedAt)}</p>
                        </td>

                        {/* Edit */}
                        <td style={{ padding: '12px 16px' }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ gap: 6, color: 'var(--primary)', fontWeight: 600 }}
                            onClick={() => handleEdit(item)}
                            disabled={editingId === item.paymentSettingId}
                          >
                            <Pencil size={13}/> Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Mobile layout (stacks on small screens) */}
        <style>{`
          @media (max-width: 768px) {
            div[style*="display: grid"] {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
};

export default PaymentSettings;