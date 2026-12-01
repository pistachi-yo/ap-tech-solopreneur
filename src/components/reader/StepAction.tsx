import { Check } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/lib/auth'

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
export function StepAction({ stepId, stepNumber, completed, onToggle }: StepActionProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  function handleClick() {
    if (!user) {
      navigate('/sign-in', { state: { from: location.pathname } })
      return
    }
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
          className="flex h-[52px] w-full items-center justify-between rounded-xl border-2 border-done bg-paper px-[18px] text-[17px] font-semibold tracking-[0.01em] text-done outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900"
        >
          <span className="flex items-center gap-2">
            <Check className="size-5" strokeWidth={2.25} aria-hidden="true" />
            Completed
          </span>
          <span className="text-[15px] text-chestnut-label">Undo</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="h-[52px] w-full rounded-xl bg-chestnut-primary text-[17px] font-semibold tracking-[0.01em] text-white outline-none hover:bg-chestnut-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900"
        >
          Mark complete
        </button>
      )}
      {/* Announced when the state changes; the button name alone is not. */}
      <p role="status" className="sr-only">
        {completed ? `Step ${stepNumber} marked complete` : ''}
      </p>
    </>
  )
}
