// File: src/pages/AdminSettings/AdminSettings.jsx
import { useState } from 'react';
import DisclaimerNote from '../../components/common/DisclaimerNote';
import ProgressRing from '../../components/common/ProgressRing';
import RemoveBtn from '../../components/common/RemoveBtn';
import SemesterFilterBar from '../../components/common/SemesterFilterBar';
import ToggleSwitch from '../../components/common/ToggleSwitch';
import { APP_MODULES, DAY_ORDERS, HOURS } from '../../utils/constants';
import { formatNiceDate, normalizeRollNo, maskDobValue, todayISO } from '../../utils/helpers';
import './AdminSettings.css';

export default function AdminSettings({
  isAdmin = false,
  currentAdminRollNo,
  classStats = {},
  onOpenDailyAttendance,
  onLogout,
  shakeCls,
  goLanding,
  className,
  classNameInput, setClassNameInput,
  saveClassNameHandler,
  timetable,
  currentDayOrder,
  saveCurrentDayOrder,
  saveTimetableSlot,
  subjects,
  deleteSubject,
  newSubjectInput, setNewSubjectInput,
  handleAddSubjectAdmin,
  studentSearchQuery, setStudentSearchQuery,
  filteredStudents,
  leftIds,
  toggleStudentLeft,
  admins,
  newAdminRoll, setNewAdminRoll,
  newAdminDob, setNewAdminDob,
  handleAddAdmin,
  handleDeleteAdmin,
  studentPermissions,
  updateStudentPermission,
  studentDb,
  attendanceSemester = '4th Semester',
  setAttendanceSemester,
  historySearchRoll, setHistorySearchRoll,
  getStudentHistoryRows,
  getAttendancePercent,
  groupedHistory,
  expandedHistoryDate,
  toggleHistoryExpand,
  expandedHistoryHours,
  toggleHistoryHourExpand,
  getDateHourWiseBreakdown,
  buildHistoryMessage,
  buildHourHistoryMessage,
  handleCopyHistoryMessage,
  handleDeleteHistoryEntry,
  handleDeleteHistoryHourEntry,
  handleExportPdf,
  handleExportStudentPdf,
  handleExportHourPdf,
  handleExportPdfForDate,
  handleExportAbsenteesPdfForDate
}){
  const [activeSection, setActiveSection] = useState(null);
  const [pendingDayOrder, setPendingDayOrder] = useState(null);
  const [isEditingTimetable, setIsEditingTimetable] = useState(false);
  const [editDayOrder, setEditDayOrder] = useState(currentDayOrder || 1);

  function openSection(id){
    setActiveSection(id);
    if(id === 'dayOrder'){
      setIsEditingTimetable(false);
      setEditDayOrder(currentDayOrder || 1);
      setPendingDayOrder(null);
    }
    window.scrollTo(0, 0);
  }

  function handleRequestDayOrder(day){
    if(!isAdmin) return;
    if(day === currentDayOrder) return;
    setPendingDayOrder(day);
  }

  function handleConfirmDayOrder(){
    if(!isAdmin || pendingDayOrder == null) return;
    saveCurrentDayOrder(pendingDayOrder);
    setPendingDayOrder(null);
  }

  const hubItems = [
    {
      id: 'className',
      title: 'Update Class Name',
      sub: 'Name shown in attendance messages and portal header',
      pill: className,
      tone: 'lavender',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
          <path d="M15 5l4 4"/>
        </svg>
      )
    },
    {
      id: 'dayOrder',
      title: 'Day Order & Timetable',
      sub: 'Set active Day Order 1–6 and edit Hour 1–5 slots',
      pill: 'Order ' + currentDayOrder,
      tone: 'amber',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="3"/>
          <path d="M16 2v4M8 2v4M3 10h18"/>
          <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>
        </svg>
      )
    },
    {
      id: 'subjects',
      title: 'Manage Subjects',
      sub: 'Add or remove subjects stored in Supabase',
      pill: subjects.length + ' total',
      tone: 'teal',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        </svg>
      )
    },
    {
      id: 'students',
      title: 'Manage Students',
      sub: 'Mark students as Left or restore active status',
      pill: (studentDb.length - leftIds.length) + ' active',
      tone: 'pink',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      )
    },
    {
      id: 'admins',
      title: 'Manage Admins',
      sub: 'Add or remove class representative admins',
      pill: admins.length + ' admins',
      tone: 'green',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>
          <path d="M9 12l2 2 4-4"/>
        </svg>
      )
    },
    {
      id: 'studentLogin',
      title: 'Manage Student Login',
      sub: 'Control which modules students can access',
      tone: 'blue',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      )
    },
    {
      id: 'history',
      title: 'Attendance History',
      sub: 'Filter semesters, search records, and export PDFs',
      pill: groupedHistory.length + ' days',
      tone: 'slate',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v5h5"/>
          <path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/>
          <path d="M12 7v5l4 2"/>
        </svg>
      )
    }
  ];

  const activeMeta = hubItems.find(function(item){ return item.id === activeSection; });

  const todayParts = todayISO().split('-').map(Number);
  const todayDt = new Date(todayParts[0], todayParts[1] - 1, todayParts[2]);
  const todayDateLabel = todayDt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const todayWeekdayLabel = todayDt.toLocaleDateString('en-IN', { weekday: 'long' });
  const todayHeaderMeta = `${todayDateLabel} • ${todayWeekdayLabel} • Day Order ${currentDayOrder}`;

  /* ---------- HUB MENU VIEW ---------- */
  if(activeSection === null){
    return (
      <section className="view active">
        <div className="admin-hero-card">
          <div className="admin-hero-top">
            <div className="admin-hero-identity">
              <span className="admin-hero-avatar">AD</span>
              <div>
                <h2 className="admin-hero-title">Admin Dashboard</h2>
                <p className="admin-hero-sub">Roll No {currentAdminRollNo} · {className}</p>
              </div>
            </div>
            <span className="admin-hero-badge">Admin</span>
          </div>
          <div className="admin-hero-stats">
            <div className="admin-hero-stat">
              <div className="admin-hero-stat-num">{studentDb.length - leftIds.length}</div>
              <div className="admin-hero-stat-lbl">Active</div>
            </div>
            <div className="admin-hero-stat">
              <div className="admin-hero-stat-num">Order {currentDayOrder}</div>
              <div className="admin-hero-stat-lbl">Day Order</div>
            </div>
            <div className="admin-hero-stat">
              <div className="admin-hero-stat-num">{subjects.length}</div>
              <div className="admin-hero-stat-lbl">Subjects</div>
            </div>
          </div>
        </div>

        {/* Class Attendance Overview (4th Semester) */}
        <section className="card admin-overview-card">
          <div className="admin-overview-left">
            <ProgressRing
              percent={classStats.overallPercent != null ? classStats.overallPercent : 0}
              size={72}
              strokeWidth={7}
              label={classStats.overallPercent != null ? classStats.overallPercent + '%' : '—'}
            />
            <div style={{ minWidth: 0 }}>
              <div className="admin-overview-title">Class Average (4th Semester)</div>
              <div className="admin-overview-meta">
                {classStats.conductedHours > 0
                  ? `${classStats.attendedHours} / ${classStats.conductedHours} student-hours · ${classStats.activeCount ?? (studentDb.length - leftIds.length)} students`
                  : 'No 4th Semester attendance saved yet'}
              </div>
              <div className="admin-overview-sub">{className} · Live class-wide stats</div>
            </div>
          </div>
          {onOpenDailyAttendance && (
            <button type="button" className="admin-mark-btn" onClick={onOpenDailyAttendance}>
              + Mark
            </button>
          )}
        </section>

        {/* 2x2 Class Quick Stat Grid */}
        <div className="admin-stat-grid">
          <div className="admin-stat-card">
            <span className="admin-stat-icon lavender">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </span>
            <div>
              <div className="admin-stat-label">Active Students</div>
              <div className="admin-stat-val">{classStats.activeCount ?? (studentDb.length - leftIds.length)}</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </span>
            <div>
              <div className="admin-stat-label">Hours Saved Today</div>
              <div className="admin-stat-val">{classStats.todaySavedCount ?? 0} / {HOURS.length}</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon red">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>
            </span>
            <div>
              <div className="admin-stat-label">Total Absent Today</div>
              <div className="admin-stat-val">{classStats.todayAbsentCount ?? 0}</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon amber">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
            </span>
            <div>
              <div className="admin-stat-label">Current Day Order</div>
              <div className="admin-stat-val">Order {currentDayOrder}</div>
            </div>
          </div>
        </div>

        {/* Quick Export Actions */}
        <section className="card" style={{ padding: '14px 16px' }}>
          <div className="admin-export-header">
            <div className="admin-export-title-group">
              <h2 className="card-title" style={{ margin: 0 }}>Quick PDF Exports</h2>
              <span className="admin-date-meta-pill">{todayHeaderMeta}</span>
            </div>
            <span className="day-order-badge" style={{ marginLeft: 0 }}>{attendanceSemester}</span>
          </div>
          <div className="admin-quick-links">
            <button
              type="button"
              className="admin-quick-link-btn"
              onClick={function(){
                if(groupedHistory[0]) handleExportPdfForDate(groupedHistory[0]);
                else openSection('history');
              }}
            >
              Export Master PDF
            </button>
            <button
              type="button"
              className="admin-quick-link-btn"
              onClick={function(){
                if(groupedHistory[0]) handleExportAbsenteesPdfForDate(groupedHistory[0]);
                else openSection('history');
              }}
            >
              Export Absentees PDF
            </button>
            <button
              type="button"
              className="admin-quick-link-btn"
              onClick={handleExportPdf}
            >
              Global History PDF
            </button>
          </div>
        </section>

        {/* Hub Menu Cards */}
        <div className="admin-hub-list">
          {hubItems.map(function(item){
            return (
              <button
                key={item.id}
                type="button"
                className="admin-hub-card"
                onClick={function(){ openSection(item.id); }}
              >
                <span className={'admin-hub-icon ' + item.tone}>{item.icon}</span>
                <div className="admin-hub-text">
                  <div className="admin-hub-title-row">
                    <span className="admin-hub-title">{item.title}</span>
                    {item.pill && <span className="admin-hub-pill">{item.pill}</span>}
                  </div>
                  <div className="admin-hub-sub">{item.sub}</div>
                </div>
                <svg className="admin-hub-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6"/>
                </svg>
              </button>
            );
          })}
        </div>

        <div className="settings-footer-card">
          <DisclaimerNote />
          <p className="settings-created-by">Created by Godson</p>
        </div>

        <button type="button" className="btn btn-secondary" onClick={onLogout || goLanding}>Logout</button>
      </section>
    );
  }

  /* ---------- FULL-PAGE SUB-VIEW ---------- */
  return (
    <section className="view active admin-subview">
      <div className="admin-subview-header">
        <button
          type="button"
          className="admin-back-btn"
          onClick={function(){
            setActiveSection(null);
            setIsEditingTimetable(false);
            setPendingDayOrder(null);
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
          Back
        </button>
        <h2 className="admin-subview-title">{activeMeta ? activeMeta.title : 'Settings'}</h2>
      </div>

      {activeSection === 'className' && (
        <section className="card">
          <p className="helper-text" style={{ marginTop: 0 }}>This name appears in the preview message and throughout the app.</p>
          <div style={{ marginBottom: 10 }}>
            <span className="current-class-pill">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              Current: {className}
            </span>
          </div>
          <div className="class-name-row">
            <input type="text" placeholder="e.g. 2 B.C.A. D" autoComplete="off" className={shakeCls('className')}
              value={classNameInput} onChange={function(e){ setClassNameInput(e.target.value); }} onKeyDown={function(e){ if(e.key==='Enter') saveClassNameHandler(); }} />
            <button type="button" className="btn-add" onClick={saveClassNameHandler}>Save</button>
          </div>
        </section>
      )}

      {activeSection === 'dayOrder' && (
        <>
          <section className="card">
            <div className="card-title-row">
              <h2 className="card-title">Active Day Order (1–6)</h2>
              <span className="day-order-badge" style={{ marginLeft: 0 }}>Order {currentDayOrder}</span>
            </div>
            <p className="helper-text" style={{ marginTop: 0 }}>
              Tap a Day Order pill to change the active Day Order across the app (confirmation required).
            </p>
            <div className="admin-do-pills" style={{ marginBottom: 0 }}>
              {DAY_ORDERS.map(function(d){
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={!isAdmin}
                    className={'admin-do-pill' + (currentDayOrder === d ? ' active' : '')}
                    onClick={function(){ handleRequestDayOrder(d); }}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="card-title-row">
              <h2 className="card-title">
                Timetable Slots · Day Order {isEditingTimetable ? editDayOrder : currentDayOrder}
              </h2>
              {isAdmin && (
                <button
                  type="button"
                  className={'admin-edit-tt-btn' + (isEditingTimetable ? ' done' : '')}
                  onClick={function(){
                    if(!isEditingTimetable){
                      setEditDayOrder(currentDayOrder || 1);
                      setIsEditingTimetable(true);
                    } else {
                      setIsEditingTimetable(false);
                    }
                  }}
                >
                  {isEditingTimetable ? 'Done Editing' : 'Edit Timetable'}
                </button>
              )}
            </div>

            {!isEditingTimetable ? (
              <>
                <p className="helper-text" style={{ marginTop: 0 }}>
                  Slots are locked to prevent accidental changes. Tap <strong>Edit Timetable</strong> to modify subjects.
                </p>
                <div className="admin-slot-list" style={{ marginBottom: 0 }}>
                  {HOURS.map(function(h){
                    const val = (timetable[currentDayOrder + '-' + h] || '').trim() || '— Free —';
                    return (
                      <div key={h} className="admin-slot-row locked">
                        <span className="admin-slot-hour">H{h}</span>
                        <span className="admin-slot-readonly">{val}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <p className="helper-text" style={{ marginTop: 0 }}>
                  Pick any Day Order (1–6) below to edit its Hour 1–5 subjects in Supabase.
                </p>
                <div className="admin-do-pills">
                  {DAY_ORDERS.map(function(d){
                    return (
                      <button
                        key={d}
                        type="button"
                        className={'admin-do-pill' + (editDayOrder === d ? ' active' : '')}
                        onClick={function(){ setEditDayOrder(d); }}
                      >
                        DO {d}
                      </button>
                    );
                  })}
                </div>
                <div className="admin-slot-list">
                  {HOURS.map(function(h){
                    const val = timetable[editDayOrder + '-' + h] || '';
                    return (
                      <div key={h} className="admin-slot-row">
                        <span className="admin-slot-hour">H{h}</span>
                        <select
                          className="admin-slot-select"
                          aria-label={'Day Order ' + editDayOrder + ' Hour ' + h + ' subject'}
                          value={val}
                          onChange={function(e){ saveTimetableSlot(editDayOrder, h, e.target.value); }}
                        >
                          <option value="">— Free —</option>
                          {subjects.map(function(s){
                            return <option key={s} value={s}>{s}</option>;
                          })}
                        </select>
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ minHeight: 44 }}
                  onClick={function(){ setIsEditingTimetable(false); }}
                >
                  Done Editing
                </button>
              </>
            )}
          </section>

          {pendingDayOrder != null && isAdmin && (
            <div
              className="admin-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirmDayOrderTitle"
              onClick={function(e){ if(e.target === e.currentTarget) setPendingDayOrder(null); }}
            >
              <div className="admin-modal-card">
                <h3 id="confirmDayOrderTitle" className="admin-modal-title">Confirm Day Order</h3>
                <p className="admin-modal-msg">
                  Do you want to proceed and set <strong>Day Order {pendingDayOrder}</strong> as the active Day Order for the entire app?
                </p>
                <div className="admin-modal-actions">
                  <button
                    type="button"
                    className="admin-modal-cancel"
                    onClick={function(){ setPendingDayOrder(null); }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="admin-modal-confirm"
                    onClick={handleConfirmDayOrder}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {activeSection === 'subjects' && (
        <section className="card">
          <p className="helper-text" style={{ marginTop: 0 }}>
            Subjects live in Supabase — added or removed here, they update instantly in the Attendance Report picker and Study Material for every device.
          </p>
          <div className="add-row">
            <input type="text" placeholder="e.g. Java Programming" autoComplete="off" className={shakeCls('newSubjectInput')}
              value={newSubjectInput} onChange={function(e){ setNewSubjectInput(e.target.value); }} />
            <button type="button" className="btn-add" onClick={handleAddSubjectAdmin}>Add</button>
          </div>
          <div className="manage-list">
            {subjects.length===0 && <div className="empty-state">No subjects yet — add one above.</div>}
            {subjects.map(function(name){
              return (
                <div key={name} className="manage-row">
                  <span className="manage-row-text">{name}</span>
                  <RemoveBtn label={'Remove '+name} onClick={function(){ deleteSubject(name); }} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeSection === 'students' && (
        <section className="card">
          <p className="helper-text" style={{ marginTop: 0 }}>
            Mark students who have left the college. They are hidden from active totals but stay visible (shaded) on the grid.
          </p>
          <div className="student-search-wrap">
            <input type="text" placeholder="Search by name or roll number…" autoComplete="off" value={studentSearchQuery} onChange={function(e){ setStudentSearchQuery(e.target.value); }} />
          </div>
          <div className="student-list-scroll" style={{ maxHeight: '60vh' }}>
            {filteredStudents.length===0 && <div className="empty-state" style={{padding:'10px 4px'}}>No students match your search.</div>}
            {filteredStudents.map(function(s){
              const left = leftIds.indexOf(s.id)!==-1;
              return (
                <div key={s.id} className={"student-row"+(left?' left-status':'')}>
                  <div className="student-row-info">
                    <div className="student-row-name">{s.name==='XX' ? '[No Data] '+s.rollNo : s.name}</div>
                    <div className="student-row-roll">{s.rollNo}</div>
                  </div>
                  {left && <span className="left-badge">Left</span>}
                  <button type="button" className={"toggle-left-btn "+(left?'restore':'mark')} onClick={function(){ toggleStudentLeft(s.id); }}>
                    {left ? 'Restore' : 'Mark Left'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeSection === 'admins' && (
        <section className="card">
          <p className="helper-text" style={{ marginTop: 0 }}>
            Admins live in Supabase. Add the next class representative so they can take over later — changes apply instantly across all devices.
          </p>
          <div className="add-row">
            <input type="text" placeholder="Roll Number" inputMode="numeric" autoComplete="off" className={shakeCls('newAdminRoll')}
              value={newAdminRoll} onChange={function(e){ setNewAdminRoll(e.target.value); }} />
            <input type="text" placeholder="DD-MM-YYYY" inputMode="numeric" maxLength={10} autoComplete="off" className={shakeCls('newAdminDob')}
              value={newAdminDob} onChange={function(e){ setNewAdminDob(maskDobValue(e.target.value)); }} />
          </div>
          <button type="button" className="btn-add btn-add-block" onClick={handleAddAdmin}>Add Admin</button>
          <div className="manage-list">
            {admins.map(function(a){
              return (
                <div key={a.rollNo} className="manage-row">
                  <span className="manage-row-text"><strong>{a.rollNo}</strong> <span className="manage-row-sub">· DOB {a.dob}</span></span>
                  <RemoveBtn label={'Remove admin '+a.rollNo} onClick={function(){ handleDeleteAdmin(a.rollNo); }} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeSection === 'studentLogin' && (
        <section className="card">
          <p className="helper-text" style={{ marginTop: 0 }}>
            Control exactly which features students can see and access when they log in.
          </p>
          <div className="manage-list" style={{ marginTop: 6 }}>
            {APP_MODULES.map(function(m){
              const enabled = !!studentPermissions[m.id];
              return (
                <div key={m.id} className="permission-row">
                  <span className="permission-icon">{m.icon}</span>
                  <div className="permission-text">
                    <div className="permission-name">{m.name}</div>
                    <div className="permission-sub">{m.sub}</div>
                  </div>
                  <ToggleSwitch
                    checked={enabled}
                    label={'Toggle student access to '+m.name}
                    onChange={function(val){ updateStudentPermission(m.id, val); }}
                  />
                </div>
              );
            })}
          </div>
          <div className="warning-box" style={{marginTop:14}}>
            <strong>Heads up:</strong> Enabling "Attendance Report", "Student Database", or "Admin Settings" grants students access to admin-only tools. Only enable these if you intend that.
          </div>
        </section>
      )}

      {activeSection === 'history' && (
        <section className="card">
          <div className="history-search-panel">
            {setAttendanceSemester && (
              <SemesterFilterBar value={attendanceSemester} onChange={setAttendanceSemester} />
            )}
            <div>
              <button type="button" className="link-btn" onClick={handleExportPdf}>Export PDF</button>
            </div>

            <div className="add-row">
              <input type="text" inputMode="numeric" placeholder="Enter Roll Number…" autoComplete="off"
                className={shakeCls('historySearchRoll')} value={historySearchRoll} onChange={function(e){ setHistorySearchRoll(e.target.value); }} />
              <button type="button" className="btn-add" onClick={handleExportStudentPdf}>Export Student PDF</button>
            </div>

            {historySearchRoll.trim() && (function(){
              const rollQ = historySearchRoll.trim();
              const student = studentDb.find(function(s){ return normalizeRollNo(s.rollNo)===normalizeRollNo(rollQ); });
              if(!student){
                return <div className="empty-state">No student found with Roll Number "{rollQ}".</div>;
              }
              const rows = getStudentHistoryRows(student.rollNo);
              const pct = getAttendancePercent(student.rollNo);
              return (
                <div className="history-breakdown" style={{marginTop:12,borderTop:'1px solid var(--panel-border)',paddingTop:10}}>
                  <div className="result-row">
                    <span className="result-row-subject"><strong>{student.name}</strong> · {student.rollNo}</span>
                    <span className="result-row-marks">{pct!=null ? pct+'% attendance' : 'No data yet'}</span>
                  </div>
                  {rows.length===0 && <div className="empty-state">No absences recorded for this student.</div>}
                  {rows.map(function(r){
                    return (
                      <div key={r.date} className="result-row">
                        <span className="result-row-subject">{formatNiceDate(r.date)}</span>
                        <span className={"result-row-marks"+(r.isFullDay?' low':'')}>
                          {r.isFullDay ? 'Full Day Absent' : 'Absent — Hour '+r.hoursAbsent.join(', ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>

          <p className="helper-text" style={{marginTop:14}}>Each card below groups every hour saved for that date, newest first. Tap a card to see the hour-by-hour absentee breakdown.</p>
          <div className="history-grid">
            {groupedHistory.length===0 && <div className="empty-state">No saved reports yet — send an Attendance Report via WhatsApp to create one.</div>}
            {groupedHistory.map(function(dateEntry){
              const isOpen = expandedHistoryDate === dateEntry.date;
              const hoursWithAbsentees = dateEntry.rows.filter(function(row){ return (row.absent_rolls||[]).length > 0; }).length;
              const hourWiseBreakdown = isOpen ? getDateHourWiseBreakdown(dateEntry.rows) : [];
              const allRolls = new Set();
              dateEntry.rows.forEach(function(row){ (row.absent_rolls||[]).forEach(function(r){ allRolls.add(r); }); });
              const absentCount = allRolls.size;
              const presentCount = dateEntry.total_active!=null ? Math.max(dateEntry.total_active-absentCount,0) : null;
              const dayOrder = dateEntry.day_order!=null ? dateEntry.day_order : (dateEntry.rows[0] && dateEntry.rows[0].day_order);

              return (
                <div key={dateEntry.date} className={"history-row"+(isOpen?' is-open':'')}>
                  <div className="history-row-top" style={{cursor:'pointer'}} onClick={function(){ toggleHistoryExpand(dateEntry.date); }}>
                    <div>
                      <div className="history-row-title">{formatNiceDate(dateEntry.date)}</div>
                      <div className="history-row-meta">
                        {dateEntry.class_name||'—'}
                        {dayOrder!=null && <span className="day-order-badge">Day Order: {dayOrder}</span>}
                      </div>
                      <div className="history-row-meta">{hoursWithAbsentees} of {dateEntry.rows.length} hour(s) with absentees</div>
                    </div>
                    <span className="link-btn">{isOpen ? 'Hide' : 'View breakdown'}</span>
                  </div>
                  <div className="history-row-stats">
                    <span><b>{dateEntry.total_active!=null?dateEntry.total_active:'—'}</b> strength</span>
                    <span><b>{absentCount}</b> absent</span>
                    <span><b>{presentCount!=null?presentCount:'—'}</b> present</span>
                  </div>
                  {isOpen && (
                    <div className="history-breakdown" style={{marginTop:12,borderTop:'1px solid var(--panel-border)',paddingTop:12}}>
                      <div style={{display:'grid',gap:10}}>
                        {hourWiseBreakdown.map(function(hb){
                          const hourLabel = 'Hour '+hb.hour + (hb.subject ? ' — '+hb.subject : '');
                          const absentLabel = hb.absentees.length===0 ? 'No absentees recorded' : hb.absentees.length+' absentee'+(hb.absentees.length===1 ? '' : 's');
                          const hourKey = dateEntry.date+'-'+hb.hour;
                          const isHourOpen = !!expandedHistoryHours[hourKey];
                          return (
                            <div key={hb.hour} style={{border:'1px solid var(--panel-border)',borderRadius:12,background:'var(--panel-soft)',padding:12}}>
                              <div
                                style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:10,marginBottom: hb.hasData ? 8 : 0,cursor: hb.hasData ? 'pointer' : 'default'}}
                                onClick={function(){ if(hb.hasData) toggleHistoryHourExpand(hourKey); }}
                              >
                                <div style={{display:'flex',alignItems:'flex-start',gap:8}}>
                                  {hb.hasData && (
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
                                      strokeLinecap="round" strokeLinejoin="round"
                                      style={{marginTop:4,flex:'0 0 auto',color:'var(--text-dim)',transition:'transform .18s var(--ease)',transform: isHourOpen ? 'rotate(180deg)' : 'rotate(0deg)'}}>
                                      <path d="M6 9l6 6 6-6"/>
                                    </svg>
                                  )}
                                  <div>
                                    <div style={{fontWeight:800,color:'var(--accent)',marginBottom:4}}>{hourLabel}</div>
                                    <div style={{fontSize:12,color:'var(--text-dim)'}}>{hb.hasData ? absentLabel : 'Hour '+hb.hour+' — Not recorded'}</div>
                                  </div>
                                </div>
                                {hb.hasData && (
                                  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                                    <button type="button" className="hb-action-btn" onClick={function(e){ e.stopPropagation(); handleCopyHistoryMessage(buildHourHistoryMessage(dateEntry, hb.hour)); }}>Copy Message</button>
                                    <button type="button" className="hb-action-btn danger" onClick={function(e){ e.stopPropagation(); handleDeleteHistoryHourEntry(dateEntry.date, hb.hour); }}>Delete</button>
                                    <button type="button" className="hb-action-btn" onClick={function(e){ e.stopPropagation(); handleExportHourPdf(dateEntry, hb.hour); }}>Export PDF</button>
                                  </div>
                                )}
                              </div>

                              {hb.hasData && isHourOpen ? (
                                hb.absentees.length===0 ? (
                                  <div className="empty-state" style={{margin:0,padding:0,border:'none',background:'transparent'}}>
                                    No absentees recorded for this hour.
                                  </div>
                                ) : (
                                  <div style={{display:'grid',gap:6}}>
                                    {hb.absentees.map(function(a){
                                      return (
                                        <div key={a.rollNo} className="result-row" style={{background:'var(--panel)',border:'1px solid var(--panel-border)',borderRadius:10,padding:'8px 10px'}}>
                                          <span className="result-row-subject">{a.rollNo} - {a.name}</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div className="history-actions" style={{display:'flex',gap:'6px',flexWrap:'wrap',marginTop:'8px'}}>
                    <button type="button" onClick={function(e){ e.stopPropagation(); handleCopyHistoryMessage(buildHistoryMessage(dateEntry)); }}>Copy Message</button>
                    <button type="button" onClick={function(e){ e.stopPropagation(); handleExportPdfForDate(dateEntry); }}>Master PDF</button>
                    <button type="button" onClick={function(e){ e.stopPropagation(); handleExportAbsenteesPdfForDate(dateEntry); }}>Absentees PDF</button>
                    <button type="button" className="danger" onClick={function(e){ e.stopPropagation(); handleDeleteHistoryEntry(dateEntry.date); }}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </section>
  );
}
