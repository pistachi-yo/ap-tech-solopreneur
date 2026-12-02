// Three small line icons for the home page's feature band. Each draws itself
// once, the first time its row scrolls into view (see hooks/usePlayOnView); with
// reduced motion they stay as the finished drawing. The motion rules are in
// src/index.css under "Home page feature icons".

import type { CSSProperties } from 'react'

// Delay and duration for one stroke or group, read by the CSS in index.css.
const at = (delay: number, duration = 0.4) =>
  ({ '--d': `${delay}s`, '--t': `${duration}s` }) as CSSProperties

export function StepIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect className="fi-d" pathLength={1} style={at(0, 0.7)} stroke="#2b2f36" x="10" y="5" width="28" height="38" rx="4" />
      <path className="fi-d" pathLength={1} style={at(0.5, 0.4)} stroke="#2b2f36" d="M17 16 l3 -2.2 V25" />
      <line className="fi-d" pathLength={1} style={at(0.8, 0.3)} stroke="#953623" x1="26" y1="16" x2="32" y2="16" />
      <line className="fi-d" pathLength={1} style={at(1, 0.4)} stroke="#4b5260" x1="17" y1="31" x2="31" y2="31" />
      <line className="fi-d" pathLength={1} style={at(1.2, 0.4)} stroke="#4b5260" x1="17" y1="37" x2="26" y2="37" />
    </svg>
  )
}

export function TermIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <line x1="8" y1="11" x2="40" y2="11" stroke="#aab1bc" />
      <line x1="8" y1="19" x2="19" y2="19" stroke="#aab1bc" />
      <line x1="35" y1="19" x2="40" y2="19" stroke="#aab1bc" />
      <line x1="22" y1="19" x2="32" y2="19" stroke="#2b2f36" />
      <line x1="22" y1="23" x2="32" y2="23" stroke="#953623" strokeDasharray="0.1 3" />
      <circle className="fi-ring" style={at(0.4)} cx="27" cy="19.5" r="6" stroke="#953623" />
      <g className="fi-r" style={at(0.8, 0.4)}>
      <path d="M14 32 H23 L27 28 L31 32 H34 A4 4 0 0 1 38 36 V40 A4 4 0 0 1 34 44 H14 A4 4 0 0 1 10 40 V36 A4 4 0 0 1 14 32 Z" stroke="#2b2f36" />
      <line x1="16" y1="38" x2="32" y2="38" stroke="#4b5260" />
      </g>
    </svg>
  )
}

export function StartIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle className="fi-d" pathLength={1} style={at(0, 0.8)} stroke="#2b2f36" cx="24" cy="24" r="16" />
      <path className="fi-d" pathLength={1} style={at(0.7, 0.5)} stroke="#953623" d="M20 17 l12 7 l-12 7 z" />
      <circle className="fi-ring" style={at(1.3)} cx="24" cy="24" r="16" stroke="#953623" />
    </svg>
  )
}
