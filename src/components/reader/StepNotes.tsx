import { CircleHelp, Lightbulb, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { StepLink } from '@/hooks/usePatternSteps'
import type { StepNote } from '@/types/database'

type Kind = StepNote['kind']

interface StepNotesProps {
  // Which kinds this group shows as chips. The reader puts Watch out under the
  // title and Why and Tips under the instructions, so it renders two groups.
  kinds: Kind[]
  // Every note of the step. Reference-page links are placed against all of
  // them, so a link with no note always lands in the step's first note.
  notes: StepNote[]
  links: StepLink[]
  experienced: boolean
  // Where reference pages send the reader back to (the reader URL).
  returnTo: string
}

const KINDS: Record<Kind, { Icon: LucideIcon; label: (count: number) => string }> = {
  why: { Icon: CircleHelp, label: () => 'Why' },
  tip: { Icon: Lightbulb, label: (count) => (count === 1 ? 'Tip' : 'Tips') },
  watch_out: { Icon: TriangleAlert, label: () => 'Watch out' },
}

// Chips that open a bottom sheet (a native dialog, so Escape, focus trapping
// and the backdrop come with it). One sheet per kind, listing every note of
// that kind with its reference links. Hidden in Experienced mode. The parent
// gives this component `key={step.id}` so a sheet never carries to the next step.
export function StepNotes({ kinds, notes, links, experienced, returnTo }: StepNotesProps) {
  const baseId = useId()
  const [openKind, setOpenKind] = useState<Kind | null>(null)
  // The sheet keeps showing the last kind while it slides away.
  const [lastKind, setLastKind] = useState<Kind | null>(null)
  if (openKind && openKind !== lastKind) setLastKind(openKind)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const chipRefs = useRef<Partial<Record<Kind, HTMLButtonElement | null>>>({})

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (openKind && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    } else if (!openKind && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
  }, [openKind])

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

  const shown = groups.find((group) => group.kind === (openKind ?? lastKind)) ?? null

  function close() {
    const kind = openKind
    setOpenKind(null)
    if (kind) chipRefs.current[kind]?.focus()
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {groups.map(({ kind, items }) => {
          const { Icon, label } = KINDS[kind]
          const open = openKind === kind
          return (
            <button
              key={kind}
              ref={(element) => {
                chipRefs.current[kind] = element
              }}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => setOpenKind(kind)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-chestnut-control bg-paper px-4 text-body-sm font-semibold text-chestnut-900 outline-none hover:bg-chestnut-tertiary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900 aria-expanded:border-chestnut-primary aria-expanded:ring-1 aria-expanded:ring-chestnut-primary aria-expanded:ring-inset"
            >
              <Icon className="size-[18px] shrink-0 text-chestnut-label" aria-hidden="true" />
              {label(items.length)}
              {items.length > 1 && (
                <span className="text-chestnut-label" aria-hidden="true">
                  {items.length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${baseId}-title`}
        onClose={() => setOpenKind(null)}
        // A click on the backdrop lands on the dialog itself.
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
        className="drawer fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[85svh] w-full max-w-[720px] flex-col overflow-hidden rounded-t-2xl bg-paper p-0 text-chestnut-900 open:flex"
      >
        {shown && (
          <>
            <i
              aria-hidden="true"
              className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-brand-border"
            />
            <div className="flex shrink-0 items-center justify-between px-6 pt-2 pb-2 sm:px-8">
              <h2 id={`${baseId}-title`} className="font-heading text-[22px] leading-7 font-normal">
                {KINDS[shown.kind].label(shown.items.length)}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={close}
                className="-mr-3 inline-flex size-11 items-center justify-center rounded-control text-chestnut-primary outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
              >
                <X className="size-6" aria-hidden="true" />
              </button>
            </div>
            <ul className="flex min-h-0 flex-col gap-4 overflow-y-auto px-6 pb-8 text-body sm:px-8">
              {shown.items.map((note) => {
                const noteLinks = linksFor(note)
                return (
                  <li key={note.id}>
                    <p>{note.body}</p>
                    {noteLinks.length > 0 && (
                      <ul className="mt-1 flex flex-col">
                        {noteLinks.map((link) => (
                          <li key={link.slug}>
                            <Link
                              to={`/resources/${link.slug}`}
                              state={{ from: returnTo }}
                              // The ::after makes the tap target 44px tall.
                              className="link relative inline-block text-body after:absolute after:-inset-x-2 after:top-1/2 after:h-11 after:-translate-y-1/2 after:content-['']"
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
          </>
        )}
      </dialog>
    </>
  )
}
