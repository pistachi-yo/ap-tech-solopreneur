import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import type { StepLink } from '@/hooks/usePatternSteps'
import { cn } from '@/lib/utils'
import type { StepNote } from '@/types/database'

interface StepNotesProps {
  notes: StepNote[]
  links: StepLink[]
  experienced: boolean
  // Where "Learn more" pages send the reader back to (the reader URL).
  returnTo: string
}

const KINDS: Record<
  StepNote['kind'],
  { label: string; bar: string; text: string }
> = {
  why: { label: 'Why', bar: 'border-l-mushroom-primary', text: 'text-mushroom-primary' },
  tip: { label: 'Tip', bar: 'border-l-[#566a3a]', text: 'text-[#566a3a]' },
  watch_out: {
    label: 'Watch out',
    bar: 'border-l-chestnut-primary',
    text: 'text-chestnut-primary',
  },
}

// The collapsible extras under a step's instruction. Everything starts open.
// The parent gives this component `key={step.id}` so each visit to a step
// starts open again.
export function StepNotes({ notes, links, experienced, returnTo }: StepNotesProps) {
  const baseId = useId()
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set())

  if (experienced || (notes.length === 0 && links.length === 0)) return null

  const allOpen = collapsed.size === 0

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
    <div className="flex flex-col gap-3">
      {notes.length > 1 && (
        <button
          type="button"
          onClick={toggleAll}
          className="min-h-11 self-start rounded-lg px-2 text-body-sm font-medium text-chestnut-primary underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-chestnut-primary"
        >
          {allOpen ? 'Collapse all' : 'Show all'}
        </button>
      )}

      {notes.map((note) => {
        const kind = KINDS[note.kind]
        const open = !collapsed.has(note.id)
        const bodyId = `${baseId}-note-${note.id}`
        return (
          <section
            key={note.id}
            className={cn(
              'rounded-lg border border-l-4 border-brand-border bg-white',
              kind.bar,
            )}
          >
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={bodyId}
                onClick={() => toggleOne(note.id)}
                className={cn(
                  'flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs font-semibold tracking-wider uppercase outline-none focus-visible:ring-2 focus-visible:ring-chestnut-primary',
                  kind.text,
                )}
              >
                {kind.label}
                <ChevronDown
                  className={cn(
                    'size-4 shrink-0 motion-safe:transition-transform',
                    open && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <p
              id={bodyId}
              hidden={!open}
              className="px-3 pb-3 text-chestnut-900"
              style={{ fontSize: 'calc(var(--reader-text, 18px) * 0.85)', lineHeight: 1.5 }}
            >
              {note.body}
            </p>
          </section>
        )
      })}

      {links.length > 0 && (
        <section aria-label="Learn more">
          <h3 className="mb-2 text-body-sm font-medium text-chestnut-900">Learn more</h3>
          <ul className="flex flex-col gap-3">
            {links.map((link) => (
              <li key={link.slug}>
                <Link
                  to={`/resources/${link.slug}`}
                  state={{ from: returnTo }}
                  className="text-body-sm font-medium text-chestnut-primary underline underline-offset-2"
                >
                  {link.label ?? link.title}
                </Link>
                {link.summary && (
                  <p className="text-body-sm text-mushroom-primary">{link.summary}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
