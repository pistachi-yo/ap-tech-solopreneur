import { ArrowRight } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { stepPath } from '@/lib/stepNav'
import type { PatternStep } from '@/types/database'

export type ContinueMode = 'start' | 'continue' | 'again'

interface ContinueCardProps {
  slug: string
  // The step the button opens; null when the project has no steps yet.
  step: PatternStep | null
  mode: ContinueMode
  // Given once at least one step is done: clears all progress, resolving to
  // whether it saved. Without it there is no restart link.
  onRestart?: () => Promise<boolean>
}

const COPY: Record<ContinueMode, { label: string; action: string }> = {
  continue: { label: 'Continue where you left off', action: 'Continue project' },
  start: { label: 'Start here', action: 'Start project' },
  again: { label: 'All steps done', action: 'Start again' },
}

const FOCUS =
  'outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900'

// A text link under the main button. Clearing progress cannot be undone, so it
// asks first, in place, and puts focus back where it was if you cancel.
function Restart({ onRestart }: { onRestart: () => Promise<boolean> }) {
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
        className={`mt-3 flex min-h-11 w-full items-center justify-center rounded-control text-body underline underline-offset-2 hover:no-underline ${FOCUS}`}
      >
        Restart project
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-labelledby={questionId}
      className="mt-4 rounded-control bg-chestnut-tertiary p-4"
    >
      <p id={questionId} className="text-body">
        Clear your progress on every step?
      </p>
      <div className="mt-3 flex items-center gap-4">
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => void confirm()}
          className="h-11 rounded-control px-4 text-body font-semibold"
        >
          Clear progress
        </Button>
        <button
          type="button"
          autoFocus
          disabled={busy}
          onClick={cancel}
          className={`min-h-11 rounded-control px-2 text-body underline underline-offset-2 hover:no-underline ${FOCUS}`}
        >
          Cancel
        </button>
      </div>
      {failed && (
        <p role="alert" className="mt-3 text-body">
          Could not clear your progress. Please try again.
        </p>
      )}
    </div>
  )
}

// The one primary action on the overview, in its own card: the next step's
// name and a single button into the reader.
export function ContinueCard({ slug, step, mode, onRestart }: ContinueCardProps) {
  const startRef = useRef<HTMLAnchorElement>(null)
  const [announcement, setAnnouncement] = useState('')

  if (!step) {
    return (
      <section
        aria-label="Continue"
        className="rounded-card bg-white p-5 shadow-md md:p-7"
      >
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
      // The restart control is gone now; keep focus in the card.
      startRef.current?.focus()
    }
    return saved
  }

  const { label, action } = COPY[mode]
  const heading = step.title
    ? `Step ${step.step_number}: ${step.title}`
    : `Step ${step.step_number}`

  return (
    <section
      aria-label="Continue"
      className="rounded-card bg-white p-5 shadow-md md:flex md:items-center md:gap-8 md:p-7"
    >
      <div className="min-w-0 md:flex-1">
        <p className="text-body font-semibold text-chestnut-label">{label}</p>
        <span
          aria-hidden="true"
          className="mt-2 mb-3 block h-[3px] w-7 rounded-full bg-saffron-strong"
        />
        <h2 className="font-heading text-step font-normal">{heading}</h2>
      </div>
      <div className="mt-5 md:mt-0 md:w-[300px]">
        <Button
          asChild
          className="h-12 w-full rounded-control text-body font-semibold"
        >
          <Link ref={startRef} to={stepPath(slug, step.step_number)}>
            {action}
            <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </Button>
        {onRestart && <Restart onRestart={handleRestart} />}
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}
