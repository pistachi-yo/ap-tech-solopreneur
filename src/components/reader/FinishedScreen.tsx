import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

// Stitch flecks around the check: x, y, rotation. Saffron and cream alternate.
const FLECKS: [number, number, number][] = [
  [36, 44, 28], [78, 14, -20], [232, 24, 50], [246, 92, -35],
  [20, 120, 10], [52, 186, -50], [228, 176, 25], [150, 6, 80],
]

// Generic on purpose: a running-stitch circle, a check and a needle trailing
// thread, with nothing that belongs to one project.
function Illustration() {
  return (
    <svg aria-hidden="true" width="260" height="220" viewBox="0 0 260 220" fill="none">
      <circle
        className="stitch"
        cx="130" cy="108" r="74"
        stroke="#f2b84b" strokeWidth="5" strokeLinecap="round" strokeDasharray="14 11"
      />
      <circle cx="130" cy="108" r="56" fill="#ffece8" />
      <path
        className="stitch-check"
        style={{ '--len': 110 } as React.CSSProperties}
        d="M102 110 l20 20 l38-44"
        stroke="#953623" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"
      />
      <path
        className="stitch"
        style={{ animationDelay: '0.3s' }}
        d="M214 22 C246 70 214 150 150 186 C112 207 66 196 40 216"
        stroke="#ffece8" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 8"
      />
      <g className="stitch" style={{ animationDelay: '0.2s' }}>
        <line x1="214" y1="22" x2="196" y2="52" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <circle cx="215" cy="20" r="3" stroke="#fff" strokeWidth="2" />
      </g>
      {FLECKS.map(([x, y, rotate], index) => (
        <g key={index} transform={`rotate(${rotate} ${x} ${y})`}>
          <line
            className="stitch"
            style={{ animationDelay: `${0.15 + index * 0.08}s` }}
            x1={x - 9} y1={y} x2={x + 9} y2={y}
            stroke={index % 2 === 0 ? '#f2b84b' : '#ffece8'}
            strokeWidth="5" strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  )
}

// The last screen of every project: a splash with no header, one message and
// one action. The text and the picture are the same for every project.
// White on chestnut is 7.42:1 (AAA); chestnut-900 on saffron is 9.56:1.
export function FinishedScreen({ projectName }: { projectName: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    const previous = document.title
    document.title = `Finished · ${projectName}`
    return () => {
      document.title = previous
    }
  }, [projectName])

  return (
    <div className="flex min-h-svh flex-col bg-chestnut-primary text-white">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 px-8 pt-12 text-center">
        <Illustration />
        <div role="status">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-heading text-[52px] leading-[58px] font-normal text-balance outline-none"
          >
            <span className="sr-only">Finished: </span>You made it
          </h1>
          <p className="mx-auto mt-4 max-w-[300px] text-reader text-white">
            Every step is done. Time to enjoy what you made.
          </p>
        </div>
      </main>
      <footer className="mx-auto w-full max-w-md px-6 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <Link
          viewTransition
          to="/projects"
          className="flex h-[52px] w-full items-center justify-center rounded-xl bg-saffron-primary text-[18px] font-semibold tracking-[0.01em] text-chestnut-900 outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          View other projects
        </Link>
      </footer>
    </div>
  )
}
