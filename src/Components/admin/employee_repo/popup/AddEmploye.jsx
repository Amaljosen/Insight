// AddEmploye.jsx — App.css design system
import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { Plus, Users, X, Upload, ChevronDown, Eye, EyeOff, Loader2, Check } from 'lucide-react';
import { FaUsers } from 'react-icons/fa';
import axiosInstance from '@src/providers/axiosInstance';
import Cropper from 'react-easy-crop';
import '@src/App.css';

/* ─── Error Popup ────────────────────────────────────────────────────────── */
const ErrorPopup = ({ isOpen, onClose, errorMessage }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-wrap animate-fade-in reset" style={{ zIndex: 60 }} onClick={onClose}>
      <div className="modal animate-fade-up" style={{ maxWidth: 400, overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        {/* Red header bar */}
        <div style={{ background: 'linear-gradient(135deg, var(--red), #c62828)', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <X size={18} color="white" />
          </div>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'white' }}>
            Operation Failed
          </p>
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', padding: 4 }}>
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px 24px 28px', textAlign: 'center' }}>
          <div className="stat-icon stat-icon-red" style={{ width: 64, height: 64, margin: '0 auto 16px' }}>
            <X size={26} />
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.7, marginBottom: 18 }}>
            {errorMessage || 'An unexpected error occurred.'}
          </p>
          <button className="btn btn-secondary" style={{ width: '100%' }} onClick={onClose}>Dismiss</button>
        </div>
      </div>
    </div>
  );
};

/* ─── Success Popup ──────────────────────────────────────────────────────── */
const SuccessPopup = ({ isOpen, onClose, employeeData, departmentData, mode = 'add' }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-wrap animate-fade-in reset" style={{ zIndex: 60 }} onClick={onClose}>
      <div className="modal animate-fade-up" style={{ maxWidth: 420, overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        {/* Blue header */}
        <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {employeeData?.photoUrl ? (
              <img src={employeeData.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Users size={20} color="white" />
            )}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'white', marginBottom: 2 }}>{employeeData?.name}</p>
            <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)' }}>{employeeData?.role} · {employeeData?.designation}</p>
          </div>
          {departmentData && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)', padding: '4px 10px', borderRadius: 'var(--r-full)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: departmentData.labelColor }} />
              <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'white', whiteSpace: 'nowrap' }}>{departmentData.label}</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: '24px 24px 28px', textAlign: 'center' }}>
          <img
            src="https://ik.imagekit.io/vqdzxla6k/insights%20consultancy%20/Frame%202147225819.png?updatedAt=1765182959006"
            style={{ width: 80, margin: '0 auto 16px' }}
            alt=""
          />
          {mode === 'add' ? (
            <>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 6 }}>
                '{employeeData?.name} | {employeeData?.employeeId}'
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', marginBottom: 4 }}>
                has been added to the <strong>'{departmentData?.label}'</strong> team.
              </p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginBottom: 20 }}>
                You can now view this employee under the assigned department.
              </p>
            </>
          ) : (
            <>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 6 }}>
                Edited successfully
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', marginBottom: 4 }}>
                Employee <strong>'{employeeData?.name}'</strong> updated.
              </p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginBottom: 20 }}>
                Changes have been saved to the employee record.
              </p>
            </>
          )}
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={onClose}>Done</button>
        </div>

        {/* Close button outside */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', bottom: -56, left: '50%', transform: 'translateX(-50%)',
            width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.2)',
            border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <X size={17} color="white" />
        </button>
      </div>
    </div>
  );
};

/* ─── Image Size ─────────────────────────────────────────────────────────── */
const IMAGE_SIZE = { width: 200, height: 200 };
const ASPECT     = IMAGE_SIZE.width / IMAGE_SIZE.height;

