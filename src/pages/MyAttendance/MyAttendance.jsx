// File: src/pages/MyAttendance/MyAttendance.jsx
import { useState, useMemo } from 'react';
import ProgressRing from '../../components/common/ProgressRing';
import SemesterFilterBar from '../../components/common/SemesterFilterBar';
import { HOURS } from '../../utils/constants';
import { formatNiceDate, todayISO } from '../../utils/helpers';
import './MyAttendance.css';

const FILTERS = ['All', 'This Week', 'This Month'];

export default function MyAttendance({
  currentUser,
  attendanceSemester = '4th Semester',
  setAttendanceSemester,
  getStudentHistoryRows,
  getAttendancePercent,
  studentAttendanceStats = {},
  handleStudentSelfPdfDownload,
  goLanding
}){
  const [filter, setFilter] = useState('All');
  const safeRoll = String(currentUser.rollNo).trim();
  const rows = getStudentHistoryRows(safeRoll);
  const pct = getAttendancePercent(safeRoll);

  const filteredRows = useMemo(function(){
    if(filter === 'All') return rows;
    const today = todayISO();
    const todayDate = new Date(today + 'T00:00:00');
    if(filter === 'This Week'){
      const weekAgo = new Date(todayDate.getTime() - 6 * 86400000);
      return rows.filter(function(r){
        const dt = new Date(r.date + 'T00:00:00');
        return dt >= weekAgo && dt <= todayDate;
      });
    }
    const monthPrefix = today.slice(0, 7); // YYYY-MM
    return rows.filter(function(r){ return String(r.date || '').startsWith(monthPrefix); });
  }, [rows, filter]);

  return (
    <section className="view active">
      <div className="report-header-row">
        <div className="report-title-wrap">
          <p className="report-eyebrow">My Attendance · Roll No {safeRoll}</p>
          <h2 className="report-heading">Attendance Report</h2>
        </div>
        <button type="button" className="report-pdf-btn" onClick={handleStudentSelfPdfDownload}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Download PDF
        </button>
      </div>

      {/* Semester Filter Pill Bar */}
      {setAttendanceSemester && (
        <SemesterFilterBar value={attendanceSemester} onChange={setAttendanceSemester} />
      )}

      {/* Horizontal Filter Chips */}
      <div className="report-filter-row" role="tablist" aria-label="Filter absences">
        {FILTERS.map(function(tab){
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              className={'report-filter-chip' + (filter === tab ? ' active' : '')}
              onClick={function(){ setFilter(tab); }}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Circular Progress Ring Card */}
      <section className="card report-ring-card">
        <ProgressRing
          percent={pct != null ? pct : 0}
          size={86}
          strokeWidth={8.5}
          label={pct != null ? pct + '%' : '—'}
        />
        <div className="report-ring-meta">
          <div className="report-ring-roll">Roll No {safeRoll}</div>
          <div className="report-ring-title">Overall Attendance</div>
          <p className="report-ring-sub">
            {studentAttendanceStats.conducted > 0
              ? `${attendanceSemester} · ${studentAttendanceStats.present} present of ${studentAttendanceStats.conducted} conducted hours.`
              : `No saved reports for ${attendanceSemester}.`}
          </p>
        </div>
      </section>

      <section className="card">
        <div className="card-title-row">
          <h2 className="card-title">Absence Record</h2>
          <span className="helper-text" style={{ margin: 0 }}>
            {filteredRows.length} {filteredRows.length === 1 ? 'day' : 'days'}
          </span>
        </div>

        {filteredRows.length === 0 && (
          <div className="empty-state">
            {rows.length === 0
              ? 'No absences recorded — great job! Full attendance in all saved reports.'
              : `No absences recorded for "${filter}".`}
          </div>
        )}

        <div style={{ display: 'grid', gap: 10 }}>
          {filteredRows.map(function(r){
            return (
              <div key={r.date} className="absence-card">
                <div className="absence-card-top">
                  <div>
                    <div className="absence-date">
                      {formatNiceDate(r.date)}
                      {r.dayOrder != null ? ` • Day Order ${r.dayOrder}` : ''}
                    </div>
                    <div className="absence-sub">Section II BCA D</div>
                  </div>
                  <span className={'absence-badge ' + (r.isFullDay ? 'full' : 'partial')}>
                    {r.isFullDay
                      ? `Full Day (${HOURS.length} hrs)`
                      : `${r.hoursAbsent.length} Hour${r.hoursAbsent.length === 1 ? '' : 's'} Missed`}
                  </span>
                </div>
                {!r.isFullDay && (
                  <div className="absence-hours-row">
                    {r.hoursAbsent.map(function(h){
                      return <span key={h} className="absence-hour-chip">H{h}</span>;
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <button type="button" className="btn btn-secondary" onClick={goLanding}>Back to Home</button>
    </section>
  );
}
