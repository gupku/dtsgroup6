import { useState } from 'react';
import { LogOut, Search, CheckCircle2, Clock, User } from 'lucide-react';

const BG     = '#F5F0E8';
const CARD   = '#F8F4EE';
const DARK   = '#030213';
const MUTED  = '#717182';
const BORDER = 'rgba(0,0,0,0.1)';
const INPUT  = '#EDE7DC';

const AVATAR_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'];

function Avatar({ name, photo, size = 56 }: { name: string; photo?: string | null; size?: number }) {
  const initials = name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const colorIdx = name.charCodeAt(0) % AVATAR_COLORS.length;
  if (photo) return <img src={photo} alt={name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />;
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', backgroundColor: AVATAR_COLORS[colorIdx], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: size * 0.34, flexShrink: 0 }}>
      {initials}
    </div>
  );
}

type Visit = {
  id: string;
  studentName: string;
  matricNo: string;
  hall: string;
  room: string;
  status: 'pending' | 'checked-in' | 'checked-out';
  checkInTime?: string;
  checkOutTime?: string;
};

type VisitorResult = {
  name: string;
  email: string;
  phone: string;
  photo: null;
  visits: Visit[];
};

const DEMO_RESULTS: Record<string, VisitorResult> = {
  ADW7X3M9KQ: {
    name: 'Mrs. Folake Adewale',
    email: 'folake.adewale@gmail.com',
    phone: '+234 803 456 7890',
    photo: null,
    visits: [
      { id: '1', studentName: 'Emmanuel Adewale', matricNo: '21/SC/042', hall: 'Paul Hall', room: 'C204', status: 'pending' },
      { id: '2', studentName: 'Blessing Okeke',   matricNo: '22/EN/017', hall: 'Paul Hall', room: 'A108', status: 'pending' },
    ],
  },
  OKN4P8R2YZ: {
    name: 'Mr. Chidi Okonkwo',
    email: 'chidi.okonkwo@yahoo.com',
    phone: '+234 812 345 6789',
    photo: null,
    visits: [
      { id: '3', studentName: 'Adaeze Okonkwo', matricNo: '23/LA/005', hall: 'Daniel Hall', room: 'B211', status: 'pending' },
    ],
  },
};

