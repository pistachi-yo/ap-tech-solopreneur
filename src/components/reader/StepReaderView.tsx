import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react'

interface StepReaderViewProps {
  // Changes with the step so the scrolling area starts at the top again.
  contentKey: string | number
  bar: ReactNode
  prev: ReactNode
  next: ReactNode
  // The photo (or null). Sits inside the card on phones, fixed on the left in
  // the split layout.
  photo: ReactNode
  // Pinned strip shown on phones once the photo has scrolled out of view.
  thumbnail: ReactNode
  heading: ReactNode
  content: ReactNode
  actions: ReactNode
}

const SPLIT_MIN_WIDTH = 768
// Body text size in pixels; headings, notes and the split layout scale from it.
const READER_TEXT_PX = 18

function useIsSplit(ref: RefObject<HTMLElement | null>): boolean {
  const [split, setSplit] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      setSplit(entry.contentRect.width >= SPLIT_MIN_WIDTH)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return split
}

// Layout only. Pinned: bar, previous snippet, actions (Mark complete), next snippet. Only the
// middle scrolls, so a long step never pushes the controls off screen. From
// about 768px wide the photo moves to a fixed left pane. The `@container` class
// lets children size themselves from this element's width.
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
  const rootRef = useRef<HTMLDivElement>(null)
  const split = useIsSplit(rootRef)

  const card = (
    <main key={contentKey} className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
      <article className="flex flex-col gap-4 rounded-2xl border-2 border-chestnut-primary bg-white p-4 shadow-md">
        {!split && photo}
        {heading}
        {content}
      </article>
    </main>
  )

  return (
    <div
      ref={rootRef}
      className="@container flex h-svh flex-col bg-chestnut-tertiary"
      style={{ '--reader-text': `${READER_TEXT_PX}px` } as CSSProperties}
    >
      {bar}
      {split ? (
        <div className="grid min-h-0 flex-1 grid-cols-[5fr_6fr]">
          <div className="overflow-y-auto border-r border-brand-border/60 bg-white p-4">
            {photo}
          </div>
          <div className="flex min-h-0 flex-col">
            {prev}
            {card}
            {actions}
            {next}
          </div>
        </div>
      ) : (
        <>
          {prev}
          {thumbnail}
          {card}
          {actions}
          {next}
        </>
      )}
    </div>
  )
}
