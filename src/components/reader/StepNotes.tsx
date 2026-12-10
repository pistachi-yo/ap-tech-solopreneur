import { CircleHelp, Lightbulb, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { StepLink } from '@/hooks/usePatternSteps'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { TEXT_SIZES, type TextSize } from '@/hooks/useTextSize'
import { cn } from '@/lib/utils'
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
  // The reader's Text size setting: the notes follow it, like the instructions.
  textSize: TextSize
  // Where reference pages send the reader back to (the reader URL).
  returnTo: string
}

const KINDS: Record<Kind, { Icon: LucideIcon; label: (count: number) => string }> = {
  why: { Icon: CircleHelp, label: () => 'Why' },
  tip: { Icon: Lightbulb, label: (count) => (count === 1 ? 'Tip' : 'Tips') },
  watch_out: { Icon: TriangleAlert, label: () => 'Watch out' },
}

const POPOVER_WIDTH = 440
const EDGE = 16
const GAP = 8

// Chips that open the notes of their kind, with every reference link. Below
// 1024px that is a bottom sheet (a modal dialog, so Escape, focus trapping and
// the backdrop come with it). From 1024px up it is a popover that opens right
// beside the chip, so the eye does not travel: no backdrop, positioned from the
// chip, closed by Escape, the close button, a click elsewhere or scrolling.
// Hidden in Experienced mode. The parent gives this component `key` per step so
// nothing carries to the next step.
export function StepNotes({
  kinds,
  notes,
  links,
  experienced,
  textSize,
  returnTo,
}: StepNotesProps) {
  const baseId = useId()
  const [openKind, setOpenKind] = useState<Kind | null>(null)
  // The sheet keeps showing the last kind while it slides away.
  const [lastKind, setLastKind] = useState<Kind | null>(null)
  if (openKind && openKind !== lastKind) setLastKind(openKind)
  const wide = useMediaQuery('(min-width: 1024px)')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const chipRefs = useRef<Partial<Record<Kind, HTMLButtonElement | null>>>({})

  const close = useCallback(
    (restoreFocus: boolean) => {
      const dialog = dialogRef.current
      const kind = openKind
      const focusInside = Boolean(dialog?.contains(document.activeElement))
      setOpenKind(null)
      if (kind && (restoreFocus || focusInside)) chipRefs.current[kind]?.focus()
    },
    [openKind],
  )

  // Opens, closes and places the dialog. Layout effect so the popover is
  // positioned before it paints.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const wantsModal = !wide
    const isOpen = dialog.open
    if (isOpen) {
      // The screen changed size while open: reopen in the other form.
      let modal = wantsModal
      try {
        modal = dialog.matches(':modal')
      } catch {
        /* no :modal support (tests) */
      }
      if (!openKind || modal !== wantsModal) {
        if (typeof dialog.close === 'function') dialog.close()
        else dialog.removeAttribute('open')
      }
    }
    if (!openKind) return
    if (!dialog.open) {
      if (wantsModal && typeof dialog.showModal === 'function') dialog.showModal()
      else if (!wantsModal && typeof dialog.show === 'function') dialog.show()
      else dialog.setAttribute('open', '')
    }
    if (wantsModal) {
      dialog.style.cssText = ''
      return
    }
    const chip = chipRefs.current[openKind]
    if (!chip) return
    const place = () => {
      const rect = chip.getBoundingClientRect()
      const width = Math.min(POPOVER_WIDTH, window.innerWidth - EDGE * 2)
      const left = Math.min(Math.max(rect.left, EDGE), window.innerWidth - width - EDGE)
      dialog.style.cssText = `left:${left}px;width:${width}px;top:0;max-height:none`
      const height = dialog.offsetHeight
      const below = window.innerHeight - rect.bottom - GAP - EDGE
      const above = rect.top - GAP - EDGE
      // Below the chip when it fits, otherwise above, otherwise whichever side
      // has more room (the list then scrolls inside).
      const placeBelow = height <= below || (height > above && below >= above)
      const room = placeBelow ? below : above
      const used = Math.min(height, room)
      const top = placeBelow ? rect.bottom + GAP : rect.top - GAP - used
      dialog.style.cssText = `left:${left}px;width:${width}px;top:${top}px;max-height:${room}px`
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [openKind, lastKind, wide])

  // The popover is not modal, so it needs its own ways out.
  useEffect(() => {
    if (!openKind || !wide) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') close(true)
    }
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (dialogRef.current?.contains(target)) return
      // A chip toggles itself.
      if (Object.values(chipRefs.current).some((chip) => chip?.contains(target))) return
      close(false)
    }
    // The chip moves with the page, the popover does not: close on scroll.
    function onScroll(event: Event) {
      if (dialogRef.current?.contains(event.target as Node)) return
      close(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [openKind, wide, close])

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

  return (
    <>
      <div className="mode-in flex flex-wrap gap-2">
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
              onClick={() => setOpenKind(open ? null : kind)}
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
        // On the sheet, a click on the backdrop lands on the dialog itself.
        onClick={(event) => {
          if (!wide && event.target === event.currentTarget) close(true)
        }}
        className={cn(
          'fixed flex-col overflow-hidden bg-paper p-0 text-chestnut-900 open:flex',
          wide
            ? // Placed from the chip by the layout effect above.
              'anchored m-0 rounded-xl shadow-[0_12px_32px_rgba(50,18,12,0.18)]'
            : 'drawer inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[85svh] w-full max-w-[720px] rounded-t-2xl',
        )}
      >
        {shown && (
          <>
            {!wide && (
              <i
                aria-hidden="true"
                className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-brand-border"
              />
            )}
            <div
              className={cn(
                'flex shrink-0 items-center justify-between px-6 pb-2 sm:px-8',
                wide ? 'pt-4' : 'pt-2',
              )}
            >
              <h2 id={`${baseId}-title`} className="font-heading text-[22px] leading-7 font-normal">
                {KINDS[shown.kind].label(shown.items.length)}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => close(true)}
                className="-mr-3 inline-flex size-11 items-center justify-center rounded-control text-chestnut-primary outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
              >
                <X className="size-6" aria-hidden="true" />
              </button>
            </div>
            <ul
              style={{
                fontSize: TEXT_SIZES[textSize].size,
                lineHeight: `${TEXT_SIZES[textSize].leading}px`,
              }}
              className="flex min-h-0 flex-col gap-4 overflow-y-auto px-6 pb-8 sm:px-8"
            >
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
          </>
        )}
      </dialog>
    </>
  )
}
