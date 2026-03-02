// OrderManagement.jsx — App.css design system
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search, Package, Clock, UserCheck, CheckCircle, AlertCircle,
  ChevronLeft, ChevronRight, X, Edit2, Eye, RefreshCw,
  Users, Building, Phone, MessageSquare, Zap, ArrowRight,
  MoreHorizontal, Filter,
} from 'lucide-react';
import axiosInstance from '@src/providers/axiosInstance';
import { useNavigate } from 'react-router-dom';
import '@src/App.css';

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const daysAgo = d => {
  const n = Math.floor((Date.now() - new Date(d)) / 86400000);
  return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n}d ago`;
};

const fmtTime = d =>
  d ? new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '—';

const fmtDate = d =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

const initials = name =>
  (name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

/* ─── Status config ─────────────────────────────────────────────────────── */
const STATUS = {
  PENDING:   { badgeClass: 'badge badge-amber',   dot: 'var(--amber)',  label: 'Unassigned'  },
  ASSIGNED:  { badgeClass: 'badge badge-blue',    dot: 'var(--blue)',   label: 'Assigned'    },
  COMPLETED: { badgeClass: 'badge badge-green',   dot: 'var(--green)',  label: 'Completed'   },
};
const StatusBadge = ({ status }) => {
  const s = STATUS[status] || STATUS.PENDING;
  return <span className={s.badgeClass}><span className="badge-dot" style={{ background: s.dot }}/>{s.label}</span>;
};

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

/* ─── Reassign Confirm Modal ─────────────────────────────────────────────── */
const ReassignModal = ({ data, onClose, onConfirm, busy }) => (
  <div className="modal-wrap animate-fade-in reset" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div className="stat-icon stat-icon-amber" style={{ width: 36, height: 36 }}><AlertCircle size={15}/></div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Confirm Reassignment</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* From */}
          <div>
            <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>From</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
              <div className="user-avatar" style={{ width: 32, height: 32, fontSize: '0.6875rem' }}>{initials(data.order.employeeName)}</div>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)' }}>{data.order.employeeName || 'None'}</p>
            </div>
          </div>

          {/* Arrow */}
          <div style={{ textAlign: 'center', color: 'var(--text-3)', fontSize: '1rem' }}>↓</div>

          {/* To */}
          <div>
            <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>To</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--primary-light)', borderRadius: 'var(--r-sm)', border: '1px solid var(--primary-border)' }}>
              <div className="user-avatar" style={{ width: 32, height: 32, fontSize: '0.6875rem', background: 'var(--primary)' }}>{initials(data.employee.name)}</div>
              <div>
                <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)' }}>{data.employee.name}</p>
                <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>{data.employee.department?.name || '—'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ padding: 24, display: 'flex', gap: 10 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={onConfirm} disabled={busy}>
          {busy ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }}/> Reassigning…</> : <><RefreshCw size={13}/> Confirm</>}
        </button>
      </div>
    </div>
  </div>
);

/* ─── Employee picker (shared by assign + reassign panels) ─────────────── */
const EmployeePicker = ({ employees, loading, selected, onSelect, hasMore, onLoadMore, search, onSearch }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div className="search-wrap">
      <Search size={14} className="search-icon"/>
      <input
        className="input"
        style={{ paddingLeft: 38, height: 38, fontSize: '0.875rem' }}
        placeholder="Search by name, dept, ID…"
        value={search}
        onChange={e => onSearch(e.target.value)}
      />
    </div>

    <div className="thin-scrollbar" style={{ maxHeight: 260, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
      {loading && employees.length === 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
          <span className="spinner"/>
        </div>
      ) : employees.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--text-3)', fontSize: '0.875rem', padding: '20px 0' }}>No employees found</p>
      ) : (
        <>
          {employees.map(emp => {
            const active = selected?.employeeId === emp.employeeId;
            return (
              <div
                key={emp.employeeId}
                onClick={() => onSelect(active ? null : emp)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                  borderRadius: 'var(--r-sm)', cursor: 'pointer', transition: 'all var(--t-fast)',
                  background: active ? 'var(--primary-light)' : 'var(--surface-2)',
                  border: `1px solid ${active ? 'var(--primary-border)' : 'var(--border)'}`,
                }}
              >
                <img
                  src={emp.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=3563E9&color=fff&size=80`}
                  alt=""
                  style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{emp.name}</p>
                  <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                    {emp.department?.name || '—'} · {emp.employeeId}
                  </p>
                </div>
                {active && (
                  <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <CheckCircle size={11} color="white"/>
                  </div>
                )}
              </div>
            );
          })}
          {loading && <div style={{ display: 'flex', justifyContent: 'center', padding: 8 }}><span className="spinner spinner-sm"/></div>}
          {hasMore && !loading && (
            <button className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={onLoadMore}>
              Load more
            </button>
          )}
        </>
      )}
    </div>
  </div>
);

