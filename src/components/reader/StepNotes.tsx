import { CircleHelp, Lightbulb, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { StepLink } from '@/hooks/usePatternSteps'
import { NOTE_SIZES, type TextSize } from '@/hooks/useTextSize'
import { cn } from '@/lib/utils'
import type { StepNote } from '@/types/database'

type Kind = StepNote['kind']

interface StepNotesProps {
  // Which kinds this group shows. The reader puts Watch out under the title
  // (a Blush panel) and Why and Tips under the instructions (a plain region),
  // so it renders two groups.
  kinds: Kind[]
  // Every note of the step. Reference-page links are placed against all of
  // them, so a link with no note always lands in the step's first note.
  notes: StepNote[]
  links: StepLink[]
  experienced: boolean
  // The reader's Text size setting: the notes follow it, one step smaller
  // than the instructions.
  textSize: TextSize
  // Where reference pages send the reader back to (the reader URL).
  returnTo: string
}

const KINDS: Record<Kind, { Icon: LucideIcon; label: (count: number) => string }> = {
  why: { Icon: CircleHelp, label: () => 'Why' },
  tip: { Icon: Lightbulb, label: (count) => (count === 1 ? 'Tip' : 'Tips') },
  watch_out: { Icon: TriangleAlert, label: () => 'Watch out' },
}

// The notes, written out in the step. Watch out is a quiet Blush panel under
// the title; Why and Tips sit under the instructions below one hairline rule.
// Each group is a label (icon and name) over its notes, which are indented to
// line up with the label text. Hidden in Experienced mode. The parent gives
// this component `key` per step so nothing carries to the next step.
export function StepNotes({
  kinds,
  notes,
  links,
  experienced,
  textSize,
  returnTo,
}: StepNotesProps) {
  const groups = kinds
    .map((kind) => ({ kind, items: notes.filter((note) => note.kind === kind) }))
    .filter((group) => group.items.length > 0)

  if (experienced || groups.length === 0) return null

  const noteIds = new Set(notes.map((note) => note.id))
  const linksFor = (note: StepNote) =>
    links.filter(
      (link) =>
        link.noteId === note.id ||
        (note.id === notes[0].id && (link.noteId === null || !noteIds.has(link.noteId))),
    )

  const { size, leading } = NOTE_SIZES[textSize]

  const rendered = groups.map(({ kind, items }) => {
    const { Icon, label } = KINDS[kind]
    return (
      <section key={kind} className="flex flex-col gap-2">
        <h3 className="flex items-center gap-2 text-base leading-6 font-semibold text-chestnut-label">
          <Icon className="size-[18px] shrink-0" aria-hidden="true" />
          {label(items.length)}
        </h3>
        <ul
          style={{ fontSize: size, lineHeight: `${leading}px` }}
          className="flex flex-col gap-4 pl-[26px]"
        >
          {items.map((note) => {
            const noteLinks = linksFor(note)
            return (
              <li key={note.id}>
                <p>{note.body}</p>
                {noteLinks.length > 0 && (
                  <ul className="mt-1 flex flex-col">
                    {noteLinks.map((link) => (
                      <li key={link.slug}>
                        <Link
                          viewTransition
                          to={`/resources/${link.slug}`}
                          state={{ from: returnTo }}
                          // The ::after makes the tap target 44px tall.
                          className="link relative inline-block after:absolute after:-inset-x-2 after:top-1/2 after:h-11 after:-translate-y-1/2 after:content-['']"
                        >
                          {link.label ?? link.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    )
  })

  const warning = kinds.includes('watch_out')
  return (
    <div
      className={cn(
        // mode-in: the notes fade in when the reader switches to Beginner.
        'mode-in flex flex-col gap-6 text-chestnut-900',
        warning
          ? 'rounded-xl border border-hairline bg-chestnut-tertiary p-4'
          : 'border-t border-hairline pt-6',
      )}
    >
      {rendered}
    </div>
  )
}
