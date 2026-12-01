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

// One pinned line showing the neighbouring step. Tapping it moves there.
export function StepSnippet({ direction, step, completed, onSelect }: StepSnippetProps) {
  const isPrev = direction === 'prev'

  if (!step) {
    if (!isPrev) return null
    return (
      <button
        type="button"
        disabled
        aria-label="Back, this is the first step"
        className="flex min-h-11 w-full shrink-0 items-center gap-2 border-b border-brand-border/60 bg-white px-3 text-left text-body-sm text-mushroom-primary opacity-70"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        First step
      </button>
    )
  }

  const title = step.title ?? `Step ${step.step_number}`
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${isPrev ? 'Back to' : 'Next:'} step ${step.step_number}, ${title}`}
      className={cn(
        'flex min-h-11 w-full shrink-0 items-center gap-2 bg-white px-3 text-left text-body-sm text-chestnut-900 outline-none hover:bg-chestnut-tertiary focus-visible:ring-2 focus-visible:ring-chestnut-primary focus-visible:ring-inset',
        isPrev ? 'border-b border-brand-border/60' : 'border-t border-brand-border/60',
      )}
    >
      {isPrev ? (
        completed ? (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#566a3a] text-white">
            <Check className="size-3" aria-hidden="true" />
          </span>
        ) : (
          <ChevronLeft className="size-4 shrink-0 text-chestnut-primary" aria-hidden="true" />
        )
      ) : (
        <span className="shrink-0 font-semibold text-chestnut-primary">Next</span>
      )}
      <span className="min-w-0 flex-1 truncate">
        <span className="font-semibold">Step {step.step_number}</span> {title}
      </span>
      {!isPrev && (
        <ChevronRight className="size-4 shrink-0 text-chestnut-primary" aria-hidden="true" />
      )}
    </button>
  )
}
