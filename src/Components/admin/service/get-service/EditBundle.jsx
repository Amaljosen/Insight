// EditBundle.jsx — App.css design system, 4-step wizard matching EditService pattern
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle, Edit2, AlertCircle,
  Package, Layers, DollarSign, Search, Plus, Minus,
  RefreshCw, X, Percent, Tag, Shield, ChevronRight,
} from 'lucide-react';
import axiosInstance from '@src/providers/axiosInstance';
import '@src/App.css';

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmt = n => parseInt(n || 0).toLocaleString('en-IN');

// ─── STEP INDICATOR ──────────────────────────────────────────────────────────
const STEPS = ['Bundle Info', 'Pricing', 'Services', 'Review'];

const StepBar = ({ current }) => (
  <div style={{
    display: 'flex', alignItems: 'center',
    padding: '16px clamp(16px,4vw,32px)',
    background: 'var(--surface)', borderBottom: '1px solid var(--border)',
    overflowX: 'auto', gap: 0,
  }}>
    {STEPS.map((label, idx) => {
      const n = idx + 1;
      const done    = current > n;
      const active  = current === n;
      return (
        <React.Fragment key={n}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            {/* Circle */}
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8125rem',
              transition: 'all 0.2s',
              background: done ? 'var(--green)' : active ? 'var(--primary)' : 'var(--surface-3)',
              color: done || active ? 'white' : 'var(--text-3)',
              boxShadow: active ? '0 0 0 3px var(--primary-muted)' : 'none',
            }}>
              {done ? <Check size={14} strokeWidth={2.5}/> : n}
            </div>
            {/* Label */}
            <span style={{
              fontSize: '0.8125rem', fontWeight: active ? 700 : 500,
              color: done ? 'var(--green)' : active ? 'var(--primary)' : 'var(--text-3)',
              whiteSpace: 'nowrap',
            }}>{label}</span>
          </div>
          {/* Connector */}
          {n < STEPS.length && (
            <div style={{
              flex: 1, minWidth: 24, height: 2,
              background: done ? 'var(--green)' : 'var(--border)',
              margin: '0 8px', transition: 'background 0.3s', borderRadius: 2,
            }}/>
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// ─── FIELD WRAPPER ────────────────────────────────────────────────────────────
const Field = ({ label, required, error, hint, children }) => (
  <div className="field">
    <label className="label">
      {label}{required && <span style={{ color: 'var(--red)', marginLeft: 3 }}>*</span>}
    </label>
    {children}
    {hint && !error && <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 3 }}>{hint}</p>}
    {error && <p style={{ fontSize: '0.6875rem', color: 'var(--red)', marginTop: 3 }}>{error}</p>}
  </div>
);

// ─── STEP NAV FOOTER ─────────────────────────────────────────────────────────
const StepNav = ({ step, total, onBack, onNext, nextLabel, loading }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 20, marginTop: 20, borderTop: '1px solid var(--border)',
  }}>
    <button
      type="button" onClick={onBack}
      className="btn btn-secondary"
      disabled={step === 1}
      style={{ gap: 6, opacity: step === 1 ? 0.4 : 1 }}
    >
      <ArrowLeft size={15}/> Back
    </button>
    <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
      Step {step} of {total}
    </span>
    <button
      type="button" onClick={onNext}
      className="btn btn-primary"
      disabled={loading}
      style={{ gap: 6 }}
    >
      {loading ? (
        <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}/> Saving…</>
      ) : (
        <>{nextLabel || 'Next'} <ArrowRight size={15}/></>
      )}
    </button>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
// STEP 1 — Bundle Info
// ═════════════════════════════════════════════════════════════════════════════
const StepInfo = ({ form, setForm, errors, onNext }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
        Bundle Information
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Update the basic details of this bundle.</p>
    </div>

    <Field label="Bundle Name" required error={errors.name}>
      <input
        type="text" className={`input${errors.name ? ' input-error' : ''}`}
        placeholder="e.g., Startup Compliance Pack"
        value={form.name}
        onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
      />
    </Field>

    <Field label="Description" required error={errors.description}>
      <textarea
        className={`input${errors.description ? ' input-error' : ''}`}
        placeholder="Describe what this bundle includes and who it's for…"
        value={form.description}
        onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
        style={{ minHeight: 110, resize: 'vertical' }}
      />
    </Field>

    <StepNav step={1} total={4} onBack={() => {}} onNext={onNext} nextLabel="Next: Pricing"/>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
// STEP 2 — Pricing
// ═════════════════════════════════════════════════════════════════════════════
const StepPricing = ({ form, setForm, priceMode, setPriceMode, discountPct, setDiscountPct, errors, onBack, onNext }) => {
  const calcDiscountPct = () => {
    const bp = parseFloat(form.bundlePrice), op = parseFloat(form.bundleOfferPrice);
    return (!isNaN(bp) && !isNaN(op) && bp > 0) ? Math.round(((bp - op) / bp) * 100) : 0;
  };
  const calcOfferFromPct = () => {
    const bp = parseFloat(form.bundlePrice), d = parseFloat(discountPct);
    return (!isNaN(bp) && !isNaN(d) && d >= 0 && d <= 100) ? Math.round(bp - bp * d / 100) : 0;
  };
  const calcFinal = () => {
    let base = priceMode === 'fixed' ? parseFloat(form.bundleOfferPrice) : calcOfferFromPct();
    if (isNaN(base) || base <= 0) base = parseFloat(form.bundlePrice);
    const gst = parseFloat(form.gstPercentage);
    return (!isNaN(base) && base > 0 && form.isGstApplicable && !isNaN(gst) && gst >= 0)
      ? Math.round(base + base * gst / 100) : (isNaN(base) ? 0 : base);
  };
  const handleModeChange = mode => {
    setPriceMode(mode);
    if (mode === 'fixed') setDiscountPct('');
    else setForm(p => ({ ...p, bundleOfferPrice: '' }));
  };
  const handleDiscountChange = val => {
    setDiscountPct(val);
    const d = parseFloat(val);
    if (!isNaN(d) && d >= 0 && d <= 100) {
      const bp = parseFloat(form.bundlePrice);
      if (!isNaN(bp)) setForm(p => ({ ...p, bundleOfferPrice: Math.round(bp - bp * d / 100).toString() }));
    } else setForm(p => ({ ...p, bundleOfferPrice: '' }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
          Pricing Setup
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Update pricing strategy for this bundle.</p>
      </div>

      {/* Mode toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <span className="label" style={{ margin: 0 }}>Pricing Mode</span>
        <div style={{ display: 'flex', gap: 6 }}>
          {[{ val: 'fixed', label: 'Fixed Price' }, { val: 'percentage', label: 'Discount %' }].map(m => (
            <button
              key={m.val} type="button"
              onClick={() => handleModeChange(m.val)}
              className={priceMode === m.val ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
              style={{ minWidth: 96 }}
            >{m.label}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <Field label="Bundle Price" required error={errors.bundlePrice}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)', fontWeight: 700, fontFamily: 'var(--font-display)', pointerEvents: 'none' }}>₹</span>
            <input
              type="text" inputMode="numeric"
              className={`input${errors.bundlePrice ? ' input-error' : ''}`}
              style={{ paddingLeft: 28 }} placeholder="5999"
              value={form.bundlePrice}
              onChange={e => { if (/^\d*$/.test(e.target.value)) setForm(p => ({ ...p, bundlePrice: e.target.value })); }}
              onKeyDown={e => { if (['.', ',', 'e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); }}
            />
          </div>
        </Field>

        <Field
          label={priceMode === 'percentage' ? 'Discount Percentage' : 'Offer Price'}
          required
          error={errors.bundleOfferPrice || errors.discountPct}
          hint={priceMode === 'fixed' && form.bundlePrice && form.bundleOfferPrice
            ? `Discount: ${calcDiscountPct()}%`
            : priceMode === 'percentage' && discountPct && form.bundlePrice
            ? `Offer Price: ₹${calcOfferFromPct()}`
            : undefined}
        >
          <div style={{ position: 'relative' }}>
            {priceMode === 'percentage' ? (
              <>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', display: 'flex' }}>
                  <Percent size={14} style={{ color: 'var(--primary)' }}/>
                </span>
                <input
                  type="text" inputMode="numeric"
                  className={`input${errors.discountPct ? ' input-error' : ''}`}
                  style={{ paddingLeft: 32 }} placeholder="20"
                  value={discountPct}
                  onChange={e => { if (/^\d*$/.test(e.target.value)) handleDiscountChange(e.target.value); }}
                />
              </>
            ) : (
              <>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)', fontWeight: 700, fontFamily: 'var(--font-display)', pointerEvents: 'none' }}>₹</span>
                <input
                  type="text" inputMode="numeric"
                  className={`input${errors.bundleOfferPrice ? ' input-error' : ''}`}
                  style={{ paddingLeft: 28 }} placeholder="4999"
                  value={form.bundleOfferPrice}
                  onChange={e => { if (/^\d*$/.test(e.target.value)) setForm(p => ({ ...p, bundleOfferPrice: e.target.value })); }}
                  onKeyDown={e => { if (['.', ',', 'e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); }}
                />
              </>
            )}
          </div>
        </Field>
      </div>

      {/* GST */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
        <label style={{
          display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
          fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)',
        }}>
          <div
            onClick={() => setForm(p => ({ ...p, isGstApplicable: !p.isGstApplicable }))}
            style={{
              width: 40, height: 22, borderRadius: 11, cursor: 'pointer',
              background: form.isGstApplicable ? 'var(--primary)' : 'var(--surface-3)',
              border: '2px solid transparent', transition: 'background 0.2s',
              position: 'relative', flexShrink: 0,
            }}
          >
            <span style={{
              position: 'absolute', top: 1,
              left: form.isGstApplicable ? 'calc(100% - 18px)' : 1,
              width: 16, height: 16, borderRadius: '50%',
              background: 'white', transition: 'left 0.2s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }}/>
          </div>
          GST Applicable
        </label>

        {form.isGstApplicable && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginTop: 14 }}>
            <Field label="GST Percentage" required error={errors.gstPercentage}>
              <div style={{ position: 'relative' }}>
                <input
                  type="text" inputMode="numeric"
                  className={`input${errors.gstPercentage ? ' input-error' : ''}`}
                  placeholder="18"
                  value={form.gstPercentage}
                  onChange={e => { if (/^\d*\.?\d*$/.test(e.target.value)) setForm(p => ({ ...p, gstPercentage: e.target.value })); }}
                />
                <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', fontSize: '0.8125rem' }}>%</span>
              </div>
            </Field>
            <Field label="Final Price (incl. GST)">
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', fontFamily: 'var(--font-display)', fontWeight: 700, pointerEvents: 'none' }}>₹</span>
                <input
                  type="text" className="input"
                  style={{ paddingLeft: 28, background: 'var(--surface-2)', color: 'var(--text-2)' }}
                  value={calcFinal() || ''}
                  readOnly
                />
              </div>
            </Field>
          </div>
        )}
      </div>

      {/* Price preview cards */}
      {(form.bundlePrice || form.bundleOfferPrice) && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
          {[
            { label: 'Original', val: fmt(form.bundlePrice), Icon: DollarSign, bg: 'var(--surface-3)', color: 'var(--text-2)', border: 'var(--border)' },
            { label: 'Offer',    val: `₹${fmt(form.bundleOfferPrice || calcOfferFromPct())}`, Icon: Tag, bg: 'var(--green-bg)', color: 'var(--green)', border: 'var(--green-border)' },
            { label: 'Final',    val: `₹${fmt(calcFinal())}`, Icon: Shield, bg: 'var(--primary-light)', color: 'var(--primary)', border: 'var(--primary-border)' },
          ].map(({ label, val, Icon, bg, color, border }) => (
            <div key={label} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 'var(--r-md)', padding: '12px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Icon size={12} style={{ color }}/>
                <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
              </div>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 800, color }}>
                {label === 'Original' ? `₹${fmt(form.bundlePrice)}` : val}
              </p>
            </div>
          ))}
        </div>
      )}

      <StepNav step={2} total={4} onBack={onBack} onNext={onNext} nextLabel="Next: Services"/>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// STEP 3 — Services Selection
// ═════════════════════════════════════════════════════════════════════════════
const StepServices = ({ allServices, selectedIds, setSelectedIds, errors, onBack, onNext, loadingSvcs }) => {
  const [search, setSearch] = useState('');

  const filtered = allServices.filter(s =>
    `${s.name} ${s.description || ''}`.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = id => setSelectedIds(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );
  const selected = allServices.filter(s => selectedIds.includes(s.serviceId));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
          Select Services
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Choose which services are included in this bundle.</p>
      </div>

      {/* Selected chips */}
      {selected.length > 0 && (
        <div>
          <p className="section-label" style={{ marginBottom: 8 }}>Selected ({selected.length})</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {selected.map(s => (
              <div key={s.serviceId} className="chip" style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px',
                background: 'var(--primary-light)', border: '1px solid var(--primary-border)',
                borderRadius: 'var(--r-full)',
              }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)' }}>{s.name}</span>
                <button
                  type="button"
                  onClick={() => toggle(s.serviceId)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--primary)' }}
                >
                  <X size={11}/>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {errors.services && (
        <div className="alert alert-red" style={{ fontSize: '0.875rem' }}>
          <AlertCircle size={13} style={{ flexShrink: 0 }}/> {errors.services}
        </div>
      )}

      {/* Search */}
      <div className="search-wrap">
        <Search size={14} className="search-icon"/>
        <input
          type="text" className="input"
          style={{ paddingLeft: 36 }}
          placeholder="Search services by name…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex' }}
          >
            <X size={13}/>
          </button>
        )}
      </div>

      {/* List */}
      {loadingSvcs ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 64 }}/>)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <div className="stat-icon stat-icon-blue" style={{ margin: '0 auto 12px' }}><Package size={18}/></div>
          <p style={{ fontWeight: 600, color: 'var(--text-2)' }}>{search ? 'No results found' : 'No services available'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map(s => {
            const active = selectedIds.includes(s.serviceId);
            return (
              <div
                key={s.serviceId}
                onClick={() => toggle(s.serviceId)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 14px', borderRadius: 'var(--r-md)',
                  border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                  background: active ? 'var(--primary-light)' : 'var(--surface)',
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                {/* Checkbox */}
                <div style={{
                  width: 20, height: 20, borderRadius: 5, flexShrink: 0,
                  background: active ? 'var(--primary)' : 'var(--surface-3)',
                  border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border-2)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.15s',
                }}>
                  {active && <Check size={11} style={{ color: 'white' }} strokeWidth={3}/>}
                </div>

                {/* Icon */}
                <div className={`stat-icon ${active ? 'stat-icon-primary' : ''}`}
                  style={{ width: 34, height: 34, borderRadius: 'var(--r-sm)', flexShrink: 0, ...(!active ? { background: 'var(--surface-2)', color: 'var(--text-3)' } : {}) }}>
                  <Package size={14}/>
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem', color: active ? 'var(--primary)' : 'var(--text-1)', marginBottom: 2 }}>{s.name}</p>
                  {s.description && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.description}
                    </p>
                  )}
                </div>

                {/* Price */}
                {(s.finalIndividualPrice || s.individualPrice) && (
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: active ? 'var(--primary)' : 'var(--text-1)' }}>
                      ₹{fmt(s.finalIndividualPrice || s.individualPrice)}
                    </p>
                    <span className={`badge ${s.serviceType === 'RECURRING' ? 'badge-violet' : 'badge-blue'}`} style={{ fontSize: '0.5625rem' }}>
                      {s.serviceType === 'RECURRING' ? 'Recurring' : 'One-Time'}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <StepNav step={3} total={4} onBack={onBack} onNext={onNext} nextLabel="Review"/>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// STEP 4 — Review
// ═════════════════════════════════════════════════════════════════════════════
const StepReview = ({ form, allServices, selectedIds, priceMode, discountPct, error, loading, onBack, goToStep, onSubmit, showSuccess, bundleId, navigate }) => {
  const selected = allServices.filter(s => selectedIds.includes(s.serviceId));
  const calcFinal = () => {
    let base = priceMode === 'fixed' ? parseFloat(form.bundleOfferPrice) : (() => {
      const bp = parseFloat(form.bundlePrice), d = parseFloat(discountPct);
      return (!isNaN(bp) && !isNaN(d)) ? Math.round(bp - bp * d / 100) : 0;
    })();
    if (isNaN(base)) base = parseFloat(form.bundlePrice) || 0;
    const gst = parseFloat(form.gstPercentage);
    return form.isGstApplicable && !isNaN(gst) ? Math.round(base + base * gst / 100) : base;
  };

  const ReviewSection = ({ title, step, children }) => (
    <div style={{
      border: '1px solid var(--border)', borderRadius: 'var(--r-md)', overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', background: 'var(--surface-2)', borderBottom: '1px solid var(--border)',
      }}>
        <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)', fontFamily: 'var(--font-display)' }}>{title}</span>
        <button
          type="button"
          onClick={() => goToStep(step)}
          className="btn btn-ghost btn-sm"
          style={{ color: 'var(--primary)', gap: 4, padding: '3px 8px' }}
        >
          <Edit2 size={12}/> Edit
        </button>
      </div>
      <div style={{ padding: '14px 16px' }}>{children}</div>
    </div>
  );

  const KV = ({ k, v }) => (
    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
      <span style={{ fontSize: '0.8125rem', color: 'var(--text-3)', minWidth: 100, flexShrink: 0 }}>{k}</span>
      <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', flex: 1 }}>{v}</span>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
            Review & Update
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Confirm everything before saving changes.</p>
        </div>
      </div>

      {/* Bundle Info */}
      <ReviewSection title="Bundle Information" step={1}>
        <KV k="Name" v={form.name}/>
        <KV k="Description" v={form.description}/>
      </ReviewSection>

      {/* Pricing */}
      <ReviewSection title="Pricing" step={2}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
          {[
            { label: 'Bundle Price',  val: `₹${fmt(form.bundlePrice)}`,  color: 'var(--text-1)', bg: 'var(--surface-2)' },
            { label: 'Offer Price',   val: `₹${fmt(form.bundleOfferPrice)}`, color: 'var(--green)', bg: 'var(--green-bg)' },
            { label: 'Final Price',   val: `₹${fmt(calcFinal())}`, color: 'var(--primary)', bg: 'var(--primary-light)' },
          ].map(({ label, val, color, bg }) => (
            <div key={label} style={{ background: bg, borderRadius: 'var(--r-sm)', padding: '10px 12px' }}>
              <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginBottom: 3 }}>{label}</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 800, color }}>{val}</p>
            </div>
          ))}
        </div>
        {form.isGstApplicable && (
          <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 10 }}>
            Includes {form.gstPercentage}% GST
          </p>
        )}
      </ReviewSection>

      {/* Services */}
      <ReviewSection title={`Services (${selected.length})`} step={3}>
        {selected.length === 0 ? (
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', fontStyle: 'italic' }}>No services selected</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {selected.map((s, i) => (
              <div key={s.serviceId} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 10px', background: 'var(--surface-2)', borderRadius: 'var(--r-sm)',
              }}>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                  background: 'var(--primary)', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.625rem', fontWeight: 700, fontFamily: 'var(--font-display)',
                }}>{i + 1}</div>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', flex: 1 }}>{s.name}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>
                  ₹{fmt(s.finalIndividualPrice || s.individualPrice)}
                </span>
              </div>
            ))}
          </div>
        )}
      </ReviewSection>

      {error && (
        <div className="alert alert-red" style={{ fontSize: '0.875rem' }}>
          <AlertCircle size={13} style={{ flexShrink: 0 }}/> {error}
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
        <button type="button" onClick={onBack} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
          <ArrowLeft size={14}/> Back
        </button>
        <button type="button" onClick={onSubmit} disabled={loading} className="btn btn-primary" style={{ flex: 2, justifyContent: 'center', fontSize: '0.9375rem', padding: '0.8rem' }}>
          {loading
            ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}/> Updating…</>
            : <><Check size={15}/> Update Bundle</>}
        </button>
      </div>

      {/* SUCCESS MODAL */}
      {showSuccess && (
        <div className="modal-wrap animate-fade-in" style={{ zIndex: 90 }}>
          <div className="modal animate-fade-up" style={{ maxWidth: 440, overflow: 'hidden' }}>
            <div style={{ padding: '32px 28px 0', textAlign: 'center' }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%', margin: '0 auto 18px',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--blue) 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(53,99,233,0.28)',
              }}>
                <CheckCircle size={30} style={{ color: 'white' }}/>
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.375rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 8 }}>
                Bundle Updated!
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', lineHeight: 1.6 }}>
                Your bundle has been successfully updated.
              </p>
            </div>
            <div style={{ padding: '20px 28px 28px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                onClick={() => navigate(`/bundle/${bundleId}`)}
                className="btn btn-secondary"
                style={{ justifyContent: 'center', borderColor: 'var(--primary-border)', color: 'var(--primary)', background: 'var(--primary-light)' }}
              >
                View Bundle
              </button>
              <button
                onClick={() => navigate('/services')}
                className="btn btn-primary"
                style={{ justifyContent: 'center' }}
              >
                Back to Services
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN
// ═════════════════════════════════════════════════════════════════════════════
export default function EditBundle() {
  const { bundleId } = useParams();
  const navigate     = useNavigate();

  const [step,        setStep]        = useState(1);
  const [loading,     setLoading]     = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [loadingSvcs, setLoadingSvcs] = useState(false);
  const [error,       setError]       = useState('');
  const [errors,      setErrors]      = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [allServices, setAllServices] = useState([]);

  const [form, setForm] = useState({
    name: '', description: '',
    bundlePrice: '', bundleOfferPrice: '',
    isGstApplicable: true, gstPercentage: '18',
  });
  const [priceMode,    setPriceMode]    = useState('fixed');
  const [discountPct,  setDiscountPct]  = useState('');
  const [selectedIds,  setSelectedIds]  = useState([]);

  /* Fetch bundle */
  const fetchBundle = useCallback(async () => {
    if (!bundleId) return;
    setInitLoading(true);
    try {
      const res = await axiosInstance.get(`/bundle/${bundleId}`);
      const b   = res.data?.bundle || res.data;
      if (!b) throw new Error('Bundle not found');

      setForm({
        name:             b.name || '',
        description:      b.description || '',
        bundlePrice:      b.bundlePrice?.toString() || '',
        bundleOfferPrice: b.bundleOfferPrice?.toString() || '',
        isGstApplicable:  b.isGstApplicable ?? true,
        gstPercentage:    b.gstPercentage?.toString() || '18',
      });

      // Compute priceMode from existing values
      if (b.bundlePrice && b.bundleOfferPrice && b.bundlePrice > b.bundleOfferPrice) {
        const d = Math.round(((b.bundlePrice - b.bundleOfferPrice) / b.bundlePrice) * 100);
        if (d > 0) { setPriceMode('percentage'); setDiscountPct(d.toString()); }
      }

      const serviceIds = (b.services || []).map(s => s.serviceId).filter(Boolean);
      setSelectedIds(serviceIds);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Failed to load bundle');
    } finally { setInitLoading(false); }
  }, [bundleId]);

  /* Fetch all services */
  const fetchServices = useCallback(async () => {
    setLoadingSvcs(true);
    try {
      const res = await axiosInstance.get('/service', { params: { page: 1, limit: 100 } });
      const data = res.data?.data || res.data?.services || [];
      setAllServices(Array.isArray(data) ? data : []);
    } catch {
      setAllServices([]);
    } finally { setLoadingSvcs(false); }
  }, []);

  useEffect(() => {
    fetchBundle();
    fetchServices();
  }, [fetchBundle, fetchServices]);

  /* Validation per step */
  const validate = () => {
    const e = {};
    if (step === 1) {
      if (!form.name.trim())        e.name        = 'Bundle name is required';
      if (!form.description.trim()) e.description = 'Description is required';
    }
    if (step === 2) {
      const bp = parseFloat(form.bundlePrice);
      if (!form.bundlePrice || isNaN(bp) || bp <= 0) e.bundlePrice = 'Valid bundle price required';
      if (priceMode === 'fixed') {
        const op = parseFloat(form.bundleOfferPrice);
        if (!form.bundleOfferPrice || isNaN(op) || op <= 0) e.bundleOfferPrice = 'Valid offer price required';
      } else {
        const d = parseFloat(discountPct);
        if (!discountPct || isNaN(d) || d <= 0 || d >= 100) e.discountPct = 'Valid discount (1–99%) required';
      }
      if (form.isGstApplicable) {
        const gst = parseFloat(form.gstPercentage);
        if (isNaN(gst) || gst < 0) e.gstPercentage = 'Valid GST % required';
      }
    }
    if (step === 3) {
      if (selectedIds.length === 0) e.services = 'Please select at least one service';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => { if (validate()) { setStep(p => p + 1); setErrors({}); } };
  const handleBack = () => { setStep(p => p - 1); setErrors({}); setError(''); };
  const goToStep   = n  => { setStep(n); setErrors({}); setError(''); };

  /* Submit */
  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      const calcFinalBundlePrice = () => {
        let base = priceMode === 'fixed'
          ? parseFloat(form.bundleOfferPrice)
          : (() => { const bp = parseFloat(form.bundlePrice), d = parseFloat(discountPct); return Math.round(bp - bp * d / 100); })();
        if (isNaN(base)) base = parseFloat(form.bundlePrice);
        const gst = parseFloat(form.gstPercentage);
        return form.isGstApplicable && !isNaN(gst) ? Math.round(base + base * gst / 100) : base;
      };

      const offerPrice = priceMode === 'fixed'
        ? parseFloat(form.bundleOfferPrice)
        : (() => { const bp = parseFloat(form.bundlePrice), d = parseFloat(discountPct); return Math.round(bp - bp * d / 100); })();

      const payload = {
        name:              form.name.trim(),
        description:       form.description.trim(),
        bundlePrice:       parseFloat(form.bundlePrice),
        bundleOfferPrice:  offerPrice,
        finalBundlePrice:  calcFinalBundlePrice(),
        isGstApplicable:   form.isGstApplicable,
        gstPercentage:     form.isGstApplicable ? parseFloat(form.gstPercentage) : 0,
        serviceIds:        selectedIds,
      };

      await axiosInstance.put(`/bundle/${bundleId}`, payload);
      setShowSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to update bundle');
    } finally { setLoading(false); }
  };

  /* ── Loading / Error states ─────────────────────────────────────────── */
  if (initLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{ textAlign: 'center' }}>
        <span className="spinner spinner-lg" style={{ margin: '0 auto 14px', display: 'block' }}/>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)' }}>Loading bundle…</p>
      </div>
    </div>
  );

  if (!initLoading && !form.name && error) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)', gap: 14 }}>
      <div className="stat-icon stat-icon-red" style={{ width: 56, height: 56 }}><AlertCircle size={22}/></div>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-1)' }}>Failed to load bundle</p>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>{error}</p>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-primary" onClick={fetchBundle}><RefreshCw size={14}/> Retry</button>
        <button className="btn btn-secondary" onClick={() => navigate('/services')}>Go Back</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* ── Page Header ────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: 'clamp(14px,3vw,20px) clamp(16px,4vw,32px)' }}>
        <div style={{ maxWidth: 780, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                className="btn btn-ghost"
                onClick={() => navigate('/services')}
                style={{ padding: 8, border: '1px solid var(--border)' }}
              >
                <ArrowLeft size={15}/>
              </button>
              <div>
                <p className="section-label" style={{ marginBottom: 2 }}>Admin · Bundles</p>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1rem,4vw,1.375rem)', fontWeight: 700, color: 'var(--text-1)' }}>
                  Edit Bundle
                </h1>
              </div>
            </div>
            {bundleId && (
              <span style={{ fontFamily: 'monospace', fontSize: '0.6875rem', color: 'var(--text-3)', background: 'var(--surface-2)', padding: '4px 10px', borderRadius: 'var(--r-full)', border: '1px solid var(--border)' }}>
                {bundleId.slice(0, 18)}…
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Step Bar ───────────────────────────────────────── */}
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        <StepBar current={step}/>
      </div>

      {/* ── Step Content ───────────────────────────────────── */}
      <div style={{ maxWidth: 780, margin: '0 auto', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>
        <div className="card animate-fade-up" style={{ padding: 'clamp(18px,4vw,28px)' }}>
          {step === 1 && (
            <StepInfo
              form={form} setForm={setForm}
              errors={errors} onNext={handleNext}
            />
          )}
          {step === 2 && (
            <StepPricing
              form={form} setForm={setForm}
              priceMode={priceMode} setPriceMode={setPriceMode}
              discountPct={discountPct} setDiscountPct={setDiscountPct}
              errors={errors} onBack={handleBack} onNext={handleNext}
            />
          )}
          {step === 3 && (
            <StepServices
              allServices={allServices} loadingSvcs={loadingSvcs}
              selectedIds={selectedIds} setSelectedIds={setSelectedIds}
              errors={errors} onBack={handleBack} onNext={handleNext}
            />
          )}
          {step === 4 && (
            <StepReview
              form={form} allServices={allServices} selectedIds={selectedIds}
              priceMode={priceMode} discountPct={discountPct}
              error={error} loading={loading}
              onBack={handleBack} goToStep={goToStep}
              onSubmit={handleSubmit}
              showSuccess={showSuccess} bundleId={bundleId} navigate={navigate}
            />
          )}
        </div>
      </div>
    </div>
  );
}