/* ─── Assign Panel ───────────────────────────────────────────────────────── */
const AssignPanel = ({ order, employees, empLoading, empSearch, setEmpSearch, selected, setSelected, hasMore, loadMore, notes, setNotes, onAssign, onClose, busy, error }) => (
  <>
    <div className="overlay animate-fade-in" onClick={onClose}/>
    <div className="drawer animate-fade-in" style={{ width: 'min(460px, 100vw)' }}>
      {/* Header */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <p className="section-label" style={{ marginBottom: 2 }}>Assign Order</p>
          <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', maxWidth: 300 }}>{order?.serviceName}</p>
        </div>
        <button className="btn btn-ghost" style={{ padding: 8, flexShrink: 0 }} onClick={onClose}><X size={16}/></button>
      </div>

      {/* Body */}
      <div className="thin-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Order info */}
        <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--border)', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { label: 'Client', val: order?.clientName || '—' },
            { label: 'Date',   val: `${fmtDate(order?.createdAt)} · ${fmtTime(order?.createdAt)}` },
            { label: 'Value',  val: `₹${parseInt(order?.amount || 0).toLocaleString('en-IN')}` },
          ].map(({ label, val }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>{label}</span>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)' }}>{val}</span>
            </div>
          ))}
        </div>

        {/* Employee picker */}
        <div>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 10 }}>Select Employee</p>
          <EmployeePicker
            employees={employees}
            loading={empLoading}
            selected={selected}
            onSelect={setSelected}
            hasMore={hasMore}
            onLoadMore={loadMore}
            search={empSearch}
            onSearch={setEmpSearch}
          />
        </div>

        {/* Notes */}
        <div className="field">
          <label className="label">Admin Notes</label>
          <textarea
            className="input"
            style={{ minHeight: 80, resize: 'vertical', fontFamily: 'var(--font-body)', lineHeight: 1.6 }}
            placeholder="Instructions for the assigned employee…"
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-red">
            <AlertCircle size={14} style={{ flexShrink: 0 }}/>
            <p style={{ fontSize: '0.875rem' }}>{error}</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, flexShrink: 0 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn btn-primary" style={{ flex: 1, gap: 6 }} onClick={onAssign} disabled={busy || !selected}>
          {busy ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }}/> Assigning…</> : <><Zap size={13}/> Assign</>}
        </button>
      </div>
    </div>
  </>
);

