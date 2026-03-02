// StaffViewDetails.jsx — App.css design system, ALL functionality preserved
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '@src/providers/axiosInstance';
import {
  ArrowLeft, Package, Calendar, Clock, CheckCircle, AlertCircle,
  File, Image, FileText, FileSpreadsheet, FileArchive,
  FileAudio, FileVideo, Download, Eye, RefreshCw,
  Info, ChevronDown, ChevronUp, X, Bell,
  Check, XCircle, PlayCircle, Save, Edit, Send,
  FileUp, FileClock, FileCheck, FileX, Plus, Upload, Type,
  Lock, UserCheck, Activity, Layers,
} from 'lucide-react';
import '@src/App.css';

// ─── MODULE-LEVEL ─────────────────────────────────────────────────────────────
const employeeId = localStorage.getItem('employeeId');

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmtDate = d =>
  !d ? 'N/A' : new Date(d).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

const fmtDateShort = d =>
  !d ? '—' : new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const getFileIcon = url => {
  if (!url) return <File size={13} style={{ color: 'var(--text-3)' }}/>;
  const ext = url.split('.').pop().toLowerCase();
  if (['jpg','jpeg','png','gif','bmp','svg','webp'].includes(ext))
    return <Image size={13} style={{ color: 'var(--red)' }}/>;
  if (ext === 'pdf')    return <FileText       size={13} style={{ color: 'var(--red)' }}/>;
  if (['doc','docx'].includes(ext))  return <FileText      size={13} style={{ color: 'var(--blue)' }}/>;
  if (['xls','xlsx'].includes(ext))  return <FileSpreadsheet size={13} style={{ color: 'var(--green)' }}/>;
  if (['zip','rar','7z'].includes(ext)) return <FileArchive size={13} style={{ color: 'var(--amber)' }}/>;
  if (['mp3','wav','ogg'].includes(ext)) return <FileAudio  size={13} style={{ color: 'var(--violet)' }}/>;
  if (['mp4','avi','mov','mkv'].includes(ext)) return <FileVideo size={13} style={{ color: 'var(--blue)' }}/>;
  return <File size={13} style={{ color: 'var(--text-3)' }}/>;
};

const downloadFile = async (url, filename) => {
  try {
    const res  = await fetch(url);
    const blob = await res.blob();
    const a    = document.createElement('a');
    a.href     = window.URL.createObjectURL(blob);
    a.download = filename || 'download';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(a.href);
  } catch { alert('Download failed.'); }
};

// ─── STATUS CONFIGS ───────────────────────────────────────────────────────────
const DOC_STATUS_CFG = {
  PENDING:    { badgeClass: 'badge badge-amber',  sectionClass: 'doc-card doc-card-pending',  Icon: FileClock,  label: 'Awaiting Upload'  },
  FOR_REVIEW: { badgeClass: 'badge badge-blue',   sectionClass: 'doc-card doc-card-uploaded', Icon: FileUp,     label: 'Under Review'     },
  UPLOADED:   { badgeClass: 'badge badge-blue',   sectionClass: 'doc-card doc-card-uploaded', Icon: FileUp,     label: 'Uploaded'         },
  VERIFIED:   { badgeClass: 'badge badge-green',  sectionClass: 'doc-card doc-card-verified', Icon: FileCheck,  label: 'Verified ✓'       },
  REJECTED:   { badgeClass: 'badge badge-red',    sectionClass: 'doc-card doc-card-rejected', Icon: FileX,      label: 'Rejected'         },
};

const STEP_BADGE = {
  COMPLETED:  'badge badge-green',
  PROCESSING: 'badge badge-blue',
  PENDING:    'badge badge-neutral',
  ERROR:      'badge badge-red',
};

const STEP_DOT = {
  COMPLETED:  { bg: 'var(--green)',    icon: <Check size={12} style={{ color:'white' }}/> },
  PROCESSING: { bg: 'var(--primary)',  icon: null },
  PENDING:    { bg: 'var(--surface-3)',icon: null },
  ERROR:      { bg: 'var(--red)',      icon: <X size={12} style={{ color:'white' }}/> },
};

const APP_STATUS_CFG = {
  ASSIGNED:    { badgeClass: 'badge badge-blue',    label: 'Assigned',    Icon: UserCheck   },
  PROCESSING:  { badgeClass: 'badge badge-amber',   label: 'In Progress', Icon: RefreshCw   },
  COMPLETED:   { badgeClass: 'badge badge-green',   label: 'Completed',   Icon: CheckCircle },
  PENDING:     { badgeClass: 'badge badge-neutral',  label: 'Pending',     Icon: Clock       },
  ERROR:       { badgeClass: 'badge badge-red',     label: 'Error',       Icon: AlertCircle },
};

const AppBadge = ({ status }) => {
  const c = APP_STATUS_CFG[status] || APP_STATUS_CFG.PENDING;
  const Icon = c.Icon;
  return (
    <span className={c.badgeClass} style={{ display:'inline-flex', alignItems:'center', gap:5 }}>
      <Icon size={10}/> {c.label}
    </span>
  );
};

