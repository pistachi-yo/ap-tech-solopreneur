import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PatternStep } from '@/types/database'

interface NavHalfProps {
  direction: 'prev' | 'next'
  // The bold first line: "Step 21", or "Next".
  heading: string
  // The second line. One line only; the full text is in the aria-label.
  title: string
  ariaLabel: string
  onSelect: () => void
}

// One half of the footer's navigation row: two lines of text, no box. Previous
// is left-aligned with a chevron before it, next is right-aligned with one
// after it. The row is 56px tall, so the whole half is a comfortable target.
// Hover is a Blush tint and pressed a deeper one, as on the ghost buttons.
function NavHalf({ direction, heading, title, ariaLabel, onSelect }: NavHalfProps) {
  const isPrev = direction === 'prev'
  const Icon = isPrev ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={ariaLabel}
      className={cn(
        'flex h-14 min-w-0 flex-1 flex-col justify-center gap-px rounded-control text-body text-chestnut-900 outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900 hover:bg-chestnut-tertiary active:bg-tint-pressed motion-safe:transition-colors motion-safe:duration-100',
        // 8px of padding on the outer side gives the hover tint room around the
        // text; the matching negative margin keeps the text on the column edge.
        isPrev ? '-ml-2 items-start pr-3 pl-2 text-left' : '-mr-2 items-end pr-2 pl-3 text-right',
      )}
    >
      <span
        className={cn(
          'flex items-center gap-0.5 font-semibold text-chestnut-primary',
          !isPrev && 'flex-row-reverse',
        )}
      >
        <Icon className={cn('size-[18px]', isPrev ? '-ml-1' : '-mr-1')} aria-hidden="true" />
        {heading}
      </span>
      <span className="max-w-full truncate">{title}</span>
    </button>
  )
}

interface StepSnippetProps {
  direction: 'prev' | 'next'
  step: PatternStep
  completed: boolean
  onSelect: () => void
}

// The neighbouring step: "Step 21" over its title.
export function StepSnippet({ direction, step, completed, onSelect }: StepSnippetProps) {
  const title = step.title ?? `Step ${step.step_number}`
  return (
    <NavHalf
      direction={direction}
      heading={`Step ${step.step_number}`}
      title={title}
      ariaLabel={`${direction === 'prev' ? 'Back to' : 'Next:'} step ${step.step_number}, ${title}${completed ? ', completed' : ''}`}
      onSelect={onSelect}
    />
  )
}

// After the last step, Next leads to the Finished screen.
export function FinishedSnippet({ onSelect }: { onSelect: () => void }) {
  return (
    <NavHalf
      direction="next"
      heading="Next"
      title="Finished"
      ariaLabel="Next: Finished"
      onSelect={onSelect}
    />
  )
}
