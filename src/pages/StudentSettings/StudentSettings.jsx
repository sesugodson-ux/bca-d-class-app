// File: src/pages/StudentSettings/StudentSettings.jsx
import { useState } from 'react';
import DisclaimerNote from '../../components/common/DisclaimerNote';
import DetailItem from '../../components/common/DetailItem';
import { DAY_ORDERS, HOUR_TIMINGS } from '../../utils/constants';
import './StudentSettings.css';

function initialsFor(name){
  const parts = String(name || 'ST').trim().split(/\s+/).filter(Boolean);
  if(parts.length === 0) return 'ST';
  if(parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function StudentSettings({
  currentUser,
  student,
  className = 'II BCA D',
  timetable = {},
  currentDayOrder = 1,
  onLogout
}){
  const [selectedDay, setSelectedDay] = useState(currentDayOrder || 1);
  const [showAllDays, setShowAllDays] = useState(false);

  const displayName = (student && student.name) || (currentUser && currentUser.name) || 'Student';
  const rollNo = (student && student.rollNo) || (currentUser && currentUser.rollNo) || '';

  return (
    <section className="view active">
      {/* Student Profile Header */}
      <div className="st-profile-card">
        <div className="st-profile-top">
          <span className="st-profile-avatar" aria-hidden="true">{initialsFor(displayName)}</span>
          <div style={{ minWidth: 0 }}>
            <h2 className="st-profile-name">{displayName}</h2>
            <p className="st-profile-sub">Roll No {rollNo} · {className}</p>
          </div>
        </div>
      </div>

      {/* Read-Only Basic Info */}
      <section className="card">
        <h2 className="card-title">Basic Info</h2>
        <div className="src-detail-grid">
          <DetailItem label="Full Name" value={displayName} />
          <DetailItem label="Roll Number" value={rollNo} />
          <DetailItem label="Date of Birth" value={student && student.dob} />
          <DetailItem label="Part I Language" value={student && student.partOne} />
          <DetailItem label="Student Mobile" value={student && student.studentMob} tel />
          <DetailItem label="Father Mobile" value={student && student.fatherMob} tel />
          <div style={{ gridColumn: '1 / -1' }}>
            <DetailItem label="College ID" value={student && student.collegeID} mail />
          </div>
        </div>
      </section>

      {/* Full Timetable (Day Orders 1-6) */}
      <section className="card">
        <div className="card-title-row">
          <h2 className="card-title">Class Timetable (Day Orders 1–6)</h2>
          <button
            type="button"
            className="link-btn"
            style={{ padding: '2px 4px' }}
            onClick={function(){ setShowAllDays(function(v){ return !v; }); }}
          >
            {showAllDays ? 'Single day' : 'View all 6 days'}
          </button>
        </div>

        {!showAllDays ? (
          <>
            <div className="st-do-pills">
              {DAY_ORDERS.map(function(d){
                return (
                  <button
                    key={d}
                    type="button"
                    className={'st-do-pill' + (selectedDay === d ? ' active' : '')}
                    onClick={function(){ setSelectedDay(d); }}
                  >
                    DO {d}
                  </button>
                );
              })}
            </div>
            <div className="st-tt-list">
              {HOUR_TIMINGS.map(function(slot){
                const subject = (timetable[selectedDay + '-' + slot.hour] || '').trim() || '—';
                return (
                  <div key={slot.hour} className="st-tt-row">
                    <div className="st-tt-left">
                      <span className="st-tt-hour">Hour {slot.hour} • {slot.label}</span>
                      <span className="st-tt-subject">{subject}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="st-all-days">
            {DAY_ORDERS.map(function(d){
              return (
                <div key={d} className="st-day-block">
                  <div className="st-day-title">
                    Day Order {d}{d === currentDayOrder ? ' (Today)' : ''}
                  </div>
                  {HOUR_TIMINGS.map(function(slot){
                    const subject = (timetable[d + '-' + slot.hour] || '').trim() || '—';
                    return (
                      <div key={slot.hour} className="st-day-row">
                        <span className="st-day-hr">H{slot.hour}</span>
                        <span className="st-day-sub">{subject}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="settings-footer-card">
        <DisclaimerNote />
        <p className="settings-created-by">Created by Godson</p>
      </div>

      <button type="button" className="btn btn-secondary" onClick={onLogout}>Logout</button>
    </section>
  );
}
