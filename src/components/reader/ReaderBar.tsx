import { ArrowLeft, List, Menu, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ModeToggle } from '@/components/patterns/ModeToggle'
import { StepsList } from '@/components/reader/StepsList'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/utils'
import type { PatternSection, PatternStep } from '@/types/database'

interface ReaderBarProps {
  slug: string
  projectName: string
  percent: number
  experienced: boolean
  onExperiencedChange: (experienced: boolean) => void
  overviewHref: string
  steps: PatternStep[]
  sections: PatternSection[]
  currentStepId: number
  completedIds: Set<number>
}

// 768px up there is room for everything on one row, with the steps list in a
// popover. Below it the header is a hamburger menu that holds progress, the
// steps list and the mode toggle.
const WIDE_QUERY = '(min-width: 768px)'

function Progress({ percent, label }: { percent: number; label: 'compact' | 'full' }) {
  const rounded = Math.round(percent)
  return (
    <div
      className={cn(
        'flex items-center gap-3',
        // Compact stretches along the header row; full is its own row in the menu.
        label === 'compact' ? 'min-w-20 flex-1' : 'shrink-0',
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

// Pinned at the top of the reader: the way back, the project name and where
// you are. White on chestnut-primary is well above AAA for all text sizes.
export function ReaderBar({
  slug,
  projectName,
  percent,
  experienced,
  onExperiencedChange,
  overviewHref,
  steps,
  sections,
  currentStepId,
  completedIds,
}: ReaderBarProps) {
  const wide = useMediaQuery(WIDE_QUERY)
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const back = (
    <Link
      to={overviewHref}
      aria-label="Back to project overview"
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-control outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
    >
      <ArrowLeft className="size-5" aria-hidden="true" />
    </Link>
  )

  const list = (
    <StepsList
      slug={slug}
      steps={steps}
      sections={sections}
      currentId={currentStepId}
      completedIds={completedIds}
      onNavigate={() => setOpen(false)}
    />
  )

  return (
    <>
      {open && wide && (
        // A light scrim: tapping it closes the popover.
        <div
          className="fixed inset-x-0 top-14 bottom-0 z-10 bg-chestnut-900/10"
          aria-hidden="true"
          onClick={() => setOpen(false)}
        />
      )}
      <header className="relative z-20 shrink-0 bg-chestnut-primary text-white">
        {wide ? (
          // The row shares its edges with the reading column below it.
          <div className="mx-auto flex h-14 w-full max-w-[760px] items-center gap-3 px-3 @3xl:px-7">
            <span className="-ml-3 shrink-0">{back}</span>
            <p className="min-w-0 max-w-[12rem] shrink truncate text-body font-semibold">
              {projectName}
            </p>
            <Progress percent={percent} label="compact" />
            <div className="relative shrink-0">
              <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-haspopup="dialog"
                aria-controls={panelId}
                onClick={() => setOpen((current) => !current)}
                className={cn(
                  // 34px to look at, 44px to hit (the ::after extends the target).
                  'relative inline-flex h-[34px] items-center gap-2 rounded-control border px-3 text-body outline-none after:absolute after:-inset-y-[5px] after:inset-x-0 after:content-[""] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-chestnut-primary',
                  open
                    ? 'border-white bg-white text-chestnut-900'
                    : 'border-white/50 text-white hover:border-white',
                )}
              >
                <List className="size-[18px]" aria-hidden="true" />
                Steps
              </button>
              {open && (
                <div
                  id={panelId}
                  role="dialog"
                  aria-label="Steps"
                  className="absolute top-[calc(100%+12px)] right-0 z-30 flex h-[80svh] max-h-[calc(100svh-5.5rem)] w-[380px] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-card bg-white shadow-lg"
                >
                  {list}
                </div>
              )}
            </div>
            <ModeToggle
              experienced={experienced}
              onChange={onExperiencedChange}
              onDark
              className="text-body font-normal"
            />
          </div>
        ) : (
          <>
            <div className="flex h-11 items-center gap-1 px-2">
              {back}
              <p className="min-w-0 flex-1 truncate text-body font-semibold">{projectName}</p>
              <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                aria-label={open ? 'Close menu' : 'Open menu'}
                onClick={() => setOpen((current) => !current)}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-control outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
              >
                {open ? (
                  <X className="size-[22px]" aria-hidden="true" />
                ) : (
                  <Menu className="size-[22px]" aria-hidden="true" />
                )}
              </button>
            </div>
            {open && (
              // Drops over the content, down to the bottom of the screen. The
              // steps list takes the remaining height; the toggle sits at the bottom.
              <div
                id={panelId}
                role="dialog"
                aria-label="Menu"
                className="absolute inset-x-0 top-full flex h-[calc(100svh-2.75rem)] flex-col gap-3 rounded-b-card bg-chestnut-primary px-3 pt-1 pb-3 shadow-lg"
              >
                <Progress percent={percent} label="full" />
                <StepsList
                  slug={slug}
                  steps={steps}
                  sections={sections}
                  currentId={currentStepId}
                  completedIds={completedIds}
                  onNavigate={() => setOpen(false)}
                  className="flex-1"
                />
                <ModeToggle
                  experienced={experienced}
                  onChange={onExperiencedChange}
                  onDark
                  fullWidth
                  className="text-body font-normal"
                />
              </div>
            )}
          </>
        )}
      </header>
    </>
  )
}
