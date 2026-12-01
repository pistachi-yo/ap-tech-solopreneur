import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

interface StepReaderViewProps {
  // Changes with the step so the scrolling area starts at the top again.
  contentKey: string | number
  bar: ReactNode
  prev: ReactNode
  next: ReactNode
  // The photo (or null). Stacked at the top of the step at every size.
  photo: ReactNode
  // Pinned strip shown once the photo has scrolled out of view.
  thumbnail: ReactNode
  heading: ReactNode
  content: ReactNode
  actions: ReactNode
}

// True while there is more of the step below the visible part.
function useMoreBelow(contentKey: string | number) {
  const ref = useRef<HTMLElement>(null)
  const [moreBelow, setMoreBelow] = useState(false)
  const update = useCallback(() => {
    const element = ref.current
    if (!element) return
    setMoreBelow(element.scrollTop + element.clientHeight < element.scrollHeight - 2)
  }, [])
  useEffect(() => {
    const element = ref.current
    if (!element) return
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(element)
    for (const child of Array.from(element.children)) observer.observe(child)
    return () => observer.disconnect()
  }, [contentKey, update])
  return { ref, moreBelow, update }
}

// Layout only, one centred reading column (760px at most). Pinned: bar,
// previous card, thumbnail strip and next card. The step card fills the space
// between them and scrolls inside itself, with Mark complete pinned at the
// bottom of the card, so a long step never pushes the controls off screen.
// The `@container` class lets children size themselves from this width.
export function StepReaderView({
  contentKey,
  bar,
  prev,
  next,
  photo,
  thumbnail,
  heading,
  content,
  actions,
}: StepReaderViewProps) {
  const { ref, moreBelow, update } = useMoreBelow(contentKey)

  return (
    <div className="@container flex h-svh flex-col bg-chestnut-tertiary">
      {bar}
      <div className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col gap-2 px-3 py-2 @3xl:px-7">
        {prev}
        {thumbnail}
        <main className="relative flex min-h-0 flex-1 flex-col rounded-card bg-white shadow-md">
          <article
            key={contentKey}
            ref={ref}
            onScroll={update}
            // A scrolling area must be reachable by keyboard.
            tabIndex={0}
            aria-label="Step instructions"
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto rounded-t-card p-4 motion-safe:animate-step-in outline-none focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-chestnut-900 @3xl:p-[22px]"
          >
            {photo}
            {heading}
            {content}
          </article>
          <div className="relative shrink-0 px-4 pt-2 pb-4 @3xl:px-[22px] @3xl:pb-[22px]">
            {moreBelow && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-full h-9 bg-gradient-to-t from-white to-transparent"
              />
            )}
            {actions}
          </div>
        </main>
        {next}
      </div>
    </div>
  )
}