function now() {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

type Props = {
  institution: { id: string; name: string };
  officerName: string;
  onSignOut: () => void;
};

export default function SecurityPortal({ institution, officerName, onSignOut }: Props) {
  const [codeInput, setCodeInput]       = useState('');
  const [result, setResult]             = useState<VisitorResult | null>(null);
  const [visits, setVisits]             = useState<Visit[]>([]);
  const [error, setError]               = useState('');
  const [searched, setSearched]         = useState(false);

  const handleSearch = () => {
    setError('');
    const trimmed = codeInput.trim().toUpperCase();
    if (trimmed.length < 6) return setError('Please enter a valid verification code.');
    const found = DEMO_RESULTS[trimmed];
    if (found) {
      setResult(found);
      setVisits(found.visits.map(v => ({ ...v })));
    } else {
      setResult(null);
      setVisits([]);
    }
    setSearched(true);
  };

  const handleCheckIn = (id: string) => {
    setVisits(v => v.map(x => x.id === id ? { ...x, status: 'checked-in', checkInTime: now() } : x));
  };

  const handleCheckOut = (id: string) => {
    setVisits(v => v.map(x => x.id === id ? { ...x, status: 'checked-out', checkOutTime: now() } : x));
  };

  const resetSearch = () => {
    setCodeInput('');
    setResult(null);
    setVisits([]);
    setSearched(false);
    setError('');
  };

  return (
    <div style={{ maxWidth: 680 }}>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: DARK, marginBottom: '0.2rem' }}>
            {officerName || 'Security Officer'}
          </h3>
          <p style={{ fontSize: '0.85rem', color: MUTED }}>
            Security Personnel · {institution.name}
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <div style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#10b981' }} />
            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>On duty — Sat/Sun 8:00 AM – 5:00 PM</span>
          </div>
        </div>
        <button onClick={onSignOut} className="flex items-center gap-2 hover:opacity-70 transition" style={{ fontSize: '0.82rem', color: MUTED, background: 'none', border: `1px solid ${BORDER}`, borderRadius: '0.5rem', padding: '0.4rem 0.8rem', cursor: 'pointer' }}>
          <LogOut size={13} /> Sign Out
        </button>
      </div>

      {/* Code input */}
      <div style={{ backgroundColor: CARD, border: `1px solid ${BORDER}`, borderRadius: '0.875rem', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <p style={{ fontSize: '0.78rem', fontWeight: 600, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Enter Visitor Verification Code</p>
        <div className="flex gap-3">
          <input
            value={codeInput}
            onChange={e => { setCodeInput(e.target.value.toUpperCase()); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="e.g. ADW7X3M9KQ"
            maxLength={10}
            style={{ flex: 1, backgroundColor: INPUT, border: `1px solid ${BORDER}`, borderRadius: '0.5rem', padding: '0.65rem 1rem', color: DARK, outline: 'none', fontSize: '1rem', fontFamily: 'monospace', letterSpacing: '0.1em' }}
          />
          <button onClick={handleSearch} style={{ backgroundColor: DARK, color: '#fff', border: 'none', borderRadius: '0.5rem', padding: '0.65rem 1.25rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>
            <Search size={16} /> Verify
          </button>
          {searched && (
            <button onClick={resetSearch} style={{ backgroundColor: INPUT, color: MUTED, border: `1px solid ${BORDER}`, borderRadius: '0.5rem', padding: '0.65rem 1rem', cursor: 'pointer', fontSize: '0.87rem' }}>
              Clear
            </button>
          )}
        </div>
        {error && <p style={{ color: '#d4183d', fontSize: '0.82rem', marginTop: '0.5rem' }}>{error}</p>}
        <p style={{ fontSize: '0.75rem', color: MUTED, marginTop: '0.5rem' }}>
          Try demo codes: <code style={{ backgroundColor: INPUT, padding: '0.1rem 0.4rem', borderRadius: '0.25rem' }}>ADW7X3M9KQ</code> or <code style={{ backgroundColor: INPUT, padding: '0.1rem 0.4rem', borderRadius: '0.25rem' }}>OKN4P8R2YZ</code>
        </p>
      </div>

      {/* No result */}
      {searched && !result && (
        <div style={{ textAlign: 'center', padding: '2.5rem', backgroundColor: CARD, border: `1px solid ${BORDER}`, borderRadius: '0.875rem', color: MUTED }}>
          <User size={36} style={{ margin: '0 auto 0.75rem', opacity: 0.35 }} />
          <p style={{ fontWeight: 600, marginBottom: '0.25rem', color: DARK }}>No visitor found</p>
          <p style={{ fontSize: '0.85rem' }}>The code <strong style={{ fontFamily: 'monospace' }}>{codeInput}</strong> doesn't match any registered visitor.</p>
        </div>
      )}

      {/* Visitor result */}
      {result && (
        <div>
          {/* Visitor card */}
          <div style={{ backgroundColor: CARD, border: `1px solid ${BORDER}`, borderRadius: '0.875rem', padding: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Avatar name={result.name} photo={result.photo} size={60} />
            <div style={{ flex: 1 }}>
              <h4 style={{ fontWeight: 700, color: DARK, fontSize: '1.05rem', marginBottom: '0.15rem' }}>{result.name}</h4>
              <p style={{ fontSize: '0.83rem', color: MUTED }}>{result.email}</p>
              <p style={{ fontSize: '0.83rem', color: MUTED }}>{result.phone}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '0.7rem', color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Code</p>
              <p style={{ fontFamily: 'monospace', fontWeight: 700, color: DARK, letterSpacing: '0.08em' }}>{codeInput}</p>
            </div>
          </div>

          {/* Eligible visits */}
          <p style={{ fontSize: '0.78rem', fontWeight: 600, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
            Eligible Visits ({visits.length})
          </p>
          <div className="space-y-3">
            {visits.map(v => (
              <div key={v.id} style={{ backgroundColor: CARD, border: `1px solid ${BORDER}`, borderRadius: '0.875rem', padding: '1.1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Avatar name={v.studentName} size={40} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, color: DARK, marginBottom: '0.1rem' }}>{v.studentName}</p>
                  <p style={{ fontSize: '0.8rem', color: MUTED }}>{v.matricNo} · {v.hall}, Room {v.room}</p>
                  {v.checkInTime && (
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      <span style={{ fontSize: '0.72rem', color: '#059669', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Clock size={11} /> In: {v.checkInTime}
                      </span>
                      {v.checkOutTime && (
                        <span style={{ fontSize: '0.72rem', color: MUTED, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Clock size={11} /> Out: {v.checkOutTime}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex-shrink-0">
                  {v.status === 'pending' && (
                    <button onClick={() => handleCheckIn(v.id)} style={{ backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '0.5rem', padding: '0.45rem 1rem', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                      Check In
                    </button>
                  )}
                  {v.status === 'checked-in' && (
                    <button onClick={() => handleCheckOut(v.id)} style={{ backgroundColor: '#f59e0b', color: '#fff', border: 'none', borderRadius: '0.5rem', padding: '0.45rem 1rem', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                      Check Out
                    </button>
                  )}
                  {v.status === 'checked-out' && (
                    <div className="flex items-center gap-1.5" style={{ fontSize: '0.82rem', color: MUTED, fontWeight: 600 }}>
                      <CheckCircle2 size={15} color="#10b981" /> Visited
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
