import { cn } from '@/lib/utils'

interface ProgressProps {
  percent: number
  // Compact stretches along a row; full is its own row and adds "complete".
  label: 'compact' | 'full'
  // onDark (default) sits on chestnut; onLight sits on the paper page.
  tone?: 'onDark' | 'onLight'
  className?: string
}

// The percentage bar shared by the reader bar and the project overview. It sits
// on chestnut-primary, so the track is white at 30% and the fill is saffron.
export function Progress({ percent, label, tone = 'onDark', className }: ProgressProps) {
  const light = tone === 'onLight'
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
        className={cn(
          'h-2 min-w-0 flex-1 overflow-hidden rounded-full',
          light ? 'bg-hairline' : 'bg-white/30',
        )}
      >
        <div
          // Decorative accent; the number beside it carries the meaning.
          className={cn(
            'h-full motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]',
            light ? 'bg-chestnut-primary' : 'bg-saffron-primary',
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p
        className={cn(
          'shrink-0 font-semibold',
          light ? 'text-body-sm text-chestnut-label tabular-nums' : 'text-body',
        )}
      >
        {rounded}%{label === 'full' ? ' complete' : ''}
      </p>
    </div>
  )
}
