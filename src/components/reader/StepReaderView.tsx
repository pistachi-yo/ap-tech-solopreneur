import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { TEXT_SIZES, type TextSize } from '@/hooks/useTextSize'
import { cn } from '@/lib/utils'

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
  // The Watch out panel, under the title (null when the step has none).
  watchOut: ReactNode
  content: ReactNode
  // Why and Tips, written out under the instructions (null when the step has none).
  extras: ReactNode
  actions: ReactNode
  // Either may be null (first step has no previous); the slot stays empty.
  prev: ReactNode | null
  next: ReactNode | null
  textSize: TextSize
}

// Scroll cues for the reading area. `moreBelow` is true while there is more
// below the visible part (it drives the bottom fade). `scrollable` is true when
// the step overflows at all (it shows the scroll track). The thumb of the track
// is placed straight on the element on every scroll, so scrolling does not
// re-render the step.
function useScrollCues(contentKey: string | number) {
  const ref = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const [moreBelow, setMoreBelow] = useState(false)
  const [scrollable, setScrollable] = useState(false)
  const update = useCallback(() => {
    const element = ref.current
    if (!element) return
    const { scrollTop, clientHeight, scrollHeight } = element
    setMoreBelow(scrollTop + clientHeight < scrollHeight - 2)
    setScrollable(scrollHeight > clientHeight + 2)
    const track = trackRef.current
    const thumb = thumbRef.current
    if (track && thumb && scrollHeight > 0) {
      const room = track.clientHeight
      const height = Math.max(24, Math.min(room, (clientHeight / scrollHeight) * room))
      const travel = Math.max(0, scrollHeight - clientHeight)
      const top = travel > 0 ? (scrollTop / travel) * (room - height) : 0
      thumb.style.height = `${height}px`
      thumb.style.transform = `translateY(${Math.max(0, top)}px)`
    }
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
  return { ref, trackRef, thumbRef, moreBelow, scrollable, update }
}

// Layout only. One centred column, 720px at most. The bar and the footer are
// pinned; everything between them is one scrolling area (with a bottom fade, a
// thin track on touch screens and a visible scrollbar elsewhere): the photo
// leads, then the step number and title, the Watch out panel, the description,
// and the Why and Tips notes. The photo is never squeezed by text, it just
// scrolls away. Spacing steps are 32px between the photo, the text and the
// notes, 16px inside the text, and 20px between
// paragraphs. The footer holds Mark complete with Previous and Next beneath it.
export function StepReaderView({
  contentKey,
  bar,
  aside,
  photo,
  photoRow,
  heading,
  watchOut,
  content,
  extras,
  actions,
  prev,
  next,
  textSize,
}: StepReaderViewProps) {
  const { ref, trackRef, thumbRef, moreBelow, scrollable, update } = useScrollCues(contentKey)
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
          // Named so the step changes on its own in a view transition, while
          // the bar and footer stay put.
          className="relative flex min-h-0 flex-1 flex-col [view-transition-name:step-content]"
        >
          <div
            ref={ref}
            onScroll={update}
            // A scrolling area must be reachable by keyboard.
            tabIndex={0}
            aria-label="Step instructions"
            className="reader-scroll min-h-0 flex-1 overflow-y-auto outline-none focus-visible:-outline-offset-3 focus-visible:outline-3 focus-visible:outline-chestnut-900"
          >
            <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-6 pt-4 pb-6">
              {photoRow}
              {photo}
              <div className="flex flex-col gap-4">
                {heading}
                {watchOut}
                <div style={textStyle} className="flex flex-col gap-5">
                  {content}
                </div>
              </div>
              {extras}
            </div>
          </div>
          {/* Two quiet cues that there is more below: a fade that cuts off the
              next note, and, on touch screens (which hide their own
              scrollbar), a thin track with a thumb. The fade only changes
              opacity; at the end it is gone and the track stays. */}
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-paper to-transparent motion-safe:transition-opacity motion-safe:duration-150',
              moreBelow ? 'opacity-100' : 'opacity-0',
            )}
          />
          <div
            ref={trackRef}
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-2 right-1.5 bottom-2 hidden w-1 rounded-full bg-hairline pointer-coarse:block',
              scrollable ? 'opacity-100' : 'opacity-0',
            )}
          >
            <div ref={thumbRef} className="w-full rounded-full bg-chestnut-control" />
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
