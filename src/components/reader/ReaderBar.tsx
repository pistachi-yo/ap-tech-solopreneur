import { ChevronLeft, Menu, X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Progress } from '@/components/reader/Progress'

interface ReaderBarProps {
  projectName: string
  percent: number
  overviewHref: string
  // The reading options and steps list. null from 1024px up, where they live
  // in a rail and the menu button is not needed.
  sheet: ReactNode | null
  sheetOpen: boolean
  onSheetOpenChange: (open: boolean) => void
}

// Pinned at the top of the reader: Back (to the overview), the project name as the page
// title, a menu button, and the progress bar underneath. The menu opens a
// bottom sheet (a native dialog, so Escape, focus trapping and the backdrop
// come with it).
export function ReaderBar({
  projectName,
  percent,
  overviewHref,
  sheet,
  sheetOpen,
  onSheetOpenChange,
}: ReaderBarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (sheetOpen && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    } else if (!sheetOpen && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
  }, [sheetOpen, sheet])

  function close() {
    onSheetOpenChange(false)
    buttonRef.current?.focus()
  }

  return (
    <header className="shrink-0 bg-paper">
      <div className="mx-auto grid h-12 w-full max-w-[720px] grid-cols-[1fr_auto_1fr] items-center px-1">
        <Link
          to={overviewHref}
          aria-label="Back to overview"
          className="inline-flex h-11 items-center justify-self-start rounded-control pr-2.5 pl-1 text-body font-medium text-chestnut-primary outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
          Back
        </Link>
        <h1 className="max-w-[12rem] truncate text-body font-semibold text-chestnut-900 sm:max-w-sm">
          {projectName}
        </h1>
        {sheet ? (
          <button
            ref={buttonRef}
            type="button"
            aria-label="Menu"
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            onClick={() => onSheetOpenChange(true)}
            className="inline-flex size-11 items-center justify-center justify-self-end rounded-control text-chestnut-primary outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
          >
            <Menu className="size-[22px]" aria-hidden="true" />
          </button>
        ) : (
          <span />
        )}
      </div>
      <div className="mx-auto flex h-7 w-full max-w-[720px] items-center px-6">
        <Progress percent={percent} label="compact" tone="onLight" />
      </div>

      {sheet && (
        <dialog
          ref={dialogRef}
          aria-label="Reading options"
          onClose={() => onSheetOpenChange(false)}
          // A click on the backdrop lands on the dialog itself.
          onClick={(event) => {
            if (event.target === event.currentTarget) close()
          }}
          className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto h-[85svh] max-h-[85svh] w-full max-w-[720px] flex-col overflow-hidden rounded-t-2xl bg-paper p-0 text-chestnut-900 backdrop:bg-chestnut-900/40 open:flex"
        >
          <div className="flex h-14 shrink-0 items-center justify-between px-6">
            <h2 className="font-heading text-[22px] font-normal">Reading options</h2>
            <button
              type="button"
              onClick={close}
              className="-mr-3 inline-flex min-h-11 items-center gap-1.5 rounded-control px-3 text-body font-semibold text-chestnut-primary outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
            >
              <X className="size-[18px]" aria-hidden="true" />
              Close
            </button>
          </div>
          {sheet}
        </dialog>
      )}
    </header>
  )
}
