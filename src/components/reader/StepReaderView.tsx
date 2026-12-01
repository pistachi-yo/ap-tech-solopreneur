import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { TEXT_SIZES, type TextSize } from '@/hooks/useTextSize'

interface StepReaderViewProps {
  // Changes with the step so the description starts at the top again.
  contentKey: string | number
  bar: ReactNode
  // The steps rail. Only passed from 1024px up; null below, where the same
  // content is in the menu sheet.
  aside: ReactNode | null
  // The photo (or null). It takes the space above the text.
  photo: ReactNode
  // The "Tap to enlarge" row that stands in for the photo when it is folded.
  photoRow: ReactNode
  heading: ReactNode
  content: ReactNode
  actions: ReactNode
  // Either may be null (first step has no previous); the slot stays empty.
  prev: ReactNode | null
  next: ReactNode | null
  textSize: TextSize
}

// True while there is more of the description below the visible part.
function useMoreBelow(contentKey: string | number) {
  const ref = useRef<HTMLDivElement>(null)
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

// Layout only. One centred column, 720px at most, from the top: the bar, the
// photo (a 3:2 frame that gives way first on short screens), the step number
// and title (fixed), and the description with its notes. Only the description
// scrolls, with a fade and a visible scrollbar, so the title is never pushed
// off screen. Spacing steps are 28px under the photo, 16px under the title and
// 20px between paragraphs and notes. The footer is pinned: Mark complete with
// Previous and Next beneath it.
export function StepReaderView({
  contentKey,
  bar,
  aside,
  photo,
  photoRow,
  heading,
  content,
  actions,
  prev,
  next,
  textSize,
}: StepReaderViewProps) {
  const { ref, moreBelow, update } = useMoreBelow(contentKey)
  const { size, leading } = TEXT_SIZES[textSize]
  const textStyle: CSSProperties = { fontSize: size, lineHeight: `${leading}px` }

  return (
    <div className="@container flex h-svh flex-row-reverse bg-paper text-chestnut-900">
      {aside && (
        <aside
          aria-label="Reading options and steps"
          className="flex w-80 shrink-0 flex-col border-l border-hairline pt-6"
        >
          {aside}
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {bar}
        <main
          key={contentKey}
          className="mx-auto flex min-h-0 w-full max-w-[720px] flex-1 flex-col gap-7 px-6 pt-5"
        >
          {photoRow}
          {photo}
          <div className="flex min-h-0 flex-[0_0.25_auto] flex-col gap-4">
            {heading}
            <div className="relative flex min-h-0 flex-[0_1_auto] flex-col">
              <div
                ref={ref}
                onScroll={update}
                // A scrolling area must be reachable by keyboard.
                tabIndex={0}
                aria-label="Step instructions"
                style={textStyle}
                className="reader-scroll flex min-h-0 flex-[0_1_auto] flex-col gap-5 overflow-y-auto outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900"
              >
                {content}
              </div>
              {moreBelow && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-paper to-transparent"
                />
              )}
            </div>
          </div>
        </main>
        <footer className="shrink-0 border-t border-hairline bg-paper">
          <div className="mx-auto w-full max-w-[720px] px-6 pt-3 pb-5">
            {actions}
            <div className="mt-3 flex items-stretch">
              {prev ?? <div className="flex-1" />}
              {/* The divider only sits between two real neighbours. */}
              {prev && next && <i aria-hidden="true" className="my-2.5 w-px bg-hairline" />}
              {next ?? <div className="flex-1" />}
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
