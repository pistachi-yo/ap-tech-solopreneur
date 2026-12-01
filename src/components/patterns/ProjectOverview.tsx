import { ChevronDown, ChevronRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { ChecklistItemRow } from '@/components/patterns/ChecklistItem'
import { useAuth } from '@/lib/auth'
import type { ChecklistEntry, SkillEntry } from '@/hooks/usePatternSteps'

interface ProjectOverviewProps {
  slug: string
  checklist: ChecklistEntry[]
  skills: SkillEntry[]
  checkedIds: Set<number>
  onToggleItem: (itemId: number) => Promise<void>
  experienced: boolean
}

// One "Learn more" page per checklist category (slugs live in `resources`).
const CATEGORIES = [
  { kind: 'tool', title: 'Tools', guide: 'Tools guide', guideSlug: 'sewing-tools-guide' },
  { kind: 'material', title: 'Materials', guide: 'Materials guide', guideSlug: 'materials-guide' },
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
        <div>
          <h2 className="font-heading text-[22px] leading-7 font-normal">{title}</h2>
          {hint && <p className="mt-0.5 text-body-sm text-chestnut-label">{hint}</p>}
        </div>
        <ChevronDown
          className="size-[18px] shrink-0 text-chestnut-label transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  )
}

const chip =
  'inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1 text-body text-chestnut-900'

export function ProjectOverview({
  slug,
  checklist,
  skills,
  checkedIds,
  onToggleItem,
  experienced,
}: ProjectOverviewProps) {
  const location = useLocation()
  const { user } = useAuth()
  // What you'll need starts open on every screen, as in the mockups. Skills
  // start closed.
  const [needsOpen, setNeedsOpen] = useState(true)

  const checkedCount = checklist.filter((item) => checkedIds.has(item.id)).length
  const showSkills = !experienced && skills.length > 0

  return (
    <>
      {checklist.length > 0 && (
        <Disclosure
          title="What you’ll need"
          hint={user ? `${checkedCount} of ${checklist.length} ready` : `${checklist.length} ${checklist.length === 1 ? 'item' : 'items'}`}
          open={needsOpen}
          onToggle={setNeedsOpen}
        >
          {!user && (
            <p className="mb-3 text-body text-chestnut-label">
              Tap to tick things off. Sign in to keep your ticks.
            </p>
          )}
          <div className="grid gap-6 md:grid-cols-2 md:gap-10">
            {CATEGORIES.map((category) => {
              const items = checklist.filter((item) => item.kind === category.kind)
              if (items.length === 0) return null
              return (
                <section key={category.kind}>
                  <div className="flex items-baseline justify-between gap-3 pb-2">
                    <h3 className="text-body font-semibold">{category.title}</h3>
                    <Link
                      to={`/resources/${category.guideSlug}`}
                      state={{ from: location.pathname }}
                      className="link text-body"
                    >
                      {category.guide}
                    </Link>
                  </div>
                  <ul className="flex flex-col">
                    {items.map((item) => (
                      <ChecklistItemRow
                        key={item.id}
                        item={item}
                        checked={checkedIds.has(item.id)}
                        onToggle={onToggleItem}
                        slug={slug}
                        showTips={!experienced}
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
          hint={skills.length === 1 ? '1 skill · tap it for a short guide' : `${skills.length} skills · tap one for a short guide`}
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
