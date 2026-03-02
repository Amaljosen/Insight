// Service.jsx — App.css design system
import React, { useState, useEffect } from 'react';
import { Plus, RefreshCw, Package, Layers, Folder, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '@src/providers/axiosInstance';
import CategoryList from './get-service/CategoryList';
import ServiceList  from './get-service/ServiceList';
import GetBundleList from './get-service/GetBundleList';
import '@src/App.css';

/* ─── Animated Number ──────────────────────────────────────────────────────── */
const AnimNum = ({ value }) => {
  const [n, setN] = React.useState(0);
  React.useEffect(() => {
    if (!value) return;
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

export default function Service() {
  const [activeView,    setActiveView]    = useState('service');
  const [categories,    setCategories]    = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [services,      setServices]      = useState([]);
  const [bundles,       setBundles]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [errors,        setErrors]        = useState({});
  const navigate = useNavigate();

  const fetchAllData = async () => {
    setLoading(true);
    setErrors({});
    try {
      const [catRes, subRes, svcRes, bndRes] = await Promise.allSettled([
        axiosInstance.get('/category'),
        axiosInstance.get('/subcategory'),
        axiosInstance.get('/service', { params: { page: 1, limit: 100, orderBy: 'createdAt', order: 'desc' } }),
        axiosInstance.get('/bundle'),
      ]);

      if (catRes.status === 'fulfilled' && catRes.value.data.success)
        setCategories(catRes.value.data.categories || []);
      else setErrors(p => ({ ...p, categories: 'Failed to load categories' }));

      if (subRes.status === 'fulfilled' && subRes.value.data.success)
        setSubcategories(subRes.value.data.subcategories || []);
      else setErrors(p => ({ ...p, subcategories: 'Failed to load subcategories' }));

      if (svcRes.status === 'fulfilled' && svcRes.value.data.success)
        setServices(svcRes.value.data.data || svcRes.value.data.services || []);
      else setErrors(p => ({ ...p, services: 'Failed to load services' }));

      if (bndRes.status === 'fulfilled' && bndRes.value.data.success)
        setBundles(bndRes.value.data.bundles || []);
      else setErrors(p => ({ ...p, bundles: 'Failed to load bundles' }));

    } catch {
      setErrors({ global: 'Something went wrong. Please retry.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAllData(); }, []);

  const hasErrors = Object.keys(errors).length > 0;

  /* ── TABS ──────────────────────────────────────────────────────────────── */
  const TABS = [
    { key: 'service',  label: 'Services',   count: services.length,   Icon: Package },
    { key: 'category', label: 'Categories', count: categories.length, Icon: Folder  },
    { key: 'bundle',   label: 'Bundles',    count: bundles.length,    Icon: Layers  },
  ];

  /* ── SKELETON ──────────────────────────────────────────────────────────── */
  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: 'clamp(16px,4vw,28px)' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div className="skeleton" style={{ height: 72, marginBottom: 16, borderRadius: 'var(--r-lg)' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12, marginBottom: 20 }}>
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 90 }} />)}
        </div>
        <div className="skeleton" style={{ height: 480, borderRadius: 'var(--r-lg)' }} />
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
              <p className="section-label" style={{ marginBottom: 4 }}>Service Hub</p>
              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.25rem,4vw,1.625rem)',
                fontWeight: 700, color: 'var(--text-1)', marginBottom: 4,
              }}>
                Manage Services
              </h1>
              <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>
                Services, categories, and bundles in one place.
              </p>
            </div>

            <div className="animate-fade-up d-1" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={fetchAllData}
                disabled={loading}
                style={{ gap: 6 }}
              >
                <RefreshCw size={13} style={loading ? { animation: 'spin 0.65s linear infinite' } : {}} />
                Refresh
              </button>
              <button
                className="btn btn-secondary btn-sm"
                style={{ gap: 6 }}
                onClick={() => navigate('/services/bundle/add')}
              >
                <Plus size={13} /> Bundle
              </button>
              <button
                className="btn btn-primary btn-sm"
                style={{ gap: 6 }}
                onClick={() => navigate('/services/add')}
              >
                <Plus size={13} /> Add Service
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(16px,4vw,24px) clamp(16px,4vw,32px)' }}>

        {/* Error alert */}
        {hasErrors && (
          <div className="alert alert-amber animate-fade-up" style={{ marginBottom: 16 }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 4 }}>Some data could not be loaded</p>
              {Object.entries(errors).map(([k, v]) => (
                <p key={k} style={{ fontSize: '0.8125rem', opacity: 0.85 }}>· {v}</p>
              ))}
              <button
                className="btn btn-sm"
                style={{ marginTop: 8, background: 'var(--amber-bg)', borderColor: 'var(--amber-border)', color: 'var(--amber)' }}
                onClick={fetchAllData}
              >
                <RefreshCw size={11} /> Retry
              </button>
            </div>
          </div>
        )}

        {/* ── Stat Cards ──────────────────────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))',
          gap: 12, marginBottom: 20,
        }}>
          {[
            { label: 'Total Services',   val: services.length,    Icon: Package, iconClass: 'stat-icon-primary', err: errors.services   },
            { label: 'Total Categories', val: categories.length,  Icon: Folder,  iconClass: 'stat-icon-violet',  err: errors.categories },
            { label: 'Total Bundles',    val: bundles.length,     Icon: Layers,  iconClass: 'stat-icon-green',   err: errors.bundles    },
          ].map(({ label, val, Icon, iconClass, err }, i) => (
            <div
              key={label}
              className={`stat-card animate-fade-up d-${i + 1}`}
              style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 'clamp(14px,3vw,20px)', border: err ? '1px solid var(--amber-border)' : undefined }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p className="stat-label">{label}</p>
                <div className={`stat-icon ${err ? 'stat-icon-amber' : iconClass}`} style={{ width: 34, height: 34 }}>
                  <Icon size={15} />
                </div>
              </div>
              <div>
                <div className="stat-value" style={{ fontSize: 'clamp(1.375rem,4vw,2rem)' }}>
                  <AnimNum value={val} />
                </div>
                {err && <p style={{ fontSize: '0.625rem', color: 'var(--amber)', fontWeight: 600, marginTop: 4 }}>⚠ Load error</p>}
              </div>
            </div>
          ))}
        </div>

        {/* ── Tab Card ────────────────────────────────────────────── */}
        <div className="card animate-fade-up d-2" style={{ overflow: 'hidden' }}>

          {/* Tab header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 18px', borderBottom: '1px solid var(--border)',
            overflowX: 'auto', gap: 4,
          }}>
            <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
              {TABS.map(({ key, label, count, Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveView(key)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '14px 16px',
                    background: 'none', border: 'none',
                    borderBottom: activeView === key ? '2px solid var(--primary)' : '2px solid transparent',
                    color: activeView === key ? 'var(--primary)' : 'var(--text-3)',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.875rem', fontWeight: activeView === key ? 700 : 500,
                    cursor: 'pointer', transition: 'all var(--t-fast)',
                    whiteSpace: 'nowrap',
                    marginBottom: -1,
                  }}
                >
                  <Icon size={14} />
                  {label}
                  <span style={{
                    padding: '1px 7px', borderRadius: 'var(--r-full)',
                    background: activeView === key ? 'var(--primary-light)' : 'var(--surface-3)',
                    color: activeView === key ? 'var(--primary)' : 'var(--text-3)',
                    fontSize: '0.625rem', fontWeight: 700,
                  }}>{count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab content */}
          <div style={{ padding: 'clamp(14px,3vw,24px)' }}>
            {activeView === 'service' && (
              <ServiceList
                services={services}
                categories={categories}
                subcategories={subcategories}
                loading={false}
                onRefresh={fetchAllData}
              />
            )}
            {activeView === 'category' && (
              <CategoryList
                categories={categories}
                subcategories={subcategories}
                services={services}
                loading={false}
                onRefresh={fetchAllData}
              />
            )}
            {activeView === 'bundle' && (
              <GetBundleList
                bundles={bundles}
                loading={false}
                onRefresh={fetchAllData}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}