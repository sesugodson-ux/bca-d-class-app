// File: src/components/common/SemesterFilterBar.jsx

const SEMESTER_OPTIONS = ['4th Semester', '3rd Semester', 'All'];

/**
 * Segmented semester filter pill bar shared by MyAttendance and Admin History.
 */
export default function SemesterFilterBar({ value, onChange }){
  return (
    <div className="semester-pill-bar" role="tablist" aria-label="Filter by semester">
      {SEMESTER_OPTIONS.map(function(sem){
        const isActive = value === sem;
        return (
          <button
            key={sem}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={'semester-pill-btn' + (isActive ? ' active' : '')}
            onClick={function(){ onChange(sem); }}
          >
            {sem}
          </button>
        );
      })}
    </div>
  );
}
