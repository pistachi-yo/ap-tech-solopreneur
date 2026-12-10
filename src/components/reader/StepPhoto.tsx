import { X, ZoomIn } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface StepPhotoProps {
  src: string | null
  alt: string
  credit: string | null
  // Optional: called with whether the photo is on screen. Must be a stable
  // function.
  onVisibilityChange?: (visible: boolean) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  // False renders only the full-screen viewer (the photo itself is shown as a
  // strip elsewhere), as in Experienced mode.
  inline?: boolean
}

// The step photo with a full-screen viewer. The whole photo is the enlarge
// button; the small icon in the corner is only a cue. A missing or broken photo
// renders nothing at all (no placeholder block). The parent passes
// `key={step.id}` so a failed load does not carry over to the next step.
export function StepPhoto({
  src,
  alt,
  credit,
  onVisibilityChange,
  open,
  onOpenChange,
  inline = true,
}: StepPhotoProps) {
  const [failed, setFailed] = useState(false)
  const frameRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const show = Boolean(src) && !failed

  useEffect(() => {
    const frame = frameRef.current
    if (!onVisibilityChange || !inline || !show || !frame || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      onVisibilityChange(entry.isIntersecting)
    })
    observer.observe(frame)
    return () => observer.disconnect()
  }, [inline, show, onVisibilityChange])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      opener.current = document.activeElement as HTMLElement | null
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
      opener.current?.focus()
    }
  }, [open])

  if (!show) return null

  return (
    <>
      {inline && (
        <button
          ref={frameRef}
          type="button"
          aria-label="Enlarge photo"
          onClick={() => onOpenChange(true)}
          // A 3:2 frame, never taller than 40% of the screen, so the text below
          // keeps its room. It is the first thing to shrink on a short screen
          // (never under 120px) and then, on a short phone or tablet (under 1024px
          // wide), folds into the "Tap to enlarge" row. Desktop never folds it.
          className="mode-in-narrow relative block aspect-[3/2] max-h-[40svh] min-h-30 w-full flex-initial cursor-zoom-in overflow-hidden rounded-xl bg-chestnut-tertiary outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900 [@media(max-height:640px)_and_(max-width:1023px)]:hidden"
        >
          <img
            src={src ?? undefined}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
            // The photo is the instruction, so it is never cropped: the whole
            // picture sits in the frame (object-contain, the tint shows around
            // it).
            className="absolute inset-0 size-full object-contain"
          />
          <span
            aria-hidden="true"
            className="absolute right-2.5 bottom-2.5 flex size-8 items-center justify-center rounded-full bg-paper/90 text-chestnut-label"
          >
            <ZoomIn className="size-5" />
          </span>
        </button>
      )}

      <dialog
        ref={dialogRef}
        aria-label={`${alt}, enlarged`}
        onClose={() => {
          onOpenChange(false)
          opener.current?.focus()
        }}
        // Escape closes it natively. A click on the backdrop lands on the dialog
        // itself, so that closes it too (only visible on screens over 1440px).
        onClick={(event) => {
          if (event.target === event.currentTarget) onOpenChange(false)
        }}
        className="m-auto h-svh max-h-svh w-screen max-w-[1440px] bg-chestnut-tertiary p-0 text-chestnut-900 backdrop:bg-chestnut-tertiary"
      >
        {/* Full screen, up to 1440px wide. Clicking the empty space around the
            photo closes it as well. */}
        <div
          className="flex h-full flex-col items-center justify-center gap-3 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) onOpenChange(false)
          }}
        >
          <img
            src={src ?? undefined}
            alt={alt}
            // Lets the browser's own pinch-to-zoom work on the enlarged photo.
            style={{ touchAction: 'pinch-zoom' }}
            className="min-h-0 max-w-full flex-1 object-contain"
          />
          {credit && <p className="shrink-0 text-body text-chestnut-900">{credit}</p>}
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={() => onOpenChange(false)}
          className="absolute top-2 right-2 inline-flex min-h-11 items-center gap-1.5 rounded-control px-3 text-body font-semibold text-chestnut-primary outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
        >
          <X className="size-[18px]" aria-hidden="true" />
          Close
        </button>
      </dialog>
    </>
  )
}
