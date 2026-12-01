import { ArrowRight } from 'lucide-react'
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
}

const COPY: Record<ContinueMode, { label: string; action: string }> = {
  continue: { label: 'Continue where you left off', action: 'Continue project' },
  start: { label: 'Start here', action: 'Start project' },
  again: { label: 'All steps done', action: 'Start again' },
}

// The one primary action on the overview, in its own card: the next step's
// name and a single button into the reader.
export function ContinueCard({ slug, step, mode }: ContinueCardProps) {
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
        <h2 className="font-heading text-step font-semibold">{heading}</h2>
      </div>
      <div className="mt-5 md:mt-0 md:w-[300px]">
        <Button
          asChild
          className="h-12 w-full rounded-control text-body font-semibold"
        >
          <Link to={stepPath(slug, step.step_number)}>
            {action}
            <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  )
}
