import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { ModeToggle } from '@/components/patterns/ModeToggle'

interface ReaderBarProps {
  position: number
  total: number
  stageTitle: string | null
  percent: number
  experienced: boolean
  onExperiencedChange: (experienced: boolean) => void
  overviewHref: string
}

// Pinned at the top of the reader: the way back, the beginner/experienced
// toggle, where you are, and overall progress.
export function ReaderBar({
  position,
  total,
  stageTitle,
  percent,
  experienced,
  onExperiencedChange,
  overviewHref,
}: ReaderBarProps) {
  const rounded = Math.round(percent)

  return (
    // White on chestnut-primary is well above AAA for all text sizes.
    <div className="shrink-0 bg-chestnut-primary px-3 pt-2 pb-3 text-white">
      <div className="flex items-center justify-between gap-2">
        <Link
          to={overviewHref}
          aria-label="Back to project overview"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <ModeToggle
          experienced={experienced}
          onChange={onExperiencedChange}
          className="border-white"
        />
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-3">
        <p className="min-w-0 truncate text-body-sm font-semibold">
          Step {position} of {total}
          {stageTitle ? ` · ${stageTitle}` : ''}
        </p>
        <p className="text-body-sm font-semibold">{rounded}%</p>
      </div>
      <div
        role="progressbar"
        aria-label="Steps completed"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        className="mt-2 h-2 overflow-hidden rounded-full bg-white/30"
      >
        <div
          className="h-full bg-white motion-safe:transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
