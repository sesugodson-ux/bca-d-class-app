// File: src/pages/Home/Home.jsx
import DisclaimerNote from '../../components/common/DisclaimerNote';
import ProgressRing from '../../components/common/ProgressRing';
import { APP_MODULES, HOURS } from '../../utils/constants';
import './Home.css';

function greetingForHour(){
  const h = new Date().getHours();
  if(h < 12) return 'Good Morning,';
  if(h < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

function toTitleCase(str){
  return String(str || '').trim().toLowerCase().replace(/\b\w/g, function(c){ return c.toUpperCase(); });
}

function initialsFor(name){
  const parts = String(name || 'BC').trim().split(/\s+/).filter(Boolean);
  if(parts.length === 0) return 'BC';
  if(parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const HOUR_BAR_COLORS = ['#6C44D9', '#16A34A', '#D97706', '#DB2777', '#2563EB'];

export default function Home({
  currentUser,
  adminName = '',
  className = 'II BCA D',
  timetable,
  currentDayOrder,
  studentPermissions,
  homeStats = {},
  todaySavedHours = [],
  onModuleClick,
  onQuickAction,
  onQuickDownloadPdf,
  onLogout
}){
  const isAdmin = currentUser.role === 'admin';
  const cleanAdminName = (adminName || '').trim();
  const hasAdminName = isAdmin && cleanAdminName !== '' && cleanAdminName !== 'XX';
  const displayName = isAdmin
    ? (hasAdminName ? toTitleCase(cleanAdminName) : 'Admin')
    : toTitleCase(currentUser.name || currentUser.rollNo || 'Student');
  const pct = homeStats.overallPercent;
  const savedSet = new Set(todaySavedHours);

  // Additional modules not directly pinned to the top quick actions
  const secondaryIds = ['studyMaterials', 'semesterResults', 'adminSettings'];
  const visibleSecondaryModules = APP_MODULES.filter(function(m){
    if(secondaryIds.indexOf(m.id) === -1) return false;
    return isAdmin ? true : studentPermissions[m.id] === true;
  });
  const cardClasses = ['mode-card-tertiary', 'mode-card-quaternary', 'mode-card-quinary'];

  return (
    <section className="view active">
      {/* Greeting Header */}
      <div className="home-greeting-row">
        <div>
          <p className="home-greeting-sub">{greetingForHour()}</p>
          <div className="home-greeting-name-row">
            <h2 className="home-greeting-name">{displayName} 👋</h2>
            {hasAdminName && <span className="home-admin-badge">Admin</span>}
          </div>
          <span className="home-class-pill">
            <span className="home-class-dot"></span>
            {className} • Day Order {currentDayOrder}
          </span>
        </div>
        <div className="home-avatar" aria-hidden="true">{initialsFor(displayName)}</div>
      </div>

      {/* Circular Progress Card */}
      <button
        type="button"
        className="card home-progress-card"
        onClick={function(){ onModuleClick('myAttendance'); }}
      >
        <div className="home-progress-left">
          <ProgressRing
            percent={pct != null ? pct : 0}
            size={74}
            strokeWidth={7}
            label={pct != null ? pct + '%' : '—'}
          />
          <div>
            <div className="home-progress-title">
              {isAdmin ? 'Class Attendance Overview' : 'Overall Attendance'}
            </div>
            <div className="home-progress-meta">
              {homeStats.conductedHours > 0
                ? `${homeStats.attendedHours} / ${homeStats.conductedHours} hours`
                : 'No attendance saved yet'}
            </div>
            <div className="home-progress-sub">{className} · Semester 4</div>
          </div>
        </div>
        <svg className="home-progress-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {/* 2x2 Quick Stat Grid */}
      <div className="home-stat-grid">
        <div className="home-stat-card">
          <span className="home-stat-icon lavender">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
          </span>
          <div>
            <div className="home-stat-label">Active Students</div>
            <div className="home-stat-value">{homeStats.activeCount ?? '—'}</div>
          </div>
        </div>
        <div className="home-stat-card">
          <span className="home-stat-icon green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </span>
          <div>
            <div className="home-stat-label">Hours Saved Today</div>
            <div className="home-stat-value">{homeStats.todaySavedCount ?? 0} / {HOURS.length}</div>
          </div>
        </div>
        <div className="home-stat-card">
          <span className="home-stat-icon red">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>
          </span>
          <div>
            <div className="home-stat-label">Total Absent Today</div>
            <div className="home-stat-value">{homeStats.todayAbsentCount ?? 0}</div>
          </div>
        </div>
        <div className="home-stat-card">
          <span className="home-stat-icon amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          </span>
          <div>
            <div className="home-stat-label">Current Day Order</div>
            <div className="home-stat-value">Order {currentDayOrder}</div>
          </div>
        </div>
      </div>

      {/* Quick Actions Row */}
      <div className="home-section-head">
        <h3 className="home-section-title">Quick Actions</h3>
      </div>
      <div className="quick-actions-grid">
        <button type="button" className="quick-action-tile" onClick={function(){ onQuickAction('mark'); }}>
          <span className="quick-action-icon purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          </span>
          <span className="quick-action-label">Scan Note</span>
        </button>
        <button type="button" className="quick-action-tile" onClick={function(){ onQuickAction('mark'); }}>
          <span className="quick-action-icon amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
          </span>
          <span className="quick-action-label">Mark Grid</span>
        </button>
        <button type="button" className="quick-action-tile" onClick={function(){ onQuickAction('students'); }}>
          <span className="quick-action-icon teal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          </span>
          <span className="quick-action-label">Search Student</span>
        </button>
        <button type="button" className="quick-action-tile" onClick={onQuickDownloadPdf}>
          <span className="quick-action-icon pink">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </span>
          <span className="quick-action-label">Download PDF</span>
        </button>
      </div>

      {/* Today's Timetable Preview (Hour 1-5) */}
      <div className="home-section-head">
        <h3 className="home-section-title">Today's Timetable · Day Order {currentDayOrder}</h3>
        {(isAdmin || studentPermissions.adminSettings) && (
          <button type="button" className="link-btn" style={{padding:'2px 4px'}} onClick={function(){ onQuickAction('admin'); }}>
            Edit Slots
          </button>
        )}
      </div>
      <div className="timetable-preview-list">
        {HOURS.map(function(hour, idx){
          const subject = (timetable[currentDayOrder + '-' + hour] || '').trim() || '—';
          const isSaved = savedSet.has(hour);
          return (
            <div key={hour} className="tt-preview-row">
              <div className="tt-preview-left">
                <span className="tt-preview-bar" style={{ background: HOUR_BAR_COLORS[idx % HOUR_BAR_COLORS.length] }}></span>
                <div style={{ minWidth: 0 }}>
                  <div className="tt-preview-subject">{subject}</div>
                  <div className="tt-preview-sub">Hour {hour} · Day Order {currentDayOrder}</div>
                </div>
              </div>
              <span className={'tt-preview-pill ' + (isSaved ? 'saved' : 'pending')}>
                {isSaved ? 'Saved' : 'Scheduled'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Additional Class Modules */}
      {visibleSecondaryModules.length > 0 && (
        <>
          <div className="home-section-head">
            <h3 className="home-section-title">More Tools</h3>
          </div>
          {visibleSecondaryModules.map(function(m, idx){
            return (
              <button
                key={m.id}
                type="button"
                className={'mode-card ' + cardClasses[idx % cardClasses.length]}
                onClick={function(){ onModuleClick(m.id); }}
              >
                <span className="mode-card-icon">{m.icon}</span>
                <span className="mode-card-text">
                  <span className="mode-card-title">{m.name}</span>
                  <span className="mode-card-sub">{m.sub}</span>
                </span>
                <span className="mode-card-chevron">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                </span>
              </button>
            );
          })}
        </>
      )}

      <DisclaimerNote />
      <button type="button" className="btn btn-secondary" onClick={onLogout} style={{ marginTop: '18px' }}>Logout</button>
      <p className="app-footer">Created by GODSON S</p>
    </section>
  );
}
