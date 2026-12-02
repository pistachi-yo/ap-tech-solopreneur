import { Check } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface StepActionProps {
  stepId: number
  stepNumber: number
  completed: boolean
  onToggle: (stepId: number) => Promise<void>
}

// The main action of the page. "Mark complete" is a solid chestnut button; once
// the step is done it becomes a green-outlined "Completed" toggle with Undo, in
// the same place and the same size. Neither ever moves the reader to another
// step, and Next never completes a step.
// After a tap the new button starts looking like the one it replaces and
// settles into its own look, and the check draws itself. Arriving at a step
// that is already complete shows no animation.
export function StepAction({ stepId, stepNumber, completed, onToggle }: StepActionProps) {
  // The state the reader just asked for, and on which step.
  const [tapped, setTapped] = useState<{ stepId: number; completed: boolean } | null>(null)
  const [shownStepId, setShownStepId] = useState(stepId)
  if (stepId !== shownStepId) {
    // Another step: what was tapped on the last one is not this step's to play.
    setShownStepId(stepId)
    setTapped(null)
  }
  const settling = tapped?.stepId === stepId && tapped.completed === completed

  function handleClick() {
    setTapped({ stepId, completed: !completed })
    void onToggle(stepId)
  }

  return (
    <>
      {completed ? (
        <button
          type="button"
          aria-pressed="true"
          aria-label={`Step ${stepNumber} complete. Tap to mark as not complete`}
          onClick={handleClick}
          className={cn(
            'flex h-[52px] w-full items-center justify-between rounded-xl border-2 border-done bg-paper px-[18px] text-[18px] font-semibold tracking-[0.01em] text-done outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900',
            settling && 'complete-settle',
          )}
        >
          <span className="flex items-center gap-2">
            <Check
              className={cn('size-5', settling && 'check-draw')}
              strokeWidth={2.25}
              aria-hidden="true"
            />
            Completed
          </span>
          <span className={cn('text-body-sm text-chestnut-label', settling && 'settle-label')}>
            Undo
          </span>
        </button>
      ) : (
        <Button
          type="button"
          size="lg"
          onClick={handleClick}
          className={cn('w-full', settling && 'undo-settle')}
        >
          Mark complete
        </Button>
      )}
      {/* Announced when the state changes; the button name alone is not. */}
      <p role="status" className="sr-only">
        {completed ? `Step ${stepNumber} marked complete` : ''}
      </p>
    </>
  )
}
