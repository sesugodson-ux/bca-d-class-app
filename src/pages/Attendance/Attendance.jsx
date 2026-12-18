// File: src/pages/Attendance/Attendance.jsx
import { useState } from 'react';
import StatBox from '../../components/common/StatBox';
import { HOURS, DAY_ORDERS } from '../../utils/constants';
import { formatNiceDate, languageBadgeFor } from '../../utils/helpers';
import ScanAttendanceCard from './ScanAttendanceCard';
import './Attendance.css';

export default function Attendance({
  dateVal, setDateVal,
  dayOrderVal, setDayOrderVal,
  effectiveDayOrder,
  timetable,
  hourVal, setHourVal,
  subjectVal, setSubjectVal,
  subjects,
  shakeCls,
  resetGrid,
  gridStudents,
  leftIds,
  rollState,
  cycleRollState,
  summary,
  buildRawMessage,
  sendBusy,
  validateBeforeSend,
  handleSend,
  handleCopy,
  scanBusy, scanData, scanDayOrder, scanError,
  handleScanImage, applyScannedHour, clearScan
}){
  function syncSubjectForSlot(dOrder, hour){
    const scheduled = (timetable[dOrder + '-' + hour] || '').trim();
    setSubjectVal(subjects.indexOf(scheduled) !== -1 ? scheduled : '');
  }

  const [activePicker, setActivePicker] = useState(null); // null | 'dayOrder' | 'hour' | 'subject'
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const activeDayOrder = dayOrderVal || String(effectiveDayOrder);

  function handleSaveClick(){
    const isValid = validateBeforeSend
      ? validateBeforeSend()
      : Boolean(dateVal && activeDayOrder && String(hourVal || '').trim() && String(subjectVal || '').trim());
    if(!isValid || !activeDayOrder) return;
    setShowSaveConfirm(true);
  }

  function handleConfirmSave(){
    setShowSaveConfirm(false);
    handleSend();
  }

  function handlePickDayOrder(d){
    const nextDo = String(d);
    setDayOrderVal(nextDo);
    if(hourVal) syncSubjectForSlot(nextDo, hourVal);
    setActivePicker(null);
  }

  function handlePickHour(h){
    const nextHour = String(h);
    setHourVal(nextHour);
    syncSubjectForSlot(effectiveDayOrder, nextHour);
    setActivePicker(null);
  }

  function handlePickSubject(subj){
    setSubjectVal(subj);
    setActivePicker(null);
  }

  const chevronIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );

  const pickerTitleMap = {
    dayOrder: 'Select Day Order',
    hour: 'Select Hour',
    subject: 'Select Subject / Period'
  };

  return (
    <section className="view active attendance-view">
      <ScanAttendanceCard
        scanBusy={scanBusy}
        scanData={scanData}
        scanDayOrder={scanDayOrder}
        scanError={scanError}
        hourVal={hourVal}
        onFileSelected={handleScanImage}
        onSelectHour={function(h){ applyScannedHour(h); }}
        onClear={clearScan}
      />
      <section className="card">
        <h2 className="card-title">Configuration</h2>
        <div className="form-row">
          <div className="field"><label>Date</label><input type="date" className={shakeCls('dateInput')} value={dateVal} onChange={function(e){ setDateVal(e.target.value); }} /></div>
          <div className="field">
            <label>Day Order</label>
            <button
              type="button"
              className="picker-trigger"
              aria-haspopup="dialog"
              aria-expanded={activePicker === 'dayOrder'}
              onClick={function(){ setActivePicker('dayOrder'); }}
            >
              <span className="picker-trigger-text">Day Order {activeDayOrder}</span>
              {chevronIcon}
            </button>
          </div>
          <div className="field">
            <label>Hour</label>
            <button
              type="button"
              className={'picker-trigger' + shakeCls('hourInput') + (!hourVal ? ' placeholder' : '')}
              aria-haspopup="dialog"
              aria-expanded={activePicker === 'hour'}
              onClick={function(){ setActivePicker('hour'); }}
            >
              <span className="picker-trigger-text">{hourVal ? 'Hour ' + hourVal : 'Select hour…'}</span>
              {chevronIcon}
            </button>
          </div>
          <div className="field">
            <label>Subject / Period</label>
            <button
              type="button"
              className={'picker-trigger' + shakeCls('subjectInput') + (!subjectVal ? ' placeholder' : '')}
              aria-haspopup="dialog"
              aria-expanded={activePicker === 'subject'}
              onClick={function(){ setActivePicker('subject'); }}
            >
              <span className="picker-trigger-text">
                {subjectVal || (subjects.length ? 'Select subject…' : 'No subjects configured')}
              </span>
              {chevronIcon}
            </button>
          </div>
        </div>
      </section>
      <section className="card">
        <div className="card-title-row">
          <h2 className="card-title">Attendance Grid</h2>
          <button type="button" className="link-btn" onClick={resetGrid}>Reset all</button>
        </div>
        <div className="grid-legend">
          <span><i className="legend-swatch present"></i>Present</span>
          <span><i className="legend-swatch absent"></i>Absent</span>
          <span><i className="legend-swatch left"></i>Left / XX (disabled)</span>
        </div>
        <p className="helper-text" style={{marginTop:0}}>Tap a roll number to cycle Present → Absent → Present. Left students and unresolved "XX" entries stay visible but shaded and disabled.</p>
        <div className="attendance-grid" style={{ display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:8 }}>
          {(function(){
            const isTamilHour = /tamil/i.test(subjectVal || '');
            return gridStudents.map(function(s){
              const isXX = s.name === 'XX';
              const isLeft = leftIds.indexOf(s.id) !== -1;
              const isDisabled = isXX || isLeft;
              const state = rollState[s.id] || 'present';
              const displayNum = (s.rollNo && String(s.rollNo).trim() !== '') ? String(s.rollNo).slice(-2) : '—';
              const badge = (isTamilHour && !isDisabled) ? languageBadgeFor(s) : null;

              return (
                <button
                  key={s.id}
                  type="button"
                  className={
                    "roll-btn"
                    + (isDisabled ? ' state-left' : (state === 'absent' ? ' state-absent' : ''))
                  }
                  title={(isXX ? 'Unresolved roll' : s.name) + ' · ' + s.rollNo + (isLeft ? ' (Left)' : '') + (isXX ? ' (XX)' : '') + (badge ? ' · '+s.partOne : '')}
                  aria-label={(isXX ? 'Unresolved' : s.name) + (isDisabled ? ' — disabled' : ' — ' + state)}
                  disabled={isDisabled}
                  onClick={function(){ if(!isDisabled) cycleRollState(s.id); }}>
                  {displayNum}
                  {badge && (
                    <span style={{
                      position:'absolute', bottom:2, left:0, right:0, textAlign:'center',
                      fontSize:9, opacity:0.8, fontWeight:700, lineHeight:1, pointerEvents:'none'
                    }}>
                      {badge}
                    </span>
                  )}
                </button>
              );
            });
          })()}
        </div>
        <div className="stats-strip">
          <StatBox label="Enrolled" value={summary.totalEnrolled} />
          <StatBox label="Left/XX" value={summary.totalLeft} cls="left" />
          <StatBox label="Present" value={summary.totalPresent} cls="present" />
          <StatBox label="Absent" value={summary.totalAbsent} cls="absent" />
        </div>
      </section>
      <section className="card preview-card">
        <h2 className="card-title">Live Preview</h2>
        <div className="chat-bg">
          <div className="bubble">
            <pre>{buildRawMessage()}</pre>
            <div className="bubble-meta">
              <span>{new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span>
              <svg viewBox="0 0 16 11" fill="none"><path d="M1 5.5L4.5 9L11 1.5" stroke="#53bdeb" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M5.5 5.5L9 9L15.5 1.5" stroke="#53bdeb" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Save & Send Bar */}
      <div className="sticky-save-bar">
        <div className="sticky-save-card">
          <div className="sticky-save-counts">
            <span className="sticky-save-label">Live Summary</span>
            <span className="sticky-save-nums">
              <span className="p">{summary.totalPresent} Present</span> · <span className="a">{summary.totalAbsent} Absent</span>
            </span>
          </div>
          <div className="sticky-save-actions">
            <button type="button" className={"sticky-copy-btn"+shakeCls('copyBtn')} onClick={handleCopy}>
              Copy
            </button>
            <button type="button" className={"sticky-send-btn"+shakeCls('sendBtn')} disabled={sendBusy} onClick={handleSaveClick}>
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12c0 1.85.5 3.58 1.36 5.07L2 22l5.13-1.32A9.93 9.93 0 0012 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm5.2 14.3c-.22.62-1.28 1.18-1.77 1.25-.45.07-1.02.1-1.65-.1-.38-.12-.86-.28-1.48-.55-2.6-1.12-4.3-3.73-4.43-3.9-.13-.17-1.06-1.4-1.06-2.67 0-1.27.66-1.9.9-2.16.22-.24.5-.3.66-.3.17 0 .3 0 .43.01.14.01.33-.05.51.4.2.5.66 1.74.72 1.86.06.13.1.28.02.45-.42.9-.86 1.18-.6 1.6.74 1.2 1.36 1.78 2.4 2.4.18.1.3.08.43-.03.16-.13.65-.68.83-.91.18-.23.35-.18.58-.1.23.08 1.46.7 1.71.83.25.13.42.2.48.31.06.12.06.65-.16 1.27z"/></svg>
              {sendBusy ? 'Saving…' : 'Save & Send'}
            </button>
          </div>
        </div>
      </div>

      {activePicker && (
        <div
          className="do-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pickerModalTitle"
          onClick={function(e){ if(e.target === e.currentTarget) setActivePicker(null); }}
        >
          <div className="do-modal-card">
            <div className="do-modal-head">
              <h3 id="pickerModalTitle" className="do-modal-title">{pickerTitleMap[activePicker]}</h3>
              <button
                type="button"
                className="do-modal-close"
                aria-label="Close picker"
                onClick={function(){ setActivePicker(null); }}
              >
                ×
              </button>
            </div>

            {activePicker === 'dayOrder' && (
              <div className="do-modal-grid">
                {DAY_ORDERS.map(function(d){
                  const isSelected = String(d) === String(activeDayOrder);
                  return (
                    <button
                      key={d}
                      type="button"
                      className={'do-modal-option' + (isSelected ? ' active' : '')}
                      onClick={function(){ handlePickDayOrder(d); }}
                    >
                      Day Order {d}
                    </button>
                  );
                })}
              </div>
            )}

            {activePicker === 'hour' && (
              <div className="do-modal-grid">
                {HOURS.map(function(h){
                  const isSelected = String(h) === String(hourVal);
                  return (
                    <button
                      key={h}
                      type="button"
                      className={'do-modal-option' + (isSelected ? ' active' : '')}
                      onClick={function(){ handlePickHour(h); }}
                    >
                      Hour {h}
                    </button>
                  );
                })}
              </div>
            )}

            {activePicker === 'subject' && (
              subjects.length === 0 ? (
                <p className="empty-state" style={{ margin: '4px 0' }}>
                  No subjects configured — add one in Admin Settings
                </p>
              ) : (
                <div className="subject-modal-list">
                  {subjects.map(function(s){
                    const isSelected = s === subjectVal;
                    return (
                      <button
                        key={s}
                        type="button"
                        className={'do-modal-option subject-option' + (isSelected ? ' active' : '')}
                        onClick={function(){ handlePickSubject(s); }}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {showSaveConfirm && (
        <div
          className="do-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="saveConfirmTitle"
          onClick={function(e){ if(e.target === e.currentTarget) setShowSaveConfirm(false); }}
        >
          <div className="do-modal-card">
            <div className="do-modal-head" style={{ marginBottom: 8 }}>
              <h3 id="saveConfirmTitle" className="do-modal-title">Confirm Attendance</h3>
              <button
                type="button"
                className="do-modal-close"
                aria-label="Close confirmation"
                onClick={function(){ setShowSaveConfirm(false); }}
              >
                ×
              </button>
            </div>
            <p className="save-confirm-msg">Are you confirm to save this attendance?</p>
            <div className="save-confirm-summary">
              <div className="save-confirm-meta">
                {formatNiceDate(dateVal)} • Day Order {activeDayOrder} • Hour {hourVal}
              </div>
              <div className="save-confirm-subject">{subjectVal}</div>
              <div className="save-confirm-counts">
                <span className="p">{summary.totalPresent} Present</span> · <span className="a">{summary.totalAbsent} Absent</span>
              </div>
            </div>
            <div className="save-confirm-actions">
              <button
                type="button"
                className="save-confirm-cancel"
                onClick={function(){ setShowSaveConfirm(false); }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="save-confirm-btn"
                disabled={sendBusy}
                onClick={handleConfirmSave}
              >
                Confirm &amp; Save
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
