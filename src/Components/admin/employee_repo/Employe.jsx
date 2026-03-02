// EmployeeManagement.jsx — App.css design system
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Users, Plus, Download, Search, MoreVertical, Edit2, Trash2,
  RefreshCw, X, ChevronLeft, ChevronRight, Building, UserCheck,
  Shield, ArrowLeft, AlertCircle, CheckCircle, Layers,
} from 'lucide-react';
import axiosInstance from '@src/providers/axiosInstance';
import AddEmployeeModal from './popup/AddEmploye';
import AddDepartmentModal from './popup/AddDepartment';
import '@src/App.css';

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const fmtDate = iso => {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch { return iso; }
};

const initials = name =>
  (name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

/* ─── AnimNum ────────────────────────────────────────────────────────────── */
const AnimNum = ({ value }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    let cur = 0;
    const step = Math.max(1, Math.ceil(value / 18));
    const t = setInterval(() => { cur = Math.min(cur + step, value); setN(cur); if (cur >= value) clearInterval(t); }, 40);
    return () => clearInterval(t);
  }, [value]);
  return <span>{n}</span>;
};

/* ─── Toast ──────────────────────────────────────────────────────────────── */
const useToast = () => {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return { toasts, show };
};

/* ─── Action Menu ────────────────────────────────────────────────────────── */
const ActionMenu = ({ onEdit, onDelete }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);
  return (
    <div style={{ position: 'relative' }} ref={ref}>
      <button
        className="btn btn-ghost"
        style={{ padding: 6 }}
        onClick={e => { e.stopPropagation(); setOpen(v => !v); }}
      >
        <MoreVertical size={15}/>
      </button>
      {open && (
        <div style={{
          position: 'absolute', right: 0, top: '100%', zIndex: 50,
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--r-md)', boxShadow: 'var(--shadow-lg)',
          minWidth: 140, overflow: 'hidden',
        }}>
          <button
            onClick={() => { setOpen(false); onEdit(); }}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--text-1)', transition: 'background var(--t-fast)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Edit2 size={13} style={{ color: 'var(--text-3)' }}/> Edit
          </button>
          <div style={{ borderTop: '1px solid var(--border)' }}/>
          <button
            onClick={() => { setOpen(false); onDelete(); }}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--red)', transition: 'background var(--t-fast)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--red-bg)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Trash2 size={13}/> Delete
          </button>
        </div>
      )}
    </div>
  );
};

/* ─── Delete Confirm Modal ───────────────────────────────────────────────── */
const DeleteModal = ({ name, subtitle, onClose, onConfirm, busy, error }) => (
  <div className="modal-wrap animate-fade-in reset" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div className="stat-icon stat-icon-red" style={{ width: 36, height: 36 }}><Trash2 size={15}/></div>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Confirm Delete</h3>
            {subtitle && <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2 }}>{subtitle}</p>}
          </div>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
          Delete <strong>"{name}"</strong>? This action cannot be undone.
        </p>
        {error && (
          <div className="alert alert-red" style={{ marginTop: 12 }}>
            <AlertCircle size={13} style={{ flexShrink: 0 }}/> <p style={{ fontSize: '0.8125rem' }}>{error}</p>
          </div>
        )}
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

