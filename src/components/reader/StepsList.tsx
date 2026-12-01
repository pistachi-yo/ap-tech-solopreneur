import { Check, PartyPopper } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { groupSteps } from '@/lib/stepGroups'
import { finishedPath, stepPath } from '@/lib/stepNav'
import { cn } from '@/lib/utils'
import type { PatternSection, PatternStep } from '@/types/database'

interface StepsListProps {
  slug: string
  steps: PatternStep[]
  sections: PatternSection[]
  // null while the reader is on the Finished screen.
  currentId: number | null
  finishedCurrent?: boolean
  completedIds: Set<number>
  // Called after a step is chosen, so the menu or popover around the list can close.
  onNavigate: () => void
  className?: string
}

// The list of every step, grouped by stage, ending in a Finished row that is
// not a numbered step. It owns its title ("All steps") and the reader's
// position ("15 of 22"). Every title stays on one row and truncates. The
// current step is a tinted row with bold text (and aria-current), never a tag.
export function StepsList({
  slug,
  steps,
  sections,
  currentId,
  finishedCurrent = false,
  completedIds,
  onNavigate,
  className,
}: StepsListProps) {
  const currentRef = useRef<HTMLAnchorElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const position = finishedCurrent ? steps.length : steps.findIndex((step) => step.id === currentId) + 1
  const groups = groupSteps(steps, sections)

  // Opens with the current step in view and focused, so a keyboard user starts
  // where they are.
  useEffect(() => {
    const row = currentRef.current
    const scroller = scrollRef.current
    if (!row || !scroller) return
    // Scroll only the list. scrollIntoView would also scroll the popover or
    // menu around it and push the "Steps" title out of view.
    scroller.scrollTop = row.offsetTop - (scroller.clientHeight - row.offsetHeight) / 2
    row.focus({ preventScroll: true })
  }, [])

  return (
    <section
      aria-label="All steps"
      className={cn('flex min-h-0 flex-col border-t border-hairline bg-paper text-chestnut-900', className)}
    >
      <div className="flex shrink-0 items-baseline justify-between px-6 pt-3 pb-2">
        <h2 className="text-body font-semibold">All steps</h2>
        <p className="text-body text-chestnut-label">
          {position} of {steps.length}
        </p>
      </div>
      <div ref={scrollRef} className="reader-scroll relative min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {groups.map((group) => {
          const done = group.steps.filter((step) => completedIds.has(step.id)).length
          return (
            <div key={group.key}>
              {group.title && (
                <h3 className="flex items-baseline justify-between px-2 pt-5 pb-1 text-body leading-5 font-semibold text-chestnut-label">
                  <span>{group.title}</span>
                  <span className="font-normal">
                    {done} of {group.steps.length} done
                  </span>
                </h3>
              )}
              <ol>
                {group.steps.map((step) => {
                  const current = step.id === currentId
                  const complete = completedIds.has(step.id)
                  return (
                    <li key={step.id}>
                      <Link
                        ref={current ? currentRef : undefined}
                        to={stepPath(slug, step.step_number)}
                        aria-current={current ? 'step' : undefined}
                        onClick={onNavigate}
                        className={cn(
                          'flex min-h-[52px] items-center gap-3.5 px-3 text-body outline-none hover:bg-chestnut-tertiary focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-chestnut-900',
                          current &&
                            'min-h-14 border-y border-hairline bg-chestnut-tertiary text-[17px] font-semibold',
                        )}
                      >
                        <span
                          className={cn(
                            'w-7 shrink-0 text-right font-heading text-[20px] tabular-nums',
                            complete && 'text-done',
                            current && 'text-[22px] text-chestnut-primary',
                          )}
                        >
                          {step.step_number}
                        </span>
                        <span className="min-w-0 flex-1 truncate">
                          {step.title ?? `Step ${step.step_number}`}
                        </span>
                        {complete && (
                          <>
                            <Check className="size-[18px] shrink-0 text-done" aria-hidden="true" />
                            <span className="sr-only">(completed)</span>
                          </>
                        )}
                        {current && !complete && (
                          <span
                            aria-hidden="true"
                            className="shrink-0 text-body-sm font-semibold text-chestnut-primary"
                          >
                            Now
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </div>
          )
        })}
        <Link
          ref={finishedCurrent ? currentRef : undefined}
          to={finishedPath(slug)}
          aria-current={finishedCurrent ? 'step' : undefined}
          onClick={onNavigate}
          className={cn(
            'mt-1 flex min-h-[52px] items-center gap-3.5 px-3 text-body outline-none hover:bg-chestnut-tertiary focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-chestnut-900',
            finishedCurrent && 'bg-chestnut-tertiary font-semibold',
          )}
        >
          <span className="flex w-7 shrink-0 justify-end text-chestnut-primary" aria-hidden="true">
            <PartyPopper className="size-[22px]" />
          </span>
          <span className="min-w-0 flex-1 truncate">Finished</span>
        </Link>
      </div>
    </section>
  )
}
