import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ModeToggle } from '@/components/patterns/ModeToggle'
import { useMediaQuery } from '@/hooks/useMediaQuery'

interface ReaderBarProps {
  position: number
  total: number
  projectName: string
  percent: number
  experienced: boolean
  onExperiencedChange: (experienced: boolean) => void
  overviewHref: string
}

// 768px up there is room for everything on one row; below it the progress bar
// and the toggle fold behind the "15 of 22" button.
const WIDE_QUERY = '(min-width: 768px)'

function Progress({ percent, label }: { percent: number; label: 'compact' | 'full' }) {
  const rounded = Math.round(percent)
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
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
      <p className="shrink-0 text-body-sm font-semibold">
        {rounded}%{label === 'full' ? ' complete' : ''}
      </p>
    </div>
  )
}

// Pinned at the top of the reader: the way back, the project name and where
// you are. White on chestnut-primary is well above AAA for all text sizes.
export function ReaderBar({
  position,
  total,
  projectName,
  percent,
  experienced,
  onExperiencedChange,
  overviewHref,
}: ReaderBarProps) {
  const wide = useMediaQuery(WIDE_QUERY)
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const expanded = open && !wide

  useEffect(() => {
    if (!expanded) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [expanded])

  const back = (
    <Link
      to={overviewHref}
      aria-label="Back to project overview"
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
    >
      <ArrowLeft className="size-5" aria-hidden="true" />
    </Link>
  )

  return (
    <>
      {expanded && (
        // Tapping the content behind the panel closes it.
        <div className="fixed inset-0 z-10" aria-hidden="true" onClick={() => setOpen(false)} />
      )}
      <header className="relative z-20 shrink-0 bg-chestnut-primary text-white">
        {wide ? (
          <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
            {back}
            <p className="min-w-0 max-w-[16rem] shrink truncate text-body-sm font-semibold">
              {projectName}
            </p>
            <p className="shrink-0 text-body-sm font-medium">
              {position} of {total}
            </p>
            <Progress percent={percent} label="compact" />
            <ModeToggle experienced={experienced} onChange={onExperiencedChange} onDark />
          </div>
        ) : (
          <>
            <div className="flex h-11 items-center gap-1 px-2">
              {back}
              <p className="min-w-0 flex-1 truncate text-body-sm font-semibold">{projectName}</p>
              <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((current) => !current)}
                className={
                  // 34px to look at, 44px to hit (the ::after extends the target).
                  'relative inline-flex h-[34px] shrink-0 items-center gap-1 rounded-lg border border-white px-3 text-body-sm font-medium outline-none after:absolute after:-inset-y-[5px] after:inset-x-0 after:content-[""] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-chestnut-primary ' +
                  (open ? 'bg-white text-chestnut-900' : 'text-white')
                }
              >
                {position} of {total}
                {open ? (
                  <ChevronUp className="size-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {open && (
              <div
                id={panelId}
                className="absolute inset-x-0 top-full flex flex-col gap-3 rounded-b-2xl bg-chestnut-primary px-3 pt-1 pb-3 shadow-lg"
              >
                <Progress percent={percent} label="full" />
                <ModeToggle
                  experienced={experienced}
                  onChange={onExperiencedChange}
                  onDark
                  fullWidth
                />
              </div>
            )}
          </>
        )}
      </header>
    </>
  )
}