/* ─── Main Component ─────────────────────────────────────────────────────── */
const EmployeeModal = ({
  isOpen,
  onClose,
  initialData = null,
  onEmployeeAdded,
  onEmployeeUpdated,
  departmentPage  = 1,
  departmentLimit = 10,
}) => {
  const emptyForm = {
    department: '', status: 'Active', role: 'Staff',
    name: '', employeeId: '', email: '', mobile: '', designation: '',
    photoUrl: '', password: '', photoFile: null,
  };

  const [formData,     setFormData]     = useState(emptyForm);
  const [departments,  setDepartments]  = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [submitting,   setSubmitting]   = useState(false);
  const [openDrop,     setOpenDrop]     = useState(false);
  const [showError,    setShowError]    = useState(false);
  const [errorMsg,     setErrorMsg]     = useState('');
  const [showSuccess,  setShowSuccess]  = useState(false);
  const [successData,  setSuccessData]  = useState(null);
  const [successMode,  setSuccessMode]  = useState('add');
  const [showPwd,      setShowPwd]      = useState(false);

  // Image crop
  const [showCrop,     setShowCrop]     = useState(false);
  const [origImage,    setOrigImage]    = useState(null);
  const [crop,         setCrop]         = useState({ x: 0, y: 0 });
  const [zoom,         setZoom]         = useState(1);
  const [croppedPx,    setCroppedPx]    = useState(null);
  const [cropLoading,  setCropLoading]  = useState(false);

  const dropRef = useRef(null);

  /* ── Fetch departments ─────────────────────────────────────────────── */
  const fetchDepts = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await axios.get(`https://insightsconsult-backend.onrender.com/department?page=${departmentPage}&limit=${departmentLimit}`);
      const json = res.data;
      let raw = [];
      if (Array.isArray(json))               raw = json;
      else if (Array.isArray(json?.data))    raw = json.data;
      else if (Array.isArray(json?.departments)) raw = json.departments;
      else { const arr = Object.values(json).find(v => Array.isArray(v)); if (arr) raw = arr; }

      const norm = raw.map((d, i) => ({
        id: d._id ?? d.departmentId ?? d.id ?? String(i),
        label: d.label ?? d.name ?? d.title ?? d.departmentCode ?? 'Unnamed',
        labelColor: d.labelColor ?? d.color ?? '#D1D5DB',
        raw: d,
      }));
      setDepartments(norm);
      if (!initialData && norm.length > 0 && !formData.department) {
        setFormData(p => ({ ...p, department: norm[0].id }));
      }
    } catch {}
    finally { setLoading(false); }
  }, [departmentPage, departmentLimit]);

  useEffect(() => { if (isOpen) fetchDepts(); }, [isOpen]);

  /* ── Populate form ─────────────────────────────────────────────────── */
  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      const incomingRole = (String(initialData.role || '')).toLowerCase().includes('admin') ? 'Admin' : 'Staff';
      setFormData({
        department:  initialData.departmentId ?? initialData.department ?? '',
        status:      (initialData.status ?? 'ACTIVE').charAt(0) + (initialData.status ?? 'ACTIVE').slice(1).toLowerCase(),
        role:        incomingRole,
        name:        initialData.name ?? '',
        employeeId:  initialData.employeeId ?? '',
        email:       initialData.email ?? '',
        mobile:      initialData.mobileNumber ?? initialData.mobile ?? '',
        designation: initialData.designation ?? '',
        photoUrl:    initialData.photoUrl ?? '',
        password:    '',
        photoFile:   null,
      });
    } else {
      setFormData(p => ({ ...emptyForm, department: departments[0]?.id ?? '' }));
    }
    setShowError(false); setErrorMsg('');
  }, [isOpen, initialData, departments]);

  /* ── Close dropdown on outside click ──────────────────────────────── */
  useEffect(() => {
    const fn = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setOpenDrop(false); };
    document.addEventListener('click', fn);
    return () => document.removeEventListener('click', fn);
  }, []);

  const getSelectedDept = () => departments.find(d => d.id === formData.department) ?? null;

  /* ── Image cropper ─────────────────────────────────────────────────── */
  const handleImageUpload = e => {
    const file = e.target.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      setErrorMsg('Please select a valid image (JPEG or PNG)'); setShowError(true); return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Image must be under 5MB'); setShowError(true); return;
    }
    const reader = new FileReader();
    reader.onloadend = () => { setOrigImage(reader.result); setShowCrop(true); setCrop({ x: 0, y: 0 }); setZoom(1); };
    reader.readAsDataURL(file);
  };

  const onCropComplete = useCallback((_, px) => setCroppedPx(px), []);

  const createImage = src => new Promise((res, rej) => {
    const img = new Image();
    img.setAttribute('crossOrigin', 'anonymous');
    img.onload  = () => res(img);
    img.onerror = rej;
    img.src = src;
  });

  const applyCrop = async () => {
    if (!origImage || !croppedPx) return;
    setCropLoading(true);
    try {
      const img    = await createImage(origImage);
      const canvas = document.createElement('canvas');
      canvas.width  = IMAGE_SIZE.width;
      canvas.height = IMAGE_SIZE.height;
      canvas.getContext('2d').drawImage(img, croppedPx.x, croppedPx.y, croppedPx.width, croppedPx.height, 0, 0, IMAGE_SIZE.width, IMAGE_SIZE.height);
      const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.95));
      const file = new File([blob], `emp-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const url  = URL.createObjectURL(blob);
      setFormData(p => ({ ...p, photoUrl: url, photoFile: file }));
      setShowCrop(false);
    } catch { setErrorMsg('Error cropping image'); setShowError(true); }
    finally { setCropLoading(false); }
  };

  const removePhoto = () => {
    if (formData.photoUrl?.startsWith('blob:')) URL.revokeObjectURL(formData.photoUrl);
    setFormData(p => ({ ...p, photoUrl: '', photoFile: null }));
  };

  /* ── API ───────────────────────────────────────────────────────────── */
  const callApi = async (method, url, data) => {
    try {
      const res = await axiosInstance[method](url, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      return { ok: true, body: res.data };
    } catch (err) {
      return { ok: false, body: err.response?.data ?? { error: err.message } };
    }
  };

  /* ── Submit ────────────────────────────────────────────────────────── */
  const handleSubmit = async e => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.mobile || !formData.designation) {
      setErrorMsg('Please fill: Name, Email, Mobile, Designation'); setShowError(true); return;
    }

    const selected = getSelectedDept();
    const deptId   = selected?.raw?.departmentId ?? selected?.raw?._id ?? selected?.id ?? null;
    if (!deptId) { setErrorMsg('Please select a valid department'); setShowError(true); return; }

    setSubmitting(true);
    setShowError(false);

    const fd = new FormData();
    fd.append('name', formData.name);
    fd.append('email', formData.email);
    fd.append('mobileNumber', formData.mobile);
    fd.append('designation', formData.designation);
    fd.append('departmentId', deptId);
    fd.append('role', (formData.role ?? 'Staff').toUpperCase());
    fd.append('status', (formData.status ?? 'Active').toUpperCase());
    if (formData.employeeId) fd.append('employeeId', formData.employeeId);
    if (formData.password) {
      fd.append('password', formData.password);
    } else if (!initialData) {
      setErrorMsg('Password is required for new employees'); setShowError(true); setSubmitting(false); return;
    }
    if (formData.photoFile) fd.append('photoUrl', formData.photoFile);
    else if (formData.photoUrl && !formData.photoUrl.startsWith('blob:')) fd.append('photoUrl', formData.photoUrl);

    try {
      if (initialData && (initialData._id || initialData.employeeId)) {
        const id  = initialData._id ?? initialData.employeeId;
        const res = await callApi('put', `/employee/${id}`, fd);
        if (res.ok) { setSuccessMode('update'); setSuccessData({ employee: { ...formData, mobileNumber: formData.mobile, departmentId: deptId }, department: selected }); setShowSuccess(true); return; }
        setErrorMsg(res.body?.message ?? res.body?.error ?? 'Update failed'); setShowError(true);
      } else {
        const res = await callApi('post', '/employee', fd);
        if (res.ok) { setSuccessMode('add'); setSuccessData({ employee: { ...formData, mobileNumber: formData.mobile, departmentId: deptId }, department: selected }); setShowSuccess(true); return; }
        setErrorMsg(res.body?.message ?? res.body?.error ?? 'Create failed'); setShowError(true);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Network error'); setShowError(true);
    } finally { setSubmitting(false); }
  };

  const handleSuccessClose = () => {
    if (formData.photoUrl?.startsWith('blob:')) URL.revokeObjectURL(formData.photoUrl);
    if (successMode === 'add') { if (onEmployeeAdded) onEmployeeAdded(successData?.employee); }
    else { if (onEmployeeUpdated) onEmployeeUpdated(successData?.employee); }
    setShowSuccess(false); setSuccessData(null); onClose();
  };

  if (!isOpen) return null;

  const field = (label, key, type = 'text', placeholder = '', req = false, hint = '') => (
    <div className="field">
      <label className="label">
        {label} {req && <span className="required">*</span>}
        {hint && <span style={{ fontSize: '0.625rem', color: 'var(--text-3)', fontWeight: 400, marginLeft: 4 }}>{hint}</span>}
      </label>
      <input
        type={type}
        className="input"
        placeholder={placeholder}
        value={formData[key]}
        onChange={e => setFormData(p => ({ ...p, [key]: e.target.value }))}
        required={req}
      />
    </div>
  );

  return (
    <>
      {/* ── Slide-in Drawer ────────────────────────────────────────────── */}
      <div
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          zIndex: 50, display: 'flex', justifyContent: 'flex-end',
        }}
        onClick={onClose}
      >
        <div
          style={{
            background: 'var(--surface)', width: 'min(440px, 100vw)',
            height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column',
            transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
            transition: 'transform var(--t-base)',
            boxShadow: 'var(--shadow-xl)',
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FaUsers style={{ color: 'white', fontSize: 14 }} />
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'white', flex: 1 }}>
              {initialData ? 'Edit Employee' : 'Add New Employee'}
            </h2>
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)', display: 'flex', padding: 4 }}>
              <X size={18} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="thin-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Avatar upload */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <div style={{ position: 'relative', width: 80, height: 80, borderRadius: '50%', background: 'var(--surface-2)', border: '2px solid var(--border)', overflow: 'hidden', flexShrink: 0 }}>
                {formData.photoUrl ? (
                  <>
                    <img src={formData.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={removePhoto}
                      disabled={cropLoading || submitting}
                      style={{ position: 'absolute', top: 0, right: 0, background: 'var(--red)', color: 'white', border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={10} />
                    </button>
                  </>
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Users size={36} style={{ color: 'var(--text-3)' }} />
                  </div>
                )}
              </div>

              <input type="file" id="emp-photo" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={cropLoading || submitting} />
              <label
                htmlFor="emp-photo"
                className="btn btn-primary btn-sm"
                style={{ gap: 6, cursor: (cropLoading || submitting) ? 'not-allowed' : 'pointer', opacity: (cropLoading || submitting) ? 0.6 : 1 }}
              >
                {cropLoading ? <><Loader2 size={12} style={{ animation: 'spin 0.65s linear infinite' }} /> Processing…</> : <><Upload size={12} /> Upload Photo</>}
              </label>
              <p style={{ fontSize: '0.625rem', color: 'var(--text-3)' }}>Cropped to {IMAGE_SIZE.width}×{IMAGE_SIZE.height}px</p>
            </div>

            {/* Department picker */}
            <div className="field">
              <label className="label">Select Department</label>
              <div ref={dropRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setOpenDrop(v => !v)}
                  className="input"
                  style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between', cursor: 'pointer', height: 42 }}
                  disabled={loading}
                >
                  {getSelectedDept() ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: getSelectedDept().labelColor, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-1)' }}>{getSelectedDept().label}</span>
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>{loading ? 'Loading…' : 'Choose department'}</span>
                  )}
                  <ChevronDown size={14} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
                </button>

                {openDrop && (
                  <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 999,
                    background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)',
                    boxShadow: 'var(--shadow-lg)', maxHeight: 200, overflowY: 'auto', marginTop: 4,
                  }}>
                    {loading ? (
                      <div style={{ padding: '12px 14px', fontSize: '0.875rem', color: 'var(--text-3)' }}>Loading departments…</div>
                    ) : departments.length === 0 ? (
                      <div style={{ padding: '12px 14px', fontSize: '0.875rem', color: 'var(--text-3)' }}>No departments available</div>
                    ) : departments.map(dept => {
                      const active = dept.id === formData.department;
                      return (
                        <div
                          key={dept.id}
                          onClick={() => { setFormData(p => ({ ...p, department: dept.id })); setOpenDrop(false); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                            background: active ? 'var(--primary-light)' : 'transparent',
                            cursor: 'pointer', transition: 'background var(--t-fast)',
                          }}
                          onMouseEnter={e => !active && (e.currentTarget.style.background = 'var(--surface-2)')}
                          onMouseLeave={e => !active && (e.currentTarget.style.background = 'transparent')}
                        >
                          <div style={{ width: 10, height: 10, borderRadius: '50%', background: dept.labelColor, flexShrink: 0 }} />
                          <span style={{ flex: 1, fontSize: '0.875rem', color: 'var(--text-1)' }}>{dept.label}</span>
                          {active && <Check size={13} style={{ color: 'var(--primary)' }} />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Status */}
            <div className="field">
              <label className="label">Status</label>
              <select className="input" value={formData.status} onChange={e => setFormData(p => ({ ...p, status: e.target.value }))}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            {/* Role */}
            <div className="field">
              <label className="label">Role</label>
              <select className="input" value={formData.role} onChange={e => setFormData(p => ({ ...p, role: e.target.value }))}>
                <option>Staff</option>
                <option>Admin</option>
              </select>
            </div>

            {field('Employee Name', 'name', 'text', 'Rahul A', true)}
            {field('Employee ID', 'employeeId', 'text', 'EMP012 (optional)', false, '(leave blank to auto-generate)')}
            {field('Email Address', 'email', 'email', 'rahul@company.com', true)}
            {field('Mobile Number', 'mobile', 'tel', '9876543210', true)}
            {field('Designation', 'designation', 'text', 'Associate Manager', true)}

            {/* Password */}
            <div className="field">
              <label className="label">
                Password {initialData
                  ? <span style={{ fontSize: '0.625rem', color: 'var(--text-3)', fontWeight: 400 }}>(leave blank to keep current)</span>
                  : <span className="required">*</span>}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="input"
                  style={{ paddingRight: 44 }}
                  placeholder={initialData ? 'Enter new password to change' : 'Enter password'}
                  value={formData.password}
                  onChange={e => setFormData(p => ({ ...p, password: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'var(--text-3)' }}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Inline error (non-popup) */}
            {showError && !showSuccess && (
              <div className="alert alert-red">
                <p style={{ fontSize: '0.8125rem' }}>{errorMsg}</p>
              </div>
            )}

            {/* Submit buttons */}
            <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={submitting || cropLoading}
              >
                {submitting
                  ? (initialData ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> Updating…</> : <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> Adding…</>)
                  : (initialData ? 'Update Employee' : 'Add Employee')}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={onClose}
                disabled={submitting || cropLoading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ── Crop Modal ─────────────────────────────────────────────────── */}
      {showCrop && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div className="card" style={{ maxWidth: 520, width: '100%', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Crop Employee Photo</h3>
              <button className="btn btn-ghost btn-sm" style={{ padding: 6 }} onClick={() => setShowCrop(false)} disabled={cropLoading}>
                <X size={15} />
              </button>
            </div>

            <div style={{ padding: 20 }}>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginBottom: 12 }}>
                Aspect ratio: {IMAGE_SIZE.width}×{IMAGE_SIZE.height}px
              </p>

              {/* Crop area */}
              <div style={{ position: 'relative', height: 280, borderRadius: 'var(--r-md)', overflow: 'hidden', background: 'var(--surface-2)', marginBottom: 16 }}>
                <Cropper
                  image={origImage}
                  crop={crop}
                  zoom={zoom}
                  aspect={ASPECT}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  cropShape="rect"
                  showGrid
                  objectFit="contain"
                />
              </div>

              {/* Zoom slider */}
              <div className="field" style={{ marginBottom: 20 }}>
                <label className="label">Zoom: {Math.round(zoom * 100)}%</label>
                <input
                  type="range" min={1} max={3} step={0.1}
                  value={zoom}
                  onChange={e => setZoom(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                  disabled={cropLoading}
                />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowCrop(false)} disabled={cropLoading}>
                  Cancel
                </button>
                <button className="btn btn-primary" style={{ flex: 1, gap: 6 }} onClick={applyCrop} disabled={cropLoading}>
                  {cropLoading ? <><Loader2 size={13} style={{ animation: 'spin 0.65s linear infinite' }} /> Cropping…</> : 'Crop & Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Popups ─────────────────────────────────────────────────────── */}
      {showSuccess && successData && (
        <SuccessPopup
          isOpen={showSuccess}
          onClose={handleSuccessClose}
          employeeData={successData.employee}
          departmentData={successData.department}
          mode={successMode}
        />
      )}

      {showError && !showSuccess && (
        <ErrorPopup
          isOpen={showError && Boolean(errorMsg)}
          onClose={() => { setShowError(false); setErrorMsg(''); }}
          errorMessage={errorMsg}
        />
      )}
    </>
  );
};

export default EmployeeModal;