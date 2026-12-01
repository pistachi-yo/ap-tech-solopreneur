import { X, ZoomIn } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'

interface StepPhotoProps {
  src: string | null
  alt: string
  credit: string | null
  // Called with whether the photo is on screen, so the reader can pin a
  // thumbnail strip once it scrolls away. Must be a stable function.
  onVisibilityChange: (visible: boolean) => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

// The step photo with a full-screen viewer. A missing or broken photo renders
// nothing at all (no placeholder block). The parent passes `key={step.id}` so
// a failed load does not carry over to the next step.
export function StepPhoto({
  src,
  alt,
  credit,
  onVisibilityChange,
  open,
  onOpenChange,
}: StepPhotoProps) {
  const [failed, setFailed] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const show = Boolean(src) && !failed

  useEffect(() => {
    const frame = frameRef.current
    if (!show || !frame || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      onVisibilityChange(entry.isIntersecting)
    })
    observer.observe(frame)
    return () => observer.disconnect()
  }, [show, onVisibilityChange])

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
      <div ref={frameRef} className="relative">
        <img
          src={src ?? undefined}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="aspect-[4/3] w-full rounded-lg object-cover"
        />
        <Button
          type="button"
          variant="default"
          onClick={() => onOpenChange(true)}
          className="absolute right-2 bottom-2 min-h-11 gap-1 px-3"
        >
          <ZoomIn className="size-4" aria-hidden="true" />
          Enlarge photo
        </Button>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={`${alt}, enlarged`}
        onClose={() => {
          onOpenChange(false)
          opener.current?.focus()
        }}
        className="m-auto max-h-svh w-full max-w-3xl rounded-lg bg-white p-4 text-chestnut-900 backdrop:bg-black/70"
      >
        <div className="flex flex-col gap-3">
          <img
            src={src ?? undefined}
            alt={alt}
            // Lets the browser's own pinch-to-zoom work on the enlarged photo.
            style={{ touchAction: 'pinch-zoom' }}
            className="max-h-[75svh] w-full rounded-lg object-contain"
          />
          {credit && <p className="text-body-sm text-mushroom-primary">{credit}</p>}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="min-h-11 self-start px-4"
          >
            <X className="size-4" aria-hidden="true" />
            Close
          </Button>
        </div>
      </dialog>
    </>
  )
}
