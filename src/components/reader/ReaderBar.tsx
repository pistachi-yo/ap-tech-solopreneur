import { ArrowLeft, Settings2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ModeToggle } from '@/components/patterns/ModeToggle'
import { TextSizeControl } from '@/components/reader/TextSizeControl'
import type { TextSize } from '@/lib/textSize'

interface ReaderBarProps {
  position: number
  total: number
  stageTitle: string | null
  percent: number
  experienced: boolean
  onExperiencedChange: (experienced: boolean) => void
  textSize: TextSize
  onTextSizeChange: (size: TextSize) => void
  overviewHref: string
}

// Pinned at the top of the reader: where you are, overall progress, and the
// display options (text size and beginner/experienced mode).
export function ReaderBar({
  position,
  total,
  stageTitle,
  percent,
  experienced,
  onExperiencedChange,
  textSize,
  onTextSizeChange,
  overviewHref,
}: ReaderBarProps) {
  const [open, setOpen] = useState(false)
  const rounded = Math.round(percent)

  return (
    // White on chestnut-primary is well above AAA for all text sizes.
    <div className="shrink-0 bg-chestnut-primary px-3 pt-2 pb-3 text-white">
      <div className="flex items-center gap-2">
        <Link
          to={overviewHref}
          aria-label="Back to project overview"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <p className="min-w-0 flex-1 truncate text-body-sm font-semibold">
          Step {position} of {total}
          {stageTitle ? ` · ${stageTitle}` : ''}
        </p>
        <p className="text-body-sm font-semibold">{rounded}%</p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="reader-display-options"
          aria-label="Aa, display options"
          onClick={() => setOpen((current) => !current)}
          className="inline-flex min-h-11 items-center gap-1 rounded-lg border-2 border-white px-3 text-body-sm font-semibold outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-chestnut-primary"
        >
          <Settings2 className="size-4" aria-hidden="true" />
          Aa
        </button>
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
      {open && (
        <div
          id="reader-display-options"
          className="mt-3 flex flex-col items-start gap-3 rounded-lg bg-white p-3 text-chestnut-900"
        >
          <TextSizeControl value={textSize} onChange={onTextSizeChange} />
          <ModeToggle experienced={experienced} onChange={onExperiencedChange} />
        </div>
      )}
    </div>
  )
}