// ─── REQUEST / ISSUE DOCUMENT MODAL ──────────────────────────────────────────
const RequestDocumentModal = ({
  applicationId, onClose, onSuccess,
  applicationTrackStepId = null, periodStepId = null, stepTitle = '',
}) => {
  const [flow,         setFlow]         = useState('REQUESTED');
  const [documentType, setDocumentType] = useState('');
  const [remark,       setRemark]       = useState('');
  const [inputType,    setInputType]    = useState('FILE');
  const [submitting,   setSubmitting]   = useState(false);
  const [error,        setError]        = useState('');
  const [textValue,    setTextValue]    = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver,     setDragOver]     = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => { setSelectedFile(null); setTextValue(''); setError(''); }, [flow, inputType]);

  const commonDocTypes = [
    'PAN Card','Aadhaar Card','Passport','Driving Licence','Bank Statement',
    'Salary Slip','ITR','GST Certificate','Company Registration',
    'Address Proof','Photo ID','Staff Note','Approval Letter','Other',
  ];

  const handleSubmit = async () => {
    if (!documentType.trim()) { setError('Please enter a document type.'); return; }
    if (!applicationTrackStepId && !periodStepId) {
      setError('Document must be associated with a step.'); return;
    }
    if (flow === 'ISSUED') {
      if (inputType === 'FILE'  && !selectedFile)    { setError('Please select a file.'); return; }
      if (inputType === 'TEXT'  && !textValue.trim()) { setError('Please enter text content.'); return; }
    }
    setSubmitting(true); setError('');
    try {
      if (flow === 'REQUESTED') {
        const body = {
          flow: 'REQUESTED', requestedBy: employeeId,
          documentType: documentType.trim(), inputType,
          remark: remark.trim() || undefined,
        };
        if (applicationTrackStepId) body.applicationTrackStepId = applicationTrackStepId;
        else if (periodStepId)      body.periodStepId            = periodStepId;
        const r = await axiosInstance.post('/staff/document', body);
        if (!r.data.success) throw new Error(r.data.message);

      } else if (inputType === 'FILE') {
        const fd = new FormData();
        fd.append('flow', 'ISSUED'); fd.append('issuedBy', employeeId);
        fd.append('documentType', documentType.trim()); fd.append('inputType', 'FILE');
        if (remark.trim()) fd.append('remark', remark.trim());
        if (applicationTrackStepId) fd.append('applicationTrackStepId', applicationTrackStepId);
        else if (periodStepId)      fd.append('periodStepId', periodStepId);
        fd.append('file', selectedFile);
        const r = await axiosInstance.post('/staff/document', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        if (!r.data.success) throw new Error(r.data.message);

      } else {
        const body = {
          flow: 'ISSUED', issuedBy: employeeId,
          documentType: documentType.trim(), inputType: 'TEXT',
          textValue: textValue.trim(), remark: remark.trim() || undefined,
        };
        if (applicationTrackStepId) body.applicationTrackStepId = applicationTrackStepId;
        else if (periodStepId)      body.periodStepId            = periodStepId;
        const r = await axiosInstance.post('/staff/document', body);
        if (!r.data.success) throw new Error(r.data.message);
      }

      onSuccess(); onClose();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Operation failed.');
    } finally { setSubmitting(false); }
  };

  const isIssued = flow === 'ISSUED';

  return (
    <div className="modal-wrap animate-fade-in reset" style={{ zIndex: 90 }} onClick={onClose}>
      <div
        className="modal"
        style={{ maxWidth: 500, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 20px 0', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className={`stat-icon ${isIssued ? 'stat-icon-green' : 'stat-icon-primary'}`} style={{ width: 38, height: 38 }}>
              {isIssued ? <Upload size={16}/> : <Send size={16}/>}
            </div>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>
                {isIssued ? 'Issue Document' : 'Request Document'}
              </h3>
              {stepTitle && <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>For: {stepTitle}</p>}
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ padding: 6 }}><X size={16}/></button>
        </div>

        {/* Scrollable body */}
        <div style={{ padding: 20, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }} className="thin-scrollbar">

          {/* Flow selector */}
          <div>
            <p className="label" style={{ marginBottom: 8 }}>Flow Type</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { val: 'REQUESTED', Icon: Send,   label: 'Request', desc: 'Ask user to upload',   iconClass: 'stat-icon-primary' },
                { val: 'ISSUED',    Icon: Upload, label: 'Issue',   desc: 'Upload directly',       iconClass: 'stat-icon-green'   },
              ].map(({ val, Icon, label, desc, iconClass }) => {
                const sel = flow === val;
                const borderColor = sel ? (val === 'ISSUED' ? 'var(--green)' : 'var(--primary)') : 'var(--border-2)';
                const bg = sel ? (val === 'ISSUED' ? 'var(--green-bg)' : 'var(--primary-light)') : 'var(--surface)';
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFlow(val)}
                    style={{
                      position: 'relative', display: 'flex', flexDirection: 'column',
                      alignItems: 'flex-start', gap: 8, padding: 14,
                      borderRadius: 'var(--r-md)', border: `2px solid ${borderColor}`,
                      background: bg, cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
                    }}
                  >
                    {sel && (
                      <div style={{ position: 'absolute', top: 8, right: 8, width: 16, height: 16, borderRadius: '50%', background: val === 'ISSUED' ? 'var(--green)' : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Check size={9} style={{ color: 'white' }}/>
                      </div>
                    )}
                    <div className={`stat-icon ${sel ? iconClass : ''}`} style={{ width: 30, height: 30, background: sel ? undefined : 'var(--surface-3)' }}>
                      <Icon size={14} style={{ color: sel ? undefined : 'var(--text-3)' }}/>
                    </div>
                    <div>
                      <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: sel ? (val === 'ISSUED' ? 'var(--green)' : 'var(--primary)') : 'var(--text-2)' }}>{label}</p>
                      <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2, lineHeight: 1.4 }}>{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className={`alert ${isIssued ? 'alert-green' : 'alert-blue'}`} style={{ marginTop: 8, fontSize: '0.75rem', padding: '8px 12px' }}>
              <Info size={12} style={{ flexShrink: 0 }}/>
              {isIssued
                ? 'Staff uploads or provides content directly on behalf of the application.'
                : 'A notification will be sent asking the applicant to upload the document.'}
            </div>
          </div>

          {/* Quick select */}
          <div>
            <p className="label" style={{ marginBottom: 8 }}>Quick Select</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {['PAN Card','Aadhaar Card','Passport','Driving Licence','Bank Statement','Salary Slip','ITR','GST Certificate','Company Registration','Address Proof','Photo ID','Staff Note','Approval Letter','Other'].map(t => {
                const sel = documentType === t;
                const accent = isIssued ? 'var(--green)' : 'var(--primary)';
                const accentBg = isIssued ? 'var(--green-bg)' : 'var(--primary-light)';
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDocumentType(t === 'Other' ? '' : t)}
                    style={{
                      padding: '4px 10px', borderRadius: 'var(--r-full)',
                      fontSize: '0.6875rem', fontWeight: 600,
                      border: `1px solid ${sel ? accent : 'var(--border)'}`,
                      background: sel ? accentBg : 'var(--surface-2)',
                      color: sel ? accent : 'var(--text-2)',
                      cursor: 'pointer', transition: 'all 0.12s',
                    }}
                  >{t}</button>
                );
              })}
            </div>
          </div>

          {/* Document type */}
          <div className="field">
            <label className="label">Document Type <span style={{ color: 'var(--red)' }}>*</span></label>
            <input
              type="text" className="input" value={documentType}
              onChange={e => setDocumentType(e.target.value)}
              placeholder="e.g. PAN Card, Staff Note, Approval Letter…"
            />
          </div>

          {/* Input type */}
          <div className="field">
            <label className="label">Input Type <span style={{ color: 'var(--red)' }}>*</span></label>
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { val: 'FILE', icon: <File size={14}/>,  label: 'File Upload' },
                { val: 'TEXT', icon: <Type size={14}/>,  label: 'Text Input'  },
              ].map(({ val, icon, label }) => {
                const sel = inputType === val;
                const accent = isIssued ? 'var(--green)' : 'var(--primary)';
                return (
                  <button
                    key={val} type="button" onClick={() => setInputType(val)}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      padding: '10px', borderRadius: 'var(--r-sm)',
                      border: `2px solid ${sel ? accent : 'var(--border-2)'}`,
                      background: sel ? (isIssued ? 'var(--green-bg)' : 'var(--primary-light)') : 'var(--surface)',
                      color: sel ? accent : 'var(--text-2)',
                      fontWeight: 700, fontSize: '0.8125rem', cursor: 'pointer', transition: 'all 0.15s',
                      fontFamily: 'var(--font-body)',
                    }}
                  >{icon} {label}</button>
                );
              })}
            </div>
          </div>

          {/* Issued: file or text upload */}
          {isIssued && (
            <div className="field">
              <label className="label">
                {inputType === 'FILE' ? 'Upload File' : 'Text Content'}
                {' '}<span style={{ color: 'var(--red)' }}>*</span>
              </label>
              {inputType === 'FILE' ? (
                <>
                  <input
                    ref={fileInputRef} type="file" style={{ display: 'none' }}
                    onChange={e => setSelectedFile(e.target.files?.[0])}
                    accept="*/*"
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) setSelectedFile(f); }}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                      padding: selectedFile ? '14px' : '28px 16px',
                      border: `2px dashed ${dragOver ? 'var(--green)' : selectedFile ? 'var(--green-border)' : 'var(--border-2)'}`,
                      borderRadius: 'var(--r-md)',
                      background: selectedFile || dragOver ? 'var(--green-bg)' : 'var(--surface-2)',
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}
                  >
                    {selectedFile ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
                        <div className="stat-icon stat-icon-green" style={{ width: 34, height: 34, flexShrink: 0 }}>
                          {getFileIcon(selectedFile.name)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--green)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {selectedFile.name}
                          </p>
                          <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>{(selectedFile.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); setSelectedFile(null); }}
                          className="btn btn-ghost btn-sm" style={{ padding: 4 }}
                        >
                          <X size={13} style={{ color: 'var(--red)' }}/>
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="stat-icon" style={{ width: 44, height: 44, background: 'var(--surface-3)', color: 'var(--text-3)' }}>
                          <Upload size={18}/>
                        </div>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-2)' }}>Drop file here or click to browse</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>Any file type supported</p>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <textarea
                  rows={4} value={textValue} onChange={e => setTextValue(e.target.value)}
                  placeholder="Enter content to issue…"
                  className="input" style={{ resize: 'none' }}
                />
              )}
            </div>
          )}

          {/* Remark */}
          <div className="field">
            <label className="label">
              {isIssued ? 'Remark' : 'Instruction / Remark'}
              {' '}<span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 400 }}>(optional)</span>
            </label>
            <textarea
              rows={2} value={remark} onChange={e => setRemark(e.target.value)} className="input" style={{ resize: 'none' }}
              placeholder={isIssued ? 'e.g. Approved manually after verification…' : 'e.g. Please upload a clear scanned copy…'}
            />
          </div>

          {error && (
            <div className="alert alert-red" style={{ fontSize: '0.8125rem' }}>
              <AlertCircle size={13} style={{ flexShrink: 0 }}/> {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', gap: 10, padding: '0 20px 20px', flexShrink: 0 }}>
          <button
            onClick={handleSubmit} disabled={submitting} className="btn btn-primary"
            style={{ flex: 1, background: isIssued ? 'var(--green)' : undefined, borderColor: isIssued ? 'var(--green)' : undefined }}
          >
            {submitting
              ? <><span className="spinner spinner-sm" style={{ borderTopColor:'#fff', borderColor:'rgba(255,255,255,0.3)' }}/> {isIssued ? 'Issuing…' : 'Sending…'}</>
              : isIssued ? <><Upload size={14}/> Issue Document</> : <><Send size={14}/> Send Request</>}
          </button>
          <button onClick={onClose} className="btn btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  );
};

// ─── DOCUMENT REVIEW MODAL ────────────────────────────────────────────────────
const DocumentReviewModal = ({ document: doc, onClose, onSuccess, defaultStatus = '' }) => {
  const [reviewStatus, setReviewStatus] = useState(defaultStatus || doc.status);
  const [reviewRemark, setReviewRemark] = useState(doc.staffRemark || '');
  const [submitting,   setSubmitting]   = useState(false);
  const [error,        setError]        = useState('');

  const handleSubmit = async () => {
    if (!reviewStatus) { setError('Please select VERIFIED or REJECTED.'); return; }
    if (reviewStatus === 'REJECTED' && (!reviewRemark.trim() || reviewRemark.trim().length < 10)) {
      setError('Rejection reason must be at least 10 characters.'); return;
    }
    setSubmitting(true); setError('');
    try {
      const body = {
        status: reviewStatus,
        ...(reviewStatus === 'REJECTED' && reviewRemark.trim() ? { remark: reviewRemark.trim() } : {}),
      };
      const r = await axiosInstance.put(`/staff/review-document/${doc.documentId}`, body);
      if (r.data.success) { onSuccess(); onClose(); }
      else setError(r.data.message || 'Review failed.');
    } catch (e) {
      setError(e.response?.data?.message || 'Review failed. Please try again.');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="modal-wrap animate-fade-in reset" style={{ zIndex: 90 }} onClick={onClose}>
      <div className="modal" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 20px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="stat-icon stat-icon-primary" style={{ width: 38, height: 38 }}><Eye size={16}/></div>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>Review Document</h3>
              <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>{doc.documentType}</p>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ padding: 6 }}><X size={16}/></button>
        </div>

        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Doc info */}
          <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--r-md)', padding: 14, border: '1px solid var(--border)' }}>
            <p className="section-label" style={{ marginBottom: 10 }}>Document Details</p>
            {[
              { k: 'Type',         v: doc.documentType },
              doc.remark && { k: 'Instruction', v: `"${doc.remark}"` },
              { k: 'Input Type',   v: doc.inputType  },
              { k: 'Status',       v: doc.status     },
            ].filter(Boolean).map(({ k, v }) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{k}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-1)', maxWidth: '60%', textAlign: 'right' }}>{v}</span>
              </div>
            ))}

            {(doc.fileUrl || doc.textValue) && (
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <p className="section-label" style={{ marginBottom: 8 }}>Uploaded Content</p>
                {doc.fileUrl ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--surface)', padding: '8px 12px', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      {getFileIcon(doc.fileUrl)}
                      <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {doc.fileUrl.split('/').pop()}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                      <button className="btn btn-ghost btn-sm" style={{ padding: 5 }} onClick={() => window.open(doc.fileUrl, '_blank')} title="View"><Eye size={12}/></button>
                      <button className="btn btn-ghost btn-sm" style={{ padding: 5 }} onClick={() => downloadFile(doc.fileUrl, doc.documentType)} title="Download"><Download size={12}/></button>
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-1)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{doc.textValue}</p>
                )}
              </div>
            )}
          </div>

          {/* Decision */}
          <div className="field">
            <label className="label">Decision <span style={{ color: 'var(--red)' }}>*</span></label>
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { val: 'VERIFIED', label: 'Verify', Icon: CheckCircle, selBg: 'var(--green)',   lightBg: 'var(--green-bg)' },
                { val: 'REJECTED', label: 'Reject', Icon: XCircle,     selBg: 'var(--red)',     lightBg: 'var(--red-bg)'   },
              ].map(({ val, label, Icon, selBg, lightBg }) => {
                const sel = reviewStatus === val;
                return (
                  <button
                    key={val} type="button"
                    onClick={() => { setReviewStatus(val); if (val === 'VERIFIED') setReviewRemark(''); }}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                      padding: 10, borderRadius: 'var(--r-sm)',
                      border: `2px solid ${sel ? selBg : 'var(--border-2)'}`,
                      background: sel ? selBg : lightBg,
                      color: sel ? 'white' : selBg,
                      fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
                      transition: 'all 0.15s', fontFamily: 'var(--font-body)',
                    }}
                  >
                    <Icon size={14}/> {label}
                  </button>
                );
              })}
            </div>
          </div>

          {reviewStatus === 'REJECTED' && (
            <div className="field">
              <label className="label">Rejection Reason <span style={{ color: 'var(--red)' }}>*</span></label>
              <textarea
                rows={3} value={reviewRemark} onChange={e => setReviewRemark(e.target.value)}
                placeholder="Explain why the document is rejected (minimum 10 characters)…"
                className="input" style={{ resize: 'none' }}
              />
              <p style={{ fontSize: '0.6875rem', color: reviewRemark.length >= 10 ? 'var(--green)' : 'var(--text-3)', marginTop: 2 }}>
                {reviewRemark.length}/10 chars minimum
                {reviewRemark.length >= 10 && <CheckCircle size={11} style={{ display: 'inline', marginLeft: 4, verticalAlign: 'middle' }}/>}
              </p>
            </div>
          )}

          {reviewStatus === 'VERIFIED' && (
            <div className="alert alert-green" style={{ fontSize: '0.8125rem', padding: '8px 12px' }}>
              <Info size={13} style={{ flexShrink: 0 }}/> Document will be marked as verified. The applicant will be notified.
            </div>
          )}

          {error && (
            <div className="alert alert-red" style={{ fontSize: '0.8125rem', padding: '8px 12px' }}>
              <AlertCircle size={13} style={{ flexShrink: 0 }}/> {error}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, padding: '0 20px 20px' }}>
          <button
            onClick={handleSubmit} disabled={submitting || !reviewStatus}
            className="btn btn-primary"
            style={{
              flex: 1,
              background: reviewStatus === 'VERIFIED' ? 'var(--green)' : reviewStatus === 'REJECTED' ? 'var(--red)' : undefined,
              borderColor: reviewStatus === 'VERIFIED' ? 'var(--green)' : reviewStatus === 'REJECTED' ? 'var(--red)' : undefined,
            }}
          >
            {submitting
              ? <><span className="spinner spinner-sm" style={{ borderTopColor:'#fff', borderColor:'rgba(255,255,255,0.3)' }}/> Submitting…</>
              : <><Save size={14}/> Submit Review</>}
          </button>
          <button onClick={onClose} className="btn btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  );
};

