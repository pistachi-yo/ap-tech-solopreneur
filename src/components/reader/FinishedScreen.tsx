import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

// A running stitch under the heading. The stroke keeps its width and dash size
// at any screen width; only the curve stretches.
function Stitch() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 460 22"
      preserveAspectRatio="none"
      fill="none"
      className="mt-5 h-[22px] w-full max-w-[460px] md:mt-7"
    >
      <path
        d="M3 11 C85 2 170 20 250 11 S410 4 457 11"
        stroke="#f2b84b"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="16 12"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

// The last screen of every project: a splash with no header, one message and
// one action. The text is the same for every project. Left-aligned, with the
// heading stacked large: at the bottom on a phone or tablet, centred in the
// screen on a desktop.
// White on chestnut is 7.42:1 (AAA); chestnut-900 on saffron is 9.56:1.
export function FinishedScreen({
  projectName,
  overviewPath,
}: {
  projectName: string
  overviewPath: string
}) {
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
    <div className="flex min-h-svh flex-col bg-chestnut-primary text-white lg:justify-center">
      <main className="flex flex-1 flex-col justify-end px-8 pb-9 md:px-16 md:pb-14 lg:flex-none lg:px-24 lg:pb-0">
        <div role="status">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-heading text-splash font-normal outline-none"
          >
            <span className="sr-only">Finished: </span>
            <span className="block">You</span> <span className="block">made</span>{' '}
            <span className="block">it</span>
          </h1>
          <Stitch />
          <p className="mt-6 max-w-[300px] text-reader text-white md:mt-7 md:max-w-[460px] md:text-splash-copy">
            Congratulations, you’ve completed the project. Time to enjoy what you made.
          </p>
        </div>
      </main>
      <footer className="px-6 pt-3 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:px-16 md:pb-16 lg:px-24 lg:pt-10 lg:pb-0">
        <Link
          viewTransition
          to={overviewPath}
          className="flex h-[52px] w-full items-center justify-center rounded-xl bg-saffron-primary text-[18px] font-semibold tracking-[0.01em] text-chestnut-900 outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white md:h-14 md:w-[340px]"
        >
          Back to project overview
        </Link>
      </footer>
    </div>
  )
}
