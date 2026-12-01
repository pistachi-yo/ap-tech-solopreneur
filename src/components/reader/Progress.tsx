import { cn } from '@/lib/utils'

interface ProgressProps {
  percent: number
  // Compact stretches along a row; full is its own row and adds "complete".
  label: 'compact' | 'full'
  className?: string
}

// The percentage bar shared by the reader bar and the project overview. It sits
// on chestnut-primary, so the track is white at 30% and the fill is saffron.
export function Progress({ percent, label, className }: ProgressProps) {
  const rounded = Math.round(percent)
  return (
    <div
      className={cn(
        'flex items-center gap-3',
        label === 'compact' ? 'min-w-20 flex-1' : 'shrink-0',
        className,
      )}
    >
      <div
        role="progressbar"
        aria-label="Steps completed"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-white/30"
      >
        <div
          // Decorative accent; the number beside it carries the meaning.
          className="h-full bg-saffron-primary motion-safe:transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="shrink-0 text-body font-semibold">
        {rounded}%{label === 'full' ? ' complete' : ''}
      </p>
    </div>
  )
}
