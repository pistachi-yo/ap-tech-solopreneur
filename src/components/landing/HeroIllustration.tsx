// The Home page hero: two pieces of fabric seen from the wrong side, a row of
// chestnut stitches and a needle that travels down the seam. It plays once, the
// first time it is mostly on screen (see hooks/usePlayOnView), like the feature
// illustrations. With reduced motion it is the finished seam, without the
// needle. The motion rules are in src/index.css under "Home page hero".

import type { CSSProperties } from 'react'
import { usePlayOnView } from '@/hooks/usePlayOnView'

// Fifteen stitches, one every 0.18s, 25 units apart down the seam.
const STITCHES = Array.from({ length: 15 }, (_, i) => ({
  y: 110 + i * 25,
  delay: `${(i * 0.18).toFixed(2)}s`,
}))

export function HeroIllustration({ className }: { className?: string }) {
  const ref = usePlayOnView<SVGSVGElement>()
  return (
    <svg
      ref={ref}
      viewBox="0 0 800 600"
      fill="none"
      role="img"
      aria-label="Two pieces of fabric being sewn together along one edge with a line of stitches"
      className={className}
    >
      <defs>
        <pattern
          id="hero-wrong-side"
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="12" height="12" fill="#fff" />
          <line x1="0" y1="0" x2="0" y2="12" stroke="#c9ced6" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#fff" />
      <rect x="126" y="86" width="560" height="440" rx="2" fill="#fff" stroke="#4b5260" strokeWidth="2" />
      <rect
        x="110"
        y="70"
        width="560"
        height="440"
        rx="2"
        fill="url(#hero-wrong-side)"
        stroke="#2b2f36"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {STITCHES.map(({ y, delay }) => (
        <line
          key={y}
          className="hs-stitch"
          style={{ '--d': delay } as CSSProperties}
          x1="590"
          y1={y}
          x2="590"
          y2={y + 14}
          stroke="#953623"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <path
        className="hs-tail"
        d="M590 474 C 600 496 624 500 634 518"
        stroke="#4b5260"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <g className="hs-needle">
        <g transform="translate(590 110)">
          <line x1="34" y1="-96" x2="0" y2="0" stroke="#2b2f36" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse
            cx="31"
            cy="-86"
            rx="2.2"
            ry="6"
            transform="rotate(19 31 -86)"
            fill="#fff"
            stroke="#2b2f36"
            strokeWidth="1.8"
          />
          <path
            d="M30 -90 C 60 -130 100 -90 110 -150"
            stroke="#4b5260"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      </g>
      <text
        x="110"
        y="566"
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        fontSize="18"
        fontWeight="400"
        fill="#4b5260"
      >
        Wrong side
      </text>
    </svg>
  )
}
