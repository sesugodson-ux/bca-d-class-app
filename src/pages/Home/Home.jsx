// File: src/pages/Home/Home.jsx
import { useState, useEffect } from 'react';
import ProgressRing from '../../components/common/ProgressRing';
import { HOUR_TIMINGS } from '../../utils/constants';
import './Home.css';

function greetingForHour() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning,';
  if (h < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

function toTitleCase(str) {
  return String(str || '').trim().toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); });
}

function initialsFor(name) {
  const parts = String(name || 'BC').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function toMinutes(hhmm) {
  const parts = String(hhmm || '').split(':').map(Number);
  return (parts[0] || 0) * 60 + (parts[1] || 0);
}

export default function Home({
  currentUser,
  userDisplayName = '',
  className = 'II BCA D',
  timetable,
  currentDayOrder,
  personalStats = {},
  todaySavedHours = [],
  onModuleClick,
  onOpenMyAttendanceSem4
}) {
  const rawName = (userDisplayName || '').trim();
  const displayName = (rawName && rawName !== 'XX')
    ? toTitleCase(rawName)
    : (currentUser.rollNo || 'Student');
  const rollLabel = personalStats.rollNo || currentUser.rollNo || '';
  const pct = personalStats.overallPercent;
  const savedSet = new Set(todaySavedHours);

  const [now, setNow] = useState(function () { return new Date(); });
  useEffect(function () {
    const timer = setInterval(function () { setNow(new Date()); }, 30000);
    return function () { clearInterval(timer); };
  }, []);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const isBreakNow = nowMinutes >= toMinutes('16:15') && nowMinutes < toMinutes('16:30');

  const openReport = function () {
    if (onOpenMyAttendanceSem4) onOpenMyAttendanceSem4();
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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
          </span>
          <div>
            <div className="home-stat-label">Present Hours</div>
            <div className="home-stat-value">{personalStats.presentHours ?? 0}</div>
          </div>
        </div>
        <div className="home-stat-card">
          <span className="home-stat-icon red">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" /></svg>
          </span>
          <div>
            <div className="home-stat-label">Absent Hours</div>
            <div className="home-stat-value">{personalStats.absentHours ?? 0}</div>
          </div>
        </div>
        <div className="home-stat-card">
          <span className="home-stat-icon lavender">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v5h5" /><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" /><path d="M12 7v5l4 2" /></svg>
          </span>
          <div>
            <div className="home-stat-label">Missed Days</div>
            <div className="home-stat-value">{personalStats.missedDays ?? 0}</div>
          </div>
        </div>
        <div className="home-stat-card">
          <span className="home-stat-icon amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
          </span>
          <div>
            <div className="home-stat-label">Current Day Order</div>
            <div className="home-stat-value">Order {currentDayOrder}</div>
          </div>
        </div>
      </div>

      {/* Today's Timetable Live Vertical Timeline (Hour 1-5) */}
      <div className="home-section-head">
        <h3 className="home-section-title">Today's Timetable · Day Order {currentDayOrder}</h3>
      </div>
      <div className="tt-timeline">
        {HOUR_TIMINGS.map(function (slot) {
          const subject = (timetable[currentDayOrder + '-' + slot.hour] || '').trim() || '—';
          const startMin = toMinutes(slot.start);
          const endMin = toMinutes(slot.end);
          const isCurrent = nowMinutes >= startMin && nowMinutes < endMin;
          const isPast = nowMinutes >= endMin;
          const isSaved = savedSet.has(slot.hour);

          let stateClass = 'upcoming';
          let statusLabel = 'Upcoming';
          if (isCurrent) {
            stateClass = 'live';
            statusLabel = 'Live Now';
          } else if (isSaved) {
            stateClass = 'saved';
            statusLabel = 'Saved';
          } else if (isPast) {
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
                    {isCurrent && (
                      <div className="tt-live-progress-track" aria-hidden="true">
                        <div
                          className="tt-live-progress-fill"
                          style={{ width: `${Math.min(100, Math.max(4, ((nowMinutes - startMin) / (endMin - startMin)) * 100))}%` }}
                        ></div>
                      </div>
                    )}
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

      <footer className="home-footer">
        <span className="home-footer-pill">BCA App • II BCA D • Created by Godson</span>
      </footer>
    </section>
  );
}