// ─── STEP UPDATE MODAL ────────────────────────────────────────────────────────
const StepUpdateModal = ({ step, isPeriodStep, onClose, onSuccess }) => {
  const [updateStatus, setUpdateStatus] = useState(step.status);
  const [remarks,      setRemarks]      = useState(step.remarks || '');
  const [description,  setDescription]  = useState(step.description || '');
  const [submitting,   setSubmitting]   = useState(false);
  const [error,        setError]        = useState('');

  const handleSubmit = async () => {
    if (!updateStatus) { setError('Please select a status'); return; }
    if (updateStatus === 'ERROR' && !remarks.trim()) { setError('Remarks required for ERROR status'); return; }
    setSubmitting(true); setError('');
    try {
      const body = {
        applicationTrackStepId: !isPeriodStep ? step.applicationTrackStepId : undefined,
        periodStepId:            isPeriodStep  ? step.periodStepId           : undefined,
        description: description || `Status updated to ${updateStatus}`,
        updatedBy: employeeId,
        remarks: updateStatus === 'COMPLETED' ? null : remarks.trim() || null,
        status: updateStatus,
      };
      const r = await axiosInstance.put('/staff/update/step', body);
      if (r.data.success) { onSuccess(); onClose(); }
      else throw new Error(r.data.message || 'Failed to update status');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update status.');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="modal-wrap animate-fade-in reset" style={{ zIndex: 90 }} onClick={onClose}>
      <div className="modal" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 20px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="stat-icon stat-icon-primary" style={{ width: 38, height: 38 }}><Edit size={16}/></div>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>Update Step Status</h3>
              <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>{step.title}</p>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ padding: 6 }}><X size={16}/></button>
        </div>

        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="field">
            <label className="label">Status <span style={{ color: 'var(--red)' }}>*</span></label>
            <select value={updateStatus} onChange={e => setUpdateStatus(e.target.value)} className="input">
              <option value="">Select Status</option>
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="COMPLETED">Completed</option>
              <option value="ERROR">Error / Rejected</option>
            </select>
          </div>

          <div className="field">
            <label className="label">Description <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', fontWeight: 400 }}>(optional)</span></label>
            <textarea rows={2} value={description} onChange={e => setDescription(e.target.value)} placeholder="Enter description…" className="input" style={{ resize: 'none' }}/>
          </div>

          {updateStatus === 'ERROR' && (
            <div className="field">
              <label className="label">Remarks <span style={{ color: 'var(--red)' }}>* (required for Error)</span></label>
              <textarea rows={3} value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Reason for rejection…" className="input" style={{ resize: 'none' }}/>
            </div>
          )}

          {updateStatus === 'COMPLETED' && (
            <div className="alert alert-blue" style={{ fontSize: '0.8125rem', padding: '8px 12px' }}>
              <Info size={13} style={{ flexShrink: 0 }}/> Remarks will be cleared for COMPLETED status.
            </div>
          )}

          {error && (
            <div className="alert alert-red" style={{ fontSize: '0.8125rem', padding: '8px 12px' }}>
              <AlertCircle size={13} style={{ flexShrink: 0 }}/> {error}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, padding: '0 20px 20px' }}>
          <button onClick={handleSubmit} disabled={submitting} className="btn btn-primary" style={{ flex: 1 }}>
            {submitting
              ? <><span className="spinner spinner-sm" style={{ borderTopColor:'#fff', borderColor:'rgba(255,255,255,0.3)' }}/> Updating…</>
              : <><Save size={14}/> Update Status</>}
          </button>
          <button onClick={onClose} className="btn btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  );
};

