// MyService.jsx — all colors use CSS variables from App.css
import React, { useEffect, useState, useCallback, useRef } from 'react';
import axiosInstance from '@src/providers/axiosInstance';
import {
  Clock, Calendar, FileText, CheckCircle, X, Search, Filter,
  ChevronRight as ChevronRightIcon, Play, Check, Package,
  TrendingUp, Eye, BarChart, Zap, Layers, Headphones,
  MessageSquare, Phone, HelpCircle, DollarSign,
  Upload, AlertCircle as AlertCircleIcon, File, MoreHorizontal,
  ChevronLeft, RefreshCw, XCircle, AlertTriangle,
  Lock, ChevronDown, ChevronUp, Download,
  Image, FileSpreadsheet, FileClock, FileCheck, FileX,
  Bell, Info, Activity, Briefcase,
  CheckCircle2, MessageCircle, ClipboardList,
  IndianRupee, ShieldCheck, Paperclip, Type, ArrowRight,
  Eye as EyeIcon, FileUp, RotateCcw, CircleAlert, Star,
} from 'lucide-react';

// ─── STATUS CONFIG (all colors via CSS vars) ──────────────────────────────────
const DOC_STATUS = {
  PENDING: {
    label:      'Awaiting Upload',
    badgeStyle: { background: 'var(--amber-bg)',  color: 'var(--amber)',  border: '1px solid var(--amber-border)' },
    icon:       FileClock,
    iconStyle:  { background: 'var(--amber-bg)',  color: 'var(--amber)'  },
    sectionStyle:{ background: 'var(--amber-bg)' },
    borderStyle: { border: '1px solid var(--amber-border)' },
    barStyle:   { background: 'var(--amber)'  },
  },
  UPLOADED: {
    label:      'Under Review',
    badgeStyle: { background: 'var(--blue-bg)',   color: 'var(--blue)',   border: '1px solid var(--blue-border)'  },
    icon:       FileUp,
    iconStyle:  { background: 'var(--blue-bg)',   color: 'var(--blue)'   },
    sectionStyle:{ background: 'var(--blue-bg)'  },
    borderStyle: { border: '1px solid var(--blue-border)'  },
    barStyle:   { background: 'var(--blue)'    },
  },
  VERIFIED: {
    label:      'Verified ✓',
    badgeStyle: { background: 'var(--green-bg)',  color: 'var(--green)',  border: '1px solid var(--green-border)' },
    icon:       FileCheck,
    iconStyle:  { background: 'var(--green-bg)',  color: 'var(--green)'  },
    sectionStyle:{ background: 'var(--green-bg)' },
    borderStyle: { border: '1px solid var(--green-border)' },
    barStyle:   { background: 'var(--green)'   },
  },
  REJECTED: {
    label:      'Rejected',
    badgeStyle: { background: 'var(--red-bg)',    color: 'var(--red)',    border: '1px solid var(--red-border)'   },
    icon:       FileX,
    iconStyle:  { background: 'var(--red-bg)',    color: 'var(--red)'    },
    sectionStyle:{ background: 'var(--red-bg)'   },
    borderStyle: { border: '1px solid var(--red-border)'   },
    barStyle:   { background: 'var(--red)'     },
  },
};

const SVC_STATUS = {
  NOT_STARTED: { dotColor: 'var(--text-3)',   textColor: 'var(--text-2)',  bgStyle: { background:'var(--surface-3)' },           label: 'Not Started', Icon: Clock        },
  IN_PROGRESS: { dotColor: 'var(--primary)',  textColor: 'var(--primary)', bgStyle: { background:'var(--primary-light)' },       label: 'In Progress', Icon: Activity      },
  COMPLETED:   { dotColor: 'var(--green)',    textColor: 'var(--green)',   bgStyle: { background:'var(--green-bg)' },             label: 'Completed',   Icon: CheckCircle   },
  CANCELLED:   { dotColor: 'var(--red)',      textColor: 'var(--red)',     bgStyle: { background:'var(--red-bg)' },               label: 'Cancelled',   Icon: X             },
  ON_HOLD:     { dotColor: 'var(--amber)',    textColor: 'var(--amber)',   bgStyle: { background:'var(--amber-bg)' },             label: 'On Hold',     Icon: AlertTriangle },
};

const STEP_STATUS = {
  COMPLETED:  { ringStyle: { background:'var(--green)',   boxShadow:'0 0 0 3px var(--green-border)'   }, connColor: 'var(--green-border)',  badgeStyle:{ background:'var(--green-bg)',  color:'var(--green)',  border:'1px solid var(--green-border)'  }, label:'Done'         },
  PROCESSING: { ringStyle: { background:'var(--primary)', boxShadow:'0 0 0 3px var(--primary-muted)'  }, connColor: 'var(--border)',        badgeStyle:{ background:'var(--primary-light)',color:'var(--primary)',border:'1px solid var(--primary-border)'}, label:'In Progress'  },
  IN_PROGRESS:{ ringStyle: { background:'var(--primary)', boxShadow:'0 0 0 3px var(--primary-muted)'  }, connColor: 'var(--border)',        badgeStyle:{ background:'var(--primary-light)',color:'var(--primary)',border:'1px solid var(--primary-border)'}, label:'In Progress'  },
  ERROR:      { ringStyle: { background:'var(--red)',     boxShadow:'0 0 0 3px var(--red-border)'     }, connColor: 'var(--border)',        badgeStyle:{ background:'var(--red-bg)',    color:'var(--red)',    border:'1px solid var(--red-border)'    }, label:'Action Needed'},
  PENDING:    { ringStyle: { background:'var(--surface-3)',border:'2px solid var(--border-2)'          }, connColor: 'var(--surface-3)',     badgeStyle:{ background:'var(--surface-3)', color:'var(--text-3)', border:'1px solid var(--border)'        }, label:'Pending'      },
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const fmtDate  = (d, full) => !d ? '—' : new Date(d).toLocaleDateString('en-IN', full
  ? { weekday:'short', day:'numeric', month:'short', year:'numeric' }
  : { day:'numeric', month:'short', year:'numeric' });
const fmtMoney = v => `₹${parseInt(v || 0).toLocaleString('en-IN')}`;
const getFileExt = url => url?.split('.').pop()?.toLowerCase() || '';

const FileIcon = ({ url }) => {
  const ext = getFileExt(url);
  if (['jpg','jpeg','png','gif','webp','svg'].includes(ext)) return <Image size={13} style={{ color:'var(--red)' }} />;
  if (ext === 'pdf') return <FileText size={13} style={{ color:'var(--red)' }} />;
  if (['doc','docx'].includes(ext)) return <FileText size={13} style={{ color:'var(--primary)' }} />;
  if (['xls','xlsx'].includes(ext)) return <FileSpreadsheet size={13} style={{ color:'var(--green)' }} />;
  return <File size={13} style={{ color:'var(--text-3)' }} />;
};

// ─── ATOMS ────────────────────────────────────────────────────────────────────
const SvcBadge = ({ status }) => {
  const c = SVC_STATUS[status] || SVC_STATUS.NOT_STARTED;
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'3px 10px',
      borderRadius:'var(--r-full)', fontSize:'0.6875rem', fontWeight:600,
      ...c.bgStyle, color: c.textColor, fontFamily:'var(--font-body)' }}>
      <span style={{ width:6, height:6, borderRadius:'50%', background:c.dotColor, flexShrink:0 }} />
      {c.label}
    </span>
  );
};

const TypeTag = ({ type }) => type === 'RECURRING'
  ? <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'2px 8px',
      borderRadius:'var(--r-full)', fontSize:'0.6875rem', fontWeight:700,
      background:'var(--teal-bg)', color:'var(--teal)', border:'1px solid rgba(13,148,136,0.2)',
      fontFamily:'var(--font-body)' }}>
      <RefreshCw size={9}/> Subscription
    </span>
  : <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'2px 8px',
      borderRadius:'var(--r-full)', fontSize:'0.6875rem', fontWeight:700,
      background:'var(--violet-bg)', color:'var(--violet)', border:'1px solid var(--violet-border)',
      fontFamily:'var(--font-body)' }}>
      <Zap size={9}/> One-Time
    </span>;

const SectionLabel = ({ icon: Icon, label, count, style: extraStyle }) => (
  <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 16px',
    borderBottom:'1px solid var(--border)', background:'var(--surface-2)', ...extraStyle }}>
    {Icon && <Icon size={13} style={{ color:'var(--text-3)' }} />}
    <span style={{ fontSize:'0.6875rem', fontWeight:700, color:'var(--text-3)', textTransform:'uppercase', letterSpacing:'0.08em' }}>{label}</span>
    {count !== undefined && <span style={{ marginLeft:'auto', fontSize:'0.6875rem', fontWeight:700, color:'var(--text-3)' }}>{count}</span>}
  </div>
);

