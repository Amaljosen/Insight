// AddDepartmentModal.jsx — App.css design system
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { X, Check } from 'lucide-react';
import { BiSolidPencil } from 'react-icons/bi';
import '@src/App.css';

/* ─── Success Popup ──────────────────────────────────────────────────────── */
const SuccessPopup = ({ isOpen, onClose, departmentName, departmentCode, mode = 'add' }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-wrap animate-fade-in reset" style={{ zIndex: 60 }} onClick={onClose}>
      <div className="modal animate-fade-up" style={{ maxWidth: 400, textAlign: 'center', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>

        {/* Close outside top */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: -48, left: '50%', transform: 'translateX(-50%)',
            width: 40, height: 40, borderRadius: '50%',
            background: 'var(--text-1)', color: 'white', border: 'none',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <X size={17} />
        </button>

        {/* Success image */}
        <div style={{ padding: '24px 24px 0', display: 'flex', justifyContent: 'center' }}>
          <img
            src="https://ik.imagekit.io/vqdzxla6k/insights%20consultancy%20/Frame%202147225819.png"
            style={{ width: 80 }}
            alt="success"
          />
        </div>

        <div style={{ padding: '16px 24px 28px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 8 }}>
            '{departmentName} | {departmentCode}'
          </h2>
          <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>
            Department has been <span style={{ color: 'var(--green)' }}>{mode === 'edit' ? 'updated' : 'created'}</span> successfully
          </p>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginBottom: 20 }}>
            You can now add employees under this team.
          </p>
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Preset Colors ──────────────────────────────────────────────────────── */
const PRESET_COLORS = ['#EF4444', '#10B981', '#3B82F6'];

/* ─── Main ───────────────────────────────────────────────────────────────── */
const AddDepartmentModal = ({ open, onClose, onSubmit, onUpdate, initialData = null }) => {
  const [deptName,     setDeptName]     = useState('');
  const [deptCode,     setDeptCode]     = useState('');
  const [selectedColor, setSelectedColor] = useState('#6366F1');
  const [customColor,  setCustomColor]  = useState('#000000');
  const [loading,      setLoading]      = useState(false);
  const [showSuccess,  setShowSuccess]  = useState(false);
  const [createdDept,  setCreatedDept]  = useState(null);
  const [lastMode,     setLastMode]     = useState('add');
  const [error,        setError]        = useState('');

  const isEdit = Boolean(initialData && Object.keys(initialData).length);

  useEffect(() => {
    if (open) {
      if (isEdit) {
        setDeptName(initialData.name || initialData.departmentName || '');
        setDeptCode(initialData.departmentCode || initialData.code || '');
        setSelectedColor(initialData.labelColor || '#6366F1');
      } else {
        setDeptName('');
        setDeptCode('');
        setSelectedColor('#6366F1');
      }
      setError('');
      setShowSuccess(false);
      setCreatedDept(null);
    }
  }, [open, initialData, isEdit]);

  if (!open && !showSuccess) return null;

  const normalizeResponse = (data, fallback) => {
    const d = data?.data ?? data ?? {};
    return {
      departmentId: d.departmentId || d.id || d._id || fallback.departmentId || `tmp-${Date.now()}`,
      name: d.name || d.departmentName || fallback.name || '',
      departmentCode: d.departmentCode || d.code || fallback.departmentCode || '',
      labelColor: d.labelColor || fallback.labelColor || '',
      ...d,
    };
  };

  const handleSubmit = async () => {
    setError('');
    if (!deptName.trim() || !deptCode.trim()) {
      setError('Please fill in department name and code.');
      return;
    }

    const payload = { name: deptName.trim(), departmentCode: deptCode.trim(), labelColor: selectedColor };
    setLoading(true);
    try {
      setLastMode(isEdit ? 'edit' : 'add');
      let normalized;

      if (isEdit) {
        const id = initialData.departmentId || initialData._id || initialData.id;
        if (!id) throw new Error('Cannot determine department ID for update.');
        const res = await axios.put(
          `https://insightsconsult-backend.onrender.com/department/${id}`, payload,
          { headers: { 'Content-Type': 'application/json' } }
        );
        normalized = normalizeResponse(res.data, { ...payload, departmentId: id });
        setCreatedDept({ name: normalized.name, code: normalized.departmentCode });
        setShowSuccess(true);
        if (typeof onUpdate === 'function') { try { onUpdate(normalized); } catch {} }
      } else {
        const res = await axios.post(
          'https://insightsconsult-backend.onrender.com/department', payload,
          { headers: { 'Content-Type': 'application/json' } }
        );
        normalized = normalizeResponse(res.data, payload);
        setCreatedDept({ name: normalized.name, code: normalized.departmentCode });
        setShowSuccess(true);
        if (typeof onSubmit === 'function') { try { onSubmit(normalized); } catch {} }
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.');
    } finally { setLoading(false); }
  };

  const handleCloseSuccess = () => {
    setShowSuccess(false);
    setCreatedDept(null);
    setDeptName('');
    setDeptCode('');
    setSelectedColor('#6366F1');
    setLastMode('add');
    if (typeof onClose === 'function') onClose();
  };

  return (
    <>
      {/* ── Main Modal ───────────────────────────────────────────────── */}
      {open && !showSuccess && (
        <div className="modal-wrap animate-fade-in reset" onClick={() => typeof onClose === 'function' && onClose()}>
          <div className="modal animate-fade-up" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>

            {/* Header */}
            <div style={{ padding: '20px 20px 0', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 4 }}>
                  {isEdit ? 'Edit Department' : 'Add New Department'}
                </h2>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', lineHeight: 1.5 }}>
                  {isEdit
                    ? 'Modify the department details and save changes.'
                    : 'Set up a new department to manage your employees effectively.'}
                </p>
              </div>
              <button className="btn btn-ghost btn-sm" style={{ padding: 6, flexShrink: 0 }} onClick={() => typeof onClose === 'function' && onClose()}>
                <X size={15} />
              </button>
            </div>

            {/* Fields */}
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Department Name */}
              <div className="field">
                <label className="label">Department Name <span className="required">*</span></label>
                <input
                  autoFocus
                  className="input"
                  placeholder="e.g. GST Auditing"
                  value={deptName}
                  onChange={e => setDeptName(e.target.value)}
                />
              </div>

              {/* Department Code */}
              <div className="field">
                <label className="label">Department Code <span className="required">*</span></label>
                <input
                  className="input"
                  placeholder="e.g. D01"
                  value={deptCode}
                  onChange={e => setDeptCode(e.target.value)}
                />
              </div>

              {/* Label Color */}
              <div className="field">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label className="label" style={{ margin: 0 }}>Label Colour</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

                    {/* Preset swatches */}
                    {PRESET_COLORS.map(c => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        style={{
                          width: 22, height: 22, borderRadius: '50%', background: c, border: 'none',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          outline: selectedColor === c ? `2px solid ${c}` : 'none',
                          outlineOffset: 2, transition: 'outline var(--t-fast)',
                        }}
                      >
                        {selectedColor === c && <Check size={11} color="white" strokeWidth={3} />}
                      </button>
                    ))}

                    {/* Custom picker */}
                    <div style={{ position: 'relative', width: 22, height: 22 }}>
                      <div
                        style={{
                          width: 22, height: 22, borderRadius: '50%',
                          background: customColor === '#000000' ? 'var(--surface-3)' : customColor,
                          border: '1px solid var(--border)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <BiSolidPencil style={{ fontSize: 10, color: customColor === '#000000' ? 'var(--text-3)' : '#fff' }} />
                      </div>
                      <input
                        type="color"
                        value={customColor}
                        onChange={e => { setCustomColor(e.target.value); setSelectedColor(e.target.value); }}
                        style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: 22, height: 22 }}
                      />
                    </div>

                    {/* Preview */}
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: selectedColor, border: '2px solid var(--border)', flexShrink: 0 }} />
                  </div>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="alert alert-red">
                  <p style={{ fontSize: '0.8125rem' }}>{error}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={{ padding: '0 20px 20px', display: 'flex', gap: 10 }}>
              <button
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => typeof onClose === 'function' && onClose()}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleSubmit}
                disabled={loading || !deptName.trim() || !deptCode.trim()}
              >
                {loading
                  ? (isEdit ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> Updating…</> : <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> Adding…</>)
                  : (isEdit ? 'Update' : 'Add Department')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Success Popup ─────────────────────────────────────────────── */}
      {createdDept && (
        <SuccessPopup
          isOpen={showSuccess}
          onClose={handleCloseSuccess}
          departmentName={createdDept.name}
          departmentCode={createdDept.code}
          mode={lastMode}
        />
      )}
    </>
  );
};

export default AddDepartmentModal;