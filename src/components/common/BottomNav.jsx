// File: src/components/common/BottomNav.jsx
import './Common.css';

/**
 * Fixed mobile-first bottom navigation bar gated by admin role.
 * - Admins (isAdmin === true): 5 slots (Home, Students, + FAB, Report, Admin).
 * - Students (isAdmin === false): 3 slots (Home, Study Materials center FAB, Settings).
 */
export default function BottomNav({ activeTab, isAdmin = false, onSelectTab }){
  const homeSlot = {
    id: 'home',
    label: 'Home',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
      </svg>
    )
  };

  const studyFabIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );

  const plusFabIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );

  const slots = isAdmin
    ? [
        homeSlot,
        {
          id: 'students',
          label: 'Students',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          )
        },
        { id: 'mark', isFab: true, label: 'Mark / Scan Attendance', icon: plusFabIcon },
        {
          id: 'report',
          label: 'Report',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 20V10M12 20V4M6 20v-6" />
            </svg>
          )
        },
        {
          id: 'admin',
          label: 'Admin',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
            </svg>
          )
        }
      ]
    : [
        homeSlot,
        { id: 'study', isFab: true, label: 'Study Materials', icon: studyFabIcon },
        {
          id: 'studentSettings',
          label: 'Settings',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          )
        }
      ];

  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <div
        className="bottom-nav-inner"
        style={{ gridTemplateColumns: `repeat(${slots.length}, 1fr)` }}
      >
        {slots.map(function(slot){
          const isActive = activeTab === slot.id;
          if(slot.isFab){
            return (
              <div key={slot.id} className="bottom-nav-fab-slot">
                <button
                  type="button"
                  className={'bottom-nav-fab' + (isActive ? ' active' : '')}
                  aria-label={slot.label}
                  title={slot.label}
                  onClick={function(){ onSelectTab(slot.id); }}
                >
                  {slot.icon}
                </button>
              </div>
            );
          }
          return (
            <button
              key={slot.id}
              type="button"
              className={'bottom-nav-btn' + (isActive ? ' active' : '')}
              aria-current={isActive ? 'page' : undefined}
              onClick={function(){ onSelectTab(slot.id); }}
            >
              {slot.icon}
              <span className="bottom-nav-label">{slot.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
