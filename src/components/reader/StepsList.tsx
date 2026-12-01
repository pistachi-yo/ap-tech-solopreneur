import { Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { stepPath } from '@/lib/stepNav'
import { cn } from '@/lib/utils'
import type { PatternSection, PatternStep } from '@/types/database'

interface StepsListProps {
  slug: string
  steps: PatternStep[]
  sections: PatternSection[]
  currentId: number
  completedIds: Set<number>
  // Called after a step is chosen, so the menu or popover around the list can close.
  onNavigate: () => void
  className?: string
}

interface Group {
  key: string
  sectionId: number | null
  title: string | null
  steps: PatternStep[]
}

// Consecutive steps in the same stage share a group; steps with no stage sit in
// a group with no heading.
export function groupSteps(steps: PatternStep[], sections: PatternSection[]): Group[] {
  const titles = new Map(sections.map((section) => [section.id, section.title]))
  const groups: Group[] = []
  for (const step of steps) {
    const last = groups[groups.length - 1]
    if (last && last.sectionId === step.section_id) {
      last.steps.push(step)
    } else {
      groups.push({
        key: `${step.section_id ?? 'none'}-${step.id}`,
        sectionId: step.section_id,
        title: step.section_id === null ? null : (titles.get(step.section_id) ?? null),
        steps: [step],
      })
    }
  }
  return groups
}

// The list of every step, grouped by stage. It owns its title ("Steps") and the
// reader's position ("15 of 22"). Every title stays on one row and truncates.
// The current step is a tinted row with bold text (and aria-current), never a tag.
export function StepsList({
  slug,
  steps,
  sections,
  currentId,
  completedIds,
  onNavigate,
  className,
}: StepsListProps) {
  const currentRef = useRef<HTMLAnchorElement>(null)
  const position = steps.findIndex((step) => step.id === currentId) + 1
  const groups = groupSteps(steps, sections)

  // Opens with the current step in view and focused, so a keyboard user starts
  // where they are.
  useEffect(() => {
    const row = currentRef.current
    if (!row) return
    row.scrollIntoView?.({ block: 'center' })
    row.focus({ preventScroll: true })
  }, [])

  return (
    <section
      aria-label="Steps"
      className={cn('flex min-h-0 flex-col rounded-card bg-white text-chestnut-900', className)}
    >
      <div className="flex shrink-0 items-baseline justify-between border-b border-brand-border/30 px-4 pt-3 pb-2">
        <h2 className="font-heading text-step font-normal">Steps</h2>
        <p className="text-body text-chestnut-label">
          {position} of {steps.length}
        </p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {groups.map((group) => {
          const done = group.steps.filter((step) => completedIds.has(step.id)).length
          return (
            <div key={group.key}>
              {group.title && (
                <h3 className="flex items-baseline justify-between px-2 pt-3 pb-1 text-body leading-5 font-semibold tracking-[0.08em] text-chestnut-label uppercase">
                  <span>{group.title}</span>
                  <span className="font-medium tracking-normal normal-case">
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
                          'flex min-h-12 items-center gap-2.5 rounded-control px-2 text-body outline-none hover:bg-chestnut-tertiary focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-chestnut-900',
                          current ? 'bg-chestnut-tertiary font-semibold' : 'font-medium',
                        )}
                      >
                        <span className="w-6 shrink-0 text-right font-semibold tabular-nums">
                          {step.step_number}
                        </span>
                        <span className="min-w-0 flex-1 truncate">
                          {step.title ?? `Step ${step.step_number}`}
                        </span>
                        {complete && (
                          <>
                            <span
                              aria-hidden="true"
                              className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#566a3a] text-white"
                            >
                              <Check className="size-3.5" />
                            </span>
                            <span className="sr-only">(completed)</span>
                          </>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </div>
          )
        })}
      </div>
    </section>
  )
}
