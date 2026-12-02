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
  // The project's short description, shown first. Nothing shows when it is empty.
  description?: string | null
}

const CATEGORIES = [
  { kind: 'tool', title: 'Tools' },
  { kind: 'material', title: 'Materials' },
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

// A flat section that opens and closes with its whole header, ruled off by a
// hairline. It is a native <details>, so the open state and keyboard use come
// from the browser.
function Disclosure({ title, hint, open, onToggle, children }: DisclosureProps) {
  return (
    <details
      open={open}
      onToggle={onToggle ? (event) => onToggle(event.currentTarget.open) : undefined}
      className="group border-t border-hairline"
    >
      <summary
        className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-2 [&::-webkit-details-marker]:hidden ${FOCUS}`}
      >
        <h2 className="font-heading text-[22px] leading-7 font-normal">{title}</h2>
        {/* The count is a status, so it sits with the chevron, not under the title. */}
        <span className="flex shrink-0 items-center gap-3">
          {hint && (
            <span className="text-body-sm font-semibold text-chestnut-label">{hint}</span>
          )}
          <ChevronDown
            className="size-[18px] shrink-0 text-chestnut-label transition-transform group-open:rotate-180 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </span>
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  )
}

const chip =
  'inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1 text-body text-chestnut-900'

export function ProjectOverview({
  checklist,
  skills,
  checkedIds,
  onToggleItem,
  experienced,
  description,
}: ProjectOverviewProps) {
  const location = useLocation()
  // Both sections start open on every screen, and open again each time the
  // page is visited: nothing is remembered.
  const [needsOpen, setNeedsOpen] = useState(true)
  const [skillsOpen, setSkillsOpen] = useState(true)

  const checkedCount = checklist.filter((item) => checkedIds.has(item.id)).length
  const showSkills = !experienced && skills.length > 0

  return (
    <>
      {description && (
        <section aria-labelledby="about-title" className="border-t border-hairline pt-4">
          <h2 id="about-title" className="font-heading text-[22px] leading-7 font-normal">
            About this project
          </h2>
          <p className="mt-3 text-body text-chestnut-900">{description}</p>
        </section>
      )}
      {checklist.length > 0 && (
        <Disclosure
          title="What you’ll need"
          hint={`${checkedCount} of ${checklist.length} ready`}
          open={needsOpen}
          onToggle={setNeedsOpen}
        >
          <div className="flex flex-col gap-6">
            {CATEGORIES.map((category) => {
              const items = checklist.filter((item) => item.kind === category.kind)
              if (items.length === 0) return null
              return (
                <section key={category.kind}>
                  <h3 className="pb-2 text-body-sm font-semibold text-chestnut-label">
                    {category.title}
                  </h3>
                  <ul className="md:columns-2 md:gap-x-10">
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
          hint={skills.length === 1 ? '1 skill' : `${skills.length} skills`}
          open={skillsOpen}
          onToggle={setSkillsOpen}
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
