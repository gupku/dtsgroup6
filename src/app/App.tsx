import { useState } from 'react';
import { User, Shield, UserCheck, Settings, Menu, X, ArrowLeft, Eye, EyeOff, Building2, Info } from 'lucide-react';
import StudentPortal from './portals/StudentPortal';
import SecurityPortal from './portals/SecurityPortal';
import HallOfficerPortal from './portals/HallOfficerPortal';
import SchoolAdminPortal from './portals/SchoolAdminPortal';

type Page = 'home' | 'student' | 'security' | 'hall-officer' | 'admin';
type Step = 'institution' | 'login' | 'portal';

const BG     = '#F5F0E8';
const CARD   = '#F8F4EE';
const DARK   = '#030213';
const MUTED  = '#717182';
const BORDER = 'rgba(0,0,0,0.1)';
const INPUT  = '#EDE7DC';

// ── Password input (module-level to keep identity stable across renders) ──────
function PasswordInput({
  value, onChange, showPwd, onToggle, onEnter,
}: {
  value: string; onChange: (v: string) => void;
  showPwd: boolean; onToggle: () => void; onEnter: () => void;
}) {
  const st: React.CSSProperties = {
    backgroundColor: INPUT, border: `1px solid ${BORDER}`, borderRadius: '0.5rem',
    padding: '0.65rem 0.9rem', paddingRight: '2.8rem', width: '100%',
    color: DARK, outline: 'none', fontSize: '0.92rem',
  };
  return (
    <div style={{ position: 'relative' }}>
      <input type={showPwd ? 'text' : 'password'} value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onEnter()}
        style={st} placeholder="••••••••" />
      <button type="button" onClick={onToggle}
        style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: MUTED, display: 'flex' }}>
        {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

// ── Matric number formats per institution ─────────────────────────────────────
const MATRIC_PATTERNS: Record<string, {
  regex: RegExp; maxLen: number; example: string; hint: string;
  transform: (v: string) => string;
}> = {
  cu: {
    regex: /^\d{2}[A-Z]{2}\d{6}$/,
    maxLen: 10,
    example: '24CG036190',
    hint: '2-digit year + 2-letter dept code + 6 digits — e.g. 24CG036190',
    transform: (v) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10),
  },
  ui: {
    regex: /^\d{6}$/,
    maxLen: 6,
    example: '231456',
    hint: '6-digit number — e.g. 231456',
    transform: (v) => v.replace(/\D/g, '').slice(0, 6),
  },
  unilag: {
    regex: /^\d{9}$/,
    maxLen: 9,
    example: '090107029',
    hint: '9-digit number (set + dept + serial) — e.g. 090107029',
    transform: (v) => v.replace(/\D/g, '').slice(0, 9),
  },
  abu: {
    regex: /^U\d{2}[A-Z]{2}\d{4}$/,
    maxLen: 9,
    example: 'U12CS1006',
    hint: 'U + 2-digit year + dept code + 4 digits — e.g. U12CS1006',
    transform: (v) => {
      let s = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (s.length > 0 && s[0] !== 'U') s = 'U' + s.replace(/U/g, '');
      return s.slice(0, 9);
    },
  },
};

