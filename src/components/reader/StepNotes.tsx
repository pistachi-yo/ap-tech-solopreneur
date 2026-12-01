import { ChevronDown, CircleHelp, Lightbulb, TriangleAlert, type LucideIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import type { StepLink } from '@/hooks/usePatternSteps'
import { cn } from '@/lib/utils'
import type { StepNote } from '@/types/database'

interface StepNotesProps {
  notes: StepNote[]
  // Reference pages. Each shows inside the note it belongs to (noteId); a link
  // with no note shows inside the first note.
  links: StepLink[]
  experienced: boolean
  // Where reference pages send the reader back to (the reader URL).
  returnTo: string
}

// One colour for all three; the icon says which is which.
const KINDS: Record<StepNote['kind'], { label: string; Icon: LucideIcon }> = {
  why: { label: 'Why', Icon: CircleHelp },
  tip: { label: 'Tip', Icon: Lightbulb },
  watch_out: { label: 'Watch out', Icon: TriangleAlert },
}

// The collapsible extras under a step's instruction. Everything starts open.
// The parent gives this component `key={step.id}` so each visit to a step
// starts open again.
export function StepNotes({ notes, links, experienced, returnTo }: StepNotesProps) {
  const baseId = useId()
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set())

  if (experienced || notes.length === 0) return null

  const allOpen = collapsed.size === 0
  const noteIds = new Set(notes.map((note) => note.id))
  const linksFor = (note: StepNote, index: number) =>
    links.filter(
      (link) =>
        link.noteId === note.id ||
        (index === 0 && (link.noteId === null || !noteIds.has(link.noteId))),
    )

  function toggleOne(id: number) {
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll() {
    setCollapsed(allOpen ? new Set(notes.map((note) => note.id)) : new Set())
  }

  return (
    <div className="flex flex-col gap-1.5">
      {notes.length > 1 && (
        // Grouped with the boxes: 8px above the first one. The ::after keeps the
        // tap target at 44px.
        <button
          type="button"
          onClick={toggleAll}
          className="relative mb-0.5 self-start rounded px-1 text-body-sm font-medium text-chestnut-primary underline underline-offset-2 outline-none after:absolute after:-inset-y-3 after:-inset-x-1 after:content-[''] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900"
        >
          {allOpen ? 'Collapse all' : 'Show all'}
        </button>
      )}

      {notes.map((note, index) => {
        const { label, Icon } = KINDS[note.kind]
        const open = !collapsed.has(note.id)
        const bodyId = `${baseId}-note-${note.id}`
        const noteLinks = linksFor(note, index)
        return (
          <section
            key={note.id}
            className="rounded-lg border border-brand-border bg-white"
          >
            <h2 className="m-0">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={bodyId}
                onClick={() => toggleOne(note.id)}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs font-semibold tracking-wider text-chestnut-label uppercase outline-none focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-chestnut-900"
              >
                <span className="inline-flex items-center gap-2">
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {label}
                </span>
                <ChevronDown
                  className={cn(
                    'size-4 shrink-0 motion-safe:transition-transform',
                    open && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>
            </h2>
            <div id={bodyId} hidden={!open} className="px-3 pb-3 text-chestnut-900">
              <p
                style={{ fontSize: 'calc(var(--reader-text, 18px) * 0.85)', lineHeight: 1.5 }}
              >
                {note.body}
              </p>
              {noteLinks.length > 0 && (
                <ul className="mt-1 flex flex-col">
                  {noteLinks.map((link) => (
                    <li key={link.slug}>
                      <Link
                        to={`/resources/${link.slug}`}
                        state={{ from: returnTo }}
                        // The ::after makes the tap target 44px tall.
                        className="relative inline-block text-body-sm font-medium text-chestnut-primary underline underline-offset-2 outline-none after:absolute after:-inset-x-2 after:top-1/2 after:h-11 after:-translate-y-1/2 after:content-[''] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900"
                      >
                        {link.label ?? link.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
