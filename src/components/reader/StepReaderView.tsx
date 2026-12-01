import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'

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

// Body text size in pixels; headings and notes scale from it.
const READER_TEXT_PX = 18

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
// previous card, thumbnail strip, Mark complete, next card. Only the step card
// between them scrolls, so a long step never pushes the controls off screen.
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
    <div
      className="@container flex h-svh flex-col bg-chestnut-tertiary"
      style={{ '--reader-text': `${READER_TEXT_PX}px` } as CSSProperties}
    >
      {bar}
      <div className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col pt-1">
        {prev}
        {thumbnail}
        <main className="relative min-h-0 flex-1 px-3 py-1">
          <article
            key={contentKey}
            ref={ref}
            onScroll={update}
            // A scrolling area must be reachable by keyboard.
            tabIndex={0}
            aria-label="Step instructions"
            className="flex h-full flex-col gap-4 overflow-y-auto rounded-2xl bg-white p-4 shadow-md outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900"
          >
            {photo}
            {heading}
            {content}
          </article>
          {moreBelow && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 bottom-1 h-10 rounded-b-2xl bg-gradient-to-t from-white to-transparent"
            />
          )}
        </main>
        {actions}
        {next}
      </div>
    </div>
  )
}
