import { Check } from 'lucide-react'
import { useId, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/lib/auth'
import { stepPath } from '@/lib/stepNav'
import { cn } from '@/lib/utils'
import type { ChecklistEntry } from '@/hooks/usePatternSteps'

interface ChecklistItemRowProps {
  item: ChecklistEntry
  checked: boolean
  onToggle: (itemId: number) => Promise<void>
  // The project, for the link to the step the tip comes from.
  slug: string
  // Beginner readers get a "Tips" link when the item has a tip.
  showTips?: boolean
}

// One row: the tick box and name, a recommendation under it when there is one,
// and for beginners a small "Tips" link that opens the tip in a tinted panel
// with a link to the item's resource page. Ticked items turn done-green, the
// same green as a completed step.
export function ChecklistItemRow({
  item,
  checked,
  onToggle,
  slug,
  showTips = false,
}: ChecklistItemRowProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const tipsId = useId()
  const [tipsOpen, setTipsOpen] = useState(false)
  const tip = item.tip
  const hasTips = showTips && !!tip

  function handleClick() {
    if (!user) {
      navigate('/sign-in', { state: { from: location.pathname } })
      return
    }
    void onToggle(item.id)
  }

  return (
    <li>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={handleClick}
        className="flex min-h-11 w-full items-start gap-3 py-2.5 text-left outline-none focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-chestnut-900"
      >
        <span
          aria-hidden="true"
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-control border-2',
            checked
              ? 'border-done bg-done text-white'
              : 'border-chestnut-primary bg-paper',
          )}
        >
          {checked && <Check className="size-4" strokeWidth={2.5} />}
        </span>
        <span className="min-w-0 text-body">
          {item.name}
          {item.optional && (
            <>
              {' '}
              <span className="text-chestnut-label">(optional)</span>
            </>
          )}
          {item.recommendations && (
            <span className="mt-0.5 block text-body-sm text-chestnut-label">
              {item.recommendations}
            </span>
          )}
          {item.note && (
            <span className="mt-0.5 block text-chestnut-label">{item.note}</span>
          )}
        </span>
      </button>
      {hasTips && (
        <div className="-mt-1.5 ml-9 pb-1">
          <button
            type="button"
            aria-expanded={tipsOpen}
            aria-controls={tipsId}
            onClick={() => setTipsOpen((open) => !open)}
            className="link inline-flex min-h-9 items-center text-body-sm"
          >
            {tipsOpen ? 'Hide tips' : 'Tips'}
          </button>
          {tipsOpen && (
            <div
              id={tipsId}
              className="mt-1 mb-1 rounded-control bg-chestnut-tertiary px-3.5 py-3 text-body-sm text-chestnut-900"
            >
              <p>{tip!.body}</p>
              <p className="mt-2 flex flex-wrap gap-x-4">
                {(tip!.links.length > 0
                  ? tip!.links
                  : item.resource
                    ? [item.resource]
                    : []
                ).map((link) => (
                  <Link
                    key={link.slug}
                    to={`/resources/${link.slug}`}
                    state={{ from: location.pathname }}
                    className="link"
                  >
                    {link.title}
                  </Link>
                ))}
                <Link to={stepPath(slug, tip!.stepNumber)} className="link">
                  Step {tip!.stepNumber}
                </Link>
              </p>
            </div>
          )}
        </div>
      )}
    </li>
  )
}
