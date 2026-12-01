import { useState } from 'react'
import { cn } from '@/lib/utils'

interface ProgressProps {
  percent: number
  // Compact stretches along a row; full is its own row and adds "complete".
  label: 'compact' | 'full'
  className?: string
  // Goes up each time a step is completed. A soft light passes over the bar
  // once per change. Values already there when the bar mounts are ignored, so
  // loading saved progress or opening the reader never plays it.
  pulse?: number
}

// The percentage bar shared by the reader bar and the project overview. It sits
// on chestnut-primary, so the track is white at 30% and the fill is saffron.
export function Progress({ percent, label, className, pulse = 0 }: ProgressProps) {
  const rounded = Math.round(percent)
  const [mountedAt] = useState(pulse)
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
          className="relative h-full overflow-hidden bg-saffron-primary motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-out"
          style={{ width: `${percent}%` }}
        >
          {pulse > mountedAt && (
            // One soft sweep of light across the filled part, only where
            // reduced motion is not requested. Keyed so each step replays it.
            <span
              key={pulse}
              aria-hidden="true"
              className="absolute inset-0 hidden bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.7),transparent)] motion-safe:block motion-safe:animate-progress-sheen"
            />
          )}
        </div>
      </div>
      <p className="shrink-0 text-body font-semibold">
        {rounded}%{label === 'full' ? ' complete' : ''}
      </p>
    </div>
  )
}
