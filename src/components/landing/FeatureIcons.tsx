// Three small line illustrations for the home page's feature band, all drawn
// on the same 140 x 100 canvas so the rows match. Each plays once, the first
// time its row scrolls into view (see hooks/usePlayOnView); with reduced
// motion they stay as the finished drawing. The motion rules are in
// src/index.css under "Home page feature icons".

import type { CSSProperties } from 'react'

// Delay and duration for one stroke or group, read by the CSS in index.css.
const at = (delay: number, duration = 0.4) =>
  ({ '--d': `${delay}s`, '--t': `${duration}s` }) as CSSProperties

export function StepIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 100"
      fill="none"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect className="fi-d" pathLength={1} style="--t:0.7s;--d:0s" stroke="#2b2f36" x="40" y="6" width="60" height="88" rx="6" />
      <path className="fi-d" pathLength={1} style="--t:0.4s;--d:0.5s" stroke="#2b2f36" d="M51 24 l5 -3.5 V40" />
      <line className="fi-d" pathLength={1} style="--t:0.3s;--d:0.8s" stroke="#953623" x1="64" y1="24" x2="82" y2="24" />
      <rect className="fi-d" pathLength={1} style="--t:0.4s;--d:0.9s" stroke="#4b5260" x="51" y="48" width="38" height="20" rx="3" />
      <g className="fi-f" style={at(1.2, 0.3)}><rect x="60" y="54" width="20" height="8" rx="1" stroke="#aab1bc" /></g>
      <line className="fi-d" pathLength={1} style="--t:0.4s;--d:1.3s" stroke="#4b5260" x1="51" y1="77" x2="89" y2="77" />
      <line className="fi-d" pathLength={1} style="--t:0.4s;--d:1.5s" stroke="#4b5260" x1="51" y1="85" x2="76" y2="85" />
    </svg>
  )
}

export function TermIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 100"
      fill="none"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <line x1="12" y1="14" x2="128" y2="14" stroke="#aab1bc" />
      <line x1="12" y1="28" x2="54" y2="28" stroke="#aab1bc" />
      <line x1="100" y1="28" x2="128" y2="28" stroke="#aab1bc" />
      <line x1="62" y1="28" x2="92" y2="28" stroke="#2b2f36" strokeWidth="2" />
      <line x1="62" y1="35" x2="92" y2="35" stroke="#953623" strokeWidth="1.8" strokeDasharray="0.1 5" />
      <circle className="fi-ring" style={at(0.4)} cx="77" cy="29" r="14" stroke="#953623" />
      <g className="fi-r" style={at(0.8, 0.45)}>
      <path d="M36 54 H69 L77 46 L85 54 H104 A8 8 0 0 1 112 62 V84 A8 8 0 0 1 104 92 H36 A8 8 0 0 1 28 84 V62 A8 8 0 0 1 36 54 Z" stroke="#2b2f36" />
      <line x1="40" y1="68" x2="72" y2="68" stroke="#2b2f36" strokeWidth="2" />
      <line x1="40" y1="80" x2="100" y2="80" stroke="#4b5260" />
      </g>
    </svg>
  )
}

export function StartIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 100"
      fill="none"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs><clipPath id="fi-needle"><rect x="0" y="25" width="140" height="75" /></clipPath></defs>
      <rect className="fi-d" pathLength={1} style="--t:0.6s;--d:0s" stroke="#2b2f36" fill="#fff" x="14" y="82" width="112" height="12" rx="3" />
      <g className="fi-feed" style={at(1)}><rect x="0" y="66" width="140" height="16" rx="1" fill="#fff" stroke="#4b5260" /><g className="fi-f" style={at(1.15, 0.12)}><line x1="70.00" y1="74" x2="73.60" y2="74" stroke="#953623" strokeWidth="1.8" /></g><g className="fi-f" style={at(1.45, 0.12)}><line x1="77.00" y1="74" x2="80.60" y2="74" stroke="#953623" strokeWidth="1.8" /></g><g className="fi-f" style={at(1.75, 0.12)}><line x1="84.00" y1="74" x2="87.60" y2="74" stroke="#953623" strokeWidth="1.8" /></g><g className="fi-f" style={at(2.05, 0.12)}><line x1="91.00" y1="74" x2="94.60" y2="74" stroke="#953623" strokeWidth="1.8" /></g><g className="fi-f" style={at(2.35, 0.12)}><line x1="98.00" y1="74" x2="101.60" y2="74" stroke="#953623" strokeWidth="1.8" /></g><g className="fi-f" style={at(2.65, 0.12)}><line x1="105.00" y1="74" x2="108.60" y2="74" stroke="#953623" strokeWidth="1.8" /></g><g className="fi-f" style={at(2.95, 0.12)}><line x1="112.00" y1="74" x2="115.60" y2="74" stroke="#953623" strokeWidth="1.8" /></g><g className="fi-f" style={at(3.25, 0.12)}><line x1="119.00" y1="74" x2="122.60" y2="74" stroke="#953623" strokeWidth="1.8" /></g></g>
      <path className="fi-d" pathLength={1} style="--t:0.7s;--d:0.2s" stroke="#2b2f36" fill="#fff" d="M52 -4 V22 a3 3 0 0 0 3 3 H85 a3 3 0 0 0 3 -3 V-4" />
      <line className="fi-d" pathLength={1} style="--t:0.4s;--d:0.6s" stroke="#4b5260" x1="82" y1="25" x2="82" y2="52" />
      <path className="fi-d" pathLength={1} style="--t:0.6s;--d:0.6s" stroke="#2b2f36" fill="#fff" d="M62 52 H96 L100 62 L98 66 H60 L58 62 Z" />
      <line className="fi-d" pathLength={1} style="--t:0.2s;--d:0.9s" stroke="#aab1bc" x1="70" y1="52" x2="70" y2="66" />
      <g clipPath="url(#fi-needle)"><g className="fi-bob" style={at(1)}><line x1="70" y1="25" x2="70" y2="54" stroke="#2b2f36" strokeWidth="2" /><ellipse cx="70" cy="48" rx="1.1" ry="3" stroke="#2b2f36" strokeWidth="1" /></g></g>
      <path className="fi-d" pathLength={1} style="--t:0.8s;--d:0.9s" stroke="#953623" d="M112 -4 C112 16 96 14 88 18 C80 22 74 22 71 30 L70 46" />
    </svg>
  )
}
