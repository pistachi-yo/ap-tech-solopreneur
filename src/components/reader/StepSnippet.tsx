import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PatternStep } from '@/types/database'

interface StepSnippetProps {
  direction: 'prev' | 'next'
  // null on the first step (prev) is shown disabled; null for next renders
  // nothing because the page puts "Back to overview" there.
  step: PatternStep | null
  completed: boolean
  onSelect: () => void
}

const CARD =
  'group flex min-h-11 shrink-0 items-center gap-2 rounded-control border border-brand-border/60 bg-white/50 px-1.5 text-left text-body text-chestnut-900 outline-none'

// The round arrow on the outer edge. Pressed: solid chestnut with a white arrow.
function Arrow({ direction }: { direction: 'prev' | 'next' }) {
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-chestnut-primary text-chestnut-primary group-active:bg-chestnut-primary group-active:text-white"
    >
      <Icon className="size-4" />
    </span>
  )
}

// One pinned 44px line showing the neighbouring step. Tapping it moves there.
export function StepSnippet({ direction, step, completed, onSelect }: StepSnippetProps) {
  const isPrev = direction === 'prev'

  if (!step) {
    if (!isPrev) return null
    return (
      <button
        type="button"
        disabled
        aria-label="Back, this is the first step"
        className={cn(CARD, 'text-mushroom-primary opacity-70')}
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-current"
        >
          <ChevronLeft className="size-4" />
        </span>
        First step
      </button>
    )
  }

  const title = step.title ?? `Step ${step.step_number}`
  const arrow = <Arrow direction={direction} />
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${isPrev ? 'Back to' : 'Next:'} step ${step.step_number}, ${title}${completed ? ', completed' : ''}`}
      className={cn(
        CARD,
        'hover:bg-chestnut-tertiary focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900 active:border-chestnut-primary active:bg-white',
      )}
    >
      {isPrev && arrow}
      <span className="flex min-w-0 flex-1 items-center gap-1.5 px-1">
        <span className="shrink-0 font-semibold text-chestnut-label">Step {step.step_number}</span>
        {completed && (
          <span
            aria-hidden="true"
            className="flex size-[1.25em] shrink-0 items-center justify-center rounded-full bg-[#566a3a] text-white"
          >
            <Check className="size-[0.75em]" />
          </span>
        )}
        <span className="min-w-0 truncate">{title}</span>
      </span>
      {!isPrev && arrow}
    </button>
  )
}
