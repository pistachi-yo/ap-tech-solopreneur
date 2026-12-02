import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { stepPath } from '@/lib/stepNav'
import type { PatternStep } from '@/types/database'
import { Button } from '@/components/ui/button'

export type ContinueMode = 'start' | 'continue' | 'again'

interface ContinueCardProps {
  slug: string
  // The step the button opens; null when the project has no steps yet.
  step: PatternStep | null
  mode: ContinueMode
  // Given once at least one step is done: clears all progress, resolving to
  // whether it saved. Without it there is no Start over button.
  onRestart?: () => Promise<boolean>
  // False shows the "saved on this device" line and Sign in link under the button.
  signedIn?: boolean
}

const ACTION: Record<Exclude<ContinueMode, 'again'>, string> = {
  continue: 'Continue',
  start: 'Start project',
}

// A ghost button under the heading. It clears all progress at once, with no
// confirmation; if saving fails it says so and stays ready to try again.
function StartOver({ onRestart }: { onRestart: () => Promise<boolean> }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function restart() {
    setBusy(true)
    setFailed(false)
    const saved = await onRestart()
    setBusy(false)
    // On success the card re-renders without this control.
    if (!saved) setFailed(true)
  }

  return (
    <div className="mt-3 flex flex-col items-center">
      <Button
        type="button"
        variant="ghost"
        disabled={busy}
        onClick={() => void restart()}
        className="text-chestnut-deep hover:bg-white/60"
      >
        Start over
      </Button>
      {failed && (
        <p role="alert" className="mt-1 text-center text-body">
          Couldn’t clear your progress. Try again.
        </p>
      )}
    </div>
  )
}

// The way into the reader, as a blush band like the current row in the steps
// list: the next step's number and name, then one chestnut button. When every
// step is done the band turns green, congratulates, and offers only Start over.
export function ContinueCard({
  slug,
  step,
  mode,
  onRestart,
  signedIn = true,
}: ContinueCardProps) {
  const startRef = useRef<HTMLAnchorElement>(null)
  const location = useLocation()
  const [announcement, setAnnouncement] = useState('')

  if (!step) {
    return (
      <section aria-label="Continue" className="border-t border-hairline pt-5">
        <p className="text-body text-chestnut-900">
          The steps for this project are coming soon.
        </p>
      </section>
    )
  }

  async function handleRestart() {
    const saved = await onRestart!()
    if (saved) {
      setAnnouncement('Progress cleared.')
      // The start-over control is gone now; keep focus in the band.
      startRef.current?.focus()
    }
    return saved
  }

  // The serif title style, without a size: the step title and the finished
  // heading each set their own so the two sizes never fight in the stylesheet.
  const heading =
    'font-heading font-normal tracking-[-0.005em] text-balance text-chestnut-900'

  return (
    <section
      aria-label="Continue"
      className={
        mode === 'again'
          ? // Full width on phones; from 640px it sits inside the column, with the
          // same edges as the photo and progress bar above it.
          '-mx-6 border-y-2 border-done bg-done-tint px-6 pt-7 pb-4 text-center sm:mx-0 sm:rounded-xl sm:border-2'
          : `-mx-6 border-y border-hairline bg-chestnut-tertiary px-6 pt-6 sm:mx-0 sm:rounded-xl sm:border ${signedIn ? 'pb-6' : 'pb-2'}`
      }
    >
      {mode === 'again' ? (
        <>
          <h2
            className={`${heading} text-step break-words`}
          >
            Congratulations, you finished this project.
          </h2>
          {onRestart && <StartOver onRestart={handleRestart} />}
        </>
      ) : (
        <>
          {mode === 'continue' && (
            <p className="mb-2 text-body-sm text-chestnut-label">Continue where you left off</p>
          )}
          {/* The number and title share a baseline, as in the reader. */}
          <div className="flex items-baseline gap-3">
            <span
              aria-hidden="true"
              className="shrink-0 font-heading text-step font-normal text-numeral [font-feature-settings:'lnum']"
            >
              {step.step_number}
            </span>
            <h2 className={`${heading} text-step`}>
              <span className="sr-only">Step {step.step_number}{step.title ? ':' : ''}</span>
              {step.title ? ' ' : null}
              {step.title}
            </h2>
          </div>
          <Button asChild size="lg" className="mt-5 w-full">
            <Link ref={startRef} to={stepPath(slug, step.step_number)}>
              {ACTION[mode]}
            </Link>
          </Button>
          {!signedIn && (
            <>
              <p className="mt-3 text-center text-body">Your progress is saved on this device. Sign in to keep it on every device.</p>
              <div className="flex justify-center">
                <Link
                  to="/sign-in"
                  state={{ from: location.pathname }}
                  className="link inline-flex min-h-11 items-center text-body"
                >
                  Sign in
                </Link>
              </div>
            </>
          )}
          {onRestart && <StartOver onRestart={handleRestart} />}
        </>
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}