// ─── TRACK STEP ITEM ─────────────────────────────────────────────────────────
const TrackStepItem = ({ step, isLast, isPeriodStep = false, onOpenDocRequest, onOpenStepUpdate }) => {
  const dot    = STEP_DOT[step.status]  || STEP_DOT.PENDING;
  const isProc = step.status === 'PROCESSING';

  const handleReqDoc = () => {
    if (isPeriodStep) onOpenDocRequest({ title: step.title, periodStepId: step.periodStepId }, true);
    else              onOpenDocRequest({ title: step.title, applicationTrackStepId: step.applicationTrackStepId }, false);
  };

  return (
    <div style={{ display: 'flex', gap: 12 }}>
      {/* Timeline indicator */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: 28 }}>
        <div
          className={`timeline-dot ${step.status === 'COMPLETED' ? 'timeline-dot-done' : step.status === 'ERROR' ? 'timeline-dot-error' : step.status === 'PROCESSING' ? 'timeline-dot-active' : 'timeline-dot-pending'}`}
          style={{ width: 28, height: 28 }}
        >
          {dot.icon || (isProc
            ? <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'white' }} className="animate-pulse"/>
            : <span style={{ fontSize: '0.625rem', fontWeight: 700 }}>{step.order}</span>)}
        </div>
        {!isLast && (
          <div className={`timeline-line ${step.status === 'COMPLETED' ? 'timeline-line-done' : 'timeline-line-normal'}`}/>
        )}
      </div>

      {/* Content */}
      <div
        className="card"
        style={{
          flex: 1, marginBottom: isLast ? 0 : 8, padding: '12px 14px',
          border: step.status === 'ERROR' ? '1px solid var(--red-border)' :
                  step.status === 'COMPLETED' ? '1px solid var(--green-border)' : undefined,
          background: step.status === 'ERROR' ? 'var(--red-bg)' :
                      step.status === 'COMPLETED' ? 'var(--green-bg)' :
                      step.status === 'PROCESSING' ? 'var(--primary-light)' : 'var(--surface-2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>Step {step.order}</span>
              <span className={STEP_BADGE[step.status] || STEP_BADGE.PENDING} style={{ fontSize: '0.625rem' }}>
                {step.status}
              </span>
            </div>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)' }}>{step.title}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2, lineHeight: 1.5 }}>{step.description}</p>
          </div>
        </div>

        {step.status === 'ERROR' && step.remarks && (
          <div className="alert alert-red" style={{ marginTop: 8, fontSize: '0.75rem', padding: '6px 10px' }}>
            <AlertCircle size={11} style={{ flexShrink: 0 }}/> {step.remarks}
          </div>
        )}

        {/* Action links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10 }}>
          <button
            onClick={handleReqDoc}
            style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.6875rem', fontWeight: 700, color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-body)' }}
          >
            <FileText size={11}/> Request Doc
          </button>
          <span style={{ color: 'var(--border-2)', fontSize: '0.75rem' }}>·</span>
          <button
            onClick={() => onOpenStepUpdate(step, isPeriodStep)}
            style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-2)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-body)' }}
          >
            <Edit size={11}/> Update Status
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── SERVICE PERIOD CARD ──────────────────────────────────────────────────────
const ServicePeriodCard = ({ period, isFirst, applicationId, onOpenDocRequest, onOpenStepUpdate }) => {
  const [expanded, setExpanded] = useState(isFirst);
  const pct   = period.completionPercent || 0;
  const done  = period.status === 'COMPLETED';
  const steps = [...(period.periodStep || [])].sort((a, b) => a.order - b.order);

  return (
    <div
      className="card"
      style={{
        overflow: 'hidden',
        border: done ? '1px solid var(--green-border)' : undefined,
        opacity: period.isLocked ? 0.65 : 1,
      }}
    >
      <button
        onClick={() => setExpanded(v => !v)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 12,
          padding: '12px 14px', background: done ? 'var(--green-bg)' : 'var(--surface-2)',
          border: 'none', cursor: 'pointer', textAlign: 'left',
          borderBottom: expanded ? '1px solid var(--border)' : 'none',
          transition: 'background 0.15s',
        }}
      >
        <div className={`timeline-dot ${done ? 'timeline-dot-done' : period.isLocked ? 'timeline-dot-pending' : 'timeline-dot-active'}`} style={{ width: 28, height: 28, flexShrink: 0 }}>
          {period.isLocked ? <Lock size={11}/> : done ? <Check size={11}/> : <Calendar size={11}/>}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)' }}>
              {period.periodLabel}
            </span>
            {period.isLocked && <span className="badge badge-neutral">Locked</span>}
            {done && <span className="badge badge-green">Done</span>}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <div style={{ textAlign: 'right', minWidth: 60 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>{pct}%</p>
            <div className="progress-track" style={{ width: 48 }}>
              <div className={`progress-fill ${done ? 'progress-fill-green' : 'progress-fill-blue'}`} style={{ width: `${pct}%` }}/>
            </div>
          </div>
          {expanded ? <ChevronUp size={14} style={{ color: 'var(--text-3)' }}/> : <ChevronDown size={14} style={{ color: 'var(--text-3)' }}/>}
        </div>
      </button>

      {expanded && !period.isLocked && (
        <div style={{ padding: 14 }}>
          <button
            onClick={() => onOpenDocRequest({ title: period.periodLabel, periodStepId: period.servicePeriodId, periodLabel: period.periodLabel }, true)}
            className="btn btn-secondary btn-sm btn-block"
            style={{ marginBottom: 12, justifyContent: 'center' }}
          >
            <Plus size={12}/> Request / Issue Document for this Period
          </button>
          {steps.length > 0 && steps.map((s, i) => (
            <TrackStepItem
              key={s.periodStepId}
              step={{ ...s, periodStepId: s.periodStepId }}
              isLast={i === steps.length - 1}
              isPeriodStep={true}
              onOpenDocRequest={onOpenDocRequest}
              onOpenStepUpdate={onOpenStepUpdate}
            />
          ))}
        </div>
      )}

      {expanded && period.isLocked && (
        <div style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 14, background: 'var(--surface-2)', borderRadius: 'var(--r-md)', border: '1px dashed var(--border-2)' }}>
            <Lock size={14} style={{ color: 'var(--border-2)', flexShrink: 0 }}/>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>Period not yet unlocked.</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── TRACK STEPS ─────────────────────────────────────────────────────────────
const TrackSteps = ({ application, onOpenDocRequest, onOpenStepUpdate }) => {
  if (!application) return null;

  const hasAppSteps = (application.applicationTrackStep || []).length > 0;
  const hasPeriods  = (application.servicePeriod || []).length > 0;
  const appSteps    = [...(application.applicationTrackStep || [])].sort((a, b) => a.order - b.order);
  const stepsDone   = appSteps.filter(s => s.status === 'COMPLETED').length;
  const periodDone  = (application.servicePeriod || []).filter(p => p.status === 'COMPLETED').length;
  const periodTotal = (application.servicePeriod || []).length;
  const pct = hasPeriods
    ? (periodTotal ? Math.round((periodDone / periodTotal) * 100) : 0)
    : (appSteps.length ? Math.round((stepsDone / appSteps.length) * 100) : 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Progress bar */}
      <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--r-md)', padding: '12px 14px', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-1)' }}>Overall Progress</span>
          <span style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--primary)' }}>{pct}%</span>
        </div>
        <div className="progress-track">
          <div className={`progress-fill ${pct === 100 ? 'progress-fill-green' : 'progress-fill-blue'}`} style={{ width: `${pct}%` }}/>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 6 }}>
          {hasPeriods ? `${periodDone} of ${periodTotal} periods complete` : `${stepsDone} of ${appSteps.length} steps complete`}
        </p>
      </div>

      {hasAppSteps && (
        <div>
          <p className="section-label" style={{ marginBottom: 10 }}>Application Progress Steps</p>
          {appSteps.map((s, i) => (
            <TrackStepItem
              key={s.applicationTrackStepId} step={s}
              isLast={i === appSteps.length - 1}
              isPeriodStep={false}
              onOpenDocRequest={onOpenDocRequest}
              onOpenStepUpdate={onOpenStepUpdate}
            />
          ))}
        </div>
      )}

      {hasPeriods && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <p className="section-label">Service Periods</p>
            <span className="badge badge-violet"><Layers size={9}/> {periodTotal} periods</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...(application.servicePeriod || [])]
              .sort((a, b) => new Date(a.startDate || 0) - new Date(b.startDate || 0))
              .map((p, i) => (
                <ServicePeriodCard
                  key={p.servicePeriodId} period={p} isFirst={i === 0}
                  applicationId={application.applicationId}
                  onOpenDocRequest={onOpenDocRequest}
                  onOpenStepUpdate={onOpenStepUpdate}
                />
              ))}
          </div>
        </div>
      )}

      {!hasAppSteps && !hasPeriods && (
        <div className="alert alert-blue" style={{ fontSize: '0.8125rem' }}>
          <Info size={13} style={{ flexShrink: 0 }}/> No tracking data available yet.
        </div>
      )}
    </div>
  );
};