/* ─── Order Card ─────────────────────────────────────────────────────────── */
const OrderCard = ({ app, onAssign, onReassign, onView }) => (
  <div
    className="card card-interactive"
    style={{ padding: '14px 18px', cursor: 'default' }}
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'center' }}>
      {/* Left info */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, minWidth: 0 }}>
        <div className="stat-icon stat-icon-primary" style={{ width: 38, height: 38, borderRadius: 'var(--r-sm)', flexShrink: 0 }}>
          <Package size={16}/>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
            <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', maxWidth: 260 }}>
              {app.serviceName}
            </p>
            <StatusBadge status={app.status}/>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{app.clientName || '—'}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontFamily: 'monospace' }}>{app.applicationId?.slice(0, 12)}…</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{daysAgo(app.createdAt)}</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)' }}>
              ₹{parseInt(app.amount || 0).toLocaleString('en-IN')}
            </span>
          </div>

          {/* Assigned employee */}
          {app.employeeName && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
              <img
                src={app.employeePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(app.employeeName)}&background=3563E9&color=fff&size=40`}
                alt=""
                style={{ width: 20, height: 20, borderRadius: '50%', objectFit: 'cover' }}
              />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-2)' }}>{app.employeeName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <button
          className="btn btn-ghost"
          style={{ padding: 8 }}
          title="View Order"
          onClick={() => onView(app)}
        >
          <Eye size={15}/>
        </button>

        {app.status === 'PENDING' && (
          <button
            className="btn btn-primary btn-sm"
            style={{ gap: 6, whiteSpace: 'nowrap' }}
            onClick={() => onAssign(app)}
          >
            <Zap size={12}/> Assign
          </button>
        )}

        {app.status === 'ASSIGNED' && (
          <button
            className="btn btn-secondary btn-sm"
            style={{ gap: 6, whiteSpace: 'nowrap' }}
            onClick={() => onReassign(app)}
          >
            <Edit2 size={12}/> Reassign
          </button>
        )}
      </div>
    </div>
  </div>
);

/* ─── Main ───────────────────────────────────────────────────────────────── */
export default function OrderManagement() {
  const navigate     = useNavigate();
  const { toasts, show } = useToast();

  const [applications,   setApplications]   = useState([]);
  const [employees,      setEmployees]       = useState([]);
  const [loading,        setLoading]         = useState(true);
  const [empLoading,     setEmpLoading]      = useState(false);
  const [hasMoreEmp,     setHasMoreEmp]      = useState(true);
  const [empPage,        setEmpPage]         = useState(1);

  const [searchTerm,     setSearchTerm]      = useState('');
  const [statusFilter,   setStatusFilter]    = useState('All');
  const [currentPage,    setCurrentPage]     = useState(1);
  const PER_PAGE = 20;

  // Panels
  const [assignOrder,    setAssignOrder]     = useState(null);
  const [reassignOrder,  setReassignOrder]   = useState(null);
  const [reassignData,   setReassignData]    = useState(null);
  const [empSearch,      setEmpSearch]       = useState('');
  const [selectedEmp,    setSelectedEmp]     = useState(null);
  const [notes,          setNotes]           = useState('');
  const [panelBusy,      setPanelBusy]       = useState(false);
  const [panelError,     setPanelError]      = useState('');
  const [reassignBusy,   setReassignBusy]    = useState(false);

  const searchTimeout = useRef(null);

  /* ── Fetch ──────────────────────────────────────────────────────────── */
  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/applications');
      if (res.data.success) setApplications(res.data.applications || []);
    } catch { show('Failed to load orders', 'error'); }
    finally { setLoading(false); }
  };

  const fetchEmployees = useCallback(async (search = '', page = 1, append = false) => {
    setEmpLoading(true);
    try {
      const res = await axiosInstance.get('/admin/employees/assignable', { params: { page, limit: 50, search } });
      const data = res.data.data || [];
      setEmployees(p => append ? [...p, ...data] : data);
      setHasMoreEmp(data.length === 50);
    } catch { setEmployees([]); }
    finally { setEmpLoading(false); }
  }, []);

  useEffect(() => { fetchApplications(); }, []);

  useEffect(() => {
    if (!assignOrder && !reassignOrder) return;
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setEmpPage(1);
      fetchEmployees(empSearch, 1, false);
    }, 400);
    return () => clearTimeout(searchTimeout.current);
  }, [empSearch, assignOrder, reassignOrder, fetchEmployees]);

  /* ── Open panels ────────────────────────────────────────────────────── */
  const openAssign = order => {
    setAssignOrder(order);
    setReassignOrder(null);
    setSelectedEmp(null);
    setEmpSearch('');
    setNotes('');
    setPanelError('');
    setEmpPage(1);
    fetchEmployees('', 1, false);
  };

  const openReassign = order => {
    setReassignOrder(order);
    setAssignOrder(null);
    setSelectedEmp(null);
    setEmpSearch('');
    setNotes('');
    setPanelError('');
    setEmpPage(1);
    fetchEmployees('', 1, false);
  };

  const closeAll = () => { setAssignOrder(null); setReassignOrder(null); };

  /* ── Assign ──────────────────────────────────────────────────────────── */
  const handleAssign = async () => {
    if (!selectedEmp) { setPanelError('Please select an employee'); return; }
    setPanelBusy(true); setPanelError('');
    try {
      const res = await axiosInstance.post(`/admin/applications/${assignOrder.applicationId}/assign`, {
        employeeId: selectedEmp.employeeId,
        adminNote: notes || 'Assigned via admin portal.',
      });
      if (res.data.success) {
        show(`Assigned to ${selectedEmp.name} successfully`);
        closeAll();
        fetchApplications();
      } else { setPanelError(res.data.message || 'Assignment failed'); }
    } catch (err) { setPanelError(err.response?.data?.message || 'Failed to assign'); }
    finally { setPanelBusy(false); }
  };

  /* ── Reassign ────────────────────────────────────────────────────────── */
  const triggerReassign = () => {
    if (!selectedEmp) { setPanelError('Please select an employee'); return; }
    setReassignData({ order: reassignOrder, employee: selectedEmp });
  };

  const confirmReassign = async () => {
    if (!reassignData) return;
    setReassignBusy(true);
    try {
      const res = await axiosInstance.post(`/admin/applications/${reassignData.order.applicationId}/assign`, {
        employeeId: reassignData.employee.employeeId,
        adminNote: notes || 'Reassigned via admin portal.',
      });
      if (res.data.success) {
        show(`Reassigned to ${reassignData.employee.name} successfully`);
        setReassignData(null);
        closeAll();
        fetchApplications();
      }
    } catch (err) { show(err.response?.data?.message || 'Reassign failed', 'error'); }
    finally { setReassignBusy(false); }
  };

  const loadMoreEmp = () => {
    const next = empPage + 1;
    setEmpPage(next);
    fetchEmployees(empSearch, next, true);
  };

  /* ── Derived ─────────────────────────────────────────────────────────── */
  const stats = {
    total:     applications.length,
    pending:   applications.filter(a => a.status === 'PENDING').length,
    assigned:  applications.filter(a => a.status === 'ASSIGNED').length,
    completed: applications.filter(a => a.status === 'COMPLETED').length,
  };

  const filtered = applications.filter(app => {
    const q = searchTerm.toLowerCase();
    const matchSearch =
      (app.serviceName || '').toLowerCase().includes(q) ||
      (app.applicationId || '').toLowerCase().includes(q) ||
      (app.clientName   || '').toLowerCase().includes(q) ||
      (app.employeeName || '').toLowerCase().includes(q);
    const matchStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Pending'  && app.status === 'PENDING')  ||
      (statusFilter === 'Assigned' && app.status === 'ASSIGNED') ||
      (statusFilter === 'Completed'&& app.status === 'COMPLETED');
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageItems  = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  /* ── SKELETON ────────────────────────────────────────────────────────── */
  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: 'clamp(16px,4vw,28px)' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div className="skeleton" style={{ height: 72, marginBottom: 16, borderRadius: 'var(--r-lg)' }}/>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12, marginBottom: 20 }}>
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 90 }}/>)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 72 }}/>)}
        </div>
      </div>
    </div>
  );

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

      {/* ── Reassign Confirm Modal ────────────────────────────────────── */}
      {reassignData && (
        <ReassignModal
          data={reassignData}
          onClose={() => setReassignData(null)}
          onConfirm={confirmReassign}
          busy={reassignBusy}
        />
      )}

      {/* ── Assign Panel ─────────────────────────────────────────────── */}
      {assignOrder && (
        <AssignPanel
          order={assignOrder}
          employees={employees}
          empLoading={empLoading}
          empSearch={empSearch}
          setEmpSearch={setEmpSearch}
          selected={selectedEmp}
          setSelected={setSelectedEmp}
          hasMore={hasMoreEmp}
          loadMore={loadMoreEmp}
          notes={notes}
          setNotes={setNotes}
          onAssign={handleAssign}
          onClose={closeAll}
          busy={panelBusy}
          error={panelError}
        />
      )}

      {/* ── Reassign Panel ─────────────────────────────────────────────── */}
      {reassignOrder && (
        <>
          <div className="overlay animate-fade-in" onClick={closeAll}/>
          <div className="drawer animate-fade-in" style={{ width: 'min(460px, 100vw)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
              <div>
                <p className="section-label" style={{ marginBottom: 2 }}>Reassign Order</p>
                <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{reassignOrder?.serviceName}</p>
              </div>
              <button className="btn btn-ghost" style={{ padding: 8 }} onClick={closeAll}><X size={16}/></button>
            </div>
            <div className="thin-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Current assignment */}
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Current Assignee</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                  <div className="user-avatar" style={{ width: 32, height: 32, fontSize: '0.6875rem' }}>{initials(reassignOrder.employeeName)}</div>
                  <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)' }}>{reassignOrder.employeeName || 'None'}</p>
                </div>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 10 }}>Select New Employee</p>
                <EmployeePicker
                  employees={employees}
                  loading={empLoading}
                  selected={selectedEmp}
                  onSelect={setSelectedEmp}
                  hasMore={hasMoreEmp}
                  onLoadMore={loadMoreEmp}
                  search={empSearch}
                  onSearch={setEmpSearch}
                />
              </div>
              <div className="field">
                <label className="label">Notes</label>
                <textarea
                  className="input"
                  style={{ minHeight: 80, resize: 'vertical', fontFamily: 'var(--font-body)', lineHeight: 1.6 }}
                  placeholder="Reason for reassignment…"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>
              {panelError && <div className="alert alert-red"><AlertCircle size={14} style={{ flexShrink: 0 }}/><p style={{ fontSize: '0.875rem' }}>{panelError}</p></div>}
            </div>
            <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, flexShrink: 0 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={closeAll}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1, gap: 6 }} onClick={triggerReassign} disabled={!selectedEmp}>
                <RefreshCw size={13}/> Reassign
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: 'clamp(16px,4vw,28px) clamp(16px,4vw,32px)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div className="animate-fade-up">
              <p className="section-label" style={{ marginBottom: 4 }}>Order Management</p>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.25rem,4vw,1.625rem)', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
                Assign & Track Orders
              </h1>
              <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>Manage client service requests and staff assignments.</p>
            </div>
            <button className="btn btn-ghost animate-fade-up d-1" onClick={fetchApplications} style={{ border: '1px solid var(--border)', background: 'var(--surface)', padding: 8 }} title="Refresh">
              <RefreshCw size={15}/>
            </button>
          </div>
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(16px,4vw,24px) clamp(16px,4vw,32px)' }}>

        {/* Stat cards */}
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
            <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Total Orders</p>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem,5vw,2rem)', fontWeight: 700, color: '#fff', lineHeight: 1 }}>
              <AnimNum value={stats.total}/>
            </p>
            <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.55)', marginTop: 8 }}>
              {stats.pending} pending · {stats.completed} done
            </p>
          </div>

          {[
            { label: 'Unassigned', val: stats.pending,   Icon: Clock,      iconClass: 'stat-icon-amber' },
            { label: 'Assigned',   val: stats.assigned,  Icon: UserCheck,  iconClass: 'stat-icon-blue'  },
            { label: 'Completed',  val: stats.completed, Icon: CheckCircle,iconClass: 'stat-icon-green' },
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

        {/* Filters + list */}
        <div className="card animate-fade-up d-2" style={{ overflow: 'hidden' }}>

          {/* Filter bar */}
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            {/* Status tabs */}
            <div style={{ display: 'flex', gap: 4 }}>
              {['All', 'Pending', 'Assigned', 'Completed'].map(f => (
                <button
                  key={f}
                  onClick={() => { setStatusFilter(f); setCurrentPage(1); }}
                  style={{
                    padding: '5px 12px', borderRadius: 'var(--r-sm)', border: 'none',
                    background: statusFilter === f ? 'var(--primary)' : 'var(--surface-3)',
                    color: statusFilter === f ? '#fff' : 'var(--text-2)',
                    fontFamily: 'var(--font-body)', fontSize: '0.8125rem', fontWeight: 600,
                    cursor: 'pointer', transition: 'all var(--t-fast)', whiteSpace: 'nowrap',
                  }}
                >
                  {f}
                  {f !== 'All' && (
                    <span style={{ marginLeft: 5, fontSize: '0.625rem', opacity: 0.8 }}>
                      ({f === 'Pending' ? stats.pending : f === 'Assigned' ? stats.assigned : stats.completed})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="search-wrap" style={{ flex: '1 1 200px', minWidth: 0 }}>
              <Search size={14} className="search-icon"/>
              <input
                className="input"
                style={{ paddingLeft: 38, height: 36, fontSize: '0.875rem' }}
                placeholder="Search orders, clients, staff…"
                value={searchTerm}
                onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, whiteSpace: 'nowrap' }}>
              {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Order list */}
          <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {pageItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 24px' }}>
                <div className="stat-icon stat-icon-primary" style={{ width: 52, height: 52, margin: '0 auto 14px' }}>
                  <Package size={22}/>
                </div>
                <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>
                  {searchTerm || statusFilter !== 'All' ? 'No orders match' : 'No orders yet'}
                </p>
                {(searchTerm || statusFilter !== 'All') && (
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 10 }}
                    onClick={() => { setSearchTerm(''); setStatusFilter('All'); }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              pageItems.map(app => (
                <OrderCard
                  key={app.applicationId}
                  app={app}
                  onAssign={openAssign}
                  onReassign={openReassign}
                  onView={a => navigate(`/orders/${a.applicationId}`)}
                />
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                Showing {(currentPage - 1) * PER_PAGE + 1}–{Math.min(currentPage * PER_PAGE, filtered.length)} of {filtered.length}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ padding: 6 }}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={15}/>
                </button>

                {/* Page numbers */}
                {(() => {
                  const pages = [];
                  for (let i = 1; i <= totalPages; i++) {
                    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) pages.push(i);
                    else if (pages[pages.length - 1] !== '…') pages.push('…');
                  }
                  return pages.map((p, idx) => p === '…' ? (
                    <span key={`d${idx}`} style={{ padding: '0 4px', color: 'var(--text-3)', fontSize: '0.75rem' }}>…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setCurrentPage(p)}
                      style={{
                        width: 30, height: 30, borderRadius: 'var(--r-sm)', border: 'none',
                        background: currentPage === p ? 'var(--primary)' : 'var(--surface-3)',
                        color: currentPage === p ? '#fff' : 'var(--text-2)',
                        fontFamily: 'var(--font-body)', fontSize: '0.8125rem', fontWeight: 600,
                        cursor: 'pointer', transition: 'all var(--t-fast)',
                      }}
                    >{p}</button>
                  ));
                })()}

                <button
                  className="btn btn-ghost btn-sm"
                  style={{ padding: 6 }}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight size={15}/>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}