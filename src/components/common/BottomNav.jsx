// File: src/components/common/BottomNav.jsx
import './Common.css';

/**
 * Fixed 5-slot mobile-first bottom navigation bar with center floating + action button.
 */
export default function BottomNav({ activeTab, onSelectTab }){
  const slots = [
    {
      id: 'home',
      label: 'Home',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
      )
    },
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
    { id: 'mark', isFab: true, label: 'Mark / Scan Attendance' },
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
  ];

  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <div className="bottom-nav-inner">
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
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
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