// ─── DOCUMENT MANAGEMENT SECTION ─────────────────────────────────────────────
const DocumentManagementSection = ({ applicationId, onCountChange }) => {
  const [documents,        setDocuments]        = useState([]);
  const [loading,          setLoading]          = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedStep,     setSelectedStep]     = useState(null);
  const [activeFilter,     setActiveFilter]     = useState('all');
  const [showReviewModal,  setShowReviewModal]  = useState(false);
  const [selectedDoc,      setSelectedDoc]      = useState(null);
  const [reviewDefault,    setReviewDefault]    = useState('');
  const [quickLoading,     setQuickLoading]     = useState(null);
  const [actionMsg,        setActionMsg]        = useState({ type: '', text: '' });

  const fetchDocs = useCallback(async () => {
    setLoading(true); setActionMsg({ type: '', text: '' });
    try {
      const r = await axiosInstance.get(`/application/${applicationId}/documents`);
      if (r.data.success) {
        const docs = r.data.documents || [];
        setDocuments(docs);
        if (onCountChange) onCountChange({
          total:      docs.length,
          pending:    docs.filter(d => d.status === 'PENDING').length,
          uploaded:   docs.filter(d => d.status === 'UPLOADED').length,
          verified:   docs.filter(d => d.status === 'VERIFIED').length,
          rejected:   docs.filter(d => d.status === 'REJECTED').length,
          FOR_REVIEW: docs.filter(d => d.status === 'FOR_REVIEW').length,
        });
      }
    } catch (e) {
      setActionMsg({ type: 'error', text: e.response?.data?.message || 'Failed to load documents.' });
    } finally { setLoading(false); }
  }, [applicationId, onCountChange]);

  useEffect(() => { fetchDocs(); }, [fetchDocs]);

  const quickVerify = async (doc) => {
    setQuickLoading(doc.documentId); setActionMsg({ type: '', text: '' });
    try {
      const r = await axiosInstance.put(`/staff/review-document/${doc.documentId}`, { status: 'VERIFIED' });
      if (r.data.success) {
        setActionMsg({ type: 'success', text: 'Document verified successfully!' });
        fetchDocs();
        setTimeout(() => setActionMsg({ type: '', text: '' }), 3000);
      } else setActionMsg({ type: 'error', text: r.data.message || 'Verification failed.' });
    } catch (e) { setActionMsg({ type: 'error', text: 'Verification failed.' }); }
    finally { setQuickLoading(null); }
  };

  const counts = { all: documents.length, PENDING: 0, FOR_REVIEW: 0, VERIFIED: 0, REJECTED: 0 };
  documents.forEach(d => { if (counts[d.status] !== undefined) counts[d.status]++; });

  const filterTabs = [
    { key: 'all',        label: 'All',       accentActive: 'var(--text-1)',  activeText: 'white'  },
    { key: 'PENDING',    label: 'Awaiting',  accentActive: 'var(--amber)',   activeText: 'white'  },
    { key: 'FOR_REVIEW', label: 'To Review', accentActive: 'var(--blue)',    activeText: 'white'  },
    { key: 'VERIFIED',   label: 'Verified',  accentActive: 'var(--green)',   activeText: 'white'  },
    { key: 'REJECTED',   label: 'Rejected',  accentActive: 'var(--red)',     activeText: 'white'  },
  ];

  const filteredDocs = activeFilter === 'all' ? documents : documents.filter(d => d.status === activeFilter);

  return (
    <>
      {showRequestModal && (
        <RequestDocumentModal
          applicationId={applicationId}
          onClose={() => { setShowRequestModal(false); setSelectedStep(null); }}
          onSuccess={fetchDocs}
          applicationTrackStepId={selectedStep?.applicationTrackStepId}
          periodStepId={selectedStep?.periodStepId}
          stepTitle={selectedStep?.title}
        />
      )}
      {showReviewModal && selectedDoc && (
        <DocumentReviewModal
          document={selectedDoc} defaultStatus={reviewDefault}
          onClose={() => { setShowReviewModal(false); setSelectedDoc(null); setReviewDefault(''); }}
          onSuccess={fetchDocs}
        />
      )}

      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="stat-icon stat-icon-primary" style={{ width: 36, height: 36 }}><FileText size={15}/></div>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>Document Requests</h3>
              <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>{documents.length} total</p>
            </div>
          </div>
          <button
            onClick={() => setShowRequestModal(true)}
            className="btn btn-primary btn-sm"
          >
            <Plus size={13}/> Add Document
          </button>
        </div>

        {actionMsg.text && (
          <div className={`alert ${actionMsg.type === 'success' ? 'alert-green' : 'alert-red'}`} style={{ margin: '10px 18px 0', fontSize: '0.8125rem', padding: '8px 12px' }}>
            {actionMsg.type === 'success' ? <CheckCircle size={13} style={{ flexShrink:0 }}/> : <AlertCircle size={13} style={{ flexShrink:0 }}/>}
            {actionMsg.text}
          </div>
        )}

        {/* Filter tabs */}
        <div className="no-scrollbar" style={{ display: 'flex', gap: 6, padding: '10px 18px', borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
          {filterTabs.map(({ key, label, accentActive, activeText }) => {
            const count = counts[key] ?? 0;
            const sel   = activeFilter === key;
            return (
              <button
                key={key}
                onClick={() => setActiveFilter(key)}
                style={{
                  flexShrink: 0, padding: '5px 12px', borderRadius: 'var(--r-full)',
                  fontSize: '0.6875rem', fontWeight: 700, border: 'none', cursor: 'pointer',
                  transition: 'all 0.15s', fontFamily: 'var(--font-body)',
                  background: sel ? accentActive : 'var(--surface-3)',
                  color: sel ? activeText : 'var(--text-2)',
                }}
              >
                {label}{count > 0 && ` (${count})`}
              </button>
            );
          })}
        </div>

        {/* Document list */}
        <div style={{ padding: 18 }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0', gap: 10 }}>
              <div className="spinner"/>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Loading documents…</p>
            </div>
          ) : filteredDocs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div className="stat-icon stat-icon-primary" style={{ width: 44, height: 44, margin: '0 auto 12px' }}>
                <FileText size={18}/>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', fontWeight: 500 }}>
                {activeFilter === 'all' ? 'No document requests yet.' : `No ${activeFilter.toLowerCase()} documents.`}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filteredDocs.map(doc => {
                const cfg         = DOC_STATUS_CFG[doc.status] || DOC_STATUS_CFG.PENDING;
                const DocIcon     = cfg.Icon;
                const needsReview = doc.status === 'FOR_REVIEW';
                const isLoading   = quickLoading === doc.documentId;

                return (
                  <div
                    key={doc.documentId}
                    className={cfg.sectionClass}
                    style={{ transition: 'box-shadow 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
                  >
                    {/* Doc header */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px' }}>
                      <div className="stat-icon" style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.8)', flexShrink: 0 }}>
                        <DocIcon size={14}/>
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)' }}>{doc.documentType}</p>
                            {doc.remark && (
                              <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 2, fontStyle: 'italic' }}>"{doc.remark}"</p>
                            )}
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 6 }}>
                              {doc.inputType && (
                                <span className={`badge ${doc.inputType === 'FILE' ? 'badge-violet' : 'badge-teal'}`} style={{ gap: 3 }}>
                                  {doc.inputType === 'FILE' ? <File size={8}/> : <Type size={8}/>} {doc.inputType}
                                </span>
                              )}
                              {doc.flow === 'ISSUED' && (
                                <span className="badge badge-green" style={{ gap: 3 }}>
                                  <Upload size={8}/> Staff Issued
                                </span>
                              )}
                              {doc.version > 1 && (
                                <span className="badge badge-violet">v{doc.version}</span>
                              )}
                              <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)' }}>{fmtDateShort(doc.createdAt)}</span>
                            </div>
                          </div>
                          <span className={cfg.badgeClass} style={{ flexShrink: 0 }}>{cfg.label}</span>
                        </div>
                      </div>
                    </div>

                    {/* File / text preview */}
                    {(doc.fileUrl || doc.textValue) && (
                      <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.5)', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                        {doc.fileUrl ? (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                              {getFileIcon(doc.fileUrl)}
                              <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {doc.fileUrl.split('/').pop() || 'Uploaded File'}
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                              <button className="btn btn-ghost btn-sm" style={{ padding: 5 }} onClick={() => window.open(doc.fileUrl, '_blank')} title="View"><Eye size={12}/></button>
                              <button className="btn btn-ghost btn-sm" style={{ padding: 5 }} onClick={() => downloadFile(doc.fileUrl, doc.documentType)} title="Download"><Download size={12}/></button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <p className="section-label" style={{ marginBottom: 4 }}>Text Response</p>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-1)', fontWeight: 500 }}>{doc.textValue}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Rejection reason */}
                    {doc.status === 'REJECTED' && doc.staffRemark && (
                      <div className="alert alert-red" style={{ margin: '0 14px 10px', borderRadius: 'var(--r-sm)', fontSize: '0.75rem', padding: '6px 10px' }}>
                        <AlertCircle size={11} style={{ flexShrink: 0 }}/> {doc.staffRemark}
                      </div>
                    )}

                    {/* Verified strip */}
                    {doc.status === 'VERIFIED' && (
                      <div style={{ padding: '6px 14px', background: 'var(--green-bg)', borderTop: '1px solid var(--green-border)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <CheckCircle size={12} style={{ color: 'var(--green)', flexShrink: 0 }}/>
                        <p style={{ fontSize: '0.75rem', color: 'var(--green)', fontWeight: 600 }}>Verified by staff</p>
                      </div>
                    )}

                    {/* Review actions */}
                    {needsReview && (
                      <div style={{ padding: '10px 14px', borderTop: '1px solid rgba(0,0,0,0.06)', display: 'flex', gap: 8 }}>
                        <button
                          onClick={() => quickVerify(doc)} disabled={isLoading}
                          className="btn btn-sm"
                          style={{ flex: 1, background: 'var(--green)', color: 'white', border: 'none', minHeight: 36 }}
                        >
                          {isLoading ? <span className="spinner spinner-sm" style={{ borderTopColor:'#fff',borderColor:'rgba(255,255,255,0.3)' }}/> : <CheckCircle size={12}/>}
                          Verify
                        </button>
                        <button
                          onClick={() => { setSelectedDoc(doc); setReviewDefault('REJECTED'); setShowReviewModal(true); }}
                          disabled={isLoading} className="btn btn-danger btn-sm" style={{ flex: 1, minHeight: 36 }}
                        >
                          <XCircle size={12}/> Reject
                        </button>
                        <button
                          onClick={() => { setSelectedDoc(doc); setReviewDefault(''); setShowReviewModal(true); }}
                          disabled={isLoading} className="btn btn-secondary btn-sm" style={{ padding: '0 12px', minHeight: 36 }}
                          title="Review details"
                        >
                          <Eye size={12}/>
                        </button>
                      </div>
                    )}

                    {!needsReview && doc.status !== 'VERIFIED' && doc.status !== 'REJECTED' && (
                      <div style={{ padding: '8px 14px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                        <button
                          onClick={() => { setSelectedDoc(doc); setReviewDefault(''); setShowReviewModal(true); }}
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--text-2)' }}
                        >
                          <Eye size={12}/> View Details
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function StaffViewDetails() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [application,   setApplication]   = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const [docCounts,     setDocCounts]     = useState({ total:0, pending:0, uploaded:0, verified:0, rejected:0, FOR_REVIEW:0 });
  const [showDocModal,  setShowDocModal]  = useState(false);
  const [selectedDocStep, setSelectedDocStep] = useState(null);
  const [showStepModal, setShowStepModal] = useState(false);
  const [selectedStep,  setSelectedStep]  = useState(null);
  const [stepIsPeriod,  setStepIsPeriod]  = useState(false);

  useEffect(() => { if (applicationId) fetchApp(); }, [applicationId]);

  const fetchApp = async () => {
    try {
      setLoading(true); setError(null);
      const r = await axiosInstance.get(`staff/${employeeId}/application/${applicationId}`);
      if (r.data.success) setApplication(r.data.application);
      else setError('Failed to load application details.');
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load application details. Please try again later.');
    } finally { setLoading(false); }
  };

  const handleOpenDocRequest = (stepOrPeriod, isPeriodStep) => {
    if (stepOrPeriod.periodStepId && !stepOrPeriod.applicationTrackStepId) {
      setSelectedDocStep({ title: stepOrPeriod.title || stepOrPeriod.periodLabel, periodStepId: stepOrPeriod.periodStepId });
    } else if (isPeriodStep) {
      setSelectedDocStep({ title: stepOrPeriod.title, periodStepId: stepOrPeriod.periodStepId });
    } else {
      setSelectedDocStep({ title: stepOrPeriod.title, applicationTrackStepId: stepOrPeriod.applicationTrackStepId });
    }
    setShowDocModal(true);
  };

  const handleOpenStepUpdate = (step, isPeriodStep) => {
    setSelectedStep(step); setStepIsPeriod(isPeriodStep); setShowStepModal(true);
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
      <div className="spinner spinner-lg"/>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', fontFamily: 'var(--font-body)' }}>Loading application details…</p>
    </div>
  );

  // ── Error ─────────────────────────────────────────────────────────────────
  if (error || !application) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ textAlign: 'center', maxWidth: 360 }}>
        <div className="stat-icon stat-icon-red" style={{ width: 56, height: 56, margin: '0 auto 16px' }}><AlertCircle size={24}/></div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 8 }}>Error</h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', marginBottom: 20, lineHeight: 1.6 }}>{error || 'Application not found.'}</p>
        <button onClick={() => navigate(-1)} className="btn btn-primary"><ArrowLeft size={14}/> Go Back</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)' }}>

      {/* Global modals */}
      {showDocModal && selectedDocStep && (
        <RequestDocumentModal
          applicationId={application.applicationId}
          onClose={() => { setShowDocModal(false); setSelectedDocStep(null); }}
          onSuccess={fetchApp}
          applicationTrackStepId={selectedDocStep.applicationTrackStepId}
          periodStepId={selectedDocStep.periodStepId}
          stepTitle={selectedDocStep.title}
        />
      )}
      {showStepModal && selectedStep && (
        <StepUpdateModal
          step={selectedStep} isPeriodStep={stepIsPeriod}
          onClose={() => { setShowStepModal(false); setSelectedStep(null); setStepIsPeriod(false); }}
          onSuccess={fetchApp}
        />
      )}

      {/* ── Sticky header ─────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 20, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '12px clamp(16px,4vw,24px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                onClick={() => navigate(-1)}
                className="btn btn-ghost"
                style={{ padding: 8, border: '1px solid var(--border)', borderRadius: 'var(--r-sm)' }}
                title="Go back"
              >
                <ArrowLeft size={15} style={{ color: 'var(--text-2)' }}/>
              </button>
              <div>
                <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', lineHeight: 1.2 }}>
                  Application Details
                </h1>
                <p style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: 1 }}>
                  ID: <span style={{ fontFamily: 'monospace' }}>{application.applicationId?.slice(0, 8)}…</span>
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {docCounts.FOR_REVIEW > 0 && (
                <span className="btn btn-secondary btn-sm" style={{ borderColor: 'var(--blue-border)', color: 'var(--blue)', background: 'var(--blue-bg)', cursor: 'default', pointerEvents: 'none' }}>
                  <Bell size={11} className="animate-pulse"/> {docCounts.FOR_REVIEW} to review
                </span>
              )}
              <AppBadge status={application.status}/>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main content ──────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(16px,3vw,24px) clamp(16px,4vw,24px)' }}>

        {/* ── Service overview card ─────────────────────────────────── */}
        <div className="card animate-fade-up" style={{ marginBottom: 16, overflow: 'hidden' }}>
          <div style={{ padding: 18 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="stat-icon stat-icon-violet" style={{ width: 44, height: 44, borderRadius: 'var(--r-md)', flexShrink: 0 }}>
                  <Package size={20}/>
                </div>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(0.9375rem,3vw,1.125rem)', color: 'var(--text-1)' }}>
                    {application.service?.name}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                    <span className={application.service?.serviceType === 'RECURRING' ? 'badge badge-violet' : 'badge badge-blue'}>
                      {application.service?.serviceType === 'RECURRING' ? 'Recurring' : 'One-Time'}
                    </span>
                    <AppBadge status={application.status}/>
                  </div>
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', lineHeight: 1.7, marginBottom: 14 }}>
              {application.service?.description}
            </p>

            {/* Meta grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
              {[
                { label: 'Service ID',   val: application.serviceId },
                { label: 'Application',  val: `${application.applicationId?.slice(0, 10)}…` },
                { label: 'Created',      val: fmtDateShort(application.createdAt) },
              ].map(({ label, val }) => (
                <div key={label} style={{ background: 'var(--surface-2)', borderRadius: 'var(--r-sm)', padding: '10px 14px', border: '1px solid var(--border)' }}>
                  <p className="section-label" style={{ marginBottom: 4 }}>{label}</p>
                  <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{val}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Two-column grid on desktop ────────────────────────────── */}
        <div className="details-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>

          {/* Application progress */}
          {((application.applicationTrackStep?.length > 0) || (application.servicePeriod?.length > 0)) && (
            <div className="animate-fade-up d-2">
              <div className="card" style={{ overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
                  <div className="stat-icon stat-icon-violet" style={{ width: 36, height: 36 }}><Activity size={15}/></div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>Application Progress</h3>
                </div>
                <div style={{ padding: 18 }}>
                  <TrackSteps application={application} onOpenDocRequest={handleOpenDocRequest} onOpenStepUpdate={handleOpenStepUpdate}/>
                </div>
              </div>
            </div>
          )}

          {/* Document management */}
          <div className="animate-fade-up d-1">
            <DocumentManagementSection applicationId={application.applicationId} onCountChange={setDocCounts}/>
          </div>
        </div>
      </div>

      {/* Responsive 2-col layout on large screens */}
      <style>{`
        @media (min-width: 900px) {
          .details-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}