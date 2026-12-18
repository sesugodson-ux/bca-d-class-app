// File: src/components/common/ProgressRing.jsx
import { useId } from 'react';
import './Common.css';

/**
 * Reusable circular SVG progress ring with soft lavender track and purple arc.
 */
export default function ProgressRing({ percent = 0, size = 72, strokeWidth = 7, label }){
  const gradId = useId();
  const numeric = Number.isFinite(Number(percent)) ? Math.max(0, Math.min(100, Number(percent))) : 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - numeric / 100);
  const displayLabel = label !== undefined ? label : (percent != null ? `${numeric}%` : '—');

  return (
    <div className="progress-ring-wrap" style={{ width: size, height: size }}>
      <svg className="progress-ring-svg" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9671F6" />
            <stop offset="100%" stopColor="#6C44D9" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EBE5FF"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="progress-ring-label" style={{ fontSize: size >= 84 ? 16 : 13 }}>
        {displayLabel}
      </span>
    </div>
  );
}
