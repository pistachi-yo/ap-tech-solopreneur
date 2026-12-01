import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ChecklistEntry } from '@/hooks/usePatternSteps'

interface ChecklistItemRowProps {
  item: ChecklistEntry
  checked: boolean
  onToggle: (itemId: number) => Promise<void>
}

// One row: the tick box and name, with a recommendation under it when there is
// one. Ticked items turn done-green, the same green as a completed step.
export function ChecklistItemRow({
  item,
  checked,
  onToggle,
}: ChecklistItemRowProps) {
  return (
    <li className="break-inside-avoid">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => void onToggle(item.id)}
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
        </span>
      </button>
    </li>
  )
}
