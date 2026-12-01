import { useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { stepPath } from '@/lib/stepNav'
import type { PatternStep } from '@/types/database'

export type ContinueMode = 'start' | 'continue' | 'again'

interface ContinueCardProps {
  slug: string
  // The step the button opens; null when the project has no steps yet.
  step: PatternStep | null
  mode: ContinueMode
  // Given once at least one step is done: clears all progress, resolving to
  // whether it saved. Without it there is no start-over link.
  onRestart?: () => Promise<boolean>
  // For "You finished …" once every step is done.
  projectName?: string
  stepCount?: number
  // False shows the "Sign in to save your progress" line under the button.
  signedIn?: boolean
}

const ACTION: Record<Exclude<ContinueMode, 'again'>, string> = {
  continue: 'Continue',
  start: 'Start',
}

// The secondary button: outlined in chestnut on the blush band, no fill.
const SECONDARY =
  'inline-flex items-center justify-center rounded-xl border-2 border-chestnut-primary bg-transparent font-semibold text-chestnut-900 hover:bg-white/60 disabled:opacity-60'

const FOCUS =
  'outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900'

// A text link under the heading. Clearing progress cannot be undone, so it
// asks first, in place, and puts focus back where it was if you cancel.
function StartOver({
  onRestart,
  stepCount,
}: {
  onRestart: () => Promise<boolean>
  stepCount?: number
}) {
  const questionId = useId()
  const [confirming, setConfirming] = useState(false)
  const [returned, setReturned] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function confirm() {
    setBusy(true)
    setFailed(false)
    const saved = await onRestart()
    setBusy(false)
    // On success the card re-renders without this control.
    if (!saved) setFailed(true)
  }

  function cancel() {
    setConfirming(false)
    setFailed(false)
    setReturned(true)
  }

  if (!confirming) {
    return (
      <button
        type="button"
        autoFocus={returned}
        onClick={() => setConfirming(true)}
        className={`mt-3 h-[52px] w-full text-[17px] tracking-[0.01em] ${SECONDARY} ${FOCUS}`}
      >
        Start over
      </button>
    )
  }

  const scope = stepCount ? `all ${stepCount} steps` : 'every step'
  return (
    <div
      role="group"
      aria-labelledby={questionId}
      className="mt-4 rounded-xl border border-hairline bg-paper p-4"
    >
      <p id={questionId} className="text-body">
        Start over? This clears progress on {scope} and can’t be undone.
      </p>
      <div className="mt-3 flex items-center gap-4">
        <button
          type="button"
          disabled={busy}
          onClick={() => void confirm()}
          className={`h-11 px-4 text-body ${SECONDARY} ${FOCUS}`}
        >
          Start over
        </button>
        <button
          type="button"
          autoFocus
          disabled={busy}
          onClick={cancel}
          className="link inline-flex min-h-11 items-center text-body"
        >
          Cancel
        </button>
      </div>
      {failed && (
        <p role="alert" className="mt-3 text-body">
          Couldn’t clear your progress. Try again.
        </p>
      )}
    </div>
  )
}

// The way into the reader, as a blush band like the current row in the steps
// list: the next step's number and name, then one chestnut button. When every
// step is done the band keeps the heading and offers only a Start over link.
export function ContinueCard({
  slug,
  step,
  mode,
  onRestart,
  projectName,
  stepCount,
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

  const heading =
    'font-heading text-[30px] leading-[38px] font-normal tracking-[-0.005em] text-balance text-chestnut-900'

  return (
    <section
      aria-label="Continue"
      className={`-mx-6 border-y border-hairline bg-chestnut-tertiary px-6 pt-6 ${signedIn ? 'pb-6' : 'pb-2'}`}
    >
      {mode === 'again' ? (
        <>
          <h2 className={heading}>
            You finished {projectName ?? 'this project'}
          </h2>
          {onRestart && <StartOver onRestart={handleRestart} stepCount={stepCount} />}
        </>
      ) : (
        <>
          {/* The number and title share a baseline, as in the reader. */}
          <div className="flex items-baseline gap-3">
            <span
              aria-hidden="true"
              className="shrink-0 font-heading text-[30px] leading-[38px] font-normal text-numeral [font-feature-settings:'lnum']"
            >
              {step.step_number}
            </span>
            <h2 className={heading}>
              <span className="sr-only">Step {step.step_number}{step.title ? ': ' : ''}</span>
              {step.title}
            </h2>
          </div>
          <Link
            ref={startRef}
            to={stepPath(slug, step.step_number)}
            className={`mt-5 flex h-[52px] w-full items-center justify-center rounded-xl bg-chestnut-primary text-[17px] font-semibold tracking-[0.01em] text-white hover:bg-chestnut-900 ${FOCUS}`}
          >
            {ACTION[mode]}
          </Link>
          {!signedIn && (
            <>
              <p className="mt-3 text-center text-body">Sign in to save your progress.</p>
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
          {onRestart && <StartOver onRestart={handleRestart} stepCount={stepCount} />}
        </>
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}
