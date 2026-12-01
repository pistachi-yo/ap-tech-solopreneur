import { Check } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'

interface StepActionProps {
  stepId: number
  completed: boolean
  onToggle: (stepId: number) => Promise<void>
}

// Mark complete (solid chestnut) or, once done, a static "Completed" status and
// a text-only Undo, in the same 48px slot at the bottom of the step card.
// Neither ever moves the reader to another step.
export function StepAction({ stepId, completed, onToggle }: StepActionProps) {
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
    <div className="flex h-12 items-center justify-center">
      {completed ? (
        <div className="flex items-center gap-4">
          <span
            role="status"
            className="inline-flex items-center gap-2 text-body font-semibold text-chestnut-900"
          >
            Completed
            <span
              aria-hidden="true"
              className="flex size-[1.25em] items-center justify-center rounded-full bg-[#566a3a] text-white"
            >
              <Check className="size-[0.75em]" />
            </span>
          </span>
          <button
            type="button"
            onClick={handleClick}
            className="min-h-11 rounded-control px-2 text-body text-chestnut-900 underline underline-offset-2 outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
          >
            Undo
          </button>
        </div>
      ) : (
        <Button type="button" onClick={handleClick} className="h-12 w-full rounded-control text-body font-semibold">
          Mark complete
        </Button>
      )}
    </div>
  )
}
