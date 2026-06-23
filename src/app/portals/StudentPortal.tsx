import { useState, useRef } from 'react';
import { UserPlus, LogOut, Upload, X, CheckCircle, AlertTriangle, ShieldOff } from 'lucide-react';

const BG     = '#F5F0E8';
const CARD   = '#F8F4EE';
const DARK   = '#030213';
const MUTED  = '#717182';
const BORDER = 'rgba(0,0,0,0.1)';
const INPUT  = '#EDE7DC';

const VISITOR_CAP = 4;

type Visitor = {
  id: string;
  name: string;
  phone: string;
  email: string;
  photo: string | null;
  code: string;
  active: boolean;
  registeredAt: string;
};

const AVATAR_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

function Avatar({ name, photo, size = 44 }: { name: string; photo: string | null; size?: number }) {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const colorIdx = name.charCodeAt(0) % AVATAR_COLORS.length;
  if (photo) return <img src={photo} alt={name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />;
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', backgroundColor: AVATAR_COLORS[colorIdx], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: size * 0.36, flexShrink: 0 }}>
      {initials}
    </div>
  );
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

type Props = {
  institution: { id: string; name: string };
  studentName: string;
  matricNo: string;
  onSignOut: () => void;
};

export default function StudentPortal({ institution, studentName, matricNo, onSignOut }: Props) {
  const [visitors, setVisitors] = useState<Visitor[]>([
    { id: '1', name: 'Mrs. Folake Adewale', phone: '+234 803 456 7890', email: 'folake.adewale@gmail.com', photo: null, code: 'ADW7X3M9KQ', active: true,  registeredAt: '15 Jan 2026' },
    { id: '2', name: 'Mr. Chidi Okonkwo',   phone: '+234 812 345 6789', email: 'chidi.okonkwo@yahoo.com',  photo: null, code: 'OKN4P8R2YZ', active: false, registeredAt: '20 Jan 2026' },
  ]);

  const [showForm, setShowForm]           = useState(false);
  const [confirmPending, setConfirmPending] = useState(false);
  const [successMsg, setSuccessMsg]       = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState<string | null>(null);

  const [name, setName]   = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const activeCount = visitors.filter(v => v.active).length;
  const totalCount  = visitors.length;
  const canRegister = totalCount < VISITOR_CAP;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmitClick = () => {
    setFormError('');
    if (!name.trim())  return setFormError('Visitor name is required.');
    if (!phone.trim()) return setFormError('Phone number is required.');
    if (!email.trim() || !email.includes('@')) return setFormError('A valid email address is required.');
    setConfirmPending(true);
  };

  const handleConfirm = () => {
    const existing = visitors.find(v => v.email.toLowerCase() === email.toLowerCase());
    const code = existing ? existing.code : generateCode();
    const newVisitor: Visitor = {
      id: Date.now().toString(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      photo,
      code,
      active: true,
      registeredAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
    setVisitors(v => [...v, newVisitor]);
    setConfirmPending(false);
    setShowForm(false);
    setSuccessMsg(true);
    setName(''); setPhone(''); setEmail(''); setPhoto(null);
    setTimeout(() => setSuccessMsg(false), 4000);
  };

  const handleDeactivate = (id: string) => {
    setVisitors(v => v.map(x => x.id === id ? { ...x, active: false } : x));
    setDeactivateTarget(null);
  };

  const inputStyle: React.CSSProperties = { backgroundColor: INPUT, border: `1px solid ${BORDER}`, borderRadius: '0.5rem', padding: '0.6rem 0.85rem', width: '100%', color: DARK, outline: 'none', fontSize: '0.9rem' };
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: '0.3rem', fontWeight: 600, fontSize: '0.8rem', color: DARK, textTransform: 'uppercase', letterSpacing: '0.04em' };

  return (
    <div style={{ maxWidth: 740 }}>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: DARK, marginBottom: '0.2rem' }}>
            Welcome, {studentName.split(' ')[0]}
          </h3>
          <p style={{ fontSize: '0.85rem', color: MUTED }}>
            {matricNo || '21/SC/042'} · {institution.name}
          </p>
        </div>
        <button onClick={onSignOut} className="flex items-center gap-2 hover:opacity-70 transition" style={{ fontSize: '0.82rem', color: MUTED, background: 'none', border: `1px solid ${BORDER}`, borderRadius: '0.5rem', padding: '0.4rem 0.8rem', cursor: 'pointer' }}>
          <LogOut size={13} /> Sign Out
        </button>
      </div>

      {/* Slot counter */}
      <div style={{ backgroundColor: CARD, border: `1px solid ${BORDER}`, borderRadius: '0.875rem', padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '0.78rem', color: MUTED, marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Visitor Slots Used</p>
          <div className="flex items-center gap-2">
            {Array.from({ length: VISITOR_CAP }).map((_, i) => (
              <div key={i} style={{ width: 28, height: 8, borderRadius: 4, backgroundColor: i < totalCount ? (i < activeCount ? '#3b82f6' : MUTED) : INPUT }} />
            ))}
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: DARK, marginLeft: '0.25rem' }}>{totalCount} / {VISITOR_CAP}</span>
          </div>
        </div>
        <button
          onClick={() => { if (canRegister) { setShowForm(true); setFormError(''); } }}
          disabled={!canRegister}
          className="flex items-center gap-2 transition"
          style={{ backgroundColor: canRegister ? DARK : MUTED, color: '#fff', border: 'none', borderRadius: '0.6rem', padding: '0.55rem 1.1rem', fontSize: '0.85rem', fontWeight: 600, cursor: canRegister ? 'pointer' : 'not-allowed', opacity: canRegister ? 1 : 0.6 }}
        >
          <UserPlus size={15} /> Register Visitor
        </button>
      </div>

      {/* Success toast */}
      {successMsg && (
        <div className="flex items-center gap-2 mb-4" style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: '#166534', fontSize: '0.87rem' }}>
          <CheckCircle size={16} /> Visitor registered successfully. A verification code has been sent to their email.
        </div>
      )}

      {/* Registration form */}
      {showForm && (
        <div style={{ backgroundColor: CARD, border: `1px solid ${BORDER}`, borderRadius: '0.875rem', padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="flex items-center justify-between mb-4">
            <h4 style={{ fontWeight: 700, color: DARK }}>Register New Visitor</h4>
            <button onClick={() => { setShowForm(false); setFormError(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: MUTED }}><X size={18} /></button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label style={labelStyle}>Full Name *</label>
              <input style={inputStyle} placeholder="e.g. Mrs. Folake Adewale" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Phone Number *</label>
              <input style={inputStyle} placeholder="+234 800 000 0000" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Email Address *</label>
              <input style={inputStyle} type="email" placeholder="visitor@email.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Photo</label>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoChange} />
              <button onClick={() => fileRef.current?.click()} className="flex items-center gap-2 w-full hover:opacity-70 transition" style={{ ...inputStyle, cursor: 'pointer', justifyContent: 'center', color: MUTED }}>
                {photo ? (
                  <>
                    <img src={photo} alt="preview" style={{ width: 20, height: 20, borderRadius: '50%', objectFit: 'cover' }} />
                    Photo selected — click to change
                  </>
                ) : (
                  <><Upload size={14} /> Upload photo (optional)</>
                )}
              </button>
            </div>
          </div>

          {formError && (
            <div className="flex items-center gap-2 mt-3" style={{ color: '#d4183d', fontSize: '0.82rem' }}>
              <AlertTriangle size={14} /> {formError}
            </div>
          )}

          <div className="flex justify-end gap-3 mt-4">
            <button onClick={() => { setShowForm(false); setFormError(''); }} style={{ padding: '0.55rem 1.2rem', borderRadius: '0.5rem', border: `1px solid ${BORDER}`, background: 'none', color: MUTED, cursor: 'pointer', fontSize: '0.87rem' }}>
              Cancel
            </button>
            <button onClick={handleSubmitClick} style={{ padding: '0.55rem 1.2rem', borderRadius: '0.5rem', backgroundColor: DARK, color: '#fff', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: '0.87rem' }}>
              Submit
            </button>
          </div>
        </div>
      )}

      {/* Visitors list */}
      <div className="space-y-3">
        {visitors.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: MUTED }}>
            <UserPlus size={32} style={{ margin: '0 auto 0.75rem', opacity: 0.4 }} />
            <p>No visitors registered yet.</p>
          </div>
        )}
        {visitors.map(v => (
          <div key={v.id} style={{ backgroundColor: CARD, border: `1px solid ${BORDER}`, borderRadius: '0.875rem', padding: '1.1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', opacity: v.active ? 1 : 0.55 }}>
            <Avatar name={v.name} photo={v.photo} size={44} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="flex items-center gap-2 flex-wrap">
                <span style={{ fontWeight: 600, color: DARK, fontSize: '0.95rem' }}>{v.name}</span>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '0.15rem 0.5rem', borderRadius: '2rem', backgroundColor: v.active ? '#dcfce7' : INPUT, color: v.active ? '#166534' : MUTED }}>
                  {v.active ? 'Active' : 'Deactivated'}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: MUTED, marginTop: '0.1rem' }}>{v.email} · {v.phone}</p>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', backgroundColor: INPUT, padding: '0.15rem 0.5rem', borderRadius: '0.25rem', color: DARK, letterSpacing: '0.08em' }}>{v.code}</span>
                <span style={{ fontSize: '0.72rem', color: MUTED }}>Registered {v.registeredAt}</span>
              </div>
            </div>
            {v.active && (
              <button
                onClick={() => setDeactivateTarget(v.id)}
                className="flex items-center gap-1.5 flex-shrink-0 hover:opacity-70 transition"
                style={{ fontSize: '0.78rem', color: '#d4183d', background: 'none', border: '1px solid rgba(212,24,61,0.25)', borderRadius: '0.4rem', padding: '0.35rem 0.75rem', cursor: 'pointer' }}
              >
                <ShieldOff size={12} /> Deactivate
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Confirmation dialog — submit */}
      {confirmPending && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ backgroundColor: CARD, borderRadius: '1rem', padding: '2rem', maxWidth: 400, width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle size={22} color="#d4183d" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4 style={{ fontWeight: 700, color: DARK, marginBottom: '0.5rem' }}>Confirm Visitor Registration</h4>
                <p style={{ fontSize: '0.87rem', color: MUTED, lineHeight: 1.6 }}>
                  The following information <strong style={{ color: DARK }}>cannot be changed</strong> after submission. You will only be able to deactivate this visitor.
                </p>
              </div>
            </div>
            <div style={{ backgroundColor: BG, borderRadius: '0.5rem', padding: '0.875rem', marginBottom: '1.25rem', fontSize: '0.87rem' }}>
              <p style={{ color: DARK }}><strong>Name:</strong> {name}</p>
              <p style={{ color: DARK }}><strong>Phone:</strong> {phone}</p>
              <p style={{ color: DARK }}><strong>Email:</strong> {email}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setConfirmPending(false)} style={{ flex: 1, padding: '0.6rem', borderRadius: '0.5rem', border: `1px solid ${BORDER}`, background: 'none', color: MUTED, cursor: 'pointer', fontWeight: 600 }}>
                Cancel
              </button>
              <button onClick={handleConfirm} style={{ flex: 1, padding: '0.6rem', borderRadius: '0.5rem', backgroundColor: DARK, color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deactivate confirm dialog */}
      {deactivateTarget && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ backgroundColor: CARD, borderRadius: '1rem', padding: '2rem', maxWidth: 380, width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <h4 style={{ fontWeight: 700, color: DARK, marginBottom: '0.5rem' }}>Deactivate Visitor?</h4>
            <p style={{ fontSize: '0.87rem', color: MUTED, marginBottom: '1.25rem', lineHeight: 1.6 }}>
              This visitor will no longer be able to use their verification code. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeactivateTarget(null)} style={{ flex: 1, padding: '0.6rem', borderRadius: '0.5rem', border: `1px solid ${BORDER}`, background: 'none', color: MUTED, cursor: 'pointer', fontWeight: 600 }}>
                Cancel
              </button>
              <button onClick={() => handleDeactivate(deactivateTarget)} style={{ flex: 1, padding: '0.6rem', borderRadius: '0.5rem', backgroundColor: '#d4183d', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