// ─── DOCUMENT UPLOAD MODAL ────────────────────────────────────────────────────
const DocUploadModal = ({ doc, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err,  setErr]  = useState('');
  const isText = doc.inputType === 'TEXT';

  const submit = async () => {
    if (!isText && !file) { setErr('Please select a file'); return; }
    if (isText && !text.trim()) { setErr('Please enter a response'); return; }
    setBusy(true); setErr('');
    try {
      let r;
      if (!isText) {
        const fd = new FormData();
        fd.append('file', file);
        r = await axiosInstance.put(`/user/upload-document/${doc.documentId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        r = await axiosInstance.put(`/user/upload-document/${doc.documentId}`, { fileUrl: null, textValue: text.trim() });
      }
      if (r.data.success) { onSuccess(); onClose(); } else setErr(r.data.message || 'Upload failed');
    } catch (e) { setErr(e.response?.data?.message || 'Upload failed. Please try again.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="modal-wrap" style={{ zIndex: 90 }} onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'18px 18px 0' }}>
          <div style={{ width:40, height:40, borderRadius:'var(--r-md)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
            background: isText ? 'var(--teal-bg)' : 'var(--violet-bg)',
            color:      isText ? 'var(--teal)'   : 'var(--violet)' }}>
            {isText ? <Type size={18}/> : <Paperclip size={18}/>}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <h3 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.9375rem', color:'var(--text-1)' }}>{doc.documentType}</h3>
            <p style={{ fontSize:'0.75rem', color:'var(--text-3)', marginTop:2 }}>{isText ? 'Type your response below' : 'Select a file to upload'}</p>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding:6, flexShrink:0 }}><X size={16}/></button>
        </div>

        {/* Rejection reason */}
        {doc.status === 'REJECTED' && doc.staffRemark && (
          <div style={{ margin:'12px 18px 0', padding:14, background:'var(--red-bg)', border:'1px solid var(--red-border)', borderRadius:'var(--r-md)' }}>
            <p style={{ fontSize:'0.6875rem', fontWeight:700, color:'var(--red)', display:'flex', alignItems:'center', gap:5, marginBottom:4 }}>
              <CircleAlert size={11}/> Why it was rejected
            </p>
            <p style={{ fontSize:'0.75rem', color:'var(--red)', lineHeight:1.6 }}>"{doc.staffRemark}"</p>
          </div>
        )}

        <div style={{ padding:18, display:'flex', flexDirection:'column', gap:14 }}>
          {!isText ? (
            <label style={{ cursor:'pointer', display:'block' }}>
              <input type="file" style={{ display:'none' }} onChange={e => setFile(e.target.files?.[0])} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" />
              <div style={{
                display:'flex', flexDirection:'column', alignItems:'center', gap:8, padding:'28px 16px',
                border: `2px dashed ${file ? 'var(--green-border)' : 'var(--border-2)'}`,
                borderRadius:'var(--r-md)', background: file ? 'var(--green-bg)' : 'var(--surface-2)',
                transition:'all 0.15s',
              }}>
                {file
                  ? <><FileCheck size={28} style={{ color:'var(--green)' }}/><p style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--green)' }}>{file.name}</p><p style={{ fontSize:'0.75rem', color:'var(--text-3)' }}>{(file.size/1024).toFixed(1)} KB · Click to change</p></>
                  : <><Upload size={28} style={{ color:'var(--border-2)' }}/><p style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--text-2)' }}>Tap to browse files</p><p style={{ fontSize:'0.75rem', color:'var(--text-3)' }}>PDF, JPG, PNG, DOC, XLS</p></>
                }
              </div>
            </label>
          ) : (
            <div className="field">
              <label className="label">Your Response</label>
              <textarea rows={5} value={text} onChange={e => setText(e.target.value)}
                placeholder="Type your answer here…" className="input" style={{ resize:'none' }} />
              <p style={{ fontSize:'0.6875rem', color:'var(--text-3)', textAlign:'right' }}>{text.length} chars</p>
            </div>
          )}

          {err && (
            <div className="alert alert-red" style={{ fontSize:'0.8125rem' }}>
              <AlertCircleIcon size={13} style={{ flexShrink:0, marginTop:1 }}/> {err}
            </div>
          )}

          <div style={{ display:'flex', gap:10 }}>
            <button
              onClick={submit} disabled={busy}
              className={`btn ${doc.status === 'REJECTED' ? 'btn-danger' : 'btn-primary'}`}
              style={{ flex:1 }}
            >
              {busy ? <><RefreshCw size={13} className="animate-spin"/> Submitting…</> : <><Upload size={13}/> Submit</>}
            </button>
            <button onClick={onClose} className="btn btn-secondary">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── DOCUMENT CARD ────────────────────────────────────────────────────────────
const DocCard = ({ doc, onUpload }) => {
  const cfg  = DOC_STATUS[doc.status] || DOC_STATUS.PENDING;
  const DIcon = cfg.icon;
  const canAct    = doc.status === 'PENDING' || doc.status === 'REJECTED';
  const isRejected = doc.status === 'REJECTED';

  return (
    <div style={{ borderRadius:'var(--r-md)', overflow:'hidden', ...cfg.borderStyle }}>
      {/* Name + status */}
      <div style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'12px 14px', ...cfg.sectionStyle }}>
        <div style={{ width:32, height:32, borderRadius:'var(--r-sm)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, marginTop:2, ...cfg.iconStyle }}>
          <DIcon size={14}/>
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8 }}>
            <div style={{ flex:1, minWidth:0 }}>
              <p style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--text-1)' }}>{doc.documentType}</p>
              <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:4, flexWrap:'wrap' }}>
                <span style={{ display:'inline-flex', alignItems:'center', gap:3, fontSize:'0.6875rem', fontWeight:700, padding:'2px 6px', borderRadius:'var(--r-full)',
                  background: doc.inputType === 'FILE' ? 'var(--violet-bg)' : 'var(--teal-bg)',
                  color:      doc.inputType === 'FILE' ? 'var(--violet)'   : 'var(--teal)' }}>
                  {doc.inputType === 'FILE' ? <Paperclip size={8}/> : <Type size={8}/>} {doc.inputType}
                </span>
                {doc.version > 0 && <span style={{ fontSize:'0.6875rem', padding:'2px 6px', background:'rgba(255,255,255,0.8)', border:'1px solid var(--border)', borderRadius:'var(--r-full)', color:'var(--text-3)' }}>v{doc.version}</span>}
              </div>
              {doc.remark && <p style={{ fontSize:'0.6875rem', color:'var(--text-3)', marginTop:4, fontStyle:'italic' }}>"{doc.remark}"</p>}
            </div>
            <span style={{ fontSize:'0.6875rem', fontWeight:700, padding:'3px 8px', borderRadius:'var(--r-full)', flexShrink:0, ...cfg.badgeStyle }}>{cfg.label}</span>
          </div>
        </div>
      </div>

      {/* Rejection reason */}
      {isRejected && doc.staffRemark && (
        <div style={{ padding:'10px 14px', background:'var(--red-bg)', borderTop:'1px solid var(--red-border)' }}>
          <p style={{ fontSize:'0.6875rem', fontWeight:700, color:'var(--red)', display:'flex', alignItems:'center', gap:4, marginBottom:3 }}>
            <CircleAlert size={11}/> Rejected because:
          </p>
          <p style={{ fontSize:'0.75rem', color:'var(--red)', lineHeight:1.6 }}>"{doc.staffRemark}"</p>
        </div>
      )}

      {/* Submitted content */}
      {(doc.fileUrl || doc.textValue) && (
        <div style={{ padding:'10px 14px', background:'var(--surface)', borderTop:'1px solid var(--border)' }}>
          {doc.fileUrl ? (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:8 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, minWidth:0 }}>
                <FileIcon url={doc.fileUrl}/>
                <span style={{ fontSize:'0.75rem', color:'var(--text-2)', fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                  {decodeURIComponent(doc.fileUrl.split('/').pop())}
                </span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:4, flexShrink:0 }}>
                <button className="btn btn-ghost" onClick={() => window.open(doc.fileUrl, '_blank')} style={{ padding:6 }} title="View"><EyeIcon size={13}/></button>
                <button className="btn btn-ghost" style={{ padding:6 }} title="Download"><Download size={13}/></button>
              </div>
            </div>
          ) : (
            <div>
              <p style={{ fontSize:'0.6875rem', fontWeight:700, color:'var(--text-3)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:4 }}>Submitted response</p>
              <p style={{ fontSize:'0.875rem', color:'var(--text-1)', lineHeight:1.6 }}>{doc.textValue}</p>
            </div>
          )}
        </div>
      )}

      {/* Upload action */}
      {canAct && (
        <div style={{ padding:'10px 14px', background:'var(--surface)', borderTop:'1px solid var(--border)' }}>
          <button
            onClick={() => onUpload(doc)}
            className={`btn ${isRejected ? 'btn-danger' : 'btn-primary'} btn-sm btn-block`}
          >
            <Upload size={11}/>{isRejected ? '↑ Re-upload (fix rejection)' : '↑ Upload Now'}
          </button>
        </div>
      )}
    </div>
  );
};

// ─── STEP ITEM ────────────────────────────────────────────────────────────────
const StepItem = ({ step, isLast, onUpload }) => {
  const [docsOpen, setDocsOpen] = useState(
    step.status === 'ERROR' || (step.serviceDocument || []).some(d => d.status === 'PENDING' || d.status === 'REJECTED')
  );
  const cfg       = STEP_STATUS[step.status] || STEP_STATUS.PENDING;
  const docs      = step.serviceDocument || [];
  const needsDocs = docs.filter(d => d.status === 'PENDING' || d.status === 'REJECTED').length;
  const isDone    = step.status === 'COMPLETED';
  const isError   = step.status === 'ERROR';
  const isActive  = step.status === 'PROCESSING' || step.status === 'IN_PROGRESS';

  return (
    <div style={{ display:'flex', gap:12 }}>
      {/* Timeline column */}
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', flexShrink:0, width:28 }}>
        <div style={{ width:28, height:28, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, ...cfg.ringStyle }}>
          {isDone  && <Check size={12} style={{ color:'white' }}/>}
          {isError && <X size={12} style={{ color:'white' }}/>}
          {isActive && <div style={{ width:8, height:8, background:'white', borderRadius:'50%' }} className="animate-pulse"/>}
          {!isDone && !isError && !isActive && <span style={{ fontSize:'0.6875rem', fontWeight:700, color:'var(--text-3)' }}>{step.order}</span>}
        </div>
        {!isLast && <div style={{ width:1, flex:1, marginTop:6, minHeight:16, background:cfg.connColor }}/>}
      </div>

      {/* Content */}
      <div style={{ flex:1, paddingBottom:16, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8, marginBottom:4 }}>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
              <p style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--text-1)' }}>{step.title}</p>
              {needsDocs > 0 && (
                <span style={{ display:'flex', alignItems:'center', gap:3, fontSize:'0.6875rem', fontWeight:700, padding:'2px 6px', background:'var(--amber-bg)', color:'var(--amber)', borderRadius:'var(--r-full)' }}>
                  <Bell size={8}/> {needsDocs}
                </span>
              )}
            </div>
            <p style={{ fontSize:'0.75rem', color:'var(--text-3)', marginTop:2, lineHeight:1.5 }}>{step.description}</p>
          </div>
          <span style={{ fontSize:'0.6875rem', fontWeight:700, padding:'3px 8px', borderRadius:'var(--r-full)', flexShrink:0, ...cfg.badgeStyle }}>{cfg.label}</span>
        </div>

        {/* Error remark */}
        {isError && step.remarks && (
          <div className="alert alert-red" style={{ marginBottom:8, fontSize:'0.8125rem' }}>
            <CircleAlert size={13} style={{ flexShrink:0, marginTop:2 }}/>
            <div>
              <p style={{ fontWeight:700, marginBottom:2 }}>Our team flagged this:</p>
              <p style={{ lineHeight:1.5 }}>"{step.remarks}"</p>
            </div>
          </div>
        )}

        {/* Documents */}
        {docs.length > 0 && (
          <div style={{ marginTop:8 }}>
            <button
              onClick={() => setDocsOpen(v => !v)}
              style={{ display:'flex', alignItems:'center', gap:6, fontSize:'0.75rem', fontWeight:600, color:'var(--primary)', background:'none', border:'none', cursor:'pointer', padding:0 }}
            >
              <FileText size={11}/>
              {docs.length} document{docs.length > 1 ? 's' : ''}
              {needsDocs > 0 && !docsOpen && (
                <span style={{ padding:'2px 6px', background:'var(--amber-bg)', color:'var(--amber)', borderRadius:'var(--r-full)', fontSize:'0.6875rem', fontWeight:700 }}>
                  {needsDocs} need action
                </span>
              )}
              {docsOpen ? <ChevronUp size={11}/> : <ChevronDown size={11}/>}
            </button>
            {docsOpen && (
              <div style={{ marginTop:8, display:'flex', flexDirection:'column', gap:8 }}>
                {docs.map(d => <DocCard key={d.documentId} doc={d} onUpload={onUpload}/>)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── PERIOD ACCORDION ─────────────────────────────────────────────────────────
const PeriodRow = ({ period, isFirst, onUpload }) => {
  const [open, setOpen] = useState(isFirst && !period.isLocked);
  const pct   = period.completionPercent || 0;
  const done  = period.status === 'COMPLETED';
  const busy  = period.status === 'PROCESSING';
  const steps = [...(period.periodStep || [])].sort((a, b) => a.order - b.order);
  const periodDocs = period.serviceDocument || [];
  const needAction = periodDocs.filter(d => d.status === 'PENDING' || d.status === 'REJECTED').length
    + steps.reduce((n, s) => n + (s.serviceDocument || []).filter(d => d.status === 'PENDING' || d.status === 'REJECTED').length, 0);
  const hasError = steps.some(s => s.status === 'ERROR');

  const headerBg = period.isLocked ? 'var(--surface-2)'
    : done ? 'var(--green-bg)' : busy ? 'var(--primary-light)' : hasError ? 'var(--red-bg)' : 'var(--surface-2)';
  const headerBorder = period.isLocked ? 'var(--border)'
    : done ? 'var(--green-border)' : busy ? 'var(--primary-border)' : hasError ? 'var(--red-border)' : 'var(--border)';

  return (
    <div style={{ borderRadius:'var(--r-md)', border:`1px solid ${headerBorder}`, overflow:'hidden', opacity: period.isLocked ? 0.6 : 1 }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{ width:'100%', display:'flex', alignItems:'center', gap:12, padding:'12px 16px', background:headerBg, border:'none', cursor:'pointer', textAlign:'left' }}
      >
        {/* Icon */}
        <div style={{ width:32, height:32, borderRadius:'var(--r-sm)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
          background: period.isLocked ? 'var(--surface-3)' : done ? 'var(--green-bg)' : busy ? 'var(--primary-light)' : hasError ? 'var(--red-bg)' : 'var(--surface-3)',
          color:      period.isLocked ? 'var(--text-3)'    : done ? 'var(--green)'    : busy ? 'var(--primary)'      : hasError ? 'var(--red)'    : 'var(--primary)',
        }}>
          {period.isLocked ? <Lock size={13}/> : done ? <CheckCircle2 size={13}/> : hasError ? <CircleAlert size={13}/> : <Calendar size={13}/>}
        </div>

        {/* Label */}
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
            <span style={{ fontWeight:700, fontSize:'0.875rem', color:'var(--text-1)' }}>{period.periodLabel}</span>
            {period.isLocked && <span style={{ fontSize:'0.6875rem', background:'var(--surface-3)', color:'var(--text-3)', padding:'2px 6px', borderRadius:'var(--r-full)' }}>Locked</span>}
            {hasError && !period.isLocked && <span style={{ fontSize:'0.6875rem', background:'var(--red-bg)', color:'var(--red)', fontWeight:700, padding:'2px 6px', borderRadius:'var(--r-full)' }}>Needs action</span>}
            {needAction > 0 && <span style={{ fontSize:'0.6875rem', background:'var(--amber-bg)', color:'var(--amber)', fontWeight:700, padding:'2px 6px', borderRadius:'var(--r-full)', display:'flex', alignItems:'center', gap:3 }}><Bell size={8}/>{needAction} doc{needAction>1?'s':''}</span>}
          </div>
          {(period.startDate || period.endDate) && (
            <p style={{ fontSize:'0.6875rem', color:'var(--text-3)', marginTop:2 }}>{fmtDate(period.startDate)} – {fmtDate(period.endDate)}</p>
          )}
        </div>

        {/* Progress */}
        <div style={{ flexShrink:0, display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ textAlign:'right' }}>
            <p style={{ fontSize:'0.75rem', fontWeight:700, color:'var(--text-1)' }}>{pct}%</p>
            <div className="progress-track" style={{ width:56, marginTop:4 }}>
              <div className={`progress-fill ${done ? 'progress-fill-green' : 'progress-fill-blue'}`} style={{ width:`${pct}%` }}/>
            </div>
          </div>
          {open ? <ChevronUp size={14} style={{ color:'var(--text-3)' }}/> : <ChevronDown size={14} style={{ color:'var(--text-3)' }}/>}
        </div>
      </button>

      {open && (
        <div style={{ background:'var(--surface)', borderTop:'1px solid var(--border)', padding:16 }}>
          {period.isLocked ? (
            <div style={{ display:'flex', alignItems:'center', gap:12, padding:16, background:'var(--surface-2)', borderRadius:'var(--r-md)', border:'1px dashed var(--border-2)' }}>
              <Lock size={16} style={{ color:'var(--border-2)', flexShrink:0 }}/>
              <div>
                <p style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--text-3)' }}>Period not yet unlocked</p>
                <p style={{ fontSize:'0.75rem', color:'var(--text-3)', marginTop:2 }}>Our team will activate this period when it's time.</p>
              </div>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {periodDocs.length > 0 && (
                <div>
                  <p className="section-label" style={{ marginBottom:8 }}>Documents for this period</p>
                  <div style={{ display:'flex', flexDirection:'column', gap:8 }}>{periodDocs.map(d => <DocCard key={d.documentId} doc={d} onUpload={onUpload}/>)}</div>
                </div>
              )}
              {steps.length > 0 && (
                <div>
                  {periodDocs.length > 0 && <p className="section-label" style={{ marginBottom:12 }}>Steps</p>}
                  {steps.map((s, i) => <StepItem key={s.periodStepId} step={s} isLast={i===steps.length-1} onUpload={onUpload}/>)}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── TRACKING BODY ────────────────────────────────────────────────────────────
const TrackingBody = ({ app, onUpload }) => {
  if (!app) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'48px 24px', textAlign:'center' }}>
      <ClipboardList size={28} style={{ color:'var(--border-2)', marginBottom:10 }}/>
      <p style={{ fontWeight:600, color:'var(--text-2)', fontSize:'0.9375rem' }}>No application yet</p>
      <p style={{ fontSize:'0.8125rem', color:'var(--text-3)', marginTop:4 }}>Tracking will appear once our team assigns your case.</p>
    </div>
  );

  const steps   = [...(app.applicationTrackStep || [])].sort((a, b) => a.order - b.order);
  const periods = [...(app.servicePeriod || [])].sort((a, b) => new Date(a.startDate||0) - new Date(b.startDate||0));

  const allDocs = [];
  steps.forEach(s => (s.serviceDocument||[]).forEach(d => allDocs.push(d)));
  periods.forEach(p => {
    (p.serviceDocument||[]).forEach(d => allDocs.push(d));
    (p.periodStep||[]).forEach(s => (s.serviceDocument||[]).forEach(d => allDocs.push(d)));
  });
  const byStatus = { PENDING:0, UPLOADED:0, VERIFIED:0, REJECTED:0 };
  allDocs.forEach(d => { byStatus[d.status] = (byStatus[d.status]||0)+1; });
  const needAction = byStatus.PENDING + byStatus.REJECTED;

  const stepsDone   = steps.filter(s => s.status === 'COMPLETED').length;
  const periodsDone = periods.filter(p => p.status === 'COMPLETED').length;
  const pct = periods.length
    ? Math.round((periodsDone / periods.length) * 100)
    : steps.length ? Math.round((stepsDone / steps.length) * 100) : 0;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20, padding:20 }}>
      {/* Admin note */}
      {app.adminNote && (
        <div className="alert alert-blue">
          <MessageCircle size={14} style={{ flexShrink:0 }}/>
          <div>
            <p style={{ fontSize:'0.6875rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:4 }}>Note from our team</p>
            <p style={{ fontSize:'0.875rem', lineHeight:1.6 }}>{app.adminNote}</p>
          </div>
        </div>
      )}

      {/* Progress */}
      <div style={{ background:'var(--surface-2)', border:'1px solid var(--border)', borderRadius:'var(--r-md)', padding:16 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
          <span style={{ fontSize:'0.875rem', fontWeight:700, color:'var(--text-1)' }}>Overall Progress</span>
          <span style={{ fontSize:'0.875rem', fontWeight:800, color:'var(--primary)', fontFamily:'var(--font-display)' }}>{pct}%</span>
        </div>
        <div className="progress-track" style={{ height:8 }}>
          <div className={`progress-fill ${pct===100?'progress-fill-green':'progress-fill-blue'}`} style={{ width:`${pct}%` }}/>
        </div>
        <p style={{ fontSize:'0.75rem', color:'var(--text-3)', marginTop:8 }}>
          {periods.length
            ? `${periodsDone} of ${periods.length} periods completed`
            : `${stepsDone} of ${steps.length} steps completed`}
        </p>
      </div>

      {/* Documents summary */}
      {allDocs.length > 0 && (
        <div className="card" style={{ overflow:'hidden' }}>
          <SectionLabel icon={FileText} label="Documents" count={`${allDocs.length} total`}/>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', borderBottom:'1px solid var(--border)' }}>
            {[
              { key:'PENDING',  label:'Pending',   color:'var(--amber)'   },
              { key:'UPLOADED', label:'In Review',  color:'var(--blue)'    },
              { key:'VERIFIED', label:'Verified',   color:'var(--green)'   },
              { key:'REJECTED', label:'Rejected',   color:'var(--red)'     },
            ].map(({ key, label, color }) => (
              <div key={key} style={{ padding:'12px 8px', textAlign:'center', borderRight:'1px solid var(--border)' }}>
                <p style={{ fontSize:'1.375rem', fontWeight:800, color, fontFamily:'var(--font-display)' }}>{byStatus[key]||0}</p>
                <p style={{ fontSize:'0.6875rem', color:'var(--text-3)', marginTop:2 }}>{label}</p>
              </div>
            ))}
          </div>
          {needAction > 0 && (
            <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 16px', background:'var(--amber-bg)', fontSize:'0.8125rem', color:'var(--amber)', fontWeight:600 }}>
              <Bell size={13}/> {needAction} document{needAction>1?'s':''} waiting for your action
            </div>
          )}
        </div>
      )}

      {/* Application steps */}
      {steps.length > 0 && (
        <div>
          <p className="section-label" style={{ marginBottom:12 }}>Application Steps</p>
          {steps.map((s, i) => <StepItem key={s.applicationTrackStepId} step={s} isLast={i===steps.length-1} onUpload={onUpload}/>)}
        </div>
      )}

      {/* Periods */}
      {periods.length > 0 && (
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
            <p className="section-label">Monthly Periods</p>
            <span style={{ fontSize:'0.6875rem', fontWeight:700, background:'var(--violet-bg)', color:'var(--violet)', padding:'2px 8px', borderRadius:'var(--r-full)' }}>{periods.length} months</span>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {periods.map((p, i) => <PeriodRow key={p.servicePeriodId} period={p} isFirst={i===0} onUpload={onUpload}/>)}
          </div>
        </div>
      )}

      {/* Form data */}
      {app.formData && Object.keys(app.formData).length > 0 && (
        <div className="card" style={{ overflow:'hidden' }}>
          <SectionLabel icon={ClipboardList} label="Submitted Information"/>
          <div>
            {Object.entries(app.formData).map(([k, v]) => (
              <div key={k} style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'10px 16px', borderBottom:'1px solid var(--border)' }}>
                <span style={{ fontSize:'0.75rem', color:'var(--text-3)', fontWeight:500, width:112, flexShrink:0, textTransform:'capitalize', paddingTop:2 }}>{k.replace(/_/g,' ')}</span>
                <span style={{ fontSize:'0.875rem', color:'var(--text-1)', fontWeight:600, flex:1 }}>{String(v)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── SERVICE DETAIL DRAWER ────────────────────────────────────────────────────
const DRAWER_TABS = [
  { id: 'tracking', label: 'Tracking', Icon: Activity    },
  { id: 'payment',  label: 'Payment',  Icon: IndianRupee },
];

const ServiceDetailDrawer = ({ service, onClose }) => {
  const [tab,       setTab]       = useState('tracking');
  const [uploadDoc, setUploadDoc] = useState(null);
  if (!service) return null;

  const svc    = service.service;
  const app    = service.application;
  const isRec  = svc.serviceType === 'RECURRING';
  const periods = app?.servicePeriod || [];

  const allDocs = [];
  app?.applicationTrackStep?.forEach(s => (s.serviceDocument||[]).forEach(d => allDocs.push(d)));
  app?.servicePeriod?.forEach(p => {
    (p.serviceDocument||[]).forEach(d => allDocs.push(d));
    (p.periodStep||[]).forEach(s => (s.serviceDocument||[]).forEach(d => allDocs.push(d)));
  });
  const needAction  = allDocs.filter(d => d.status === 'PENDING' || d.status === 'REJECTED').length;
  const hasErrors   = app?.applicationTrackStep?.some(s => s.status === 'ERROR')
    || app?.servicePeriod?.some(p => p.periodStep?.some(s => s.status === 'ERROR'));
  const totalAlerts = needAction + (hasErrors ? 1 : 0);

  const saving = parseFloat(svc.individualPrice || 0) - parseFloat(svc.offerPrice || 0);
  const gstAmt = parseFloat(svc.isGstApplicable === 'true' ? (parseFloat(svc.offerPrice||0) * parseFloat(svc.gstPercentage||0)) / 100 : 0);

  return (
    <>
      {uploadDoc && <DocUploadModal doc={uploadDoc} onClose={() => setUploadDoc(null)} onSuccess={() => window.location.reload()}/>}

      <div className="drawer" style={{ width:'100%', maxWidth:560 }}>
        {/* Top bar */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 20px', borderBottom:'1px solid var(--border)', flexShrink:0 }}>
          <button
            onClick={onClose}
            style={{ display:'flex', alignItems:'center', gap:6, fontSize:'0.875rem', color:'var(--text-2)', fontWeight:600, background:'none', border:'none', cursor:'pointer' }}
          >
            <ChevronLeft size={16}/> Back
          </button>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            {totalAlerts > 0 && (
              <span style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 10px', background:'var(--amber-bg)', color:'var(--amber)', fontSize:'0.75rem', fontWeight:700, borderRadius:'var(--r-full)', border:'1px solid var(--amber-border)' }}>
                <Bell size={11}/> {totalAlerts} action{totalAlerts>1?'s':''} needed
              </span>
            )}
            <button className="btn btn-primary btn-sm"><Phone size={13}/> Call Expert</button>
          </div>
        </div>

        {/* Hero */}
        <div style={{ position:'relative', width:'100%', background:'var(--surface-3)', flexShrink:0, overflow:'hidden' }}>
          <img
            src={svc.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(svc.name||'S')}&background=1A2E6B&color=fff&size=600`}
            alt={svc.name} style={{ width:'100%', objectFit:'cover', display:'block' }}
          />
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(12,14,26,0.85) 0%, rgba(12,14,26,0.2) 60%, transparent 100%)' }}/>
          <div style={{ position:'absolute', bottom:0, left:0, right:0, padding:'24px 20px 16px' }}>
            <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:12 }}>
              <div style={{ flex:1, minWidth:0 }}>
                <h2 style={{ fontFamily:'var(--font-display)', fontSize:'1.25rem', fontWeight:800, color:'white', lineHeight:1.25 }}>{svc.name}</h2>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:6, flexWrap:'wrap' }}>
                  <SvcBadge status={service.status}/>
                  <TypeTag type={svc.serviceType}/>
                </div>
              </div>
              <div style={{ textAlign:'right', flexShrink:0 }}>
                <p style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:800, color:'white' }}>{fmtMoney(svc.finalIndividualPrice)}</p>
                <p style={{ fontSize:'0.6875rem', color:'rgba(255,255,255,0.5)', marginTop:2 }}>{fmtDate(service.createdAt)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Alert strip */}
        {totalAlerts > 0 && (
          <div style={{ flexShrink:0, display:'flex', alignItems:'flex-start', gap:10, padding:'12px 20px', background:'var(--amber-bg)', borderBottom:'1px solid var(--amber-border)' }}>
            <CircleAlert size={15} style={{ color:'var(--amber)', flexShrink:0, marginTop:2 }}/>
            <div>
              <p style={{ fontSize:'0.8125rem', fontWeight:700, color:'var(--amber)' }}>Action required from you</p>
              <p style={{ fontSize:'0.75rem', color:'var(--amber)', marginTop:2, lineHeight:1.5, opacity:0.8 }}>
                {needAction > 0 && `${needAction} document${needAction>1?'s':''} need to be uploaded`}
                {needAction > 0 && hasErrors && ' · '}
                {hasErrors && 'One or more steps have been flagged by our team'}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display:'flex', flexShrink:0, borderBottom:'1px solid var(--border)', background:'var(--surface)' }}>
          {DRAWER_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'12px 16px',
                fontSize:'0.875rem', fontWeight:600, background:'none', border:'none', borderBottom:`2px solid ${tab===id?'var(--text-1)':'transparent'}`,
                color: tab===id ? 'var(--text-1)' : 'var(--text-3)', cursor:'pointer', transition:'all 0.15s', fontFamily:'var(--font-body)',
              }}
            >
              <Icon size={13}/> {label}
              {id==='tracking' && totalAlerts>0 && (
                <span style={{ width:16, height:16, background:'var(--amber)', color:'white', fontSize:'0.5625rem', fontWeight:800, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center' }}>{totalAlerts}</span>
              )}
            </button>
          ))}
        </div>

        {/* Scrollable content */}
        <div className="thin-scrollbar" style={{ flex:1, overflowY:'auto' }}>

          {/* Tracking tab */}
          {tab === 'tracking' && (
            <>
              {isRec && periods.length > 0 && (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', borderBottom:'1px solid var(--violet-border)', background:'var(--violet-bg)' }}>
                  {[
                    { label:'Total Months', val:periods.length,                                    color:'var(--violet)'  },
                    { label:'Completed',    val:periods.filter(p=>p.status==='COMPLETED').length,  color:'var(--green)'   },
                    { label:'Unlocked',     val:periods.filter(p=>!p.isLocked).length,             color:'var(--primary)' },
                  ].map(({ label, val, color }) => (
                    <div key={label} style={{ padding:'12px 8px', textAlign:'center', borderRight:'1px solid var(--violet-border)' }}>
                      <p style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:800, color }}>{val}</p>
                      <p style={{ fontSize:'0.6875rem', color:'var(--text-3)', marginTop:2 }}>{label}</p>
                    </div>
                  ))}
                </div>
              )}
              <TrackingBody app={app} onUpload={setUploadDoc}/>
            </>
          )}

          {/* Payment tab */}
          {tab === 'payment' && (
            <div style={{ padding:20, display:'flex', flexDirection:'column', gap:16 }}>
              {/* Service summary */}
              <div className="card" style={{ overflow:'hidden' }}>
                <SectionLabel icon={Briefcase} label="Service Summary"/>
                <div>
                  {[
                    { label:'Service',      val: svc.name },
                    { label:'Type',         val: svc.serviceType==='RECURRING' ? `Subscription · ${svc.frequency?.charAt(0)+svc.frequency?.slice(1).toLowerCase()||''}` : 'One-Time' },
                    svc.duration && { label:'Duration', val:`${svc.duration} ${svc.durationUnit?.toLowerCase()}` },
                    { label:'Purchased On', val: fmtDate(service.createdAt, true) },
                    { label:'Service ID',   val: `#${service.myServiceId.slice(-10).toUpperCase()}` },
                    { label:'Status',       val: <SvcBadge status={service.status}/> },
                  ].filter(Boolean).map(({ label, val }) => (
                    <div key={label} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 16px', borderBottom:'1px solid var(--border)' }}>
                      <span style={{ fontSize:'0.75rem', color:'var(--text-3)', width:112, flexShrink:0 }}>{label}</span>
                      <span style={{ fontSize:'0.875rem', color:'var(--text-1)', fontWeight:600, flex:1 }}>{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing breakdown */}
              <div style={{ borderRadius:'var(--r-lg)', overflow:'hidden', border:'1px solid var(--text-1)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, padding:'12px 16px', background:'var(--text-1)' }}>
                  <IndianRupee size={13} style={{ color:'var(--text-3)' }}/>
                  <p style={{ fontSize:'0.6875rem', fontWeight:700, color:'rgba(255,255,255,0.5)', textTransform:'uppercase', letterSpacing:'0.08em' }}>Payment Breakdown</p>
                </div>
                <div style={{ background:'var(--text-1)', padding:'0 16px 20px', display:'flex', flexDirection:'column', gap:10 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', paddingTop:4 }}>
                    <span style={{ fontSize:'0.875rem', color:'var(--text-3)' }}>Original Price</span>
                    <span style={{ fontSize:'0.875rem', color:'var(--text-3)', textDecoration:'line-through' }}>{fmtMoney(svc.individualPrice)}</span>
                  </div>
                  {saving > 0 && (
                    <div style={{ display:'flex', justifyContent:'space-between' }}>
                      <span style={{ fontSize:'0.875rem', color:'var(--green)' }}>Discount</span>
                      <span style={{ fontSize:'0.875rem', color:'var(--green)', fontWeight:600 }}>−{fmtMoney(saving)}</span>
                    </div>
                  )}
                  <div style={{ display:'flex', justifyContent:'space-between' }}>
                    <span style={{ fontSize:'0.875rem', color:'rgba(255,255,255,0.7)' }}>Offer Price</span>
                    <span style={{ fontSize:'0.875rem', color:'white', fontWeight:600 }}>{fmtMoney(svc.offerPrice)}</span>
                  </div>
                  {svc.isGstApplicable === 'true' && (
                    <div style={{ display:'flex', justifyContent:'space-between' }}>
                      <span style={{ fontSize:'0.875rem', color:'rgba(255,255,255,0.45)' }}>GST ({svc.gstPercentage}%)</span>
                      <span style={{ fontSize:'0.875rem', color:'rgba(255,255,255,0.6)' }}>{fmtMoney(gstAmt)}</span>
                    </div>
                  )}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', borderTop:'1px solid rgba(255,255,255,0.1)', paddingTop:12 }}>
                    <span style={{ color:'white', fontWeight:700, fontSize:'0.9375rem' }}>Total Paid</span>
                    <span style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:800, color:'white' }}>{fmtMoney(svc.finalIndividualPrice)}</span>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:6, paddingTop:2 }}>
                    <ShieldCheck size={13} style={{ color:'var(--green)' }}/>
                    <span style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.3)' }}>Payment secured · {fmtDate(service.createdAt, true)}</span>
                  </div>
                </div>
              </div>

              {saving > 0 && (
                <div className="alert alert-green">
                  <CheckCircle2 size={18} style={{ flexShrink:0 }}/>
                  <div>
                    <p style={{ fontWeight:700, fontSize:'0.875rem' }}>You saved {fmtMoney(saving)}!</p>
                    <p style={{ fontSize:'0.8125rem', marginTop:2, opacity:0.8 }}>Offer applied at checkout automatically.</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

// ─── INPUT FIELD ──────────────────────────────────────────────────────────────
const InputField = React.memo(({ field, formData, files, onInput, onCheck, onFile, onRemoveFile }) => {
  const { fieldId, type, label, placeholder, required, options } = field;
  if (!fieldId) return null;
  const value   = formData[fieldId] ?? '';
  const hasFile = !!files[fieldId];
  const onChange = e => onInput(fieldId, e.target.value);

  switch (type?.toLowerCase()) {
    case 'text': case 'email': case 'number': case 'tel':
      return <input type={type} value={value} onChange={onChange} placeholder={placeholder||`Enter ${label}`} required={required} className="input"/>;
    case 'textarea':
      return <textarea value={value} onChange={onChange} rows={4} placeholder={placeholder||`Enter ${label}`} required={required} className="input" style={{ resize:'none' }}/>;
    case 'select':
      return (
        <select value={value} onChange={onChange} required={required} className="input" style={{ appearance:'none' }}>
          <option value="">Select {label}</option>
          {options?.map((o,i) => <option key={i} value={o}>{o}</option>)}
        </select>
      );
    case 'radio':
      return (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {options?.map((o,i) => (
            <label key={i} style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}>
              <div style={{ width:18, height:18, borderRadius:'50%', border:`2px solid ${value===o?'var(--primary)':'var(--border-2)'}`, background:value===o?'var(--primary)':'transparent', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all 0.15s' }}>
                {value===o && <div style={{ width:6, height:6, background:'white', borderRadius:'50%' }}/>}
              </div>
              <input type="radio" name={`r-${fieldId}`} value={o} checked={value===o} onChange={()=>onInput(fieldId,o)} style={{ display:'none' }} required={required}/>
              <span style={{ fontSize:'0.875rem', color:'var(--text-1)' }}>{o}</span>
            </label>
          ))}
        </div>
      );
    case 'checkbox': {
      const checked = Array.isArray(value) ? value : [];
      return (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {options?.map((o,i) => {
            const on = checked.includes(o);
            return (
              <label key={i} style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }} onClick={()=>onCheck(fieldId,o)}>
                <div style={{ width:18, height:18, borderRadius:'var(--r-xs)', border:`1.5px solid ${on?'var(--text-1)':'var(--border-2)'}`, background:on?'var(--text-1)':'transparent', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all 0.15s' }}>
                  {on && <Check size={10} style={{ color:'white' }}/>}
                </div>
                <span style={{ fontSize:'0.875rem', color:'var(--text-1)' }}>{o}</span>
              </label>
            );
          })}
        </div>
      );
    }
    case 'file':
      return (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <label style={{ cursor:'pointer', display:'block' }}>
            <input type="file" onChange={e=>onFile(fieldId,e.target.files?.[0])} style={{ display:'none' }} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" required={required&&!hasFile}/>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'28px 16px',
              border: `2px dashed ${hasFile?'var(--green-border)':'var(--border-2)'}`,
              borderRadius:'var(--r-md)', background: hasFile?'var(--green-bg)':'var(--surface-2)', transition:'all 0.15s' }}>
              {hasFile
                ? <><FileCheck size={28} style={{ color:'var(--green)',  marginBottom:6 }}/><p style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--green)' }}>{files[fieldId]?.name}</p><p style={{ fontSize:'0.75rem', color:'var(--text-3)', marginTop:2 }}>Click to change</p></>
                : <><Upload    size={28} style={{ color:'var(--border-2)', marginBottom:6 }}/><p style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--text-2)' }}>Click to upload file</p><p style={{ fontSize:'0.75rem', color:'var(--text-3)', marginTop:2 }}>PDF, JPG, PNG, DOC, XLS</p></>
              }
            </div>
          </label>
          {hasFile && (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--surface-2)', padding:'10px 14px', borderRadius:'var(--r-md)', border:'1px solid var(--border)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, minWidth:0 }}>
                <div style={{ width:32, height:32, background:'var(--primary-light)', borderRadius:'var(--r-sm)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <File size={14} style={{ color:'var(--primary)' }}/>
                </div>
                <div style={{ minWidth:0 }}>
                  <p style={{ fontSize:'0.875rem', fontWeight:500, color:'var(--text-1)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{files[fieldId]?.name}</p>
                  <p style={{ fontSize:'0.6875rem', color:'var(--text-3)' }}>{files[fieldId]?.size ? `${(files[fieldId].size/1024).toFixed(1)} KB` : ''}</p>
                </div>
              </div>
              <button type="button" onClick={()=>onRemoveFile(fieldId)} className="btn btn-ghost" style={{ padding:6, marginLeft:8, flexShrink:0 }}><X size={14}/></button>
            </div>
          )}
        </div>
      );
    case 'date':
      return <input type="date" value={value} onChange={onChange} required={required} className="input"/>;
    default:
      return <input type="text" value={value} onChange={onChange} placeholder={placeholder||`Enter ${label}`} required={required} className="input"/>;
  }
}, (p, n) => {
  const fid = p.field.fieldId;
  return p.formData[fid]===n.formData[fid] && p.files[fid]===n.files[fid] &&
    p.onInput===n.onInput && p.onCheck===n.onCheck && p.onFile===n.onFile && p.onRemoveFile===n.onRemoveFile;
});

// ─── INPUT FORM DRAWER ────────────────────────────────────────────────────────
const InputFormDrawer = ({ show, service, serviceDetails, loadingDetails, submitSuccess, submitting, submitError, formData, files, onClose, onSubmit, onInput, onCheck, onFile, onRemoveFile }) => {
  if (!show || !service) return null;

  return (
    <div className="drawer" style={{ width:'100%', maxWidth:520, zIndex:60 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 20px', borderBottom:'1px solid var(--border)', flexShrink:0 }}>
        <button onClick={onClose} style={{ display:'flex', alignItems:'center', gap:6, fontSize:'0.875rem', color:'var(--text-2)', fontWeight:600, background:'none', border:'none', cursor:'pointer' }}>
          <ChevronLeft size={16}/> Back
        </button>
        {!loadingDetails && !submitSuccess && service.status === 'NOT_STARTED' && (
          <button onClick={onSubmit} disabled={submitting} className="btn btn-primary btn-sm" style={{ background:'var(--green)', borderColor:'var(--green)' }}>
            {submitting ? <><div style={{ width:14,height:14,border:'2px solid rgba(255,255,255,0.4)',borderTopColor:'white',borderRadius:'50%' }} className="animate-spin"/> Submitting…</> : <><Play size={14}/> Start Service</>}
          </button>
        )}
      </div>

      <div className="thin-scrollbar" style={{ flex:1, overflowY:'auto' }}>
        {loadingDetails ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', gap:12 }}>
            <div className="spinner spinner-lg"/>
            <p style={{ fontSize:'0.875rem', color:'var(--text-3)' }}>Loading requirements…</p>
          </div>
        ) : submitSuccess ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', textAlign:'center', padding:40 }}>
            <div style={{ width:72, height:72, background:'var(--green-bg)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:20 }}>
              <Check size={36} style={{ color:'var(--green)' }}/>
            </div>
            <h3 style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:700, color:'var(--text-1)', marginBottom:8 }}>Submitted!</h3>
            <p style={{ color:'var(--text-3)', fontSize:'0.9375rem', marginBottom:32 }}>Our team will review and get started shortly.</p>
            <button onClick={onClose} className="btn btn-primary" style={{ minWidth:160 }}>Close</button>
          </div>
        ) : (
          <div style={{ padding:20, display:'flex', flexDirection:'column', gap:20, paddingBottom:48 }}>
            {/* Service hero */}
            <div style={{ position:'relative', height:128, borderRadius:'var(--r-lg)', overflow:'hidden', background:'var(--surface-3)' }}>
              <img src={service.service?.photoUrl||`https://ui-avatars.com/api/?name=${encodeURIComponent(service.service?.name||'S')}&background=1A2E6B&color=fff&size=400`} alt={service.service?.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
              <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(12,14,26,0.8) 0%, transparent 60%)' }}/>
              <div style={{ position:'absolute', bottom:12, left:16, right:16 }}>
                <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, color:'white', fontSize:'1rem' }}>{service.service?.name}</h2>
                <div style={{ marginTop:6 }}><SvcBadge status={service.status}/></div>
              </div>
            </div>

            <p style={{ fontSize:'0.875rem', color:'var(--text-2)', lineHeight:1.7 }}>{service.service?.description}</p>

            <div className="alert alert-blue" style={{ fontSize:'0.8125rem' }}>
              <Info size={14} style={{ flexShrink:0 }}/>
              <span>Fill all required (<span style={{ color:'var(--red)', fontWeight:700 }}>*</span>) fields to start your service.</span>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
              {serviceDetails?.inputFields?.map(field => field.fieldId && (
                <div key={field.fieldId} className="field">
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                    <label className="label">{field.label}{field.required && <span style={{ color:'var(--red)', marginLeft:3 }}>*</span>}</label>
                    <span style={{ fontSize:'0.6875rem', padding:'2px 6px', background:'var(--surface-3)', color:'var(--text-3)', borderRadius:'var(--r-full)', textTransform:'capitalize' }}>{field.type}</span>
                  </div>
                  <InputField field={field} formData={formData} files={files} onInput={onInput} onCheck={onCheck} onFile={onFile} onRemoveFile={onRemoveFile}/>
                </div>
              ))}
            </div>

            {submitError && (
              <div className="alert alert-red" style={{ fontSize:'0.8125rem' }}>
                <AlertCircleIcon size={14} style={{ flexShrink:0 }}/> {submitError}
              </div>
            )}

            <button onClick={onSubmit} disabled={submitting} className="btn btn-primary btn-block btn-lg">
              {submitting ? <><div style={{ width:16,height:16,border:'2px solid rgba(255,255,255,0.4)',borderTopColor:'white',borderRadius:'50%' }} className="animate-spin"/> Submitting…</> : <><Play size={15}/> Start Service Now</>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── SERVICE CARD ─────────────────────────────────────────────────────────────
const ServiceCard = ({ myService, onView, onStart, isTransitioning }) => {
  const svc   = myService.service;
  const app   = myService.application;
  const isRec = svc.serviceType === 'RECURRING';
  const daysAgo = Math.floor((Date.now() - new Date(myService.createdAt)) / 86400000);

  const allDocs = [];
  app?.applicationTrackStep?.forEach(s => (s.serviceDocument||[]).forEach(d => allDocs.push(d)));
  app?.servicePeriod?.forEach(p => { (p.serviceDocument||[]).forEach(d => allDocs.push(d)); (p.periodStep||[]).forEach(s => (s.serviceDocument||[]).forEach(d => allDocs.push(d))); });
  const needDocs = allDocs.filter(d => d.status === 'PENDING' || d.status === 'REJECTED').length;
  const appSteps = app?.applicationTrackStep || [];
  const stepDone = appSteps.filter(s => s.status === 'COMPLETED').length;
  const hasError = appSteps.some(s => s.status === 'ERROR') || app?.servicePeriod?.some(p => p.periodStep?.some(s => s.status === 'ERROR'));
  const periods  = app?.servicePeriod || [];
  const perDone  = periods.filter(p => p.status === 'COMPLETED').length;
  let pct = { NOT_STARTED:0, IN_PROGRESS:50, COMPLETED:100, ON_HOLD:30, CANCELLED:0 }[myService.status] ?? 0;
  if (isRec && periods.length > 0) pct = Math.round((perDone/periods.length)*100);
  else if (appSteps.length > 0) pct = Math.round((stepDone/appSteps.length)*100);

  return (
    <div className="card" style={{ overflow:'hidden', display:'flex', flexDirection:'column', transition:'all 0.2s' }}
      onMouseEnter={e=>{ e.currentTarget.style.boxShadow='var(--shadow-md)'; e.currentTarget.style.transform='translateY(-2px)'; }}
      onMouseLeave={e=>{ e.currentTarget.style.boxShadow='var(--shadow-xs)'; e.currentTarget.style.transform='translateY(0)'; }}
    >
      {/* Image */}
      <div style={{ position:'relative', overflow:'hidden', background:'var(--surface-3)', aspectRatio:'16/9', flexShrink:0 }}>
        <img
          src={svc.photoUrl||`https://ui-avatars.com/api/?name=${encodeURIComponent(svc.name||'S')}&background=1A2E6B&color=fff&size=400`}
          alt={svc.name}
          style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.4s ease' }}
          onMouseEnter={e=>e.target.style.transform='scale(1.05)'}
          onMouseLeave={e=>e.target.style.transform='scale(1)'}
        />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(12,14,26,0.7) 0%, rgba(12,14,26,0.1) 50%, transparent 100%)' }}/>
        <div style={{ position:'absolute', top:12, left:12, right:12, display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
          <SvcBadge status={myService.status}/>
          <TypeTag type={svc.serviceType}/>
        </div>
        {/* Alert badges */}
        {(needDocs > 0 || hasError) && (
          <div style={{ position:'absolute', bottom:28, left:12, display:'flex', flexDirection:'column', gap:5 }}>
            {needDocs > 0 && <span style={{ display:'flex', alignItems:'center', gap:4, padding:'4px 8px', background:'var(--amber)', color:'white', fontSize:'0.6875rem', fontWeight:700, borderRadius:'var(--r-sm)', boxShadow:'var(--shadow-sm)' }}>
              <Bell size={10}/> {needDocs} doc{needDocs>1?'s':''} needed
            </span>}
            {hasError && <span style={{ display:'flex', alignItems:'center', gap:4, padding:'4px 8px', background:'var(--red)', color:'white', fontSize:'0.6875rem', fontWeight:700, borderRadius:'var(--r-sm)', boxShadow:'var(--shadow-sm)' }}>
              <CircleAlert size={10}/> Action needed
            </span>}
          </div>
        )}
        <div style={{ position:'absolute', bottom:10, left:12, right:12, display:'flex', alignItems:'flex-end', justifyContent:'space-between' }}>
          <span style={{ fontFamily:'var(--font-display)', color:'white', fontWeight:800, fontSize:'1.25rem', textShadow:'0 1px 4px rgba(0,0,0,0.5)' }}>{fmtMoney(svc.finalIndividualPrice)}</span>
          <span style={{ color:'rgba(255,255,255,0.55)', fontSize:'0.6875rem' }}>{daysAgo===0?'Today':daysAgo===1?'Yesterday':`${daysAgo}d ago`}</span>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding:16, display:'flex', flexDirection:'column', flex:1 }}>
        <h3 style={{ fontFamily:'var(--font-display)', fontWeight:700, color:'var(--text-1)', fontSize:'1rem', marginBottom:4, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{svc.name}</h3>
        <p style={{ color:'var(--text-3)', fontSize:'0.75rem', lineHeight:1.6, marginBottom:16, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{svc.description}</p>

        {/* Progress */}
        <div style={{ marginBottom:14 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
            <span style={{ fontSize:'0.6875rem', color:'var(--text-3)', fontWeight:600 }}>Progress</span>
            <span style={{ fontSize:'0.6875rem', fontWeight:700, color:'var(--text-1)' }}>{pct}%</span>
          </div>
          <div className="progress-track">
            <div className={`progress-fill ${pct===100?'progress-fill-green':pct===0?'':' progress-fill-blue'}`} style={{ width:`${pct}%`, background: pct===0?'var(--border)':undefined }}/>
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:14 }}>
          {isRec ? <>
            <StatMini icon={RefreshCw} label="Periods"   val={`${perDone}/${periods.length}`}/>
            <StatMini icon={Calendar}  label="Frequency" val={svc.frequency?.toLowerCase()||'—'} cap/>
          </> : <>
            <StatMini icon={BarChart}  label="Steps"    val={`${stepDone}/${appSteps.length}`}/>
            <StatMini icon={Clock}     label="Duration" val={svc.duration?`${svc.duration} ${svc.durationUnit?.toLowerCase()}`:'—'}/>
          </>}
        </div>

        {/* Doc count */}
        {allDocs.length > 0 && (
          <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:14, fontSize:'0.75rem', color:'var(--text-3)' }}>
            <FileText size={12}/> {allDocs.length} document{allDocs.length>1?'s':''}
            {needDocs>0 && <span style={{ padding:'2px 6px', background:'var(--amber-bg)', color:'var(--amber)', borderRadius:'var(--r-full)', fontSize:'0.6875rem', fontWeight:700 }}>{needDocs} pending</span>}
          </div>
        )}

        {/* Actions */}
        <div style={{ display:'flex', gap:8, marginTop:'auto' }}>
          <button onClick={()=>onView(myService)} disabled={isTransitioning} className="btn btn-secondary" style={{ flex:1 }}>
            <EyeIcon size={14}/> View
          </button>
          {myService.status==='NOT_STARTED' ? (
            <button onClick={()=>onStart(myService)} disabled={isTransitioning} className="btn" style={{ flex:1, background:'var(--green)', color:'white', border:'none' }}>
              <Play size={14}/> Start
            </button>
          ) : hasError ? (
            <button onClick={()=>onView(myService)} disabled={isTransitioning} className="btn btn-danger" style={{ flex:1 }}>
              <CircleAlert size={14}/> Fix Issue
            </button>
          ) : (
            <button onClick={()=>onView(myService)} disabled={isTransitioning} className="btn btn-primary" style={{ flex:1 }}>
              <ChevronRightIcon size={14}/> Details
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const StatMini = ({ icon: Icon, label, val, cap }) => (
  <div style={{ background:'var(--surface-2)', borderRadius:'var(--r-md)', padding:'10px 12px', border:'1px solid var(--border)' }}>
    <p style={{ fontSize:'0.6875rem', color:'var(--text-3)', marginBottom:2, display:'flex', alignItems:'center', gap:4 }}>
      <Icon size={9}/> {label}
    </p>
    <p style={{ fontSize:'0.875rem', fontWeight:700, color:'var(--text-1)', textTransform: cap?'capitalize':undefined, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{val}</p>
  </div>
);

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function MyService() {
  const [myServices,   setMyServices]   = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [selectedService, setSelectedService] = useState(null);
  const [showInputForm, setShowInputForm] = useState(false);
  const [selectedServiceForInput, setSelectedServiceForInput] = useState(null);
  const [serviceDetails, setServiceDetails] = useState(null);
  const [loadingServiceDetails, setLoadingServiceDetails] = useState(false);
  const [formData, setFormData] = useState({});
  const [files, setFiles]       = useState({});
  const [submitting, setSubmitting]     = useState(false);
  const [submitError, setSubmitError]   = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [fieldLabelMapping, setFieldLabelMapping] = useState({});
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [searchQuery, setSearchQuery]   = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [filteredServices, setFilteredServices] = useState([]);
  const [currentPage, setCurrentPage]   = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [totalPages, setTotalPages]     = useState(1);
  const [stats, setStats] = useState({ total:0, active:0, completed:0, pending:0 });
  const filePreviewRefs = useRef({});
  const userId = localStorage.getItem('userId');

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/my-services/${userId}`);
      if (res.data.success) {
        const s = res.data.services;
        setMyServices(s);
        setStats({ total:s.length, active:s.filter(x=>x.status==='IN_PROGRESS').length, completed:s.filter(x=>x.status==='COMPLETED').length, pending:s.filter(x=>x.status==='NOT_STARTED'||x.status==='ON_HOLD').length });
      }
    } catch(e) { console.error(e); } finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  useEffect(() => {
    let r = myServices;
    if (searchQuery) r = r.filter(s => s.service.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.service.description.toLowerCase().includes(searchQuery.toLowerCase()));
    if (statusFilter !== 'all') r = r.filter(s => s.status === statusFilter);
    setFilteredServices(r);
    setTotalPages(Math.ceil(r.length / itemsPerPage) || 1);
    setCurrentPage(1);
  }, [searchQuery, statusFilter, myServices, itemsPerPage]);

  const paginatedServices = filteredServices.slice((currentPage-1)*itemsPerPage, currentPage*itemsPerPage);
  const getPageNumbers = () => {
    if (totalPages<=5) return Array.from({length:totalPages},(_,i)=>i+1);
    if (currentPage<=3) return [1,2,3,4,'...',totalPages];
    if (currentPage>=totalPages-2) return [1,'...',totalPages-3,totalPages-2,totalPages-1,totalPages];
    return [1,'...',currentPage-1,currentPage,currentPage+1,'...',totalPages];
  };

  const closeModal = useCallback(() => {
    Object.values(filePreviewRefs.current).forEach(u=>u&&URL.revokeObjectURL(u));
    filePreviewRefs.current = {};
    setSelectedService(null); setShowInputForm(false); setSelectedServiceForInput(null);
    setServiceDetails(null); setFormData({}); setFiles({}); setSubmitError(''); setSubmitSuccess(false); setFieldLabelMapping({});
  }, []);

  const openDetail = useCallback((s) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    if (selectedService || showInputForm) { closeModal(); setTimeout(()=>{ setSelectedService(s); setIsTransitioning(false); }, 200); }
    else { setSelectedService(s); setIsTransitioning(false); }
  }, [isTransitioning, selectedService, showInputForm, closeModal]);

  const openStart = useCallback(async (s) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    if (selectedService || showInputForm) { closeModal(); await new Promise(r=>setTimeout(r,200)); }
    setSelectedServiceForInput(s); setShowInputForm(true); setLoadingServiceDetails(true);
    setFormData({}); setFiles({}); setSubmitError(''); setSubmitSuccess(false);
    try {
      const res = await axiosInstance.get(`/service/${s.service.serviceId}`);
      if (res.data.success) {
        setServiceDetails(res.data.service);
        const init={}, mapping={};
        res.data.service.inputFields?.forEach(f=>{ if(!f.fieldId)return; mapping[f.fieldId]=f.label; init[f.fieldId]=f.type==='checkbox'?[]:f.type==='file'?null:''; });
        setFormData(init); setFieldLabelMapping(mapping);
      }
    } catch(e) { setSubmitError('Failed to load service details.'); }
    finally { setLoadingServiceDetails(false); setIsTransitioning(false); }
  }, [isTransitioning, selectedService, showInputForm, closeModal]);

  const handleInput  = useCallback((fid,v) => setFormData(p=>({...p,[fid]:v})), []);
  const handleCheck  = useCallback((fid,opt) => setFormData(p=>{ const c=p[fid]||[]; return{...p,[fid]:c.includes(opt)?c.filter(x=>x!==opt):[...c,opt]}; }), []);
  const handleFile   = useCallback((fid,file) => { if(!file)return; if(filePreviewRefs.current[fid])URL.revokeObjectURL(filePreviewRefs.current[fid]); filePreviewRefs.current[fid]=URL.createObjectURL(file); setFiles(p=>({...p,[fid]:file})); setFormData(p=>({...p,[fid]:'file_uploaded'})); }, []);
  const handleRemove = useCallback((fid) => { if(filePreviewRefs.current[fid]){URL.revokeObjectURL(filePreviewRefs.current[fid]);delete filePreviewRefs.current[fid];} setFiles(p=>{const n={...p};delete n[fid];return n;}); setFormData(p=>({...p,[fid]:null})); }, []);

  const handleSubmit = useCallback(async () => {
    if(!selectedServiceForInput||!serviceDetails) return;
    const missing = serviceDetails.inputFields?.filter(f=>f.required&&(!formData[f.fieldId]||(Array.isArray(formData[f.fieldId])&&!formData[f.fieldId].length))).map(f=>f.label)||[];
    if(missing.length){ setSubmitError(`Required: ${missing.join(', ')}`); return; }
    setSubmitting(true); setSubmitError('');
    try {
      const fd=new FormData();
      fd.append('serviceId',serviceDetails.serviceId);
      Object.entries(formData).forEach(([fid,val])=>{ const lbl=fieldLabelMapping[fid]; if(!lbl||files[fid])return; if(Array.isArray(val))fd.append(lbl,JSON.stringify(val)); else if(val)fd.append(lbl,val); });
      Object.entries(files).forEach(([fid,file])=>{ const lbl=fieldLabelMapping[fid]; if(lbl&&file)fd.append(lbl,file); });
      const res = await axiosInstance.post(`/application/start/apply/${selectedServiceForInput.myServiceId}`,fd,{headers:{'Content-Type':'multipart/form-data'}});
      if(res.data.success){ setSubmitSuccess(true); setTimeout(()=>{ closeModal(); fetchServices(); }, 2000); }
      else setSubmitError(res.data.message||'Submission failed');
    } catch(e){ setSubmitError(e.response?.data?.message||'Submission failed. Please try again.'); }
    finally { setSubmitting(false); }
  }, [selectedServiceForInput, serviceDetails, formData, files, fieldLabelMapping, closeModal, fetchServices]);

  const statCards = [
    { label:'Total',     val:stats.total,     Icon:Briefcase,  iconClass:'stat-icon-primary' },
    { label:'Active',    val:stats.active,    Icon:Activity,   iconClass:'stat-icon-blue'    },
    { label:'Completed', val:stats.completed, Icon:CheckCircle,iconClass:'stat-icon-green'   },
    { label:'Pending',   val:stats.pending,   Icon:Clock,      iconClass:'stat-icon-amber'   },
  ];

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', fontFamily:'var(--font-body)' }}>
      {/* Backdrop */}
      {(selectedService||showInputForm) && <div className="overlay" style={{ zIndex:40 }} onClick={closeModal}/>}

      <ServiceDetailDrawer service={selectedService} onClose={closeModal}/>
      <InputFormDrawer show={showInputForm} service={selectedServiceForInput} serviceDetails={serviceDetails} loadingDetails={loadingServiceDetails} submitSuccess={submitSuccess} submitting={submitting} submitError={submitError} formData={formData} files={files} onClose={closeModal} onSubmit={handleSubmit} onInput={handleInput} onCheck={handleCheck} onFile={handleFile} onRemoveFile={handleRemove}/>

      {/* Page header */}
      <div style={{ background:'var(--surface)', borderBottom:'1px solid var(--border)' }}>
        <div style={{ maxWidth:1280, margin:'0 auto', padding:'24px 32px' }}>
          <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:16, marginBottom:24 }}>
            <div>
              <p className="section-label" style={{ marginBottom:4 }}>My Services</p>
              <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.625rem', fontWeight:700, color:'var(--text-1)', marginBottom:2 }}>Your Services</h1>
              <p style={{ fontSize:'0.875rem', color:'var(--text-3)' }}>Track and manage all your purchased services</p>
            </div>

            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ position:'relative' }}>
                <Search size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text-3)', pointerEvents:'none' }}/>
                <input type="text" placeholder="Search services…" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} className="input" style={{ paddingLeft:36, width:220 }}/>
              </div>
              <button onClick={fetchServices} className="btn btn-secondary" style={{ padding:'10px 12px' }} title="Refresh">
                <RefreshCw size={14}/>
              </button>
            </div>
          </div>

          {/* Stat cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(120px, 1fr))', gap:12 }}>
            {statCards.map(({ label, val, Icon, iconClass }) => (
              <div key={label} className="stat-card" style={{ display:'flex', alignItems:'center', gap:12, padding:14 }}>
                <div className={`stat-icon ${iconClass}`}><Icon size={15}/></div>
                <div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:700, color:'var(--text-1)', lineHeight:1 }}>{val}</div>
                  <div className="stat-label" style={{ marginTop:2 }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ background:'var(--surface)', borderBottom:'1px solid var(--border)', position:'sticky', top:0, zIndex:10 }}>
        <div style={{ maxWidth:1280, margin:'0 auto', padding:'0 32px' }}>
          <div className="no-scrollbar" style={{ display:'flex', alignItems:'center', gap:4, overflowX:'auto', padding:'10px 0' }}>
            <button
              onClick={()=>setStatusFilter('all')}
              style={{ flexShrink:0, padding:'6px 14px', borderRadius:'var(--r-sm)', fontSize:'0.8125rem', fontWeight:600, border:'none', cursor:'pointer', transition:'all 0.15s', fontFamily:'var(--font-body)',
                background: statusFilter==='all' ? 'var(--text-1)' : 'transparent',
                color:      statusFilter==='all' ? 'white' : 'var(--text-3)' }}
            >All ({stats.total})</button>
            {Object.entries(SVC_STATUS).map(([status, cfg]) => {
              const cnt = myServices.filter(s=>s.status===status).length;
              const Icon = cfg.Icon;
              const active = statusFilter === status;
              return (
                <button key={status} onClick={()=>setStatusFilter(status)}
                  style={{ flexShrink:0, display:'flex', alignItems:'center', gap:5, padding:'6px 14px', borderRadius:'var(--r-sm)', fontSize:'0.8125rem', fontWeight:600, border:'none', cursor:'pointer', transition:'all 0.15s', fontFamily:'var(--font-body)',
                    background: active ? 'var(--text-1)' : 'transparent',
                    color:      active ? 'white' : 'var(--text-3)' }}
                >
                  <Icon size={12}/> {cfg.label} ({cnt})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{ maxWidth:1280, margin:'0 auto', padding:'24px 32px' }}>
        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'96px 24px', gap:16 }}>
            <div className="spinner spinner-lg"/>
            <p style={{ fontSize:'0.875rem', color:'var(--text-3)' }}>Loading your services…</p>
          </div>
        ) : filteredServices.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px 24px', background:'var(--surface)', borderRadius:'var(--r-xl)', border:'1px solid var(--border)' }}>
            <Package size={32} style={{ color:'var(--border-2)', marginBottom:12 }}/>
            <h3 style={{ fontFamily:'var(--font-display)', fontSize:'1.125rem', fontWeight:600, color:'var(--text-2)', marginBottom:6 }}>No services found</h3>
            <p style={{ fontSize:'0.875rem', color:'var(--text-3)', marginBottom:20 }}>
              {searchQuery||statusFilter!=='all' ? 'Try adjusting your filters.' : "You haven't purchased any services yet."}
            </p>
            <button onClick={()=>{ setSearchQuery(''); setStatusFilter('all'); }} className="btn btn-primary">
              {searchQuery||statusFilter!=='all' ? 'Clear Filters' : 'Browse Services'}
            </button>
          </div>
        ) : (
          <>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
              <p style={{ fontSize:'0.875rem', color:'var(--text-3)' }}>
                Showing <strong style={{ color:'var(--text-2)' }}>{paginatedServices.length}</strong> of <strong style={{ color:'var(--text-2)' }}>{filteredServices.length}</strong>
              </p>
              <select value={itemsPerPage} onChange={e=>setItemsPerPage(Number(e.target.value))} className="input" style={{ width:'auto', padding:'6px 10px', fontSize:'0.8125rem' }}>
                {[6,9,12,15].map(n=><option key={n} value={n}>Show {n}</option>)}
              </select>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:20, marginBottom:24 }}>
              {paginatedServices.map(s => <ServiceCard key={s.myServiceId} myService={s} onView={openDetail} onStart={openStart} isTransitioning={isTransitioning}/>)}
            </div>

            {/* Pagination */}
            {filteredServices.length > itemsPerPage && (
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', paddingTop:16, borderTop:'1px solid var(--border)' }}>
                <p style={{ fontSize:'0.875rem', color:'var(--text-3)' }}>
                  {(currentPage-1)*itemsPerPage+1}–{Math.min(currentPage*itemsPerPage,filteredServices.length)} of {filteredServices.length}
                </p>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <button
                    onClick={()=>setCurrentPage(p=>Math.max(1,p-1))} disabled={currentPage===1}
                    className="btn btn-secondary" style={{ padding:'8px 10px' }}
                  ><ChevronLeft size={14}/></button>
                  {getPageNumbers().map((pn,i) => pn==='...'
                    ? <span key={`d${i}`} style={{ padding:'0 4px', color:'var(--text-3)' }}><MoreHorizontal size={13}/></span>
                    : <button key={pn} onClick={()=>{ setCurrentPage(pn); window.scrollTo({top:0,behavior:'smooth'}); }}
                        style={{ minWidth:34, height:36, borderRadius:'var(--r-sm)', fontSize:'0.875rem', fontWeight:600, border:'none', cursor:'pointer', fontFamily:'var(--font-body)', transition:'all 0.15s',
                          background: currentPage===pn ? 'var(--text-1)' : 'var(--surface)',
                          color:      currentPage===pn ? 'white' : 'var(--text-2)',
                          border:     `1px solid ${currentPage===pn ? 'var(--text-1)' : 'var(--border)'}` }}
                      >{pn}</button>
                  )}
                  <button
                    onClick={()=>setCurrentPage(p=>Math.min(totalPages,p+1))} disabled={currentPage===totalPages}
                    className="btn btn-secondary" style={{ padding:'8px 10px' }}
                  ><ChevronRightIcon size={14}/></button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Support strip */}
        {!loading && filteredServices.length > 0 && (
          <div style={{ marginTop:24, background:'var(--text-1)', borderRadius:'var(--r-xl)', padding:'20px 24px', display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:16 }}>
              <div style={{ width:40, height:40, background:'rgba(255,255,255,0.1)', borderRadius:'var(--r-md)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Headphones size={18} style={{ color:'white' }}/>
              </div>
              <div>
                <p style={{ fontFamily:'var(--font-display)', fontWeight:600, color:'white', fontSize:'0.9375rem' }}>24/7 Expert Support</p>
                <p style={{ fontSize:'0.8125rem', color:'rgba(255,255,255,0.4)', marginTop:2 }}>Avg response 2 min · 98% satisfaction</p>
              </div>
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button className="btn" style={{ background:'rgba(255,255,255,0.1)', color:'white', border:'1px solid rgba(255,255,255,0.15)' }}>
                <MessageSquare size={13}/> Chat
              </button>
              <button className="btn" style={{ background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.7)', border:'1px solid rgba(255,255,255,0.08)' }}>
                <HelpCircle size={13}/> Help
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}