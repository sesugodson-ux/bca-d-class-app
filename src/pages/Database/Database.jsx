// File: src/pages/Database/Database.jsx
import DetailItem from '../../components/common/DetailItem';
import './Database.css';

function initialsFor(name){
  const parts = String(name || 'ST').trim().split(/\s+/).filter(Boolean);
  if(parts.length === 0) return 'ST';
  if(parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function Database({
  databaseRollInputRef,
  searchRoll, setSearchRoll,
  searchMobile, setSearchMobile,
  searchResults,
  leftIds,
  getAttendancePercent,
  openEditModal
}){
  return (
    <section className="view active">
      <div className="landing-intro">
        <p className="landing-eyebrow">Student Database</p>
        <h2 className="landing-heading">Search Students</h2>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div className="db-search-box">
          <svg className="db-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
          </svg>
          <input
            ref={databaseRollInputRef}
            type="text"
            className="db-search-input"
            placeholder="Search by Roll No, Name, or Mobile"
            autoComplete="off"
            value={searchRoll}
            onChange={function(e){ setSearchRoll(e.target.value); }}
          />
          {(searchRoll || searchMobile) && (
            <button
              type="button"
              className="db-clear-btn"
              aria-label="Clear search"
              onClick={function(){ setSearchRoll(''); setSearchMobile(''); }}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <section className="card">
        <div className="card-title-row">
          <h2 className="card-title">Results</h2>
          <span className="helper-text" style={{ margin: 0 }}>
            {searchResults ? (searchResults.length + (searchResults.length === 1 ? ' match' : ' matches')) : ''}
          </span>
        </div>
        {!searchResults && <div className="empty-state">Enter a roll number, name, or mobile number above to search.</div>}
        {searchResults && searchResults.length === 0 && <div className="empty-state">No students match that search.</div>}
        {searchResults && searchResults.map(function(s){
          const left = leftIds.indexOf(s.id) !== -1;
          const pct = getAttendancePercent(s.rollNo);
          return (
            <div key={s.id} className={'search-result-card' + (left ? ' left-status' : '')}>
              <div className="src-head">
                <div className="src-identity">
                  <span className="src-avatar" aria-hidden="true">{initialsFor(s.name)}</span>
                  <div style={{ minWidth: 0 }}>
                    <div className="src-name">{s.name}</div>
                    <div className="src-roll">
                      Roll No: {s.rollNo}{pct != null ? ` • ${pct}% attendance` : ''}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
                  {left && <span className="left-badge">Left</span>}
                  <button type="button" className="edit-student-btn" onClick={function(){ openEditModal(s.id); }}>Edit</button>
                </div>
              </div>
              <div className="src-detail-grid">
                <DetailItem label="Student Mobile" value={s.studentMob} tel />
                <DetailItem label="Father Mobile" value={s.fatherMob} tel />
                <DetailItem label="College ID" value={s.collegeID} mail />
                <DetailItem label="Part I Language" value={s.partOne} />
                <DetailItem label="DOB" value={s.dob} />
              </div>
            </div>
          );
        })}
      </section>
    </section>
  );
}
