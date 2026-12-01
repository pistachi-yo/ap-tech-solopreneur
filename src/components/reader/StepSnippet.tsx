import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PatternStep } from '@/types/database'

interface StepSnippetProps {
  direction: 'prev' | 'next'
  // null on the first step (prev) is shown disabled; null for next renders
  // nothing because the page puts "Back to overview" there.
  step: PatternStep | null
  onSelect: () => void
}

const CARD =
  'group flex h-11 shrink-0 items-center gap-2 rounded-control border border-brand-border/60 bg-white/50 px-3 text-left text-body text-chestnut-900 outline-none'

// A bare chevron on the outer edge. Chestnut is the colour of things you can act on.
function Arrow({ direction }: { direction: 'prev' | 'next' }) {
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight
  return <Icon aria-hidden="true" className="size-5 shrink-0 text-chestnut-primary" />
}

// One pinned 44px line showing the neighbouring step. Tapping it moves there.
export function StepSnippet({ direction, step, onSelect }: StepSnippetProps) {
  const isPrev = direction === 'prev'

  if (!step) {
    if (!isPrev) return null
    return (
      <button
        type="button"
        disabled
        aria-label="Back, this is the first step"
        className={cn(CARD, 'text-chestnut-label opacity-70')}
      >
        <ChevronLeft aria-hidden="true" className="size-5 shrink-0" />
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
      aria-label={`${isPrev ? 'Back to' : 'Next:'} step ${step.step_number}, ${title}`}
      className={cn(
        CARD,
        'hover:bg-chestnut-tertiary focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900 active:border-chestnut-primary active:bg-white',
      )}
    >
      {isPrev && arrow}
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span className="shrink-0 font-semibold text-chestnut-label">Step {step.step_number}</span>
        <span className="min-w-0 truncate">{title}</span>
      </span>
      {!isPrev && arrow}
    </button>
  )
}
