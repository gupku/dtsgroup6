import { useState } from 'react';
import { LogOut, Bell, CheckCheck, Clock } from 'lucide-react';

const CARD   = '#F8F4EE';
const DARK   = '#030213';
const MUTED  = '#717182';
const BORDER = 'rgba(0,0,0,0.1)';
const INPUT  = '#EDE7DC';

const AVATAR_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'];

function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const initials = name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const colorIdx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', backgroundColor: AVATAR_COLORS[colorIdx], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: size * 0.34, flexShrink: 0 }}>
      {initials}
    </div>
  );
}

type Alert = {
  id: string;
  visitorName: string;
  studentName: string;
  room: string;
  arrivalTime: string;
  securityOfficer: string;
  acknowledged: boolean;
};

const INITIAL_ALERTS: Alert[] = [
  {
    id: '1',
    visitorName: 'Mrs. Folake Adewale',
    studentName: 'Emmanuel Adewale',
    room: 'C204',
    arrivalTime: '10:32 AM',
    securityOfficer: 'Sgt. Bello Musa',
    acknowledged: false,
  },
  {
    id: '2',
    visitorName: 'Mr. James Olu',
    studentName: 'Chiamaka Olu',
    room: 'B107',
    arrivalTime: '10:18 AM',
    securityOfficer: 'Sgt. Bello Musa',
    acknowledged: true,
  },
];

type Props = {
  institution: { id: string; name: string };
  officerName: string;
  hall: string;
  onSignOut: () => void;
};

export default function HallOfficerPortal({ institution, officerName, hall, onSignOut }: Props) {
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);

  const handleAcknowledge = (id: string) => {
    setAlerts(a => a.map(x => x.id === id ? { ...x, acknowledged: true } : x));
  };

  const newCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <div style={{ maxWidth: 680 }}>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: DARK, marginBottom: '0.2rem' }}>
            {officerName || 'Hall Officer'}
          </h3>
          <p style={{ fontSize: '0.85rem', color: MUTED }}>
            Hall Officer · {hall} · {institution.name}
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <div style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#10b981' }} />
            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>On duty</span>
          </div>
        </div>
        <button onClick={onSignOut} className="flex items-center gap-2 hover:opacity-70 transition" style={{ fontSize: '0.82rem', color: MUTED, background: 'none', border: `1px solid ${BORDER}`, borderRadius: '0.5rem', padding: '0.4rem 0.8rem', cursor: 'pointer' }}>
          <LogOut size={13} /> Sign Out
        </button>
      </div>

      {/* Alert count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div className="flex items-center gap-2" style={{ backgroundColor: newCount > 0 ? '#fef9c3' : CARD, border: `1px solid ${newCount > 0 ? '#fde047' : BORDER}`, borderRadius: '0.5rem', padding: '0.5rem 1rem' }}>
          <Bell size={15} color={newCount > 0 ? '#ca8a04' : MUTED} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: newCount > 0 ? '#ca8a04' : MUTED }}>
            {newCount > 0 ? `${newCount} new arrival${newCount > 1 ? 's' : ''}` : 'No new arrivals'}
          </span>
        </div>
        <span style={{ fontSize: '0.8rem', color: MUTED }}>{alerts.length} total today</span>
      </div>

      {/* Alerts list */}
      <div className="space-y-3">
        {alerts.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: MUTED }}>
            <Bell size={32} style={{ margin: '0 auto 0.75rem', opacity: 0.3 }} />
            <p>No visitor arrivals yet today.</p>
          </div>
        )}
        {alerts.map(alert => (
          <div
            key={alert.id}
            style={{
              backgroundColor: CARD,
              border: `1px solid ${alert.acknowledged ? BORDER : '#fde047'}`,
              borderRadius: '0.875rem',
              padding: '1.25rem',
              opacity: alert.acknowledged ? 0.7 : 1,
              transition: 'all 0.2s',
            }}
          >
            {!alert.acknowledged && (
              <div style={{ backgroundColor: '#fef9c3', borderRadius: '0.4rem', padding: '0.5rem 0.75rem', marginBottom: '0.875rem', fontSize: '0.83rem', color: '#854d0e', lineHeight: 1.6 }}>
                <strong>{alert.visitorName}</strong> is coming to your hall.
                {' '}Call <strong>{alert.studentName}</strong> in Room <strong>{alert.room}</strong> to wait at the visit room.
                {' '}Accord him/her with necessary respect.
              </div>
            )}

            <div className="flex items-center gap-3">
              <Avatar name={alert.visitorName} size={44} />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, color: DARK, marginBottom: '0.1rem' }}>{alert.visitorName}</p>
                <p style={{ fontSize: '0.8rem', color: MUTED }}>
                  Visiting <strong style={{ color: DARK }}>{alert.studentName}</strong> · Room {alert.room}
                </p>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <span style={{ fontSize: '0.72rem', color: MUTED, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={11} /> Arrived {alert.arrivalTime}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: MUTED }}>
                    Checked in by {alert.securityOfficer}
                  </span>
                </div>
              </div>
              <div className="flex-shrink-0">
                {alert.acknowledged ? (
                  <div className="flex items-center gap-1.5" style={{ fontSize: '0.8rem', color: MUTED, fontWeight: 600 }}>
                    <CheckCheck size={14} color="#10b981" /> Acknowledged
                  </div>
                ) : (
                  <button
                    onClick={() => handleAcknowledge(alert.id)}
                    style={{ backgroundColor: DARK, color: '#fff', border: 'none', borderRadius: '0.5rem', padding: '0.45rem 1rem', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </div>

            {alert.acknowledged && (
              <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: `1px solid ${BORDER}`, fontSize: '0.75rem', color: MUTED }}>
                Alert acknowledged
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