// ── Mock credential database (simulates institution-uploaded DBs) ──────────────
// In production these come from the uploaded CSV; here we hardcode demo entries.
const MOCK_DB: Record<string, {
  students:     Record<string, { password: string; name: string; hall: string; room: string }>;
  security:     Record<string, { password: string; name: string }>;
  hallOfficers: Record<string, { password: string; name: string }>;
  shiftCode:    string;
  adminPwd:     string;
}> = {
  cu: {
    students: {
      '24CG036190': { password: 'welcome24', name: 'Emmanuel Adewale',  hall: 'Paul Hall',   room: 'C204' },
      '23CS021456': { password: 'student23', name: 'Blessing Okeke',    hall: 'Peter Hall',  room: 'A108' },
      '22EE018003': { password: 'pass2022',  name: 'Tunde Adesanya',    hall: 'Daniel Hall', room: 'B310' },
    },
    security:     { 'SEC-0042': { password: 'SHIFT2026', name: 'Sgt. Bello Musa' } },
    hallOfficers: { 'HOF-0021': { password: 'officer21', name: 'Mrs. Amaka Okafor' } },
    shiftCode: 'SHIFT2026',
    adminPwd:  'CUADMIN2026',
  },
  ui: {
    students: {
      '231456': { password: 'uipass1', name: 'Adaeze Nwosu',    hall: 'Zik Hall',   room: '12A' },
      '220873': { password: 'uipass2', name: 'Seun Olatunji',   hall: 'Tedder Hall', room: '5B' },
    },
    security:     { 'SEC-0010': { password: 'SHIFT2026', name: 'Sgt. Afolabi James' } },
    hallOfficers: { 'HOF-0005': { password: 'officer05', name: 'Mr. Benson Eze' } },
    shiftCode: 'SHIFT2026',
    adminPwd:  'UIADMIN2026',
  },
  unilag: {
    students: {
      '090107029': { password: 'lagpass1', name: 'Chukwudi Eze',    hall: 'Fabian Hall', room: '22C' },
      '100404009': { password: 'lagpass2', name: 'Folake Williams', hall: 'Moremi Hall', room: '8A' },
    },
    security:     { 'SEC-0033': { password: 'SHIFT2026', name: 'Sgt. Remi Babatunde' } },
    hallOfficers: { 'HOF-0012': { password: 'officer12', name: 'Mrs. Ngozi Chukwu' } },
    shiftCode: 'SHIFT2026',
    adminPwd:  'UNILAGADMIN2026',
  },
  abu: {
    students: {
      'U12CS1006': { password: 'abupass1', name: 'Musa Ibrahim',    hall: 'Ribadu Hall', room: 'G14' },
      'U24CS1032': { password: 'abupass2', name: 'Fatima Aliyu',    hall: 'Ramat Hall',  room: 'C21' },
    },
    security:     { 'SEC-0055': { password: 'SHIFT2026', name: 'Sgt. Yusuf Maikano' } },
    hallOfficers: { 'HOF-0030': { password: 'officer30', name: 'Mr. Sani Bello' } },
    shiftCode: 'SHIFT2026',
    adminPwd:  'ABUADMIN2026',
  },
};

const INSTITUTIONS = [
  { id: 'cu',     name: 'Covenant University',     location: 'Ota, Ogun State' },
  { id: 'ui',     name: 'University of Ibadan',    location: 'Ibadan, Oyo State' },
  { id: 'unilag', name: 'University of Lagos',     location: 'Lagos, Lagos State' },
  { id: 'abu',    name: 'Ahmadu Bello University', location: 'Zaria, Kaduna State' },
];

const PORTALS = [
  { id: 'student',      title: 'Student Portal',      description: 'Register and manage your visitors',               icon: User,      color: 'bg-blue-500'   },
  { id: 'security',     title: 'Security Personnel',  description: 'Verify visitors using verification codes',        icon: Shield,    color: 'bg-green-500'  },
  { id: 'hall-officer', title: 'Hall Officer',         description: 'Manage visitor arrivals to your hall',           icon: UserCheck, color: 'bg-purple-500' },
  { id: 'admin',        title: 'Admin Panel',          description: 'Database management and portal control',         icon: Settings,  color: 'bg-orange-500' },
];

