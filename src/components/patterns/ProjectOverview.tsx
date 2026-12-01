import { ChevronDown, ChevronRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { ChecklistItemRow } from '@/components/patterns/ChecklistItem'
import type { ChecklistEntry, SkillEntry } from '@/hooks/usePatternSteps'

interface ProjectOverviewProps {
  checklist: ChecklistEntry[]
  skills: SkillEntry[]
  checkedIds: Set<number>
  onToggleItem: (itemId: number) => Promise<void>
  experienced: boolean
}

// One "Learn more" page per checklist category (slugs live in `resources`).
const CATEGORIES = [
  { kind: 'tool', title: 'Tools', guideSlug: 'sewing-tools-guide' },
  { kind: 'material', title: 'Materials', guideSlug: 'materials-guide' },
] as const

const FOCUS =
  'outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900'

interface DisclosureProps {
  title: string
  hint: string | null
  // Controlled when `open` is given; otherwise the browser keeps the state.
  open?: boolean
  onToggle?: (open: boolean) => void
  children: ReactNode
}

// A card that opens and closes with its whole header. It is a native
// <details>, so the open state and keyboard use come from the browser.
function Disclosure({ title, hint, open, onToggle, children }: DisclosureProps) {
  return (
    <details
      open={open}
      onToggle={onToggle ? (event) => onToggle(event.currentTarget.open) : undefined}
      className="group rounded-card bg-white shadow-md"
    >
      <summary
        className={`flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-card p-5 md:p-7 [&::-webkit-details-marker]:hidden ${FOCUS}`}
      >
        <div>
          <h2 className="font-heading text-step font-normal">{title}</h2>
          {hint && <p className="mt-1 text-body text-chestnut-label">{hint}</p>}
        </div>
        <ChevronDown
          className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      <div className="border-t border-brand-border/60 p-5 md:p-7">{children}</div>
    </details>
  )
}

const chip =
  'inline-flex min-h-11 max-w-full items-center gap-2 rounded-full bg-chestnut-tertiary px-4 py-2.5 text-body text-chestnut-900'

export function ProjectOverview({
  checklist,
  skills,
  checkedIds,
  onToggleItem,
  experienced,
}: ProjectOverviewProps) {
  const location = useLocation()
  // What you'll need opens on larger screens and stays closed on phones, so
  // the way into the steps comes first. Skills start closed everywhere.
  const [needsOpen, setNeedsOpen] = useState(
    () =>
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(min-width: 768px)').matches,
  )

  const checkedCount = checklist.filter((item) => checkedIds.has(item.id)).length
  const showSkills = !experienced && skills.length > 0

  return (
    <>
      {checklist.length > 0 && (
        <Disclosure
          title="What you’ll need"
          hint={`${checkedCount} of ${checklist.length} ready`}
          open={needsOpen}
          onToggle={setNeedsOpen}
        >
          <div className="grid gap-8 md:grid-cols-2">
            {CATEGORIES.map((category) => {
              const items = checklist.filter((item) => item.kind === category.kind)
              if (items.length === 0) return null
              return (
                <section key={category.kind}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-body font-semibold">{category.title}</h3>
                    <Link
                      to={`/resources/${category.guideSlug}`}
                      state={{ from: location.pathname }}
                      className={`rounded-control text-body font-semibold text-chestnut-primary underline underline-offset-2 ${FOCUS}`}
                    >
                      Learn more
                    </Link>
                  </div>
                  <ul className="mt-2 flex flex-col">
                    {items.map((item) => (
                      <ChecklistItemRow
                        key={item.id}
                        item={item}
                        checked={checkedIds.has(item.id)}
                        onToggle={onToggleItem}
                      />
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </Disclosure>
      )}

      {showSkills && (
        <Disclosure
          title="Skills you’ll learn"
          hint={`${skills.length} ${skills.length === 1 ? 'skill' : 'skills'}`}
        >
          <ul className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li key={skill.id}>
                {skill.resource ? (
                  <Link
                    to={`/resources/${skill.resource.slug}`}
                    state={{ from: location.pathname }}
                    className={`${chip} hover:underline ${FOCUS}`}
                  >
                    {skill.label}
                    <ChevronRight
                      className="size-4 shrink-0 text-chestnut-primary"
                      aria-hidden="true"
                    />
                  </Link>
                ) : (
                  <span className={chip}>{skill.label}</span>
                )}
              </li>
            ))}
          </ul>
        </Disclosure>
      )}
    </>
  )
}