/* ─── Main ───────────────────────────────────────────────────────────────── */
export default function EmployeeManagement() {
  const { toasts, show } = useToast();

  // Data
  const [employees,    setEmployees]    = useState([]);
  const [departments,  setDepartments]  = useState([]);
  const [stats,        setStats]        = useState(null);

  // Loading
  const [loadingEmp,   setLoadingEmp]   = useState(false);
  const [loadingDept,  setLoadingDept]  = useState(false);

  // Pagination
  const [empPage,      setEmpPage]      = useState(1);
  const [deptPage,     setDeptPage]     = useState(1);
  const [empTotalPages,setEmpTotalPages]= useState(1);
  const [deptTotalPages,setDeptTotalPages]= useState(1);
  const PAGE = 10;

  // UI
  const [activeTab,    setActiveTab]    = useState('employees');
  const [empSearch,    setEmpSearch]    = useState('');
  const [deptSearch,   setDeptSearch]   = useState('');
  const [deptFilter,   setDeptFilter]   = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortEmp,      setSortEmp]      = useState('name');

  // Modals
  const [empModal,     setEmpModal]     = useState(false);
  const [editEmp,      setEditEmp]      = useState(null);
  const [deptModal,    setDeptModal]    = useState(false);
  const [editDept,     setEditDept]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // { type, item }
  const [delBusy,      setDelBusy]      = useState(false);
  const [delError,     setDelError]     = useState('');

  /* ── Fetch ─────────────────────────────────────────────────────────── */
  const fetchEmployees = useCallback(async (page = 1) => {
    setLoadingEmp(true);
    try {
      const res = await axiosInstance.get('/employee', { params: { page: Math.max(1, page), limit: PAGE } });
      const d = res.data || {};
      setEmployees(Array.isArray(d.data) ? d.data : []);
      const tp = d.pagination?.totalPages ?? Math.max(1, Math.ceil((d.pagination?.totalEmployees ?? 0) / PAGE));
      setEmpTotalPages(tp);
    } catch { show('Failed to load employees', 'error'); }
    finally { setLoadingEmp(false); }
  }, []);

  const fetchDepartments = useCallback(async (page = 1) => {
    setLoadingDept(true);
    try {
      const res = await axiosInstance.get('/department', { params: { page: Math.max(1, page), limit: PAGE } });
      const d = res.data || {};
      const list = Array.isArray(d.data) ? d.data : (d.departments || []);
      setDepartments(list);
      const tp = d.pagination?.totalPages ?? Math.max(1, Math.ceil((d.pagination?.total ?? list.length) / PAGE));
      setDeptTotalPages(tp);
    } catch { show('Failed to load departments', 'error'); }
    finally { setLoadingDept(false); }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await axiosInstance.get('/dashboard/stats');
      setStats(res.data?.data ?? res.data ?? null);
    } catch {}
  }, []);

  useEffect(() => {
    fetchEmployees(1);
    fetchDepartments(1);
    fetchStats();
  }, []);

  useEffect(() => { fetchEmployees(empPage); },  [empPage]);
  useEffect(() => { fetchDepartments(deptPage); }, [deptPage]);

  /* ── Derived ────────────────────────────────────────────────────────── */
  const deptMap = useMemo(() => {
    const m = {};
    departments.forEach(d => { if (d.departmentId) m[d.departmentId] = d.name || d.departmentName || '—'; });
    return m;
  }, [departments]);

  const deptCounts = useMemo(() => {
    const c = {};
    employees.forEach(e => { const k = e.departmentId || '__'; c[k] = (c[k] || 0) + 1; });
    return c;
  }, [employees]);

  const displayStats = useMemo(() => ({
    total:    stats?.totalEmployees   ?? employees.length,
    active:   stats?.activeEmployees  ?? employees.filter(e => e.status === 'ACTIVE').length,
    inactive: stats?.inactiveEmployees ?? employees.filter(e => e.status !== 'ACTIVE').length,
    depts:    stats?.totalDepartments ?? departments.length,
  }), [stats, employees, departments]);

  // Client-side filter + sort on current page
  const filteredEmp = useMemo(() => {
    const q = empSearch.trim().toLowerCase();
    let list = employees.slice();
    if (deptFilter !== 'All') list = list.filter(e => deptMap[e.departmentId] === deptFilter);
    if (statusFilter === 'Active')   list = list.filter(e => e.status === 'ACTIVE');
    if (statusFilter === 'Inactive') list = list.filter(e => e.status !== 'ACTIVE');
    if (q) list = list.filter(e =>
      (e.name || '').toLowerCase().includes(q) ||
      (e.email || '').toLowerCase().includes(q) ||
      (e.employeeId || '').toLowerCase().includes(q) ||
      (e.designation || '').toLowerCase().includes(q)
    );
    if (sortEmp === 'name') list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    if (sortEmp === 'date') list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    if (sortEmp === 'status') list.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
    return list;
  }, [employees, empSearch, deptFilter, statusFilter, sortEmp, deptMap]);

  const filteredDept = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    return departments.filter(d => (d.name || d.departmentName || '').toLowerCase().includes(q));
  }, [departments, deptSearch]);

  const deptFilters = useMemo(() => ['All', ...departments.map(d => d.name || d.departmentName).filter(Boolean)], [departments]);

  /* ── Delete ─────────────────────────────────────────────────────────── */
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDelBusy(true); setDelError('');
    try {
      const { type, item } = deleteTarget;
      if (type === 'employee') {
        const id = item.employeeId || item._id;
        await axiosInstance.delete(`/employee/${id}`);
        show('Employee deleted successfully');
        fetchEmployees(empPage);
        fetchStats();
      } else {
        const id = item.departmentId || item._id;
        await axiosInstance.delete(`/department/${id}`);
        show('Department deleted successfully');
        fetchDepartments(deptPage);
        fetchStats();
      }
      setDeleteTarget(null);
    } catch (err) {
      setDelError(err.response?.data?.message || 'Delete failed. Please try again.');
    } finally { setDelBusy(false); }
  };

  /* ── Export CSV ──────────────────────────────────────────────────────── */
  const exportCSV = () => {
    if (!employees.length) { show('No data to export', 'error'); return; }
    const rows = employees.map(e => ({
      Name: e.name || '', ID: e.employeeId || '', Email: e.email || '',
      Phone: e.mobileNumber || '', Designation: e.designation || '',
      Department: deptMap[e.departmentId] || '', Status: e.status || '', DOJ: fmtDate(e.createdAt),
    }));
    const keys = Object.keys(rows[0]);
    const csv  = [keys.join(','), ...rows.map(r => keys.map(k => `"${(r[k] || '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `employees-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    show(`Exported ${rows.length} employees`);
  };

  /* ── Refresh ─────────────────────────────────────────────────────────── */
  const refresh = () => {
    fetchEmployees(empPage);
    fetchDepartments(deptPage);
    fetchStats();
  };

  /* ── SKELETON ─────────────────────────────────────────────────────────── */
  const TableSkeleton = ({ rows = 5 }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {[...Array(rows)].map((_, i) => <div key={i} className="skeleton" style={{ height: 52 }}/>)}
    </div>
  );

  const TABS = [
    { key: 'employees',   label: 'Employees',   count: displayStats.total },
    { key: 'departments', label: 'Departments',  count: displayStats.depts },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* ── Toasts ────────────────────────────────────────────────────── */}
      <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {toasts.map(t => (
          <div key={t.id} className="animate-fade-up" style={{
            padding: '12px 18px', borderRadius: 'var(--r-md)',
            background: t.type === 'success' ? 'var(--green)' : 'var(--red)',
            color: '#fff', fontWeight: 600, fontSize: '0.875rem',
            boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            {t.type === 'success' ? <CheckCircle size={15}/> : <AlertCircle size={15}/>}
            {t.msg}
          </div>
        ))}
      </div>

      {/* ── Delete Modal ──────────────────────────────────────────────── */}
      {deleteTarget && (
        <DeleteModal
          name={deleteTarget.type === 'employee' ? deleteTarget.item.name : (deleteTarget.item.name || deleteTarget.item.departmentName)}
          subtitle={deleteTarget.type === 'employee' ? deleteTarget.item.designation : deleteTarget.item.departmentCode}
          onClose={() => { setDeleteTarget(null); setDelError(''); }}
          onConfirm={confirmDelete}
          busy={delBusy}
          error={delError}
        />
      )}

      {/* ── Employee Modal ────────────────────────────────────────────── */}
      <AddEmployeeModal
        isOpen={empModal}
        onClose={() => { setEmpModal(false); setEditEmp(null); }}
        initialData={editEmp}
        onEmployeeAdded={() => { fetchEmployees(empPage); fetchStats(); setEmpModal(false); setEditEmp(null); }}
        onEmployeeUpdated={() => { fetchEmployees(empPage); fetchStats(); setEmpModal(false); setEditEmp(null); }}
      />

      {/* ── Department Modal ──────────────────────────────────────────── */}
      <AddDepartmentModal
        open={deptModal}
        onClose={() => { setDeptModal(false); setEditDept(null); }}
        initialData={editDept}
        onSubmit={() => { fetchDepartments(deptPage); fetchStats(); setDeptModal(false); setEditDept(null); }}
        onUpdate={() => { fetchDepartments(deptPage); fetchStats(); setDeptModal(false); setEditDept(null); }}
      />

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div className="animate-fade-up">
              <p className="section-label" style={{ marginBottom: 4 }}>HR Management</p>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.25rem,4vw,1.625rem)', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
                Employee Management
              </h1>
              <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>Manage your team, roles, and departments.</p>
            </div>

            <div className="animate-fade-up d-1" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button className="btn btn-ghost btn-sm" style={{ gap: 6, border: '1px solid var(--border)' }} onClick={refresh}>
                <RefreshCw size={13}/>
              </button>
              <button className="btn btn-secondary btn-sm" style={{ gap: 6 }} onClick={exportCSV}>
                <Download size={13}/> Export
              </button>
              {activeTab === 'employees' ? (
                <button className="btn btn-primary btn-sm" style={{ gap: 6 }} onClick={() => { setEditEmp(null); setEmpModal(true); }}>
                  <Plus size={13}/> Add Employee
                </button>
              ) : (
                <button className="btn btn-primary btn-sm" style={{ gap: 6 }} onClick={() => { setEditDept(null); setDeptModal(true); }}>
                  <Plus size={13}/> Add Department
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(16px,4vw,24px) clamp(16px,4vw,32px)' }}>

        {/* ── Stat Cards ──────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12, marginBottom: 20 }}>
          {/* Hero */}
          <div className="animate-fade-up" style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, #1A3FAF 100%)',
            borderRadius: 'var(--r-lg)', padding: 'clamp(14px,3vw,20px)',
            gridColumn: 'span 2', position: 'relative', overflow: 'hidden',
            boxShadow: '0 8px 24px rgba(53,99,233,0.25)', minHeight: 90,
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          }}>
            <div style={{ position: 'absolute', right: -20, top: -20, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }}/>
            <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Total Employees</p>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem,5vw,2rem)', fontWeight: 700, color: '#fff', lineHeight: 1 }}>
              <AnimNum value={displayStats.total}/>
            </p>
            <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.55)', marginTop: 8 }}>
              {displayStats.active} active · {displayStats.depts} departments
            </p>
          </div>

          {[
            { label: 'Active',      val: displayStats.active,   Icon: UserCheck, iconClass: 'stat-icon-green'  },
            { label: 'Inactive',    val: displayStats.inactive, Icon: Shield,    iconClass: 'stat-icon-red'    },
            { label: 'Departments', val: displayStats.depts,    Icon: Building,  iconClass: 'stat-icon-violet' },
          ].map(({ label, val, Icon, iconClass }, i) => (
            <div key={label} className={`stat-card animate-fade-up d-${i + 1}`}
              style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 'clamp(12px,3vw,20px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p className="stat-label">{label}</p>
                <div className={`stat-icon ${iconClass}`} style={{ width: 34, height: 34 }}><Icon size={15}/></div>
              </div>
              <div className="stat-value" style={{ fontSize: 'clamp(1.375rem,4vw,2rem)' }}><AnimNum value={val}/></div>
            </div>
          ))}
        </div>

        {/* ── Tab Card ────────────────────────────────────────────── */}
        <div className="card animate-fade-up d-2" style={{ overflow: 'hidden' }}>

          {/* Tab header */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
            {TABS.map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '14px 20px', background: 'none', border: 'none',
                  borderBottom: activeTab === key ? '2px solid var(--primary)' : '2px solid transparent',
                  color: activeTab === key ? 'var(--primary)' : 'var(--text-3)',
                  fontFamily: 'var(--font-body)', fontSize: '0.9375rem',
                  fontWeight: activeTab === key ? 700 : 500,
                  cursor: 'pointer', transition: 'all var(--t-fast)',
                  whiteSpace: 'nowrap', marginBottom: -1,
                }}
              >
                {label}
                <span style={{
                  padding: '2px 8px', borderRadius: 'var(--r-full)',
                  background: activeTab === key ? 'var(--primary-light)' : 'var(--surface-3)',
                  color: activeTab === key ? 'var(--primary)' : 'var(--text-3)',
                  fontSize: '0.625rem', fontWeight: 700,
                }}>{count}</span>
              </button>
            ))}
          </div>

          {/* ── EMPLOYEES TAB ─────────────────────────────────────── */}
          {activeTab === 'employees' && (
            <div>
              {/* Dept filter strip */}
              <div style={{ padding: '0 18px', borderBottom: '1px solid var(--border)', overflowX: 'auto', display: 'flex', gap: 0 }}>
                {deptFilters.map(f => (
                  <button
                    key={f}
                    onClick={() => setDeptFilter(f)}
                    style={{
                      padding: '11px 16px', background: 'none', border: 'none',
                      borderBottom: deptFilter === f ? '2px solid var(--primary)' : '2px solid transparent',
                      color: deptFilter === f ? 'var(--primary)' : 'var(--text-3)',
                      fontFamily: 'var(--font-body)', fontSize: '0.8125rem', fontWeight: deptFilter === f ? 700 : 500,
                      cursor: 'pointer', transition: 'all var(--t-fast)', whiteSpace: 'nowrap',
                      marginBottom: -1,
                    }}
                  >{f}</button>
                ))}
              </div>

              {/* Filter bar */}
              <div style={{ padding: '14px 18px', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
                <div className="search-wrap" style={{ flex: '1 1 220px' }}>
                  <Search size={14} className="search-icon"/>
                  <input
                    className="input"
                    style={{ paddingLeft: 38, height: 38, fontSize: '0.875rem' }}
                    placeholder="Search by name, email, ID, role…"
                    value={empSearch}
                    onChange={e => setEmpSearch(e.target.value)}
                  />
                </div>
                <select className="input" style={{ width: 'auto', height: 38, fontSize: '0.875rem', paddingTop: 0, paddingBottom: 0 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  <option value="All">All Status</option>
                  <option value="Active">Active Only</option>
                  <option value="Inactive">Inactive Only</option>
                </select>
                <select className="input" style={{ width: 'auto', height: 38, fontSize: '0.875rem', paddingTop: 0, paddingBottom: 0 }} value={sortEmp} onChange={e => setSortEmp(e.target.value)}>
                  <option value="name">Sort: Name</option>
                  <option value="date">Sort: Newest</option>
                  <option value="status">Sort: Status</option>
                </select>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600 }}>{filteredEmp.length} results</p>
              </div>

              {/* Table */}
              {loadingEmp ? (
                <div style={{ padding: '18px 18px' }}><TableSkeleton/></div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
                    <thead>
                      <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                        {['Employee', 'Contact', 'Department', 'Joined', 'Status', ''].map(h => (
                          <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEmp.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ padding: '48px 24px', textAlign: 'center' }}>
                            <div className="stat-icon stat-icon-primary" style={{ width: 52, height: 52, margin: '0 auto 14px' }}><Users size={22}/></div>
                            <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>No employees found</p>
                            <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>
                              {empSearch ? 'Try a different search term' : 'Add your first employee to get started'}
                            </p>
                          </td>
                        </tr>
                      ) : filteredEmp.map((emp, i) => (
                        <tr key={emp.employeeId || emp._id}
                          style={{ borderBottom: i < filteredEmp.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background var(--t-fast)' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          {/* Name + avatar */}
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {emp.photoUrl ? (
                                <img src={emp.photoUrl} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}/>
                              ) : (
                                <div className="user-avatar" style={{ width: 36, height: 36, fontSize: '0.75rem', flexShrink: 0 }}>{initials(emp.name)}</div>
                              )}
                              <div>
                                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)' }}>{emp.name || '—'}</p>
                                <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>{emp.designation || '—'}</p>
                              </div>
                            </div>
                          </td>

                          {/* Contact */}
                          <td style={{ padding: '12px 16px' }}>
                            <p style={{ fontSize: '0.8125rem', color: 'var(--text-1)' }}>{emp.email || '—'}</p>
                            <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>{emp.mobileNumber || '—'}</p>
                          </td>

                          {/* Department */}
                          <td style={{ padding: '12px 16px' }}>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-1)', fontWeight: 500 }}>
                              {deptMap[emp.departmentId] || '—'}
                            </p>
                          </td>

                          {/* Joined */}
                          <td style={{ padding: '12px 16px' }}>
                            <p style={{ fontSize: '0.8125rem', color: 'var(--text-2)' }}>{fmtDate(emp.createdAt)}</p>
                          </td>

                          {/* Status */}
                          <td style={{ padding: '12px 16px' }}>
                            <span className={`badge ${emp.status === 'ACTIVE' ? 'badge-green' : 'badge-neutral'}`}>
                              <span className="badge-dot" style={{ background: emp.status === 'ACTIVE' ? 'var(--green)' : 'var(--text-3)' }}/>
                              {emp.status || '—'}
                            </span>
                          </td>

                          {/* Actions */}
                          <td style={{ padding: '12px 16px' }}>
                            <ActionMenu
                              onEdit={() => { setEditEmp(emp); setEmpModal(true); }}
                              onDelete={() => setDeleteTarget({ type: 'employee', item: emp })}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {empTotalPages > 1 && (
                <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>Page {empPage} of {empTotalPages}</p>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" style={{ padding: 6 }} onClick={() => setEmpPage(p => Math.max(1, p - 1))} disabled={empPage <= 1}><ChevronLeft size={14}/></button>
                    <button className="btn btn-ghost btn-sm" style={{ padding: 6 }} onClick={() => setEmpPage(p => Math.min(empTotalPages, p + 1))} disabled={empPage >= empTotalPages}><ChevronRight size={14}/></button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── DEPARTMENTS TAB ───────────────────────────────────── */}
          {activeTab === 'departments' && (
            <div>
              {/* Search bar */}
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <div className="search-wrap" style={{ flex: '1 1 220px' }}>
                  <Search size={14} className="search-icon"/>
                  <input
                    className="input"
                    style={{ paddingLeft: 38, height: 38, fontSize: '0.875rem' }}
                    placeholder="Search departments…"
                    value={deptSearch}
                    onChange={e => setDeptSearch(e.target.value)}
                  />
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600 }}>{filteredDept.length} departments</p>
              </div>

              {/* Table */}
              {loadingDept ? (
                <div style={{ padding: '18px 18px' }}><TableSkeleton rows={4}/></div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 480 }}>
                    <thead>
                      <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                        {['Department', 'Code', 'Color', 'Employees', 'Created', ''].map(h => (
                          <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.625rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDept.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ padding: '48px 24px', textAlign: 'center' }}>
                            <div className="stat-icon stat-icon-violet" style={{ width: 52, height: 52, margin: '0 auto 14px' }}><Building size={22}/></div>
                            <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>No departments found</p>
                          </td>
                        </tr>
                      ) : filteredDept.map((d, i) => {
                        const id    = d.departmentId || d._id || '';
                        const count = deptCounts[id] || 0;
                        return (
                          <tr key={id}
                            style={{ borderBottom: i < filteredDept.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background var(--t-fast)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          >
                            {/* Name */}
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ width: 32, height: 32, borderRadius: 'var(--r-sm)', background: d.labelColor ? `${d.labelColor}20` : 'var(--primary-light)', border: `1px solid ${d.labelColor || 'var(--primary-border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  <Building size={13} style={{ color: d.labelColor || 'var(--primary)' }}/>
                                </div>
                                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)' }}>{d.name || d.departmentName || '—'}</p>
                              </div>
                            </td>

                            {/* Code */}
                            <td style={{ padding: '12px 16px' }}>
                              <code style={{ fontSize: '0.75rem', color: 'var(--text-2)', background: 'var(--surface-2)', padding: '3px 8px', borderRadius: 'var(--r-xs)', border: '1px solid var(--border)' }}>{d.departmentCode || '—'}</code>
                            </td>

                            {/* Color */}
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 20, height: 20, borderRadius: '50%', background: d.labelColor || '#ccc', border: '1px solid var(--border)', flexShrink: 0 }}/>
                                <code style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>{d.labelColor || '—'}</code>
                              </div>
                            </td>

                            {/* Employees count */}
                            <td style={{ padding: '12px 16px' }}>
                              <span className={`badge ${count > 0 ? 'badge-green' : 'badge-neutral'}`}>
                                <Users size={10}/> {count} emp{count !== 1 ? 's' : ''}
                              </span>
                            </td>

                            {/* Created */}
                            <td style={{ padding: '12px 16px' }}>
                              <p style={{ fontSize: '0.8125rem', color: 'var(--text-2)' }}>{fmtDate(d.createdAt)}</p>
                            </td>

                            {/* Actions */}
                            <td style={{ padding: '12px 16px' }}>
                              <ActionMenu
                                onEdit={() => { setEditDept(d); setDeptModal(true); }}
                                onDelete={() => setDeleteTarget({ type: 'department', item: d })}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {deptTotalPages > 1 && (
                <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>Page {deptPage} of {deptTotalPages}</p>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" style={{ padding: 6 }} onClick={() => setDeptPage(p => Math.max(1, p - 1))} disabled={deptPage <= 1}><ChevronLeft size={14}/></button>
                    <button className="btn btn-ghost btn-sm" style={{ padding: 6 }} onClick={() => setDeptPage(p => Math.min(deptTotalPages, p + 1))} disabled={deptPage >= deptTotalPages}><ChevronRight size={14}/></button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}