export default function App() {
  const [page, setPage]               = useState<Page>('home');
  const [step, setStep]               = useState<Step>('institution');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [institution, setInstitution] = useState('');
  const [instDraft, setInstDraft]     = useState('');

  const [matricNo,  setMatricNo]  = useState('');
  const [staffId,   setStaffId]   = useState('');
  const [verCode,   setVerCode]   = useState('');
  const [password,  setPassword]  = useState('');
  const [adminPwd,  setAdminPwd]  = useState('');
  const [showPwd,   setShowPwd]   = useState(false);
  const [error,     setError]     = useState('');
  const [showCreds, setShowCreds] = useState(false);

  // Resolved student/officer name after login (passed to portals)
  const [loggedInName, setLoggedInName] = useState('');
  const [loggedInHall, setLoggedInHall] = useState('Paul Hall');

  const portal       = PORTALS.find(p => p.id === page);
  const selectedInst = INSTITUTIONS.find(i => i.id === institution);
  const db           = MOCK_DB[institution as keyof typeof MOCK_DB];
  const pattern      = MATRIC_PATTERNS[institution as keyof typeof MATRIC_PATTERNS];

  const resetForm = () => {
    setMatricNo(''); setStaffId(''); setVerCode('');
    setPassword(''); setAdminPwd(''); setShowPwd(false); setError('');
    setShowCreds(false); setLoggedInName(''); setLoggedInHall('Paul Hall');
  };

  const goHome = () => {
    setPage('home'); setStep('institution');
    setInstitution(''); setInstDraft('');
    resetForm();
  };

  const goToPortal = (id: Page) => {
    setPage(id); setStep('institution');
    setInstDraft(''); resetForm();
  };

  const handleInstitutionNext = () => {
    if (!instDraft) return setError('Please select your institution.');
    setInstitution(instDraft);
    setError('');
    setStep('login');
  };

  const handleLogin = () => {
    setError('');
    if (!db) return setError('Institution database not loaded. Please contact your admin.');

    if (page === 'student') {
      if (!matricNo.trim()) return setError('Please enter your Matric Number.');
      if (pattern && !pattern.regex.test(matricNo))
        return setError(`Invalid format. Expected: ${pattern.example}`);
      if (!password.trim()) return setError('Please enter your password.');
      const record = db.students[matricNo];
      if (!record) return setError('Matric number not found in institution database.');
      if (record.password !== password) return setError('Incorrect password. Please try again.');
      setLoggedInName(record.name);
      setLoggedInHall(record.hall);
    }

    if (page === 'security') {
      if (!staffId.trim())  return setError('Please enter your Staff ID.');
      if (!verCode.trim())  return setError('Please enter your on-duty shift code.');
      const record = db.security[staffId];
      if (!record) return setError('Staff ID not found in institution database.');
      if (verCode.toUpperCase() !== db.shiftCode)
        return setError('Invalid shift code. Please check with your supervisor.');
      setLoggedInName(record.name);
    }

    if (page === 'hall-officer') {
      if (!staffId.trim())  return setError('Please enter your Staff ID.');
      if (!password.trim()) return setError('Please enter your password.');
      const record = db.hallOfficers[staffId];
      if (!record) return setError('Staff ID not found in institution database.');
      if (record.password !== password) return setError('Incorrect password. Please try again.');
      setLoggedInName(record.name);
    }

    if (page === 'admin') {
      if (!adminPwd.trim()) return setError('Please enter the admin password.');
      if (adminPwd !== db.adminPwd) return setError('Incorrect admin password.');
    }

    setStep('portal');
  };

  // ── Shared styles ─────────────────────────────────────────────────────────────
  const inputSt: React.CSSProperties = {
    backgroundColor: INPUT, border: `1px solid ${BORDER}`, borderRadius: '0.5rem',
    padding: '0.65rem 0.9rem', width: '100%', color: DARK, outline: 'none', fontSize: '0.92rem',
  };
  const labelSt: React.CSSProperties = {
    display: 'block', marginBottom: '0.35rem', fontWeight: 600,
    fontSize: '0.8rem', color: DARK, textTransform: 'uppercase', letterSpacing: '0.04em',
  };
  const fieldWrap: React.CSSProperties = { marginBottom: '1.1rem' };
  const cardWrap: React.CSSProperties = {
    maxWidth: 440, margin: '2rem auto', backgroundColor: CARD,
    borderRadius: '1rem', padding: '2.5rem',
    border: `1px solid ${BORDER}`, boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
  };
  const btnPrimary: React.CSSProperties = {
    width: '100%', padding: '0.7rem', borderRadius: '0.5rem',
    backgroundColor: DARK, color: '#fff', fontWeight: 600,
    fontSize: '0.95rem', cursor: 'pointer', border: 'none', marginTop: '0.25rem',
  };

  // Matric input: live format indicator
  const matricOk = pattern ? pattern.regex.test(matricNo) : true;
  const matricBorder = matricNo.length > 0
    ? `1px solid ${matricOk ? '#10b981' : '#d4183d'}`
    : `1px solid ${BORDER}`;

  // ── Institution select ────────────────────────────────────────────────────────
  const renderInstitution = () => (
    <div style={cardWrap}>
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <div style={{ width: 56, height: 56, borderRadius: '0.875rem', backgroundColor: DARK, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>
          <Building2 size={26} color="#fff" />
        </div>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: DARK, marginBottom: '0.25rem' }}>Select Your Institution</h2>
        <p style={{ fontSize: '0.85rem', color: MUTED }}>Choose the institution you belong to</p>
      </div>

      <div style={fieldWrap}>
        <label style={labelSt}>Institution</label>
        <select value={instDraft} onChange={e => { setInstDraft(e.target.value); setError(''); }}
          style={{ ...inputSt, cursor: 'pointer', appearance: 'auto' }}>
          <option value="">— Select institution —</option>
          {INSTITUTIONS.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
        {instDraft && (
          <p style={{ fontSize: '0.78rem', color: MUTED, marginTop: '0.35rem' }}>
            {INSTITUTIONS.find(i => i.id === instDraft)?.location}
          </p>
        )}
      </div>

      {error && <p style={{ color: '#d4183d', fontSize: '0.82rem', marginBottom: '0.75rem', textAlign: 'center' }}>{error}</p>}
      <button style={btnPrimary} onClick={handleInstitutionNext}>Continue</button>
      <button onClick={goHome} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', margin: '1rem auto 0', background: 'none', border: 'none', cursor: 'pointer', color: MUTED, fontSize: '0.85rem' }}>
        <ArrowLeft size={14} /> Back to Home
      </button>
    </div>
  );

  // ── Login form ────────────────────────────────────────────────────────────────
  const renderLogin = () => {
    const Icon = portal?.icon ?? User;

    // Demo credentials hint for each portal
    const demoCreds = db ? (() => {
      if (page === 'student') {
        const entries = Object.entries(db.students);
        return entries.map(([m, r]) => `${m} / ${r.password}`).join('   ·   ');
      }
      if (page === 'security') {
        const entries = Object.entries(db.security);
        return entries.map(([id]) => `${id} / shift: ${db.shiftCode}`).join('   ·   ');
      }
      if (page === 'hall-officer') {
        const entries = Object.entries(db.hallOfficers);
        return entries.map(([id, r]) => `${id} / ${r.password}`).join('   ·   ');
      }
      if (page === 'admin') return `Password: ${db.adminPwd}`;
      return '';
    })() : '';

    return (
      <div style={cardWrap}>
        {/* Institution badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: INPUT, borderRadius: '2rem', padding: '0.35rem 0.9rem', width: 'fit-content', margin: '0 auto 1.5rem', fontSize: '0.8rem', color: MUTED }}>
          <Building2 size={12} />
          {selectedInst?.name}
          <button onClick={() => { setStep('institution'); setError(''); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: MUTED, padding: 0, display: 'flex', marginLeft: '0.2rem' }}>
            <X size={11} />
          </button>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div className={`${portal?.color} w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-3`}>
            <Icon size={26} className="text-white" />
          </div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: DARK, marginBottom: '0.25rem' }}>{portal?.title}</h2>
          <p style={{ fontSize: '0.85rem', color: MUTED }}>Sign in to access this portal</p>
        </div>

        {/* Student */}
        {page === 'student' && (
          <>
            <div style={fieldWrap}>
              <label style={labelSt}>Matric Number</label>
              <input
                style={{ ...inputSt, border: matricBorder }}
                placeholder={pattern?.example ?? 'Enter matric number'}
                value={matricNo}
                maxLength={pattern?.maxLen}
                onChange={e => setMatricNo(pattern ? pattern.transform(e.target.value) : e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
              />
              {pattern && (
                <p style={{ fontSize: '0.72rem', color: matricNo.length > 0 ? (matricOk ? '#10b981' : '#d4183d') : MUTED, marginTop: '0.3rem' }}>
                  {pattern.hint}
                </p>
              )}
            </div>
            <div style={fieldWrap}>
              <label style={labelSt}>Password</label>
              <PasswordInput value={password} onChange={setPassword} showPwd={showPwd} onToggle={() => setShowPwd(p => !p)} onEnter={handleLogin} />
            </div>
          </>
        )}

        {/* Security */}
        {page === 'security' && (
          <>
            <div style={fieldWrap}>
              <label style={labelSt}>Staff ID</label>
              <input style={inputSt} placeholder="e.g. SEC-0042" value={staffId}
                onChange={e => setStaffId(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && handleLogin()} />
            </div>
            <div style={fieldWrap}>
              <label style={labelSt}>On-Duty Shift Code</label>
              <input style={inputSt} placeholder="Enter today's shift code" value={verCode}
                onChange={e => setVerCode(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && handleLogin()} />
            </div>
          </>
        )}

        {/* Hall Officer */}
        {page === 'hall-officer' && (
          <>
            <div style={fieldWrap}>
              <label style={labelSt}>Staff ID</label>
              <input style={inputSt} placeholder="e.g. HOF-0021" value={staffId}
                onChange={e => setStaffId(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && handleLogin()} />
            </div>
            <div style={fieldWrap}>
              <label style={labelSt}>Password</label>
              <PasswordInput value={password} onChange={setPassword} showPwd={showPwd} onToggle={() => setShowPwd(p => !p)} onEnter={handleLogin} />
            </div>
          </>
        )}

        {/* Admin */}
        {page === 'admin' && (
          <div style={fieldWrap}>
            <label style={labelSt}>Admin Password</label>
            <PasswordInput value={adminPwd} onChange={setAdminPwd} showPwd={showPwd} onToggle={() => setShowPwd(p => !p)} onEnter={handleLogin} />
          </div>
        )}

        {error && <p style={{ color: '#d4183d', fontSize: '0.82rem', marginBottom: '0.75rem', textAlign: 'center' }}>{error}</p>}
        <button style={btnPrimary} onClick={handleLogin}>Sign In</button>

        {/* Demo credentials toggle */}
        {demoCreds && (
          <div style={{ marginTop: '1rem' }}>
            <button
              onClick={() => setShowCreds(s => !s)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'none', border: 'none', cursor: 'pointer', color: MUTED, fontSize: '0.78rem', margin: '0 auto' }}
            >
              <Info size={12} /> {showCreds ? 'Hide' : 'Show'} demo credentials
            </button>
            {showCreds && (
              <div style={{ marginTop: '0.5rem', backgroundColor: INPUT, borderRadius: '0.4rem', padding: '0.6rem 0.8rem', fontSize: '0.74rem', color: DARK, fontFamily: 'monospace', lineHeight: 1.7, textAlign: 'center' }}>
                {demoCreds}
              </div>
            )}
          </div>
        )}

        <button onClick={() => { setStep('institution'); setError(''); }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', margin: '0.75rem auto 0', background: 'none', border: 'none', cursor: 'pointer', color: MUTED, fontSize: '0.85rem' }}>
          <ArrowLeft size={14} /> Back
        </button>
      </div>
    );
  };

  // ── Portal content ────────────────────────────────────────────────────────────
  const renderPortalContent = () => {
    const inst     = selectedInst!;
    const onSignOut = () => { setStep('login'); resetForm(); };
    switch (page) {
      case 'student':
        return <StudentPortal institution={inst} studentName={loggedInName} matricNo={matricNo} onSignOut={onSignOut} />;
      case 'security':
        return <SecurityPortal institution={inst} officerName={loggedInName} onSignOut={onSignOut} />;
      case 'hall-officer':
        return <HallOfficerPortal institution={inst} officerName={loggedInName} hall={loggedInHall || 'Main Hall'} onSignOut={onSignOut} />;
      case 'admin':
        return <SchoolAdminPortal institution={inst} onSignOut={onSignOut} />;
      default:
        return null;
    }
  };

  const pageTitle = page === 'home' ? 'Dashboard' : (portal?.title ?? '');

  return (
    <div className="flex h-screen" style={{ backgroundColor: BG }}>
      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 overflow-hidden flex-shrink-0`}
        style={{ backgroundColor: BG, borderRight: `1px solid ${BORDER}` }}
      >
        <div className="p-6 h-full flex flex-col">
          <button onClick={goHome} className="text-left hover:opacity-70 transition-opacity mb-8" style={{ color: DARK }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.01em', lineHeight: 1.3, display: 'block' }}>
              Visitor<br />Management
            </span>
          </button>

          <nav className="space-y-1 flex-1">
            {PORTALS.map(p => {
              const Icon  = p.icon;
              const active = page === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => goToPortal(p.id as Page)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${active ? `${p.color} text-white shadow-sm` : 'hover:bg-black/5'}`}
                  style={!active ? { color: DARK } : {}}
                >
                  <Icon size={17} />
                  <span style={{ fontSize: '0.87rem', fontWeight: 500 }}>{p.title}</span>
                </button>
              );
            })}
          </nav>

          <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: '1rem', fontSize: '0.72rem', color: MUTED, lineHeight: 1.6 }}>
            <p style={{ fontWeight: 600, marginBottom: '0.15rem' }}>Operating hours</p>
            <p>Saturdays & Sundays only</p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto flex flex-col min-w-0">
        {/* Top bar */}
        <div className="flex items-center gap-3 px-6 py-4 flex-shrink-0" style={{ backgroundColor: BG, borderBottom: `1px solid ${BORDER}` }}>
          <button onClick={() => setSidebarOpen(o => !o)} className="p-2 rounded-lg hover:bg-black/5 transition flex-shrink-0">
            {sidebarOpen ? <X size={19} color={DARK} /> : <Menu size={19} color={DARK} />}
          </button>
          <div className="flex items-center gap-2 min-w-0">
            {page !== 'home' && selectedInst && (
              <span style={{ fontSize: '0.85rem', color: MUTED, whiteSpace: 'nowrap' }}>{selectedInst.name} /</span>
            )}
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: DARK, whiteSpace: 'nowrap' }}>{pageTitle}</h2>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 md:p-8">
          {page === 'home' && (
            <div style={{ maxWidth: 680 }}>
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: DARK, marginBottom: '0.35rem' }}>Welcome</h3>
                <p style={{ color: MUTED }}>Select a portal to continue</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PORTALS.map(p => {
                  const Icon = p.icon;
                  return (
                    <button
                      key={p.id}
                      onClick={() => goToPortal(p.id as Page)}
                      className="rounded-xl p-5 text-left group hover:shadow-md transition-all"
                      style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}
                    >
                      <div className={`${p.color} w-11 h-11 rounded-xl flex items-center justify-center mb-3 group-hover:scale-105 transition-transform`}>
                        <Icon size={20} className="text-white" />
                      </div>
                      <h4 style={{ fontWeight: 600, color: DARK, marginBottom: '0.25rem', fontSize: '0.95rem' }}>{p.title}</h4>
                      <p style={{ fontSize: '0.82rem', color: MUTED }}>{p.description}</p>
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: '2rem', padding: '1rem 1.25rem', backgroundColor: CARD, border: `1px solid ${BORDER}`, borderRadius: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981', flexShrink: 0 }} />
                <p style={{ fontSize: '0.8rem', color: MUTED }}>
                  <strong style={{ color: DARK }}>Visitor?</strong> You don't need to log in. Your verification code will be sent to your email when a student registers you.
                </p>
              </div>
            </div>
          )}

          {page !== 'home' && step === 'institution' && renderInstitution()}
          {page !== 'home' && step === 'login'       && renderLogin()}
          {page !== 'home' && step === 'portal'      && renderPortalContent()}
        </div>
      </main>
    </div>
  );
}
