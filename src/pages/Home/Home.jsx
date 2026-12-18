// File: src/pages/Home/Home.jsx
import { useState, useEffect } from 'react';
import DisclaimerNote from '../../components/common/DisclaimerNote';
import ProgressRing from '../../components/common/ProgressRing';
import { APP_MODULES, HOUR_TIMINGS } from '../../utils/constants';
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

function toMinutes(hhmm){
  const parts = String(hhmm || '').split(':').map(Number);
  return (parts[0] || 0) * 60 + (parts[1] || 0);
}

export default function Home({
  currentUser,
  userDisplayName = '',
  className = 'II BCA D',
  timetable,
  currentDayOrder,
  studentPermissions,
  personalStats = {},
  todaySavedHours = [],
  onModuleClick,
  onOpenMyAttendanceSem4,
  onQuickDownloadPdf,
  onLogout
}){
  const isAdmin = currentUser.role === 'admin';
  const rawName = (userDisplayName || '').trim();
  const displayName = (rawName && rawName !== 'XX')
    ? toTitleCase(rawName)
    : (currentUser.rollNo || 'Student');
  const rollLabel = personalStats.rollNo || currentUser.rollNo || '';
  const pct = personalStats.overallPercent;
  const savedSet = new Set(todaySavedHours);

  const [now, setNow] = useState(function(){ return new Date(); });
  useEffect(function(){
    const timer = setInterval(function(){ setNow(new Date()); }, 30000);
    return function(){ clearInterval(timer); };
  }, []);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const isBreakNow = nowMinutes >= toMinutes('16:15') && nowMinutes < toMinutes('16:30');

  // Student-first modules below the timeline
  const secondaryIds = ['studyMaterials', 'semesterResults'];
  const visibleSecondaryModules = APP_MODULES.filter(function(m){
    if(secondaryIds.indexOf(m.id) === -1) return false;
    return isAdmin ? true : studentPermissions[m.id] === true;
  });
  const cardClasses = ['mode-card-tertiary', 'mode-card-quaternary'];

  const openReport = function(){
    if(onOpenMyAttendanceSem4) onOpenMyAttendanceSem4();
    else onModuleClick('myAttendance');
  };

  return (
    <section className="view active">
      {/* Personal Student Greeting Header */}
      <div className="home-greeting-row">
        <div>
          <p className="home-greeting-sub">{greetingForHour()}</p>
          <div className="home-greeting-name-row">
            <h2 className="home-greeting-name">{displayName} 👋</h2>
          </div>
          <span className="home-class-pill">
            <span className="home-class-dot"></span>
            {className}{rollLabel ? ` • Roll No ${rollLabel}` : ''} • Day Order {currentDayOrder}
          </span>
        </div>
        <div className="home-avatar" aria-hidden="true">{initialsFor(displayName)}</div>
      </div>

      {/* Personal Attendance Overview (4th Semester) */}
      <button
        type="button"
        className="card home-progress-card"
        onClick={openReport}
      >
        <div className="home-progress-left">
          <ProgressRing
            percent={pct != null ? pct : 0}
            size={74}
            strokeWidth={7}
            label={pct != null ? pct + '%' : '—'}
          />
          <div style={{ minWidth: 0 }}>
            <div className="home-progress-title">Personal Attendance (4th Semester)</div>
            <div className="home-progress-meta">
              {personalStats.conductedHours > 0
                ? `${personalStats.presentHours} present of ${personalStats.conductedHours} conducted hours`
                : 'No 4th Semester attendance saved yet'}
            </div>
            <div className="home-progress-sub">{className} · Tap to view your 4th Sem report</div>
          </div>
        </div>
        <svg className="home-progress-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {/* 2x2 Personal Quick Stat Grid */}
      <div className="home-stat-grid">
        <div className="home-stat-card">
          <span className="home-stat-icon green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </span>
          <div>
            <div className="home-stat-label">Present Hours</div>
            <div className="home-stat-value">{personalStats.presentHours ?? 0}</div>
          </div>
        </div>
        <div className="home-stat-card">
          <span className="home-stat-icon red">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>
          </span>
          <div>
            <div className="home-stat-label">Absent Hours</div>
            <div className="home-stat-value">{personalStats.absentHours ?? 0}</div>
          </div>
        </div>
        <div className="home-stat-card">
          <span className="home-stat-icon lavender">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/></svg>
          </span>
          <div>
            <div className="home-stat-label">Missed Days</div>
            <div className="home-stat-value">{personalStats.missedDays ?? 0}</div>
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

      {/* Student Quick Actions Row */}
      <div className="home-section-head">
        <h3 className="home-section-title">Quick Actions</h3>
      </div>
      <div className="quick-actions-grid">
        <button type="button" className="quick-action-tile" onClick={openReport}>
          <span className="quick-action-icon purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
          </span>
          <span className="quick-action-label">My Report</span>
        </button>
        <button type="button" className="quick-action-tile" onClick={onQuickDownloadPdf}>
          <span className="quick-action-icon pink">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </span>
          <span className="quick-action-label">My PDF</span>
        </button>
        {(isAdmin || studentPermissions.studyMaterials) && (
          <button type="button" className="quick-action-tile" onClick={function(){ onModuleClick('studyMaterials'); }}>
            <span className="quick-action-icon teal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            </span>
            <span className="quick-action-label">Study Notes</span>
          </button>
        )}
        {(isAdmin || studentPermissions.semesterResults) && (
          <button type="button" className="quick-action-tile" onClick={function(){ onModuleClick('semesterResults'); }}>
            <span className="quick-action-icon amber">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3 6 6 .9-4.5 4.3 1.1 6-5.6-3-5.6 3 1.1-6L3 8.9 9 8z"/></svg>
            </span>
            <span className="quick-action-label">Results</span>
          </button>
        )}
      </div>

      {/* Today's Timetable Live Vertical Timeline (Hour 1-5) */}
      <div className="home-section-head">
        <h3 className="home-section-title">Today's Timetable · Day Order {currentDayOrder}</h3>
      </div>
      <div className="tt-timeline">
        {HOUR_TIMINGS.map(function(slot){
          const subject = (timetable[currentDayOrder + '-' + slot.hour] || '').trim() || '—';
          const startMin = toMinutes(slot.start);
          const endMin = toMinutes(slot.end);
          const isCurrent = nowMinutes >= startMin && nowMinutes < endMin;
          const isPast = nowMinutes >= endMin;
          const isSaved = savedSet.has(slot.hour);

          let stateClass = 'upcoming';
          let statusLabel = 'Upcoming';
          if(isCurrent){
            stateClass = 'live';
            statusLabel = 'Live Now';
          } else if(isSaved){
            stateClass = 'saved';
            statusLabel = 'Saved';
          } else if(isPast){
            stateClass = 'past';
            statusLabel = 'Done';
          }

          return (
            <div key={slot.hour}>
              <div className={'tt-timeline-item ' + stateClass}>
                <div className="tt-timeline-rail" aria-hidden="true">
                  <span className="tt-timeline-dot"></span>
                </div>
                <div className="tt-timeline-card">
                  <div className="tt-timeline-info">
                    <div className="tt-timeline-time">H{slot.hour} • {slot.label}</div>
                    <div className="tt-timeline-subject">{subject}</div>
                  </div>
                  <span className={'tt-preview-pill ' + stateClass}>
                    {isCurrent && <span className="tt-live-dot"></span>}
                    {statusLabel}
                  </span>
                </div>
              </div>
              {slot.hour === 3 && (
                <div className={'tt-break-row' + (isBreakNow ? ' live' : '')}>
                  <span className="tt-break-dot" aria-hidden="true"></span>
                  <span className="tt-break-pill">
                    {isBreakNow ? 'Break Now · 4:15 – 4:30 PM' : 'Break · 4:15 – 4:30 PM'}
                  </span>
                </div>
              )}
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
