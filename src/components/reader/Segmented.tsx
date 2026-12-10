import { useRef } from 'react'
import { cn } from '@/lib/utils'

interface SegmentedOption<T extends string> {
  value: T
  // What is shown. For the text-size control this is "AA" at a growing size.
  content: React.ReactNode
  // What a screen reader hears when the visible text is not enough.
  label?: string
  className?: string
}

interface SegmentedProps<T extends string> {
  label: string
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
}

// A radio group drawn as one track of equal segments. The chosen segment has a
// 2px chestnut border (5.97:1 on the track) and a heavier weight (600 against
// 500), so it never relies on tint alone. The border and Paper fill belong to
// one marker that slides to the chosen segment in 200 ms (it jumps under
// reduced motion), so a change reads as the same selection moving.
// Keyboard: only the chosen segment is a tab stop; the arrow keys choose the
// neighbour (and wrap), like any radio group.
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0
    if (step === 0) return
    event.preventDefault()
    const current = Math.max(
      options.findIndex((option) => option.value === value),
      0,
    )
    const next = (current + step + options.length) % options.length
    onChange(options[next].value)
    buttons.current[next]?.focus()
  }

  const chosen = options.some((option) => option.value === value)
  const chosenIndex = Math.max(
    options.findIndex((option) => option.value === value),
    0,
  )
  const count = options.length

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className="relative flex gap-1 rounded-xl bg-[#f1e4df] p-1"
    >
      {chosen && (
        // The track pads 4px and the segments sit 4px apart, so a segment is
        // (100% - 8px - 4px x gaps) / count wide, and each step is its own
        // width plus one gap.
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-lg border-2 border-chestnut-primary bg-paper transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
          style={{
            width: `calc((100% - 8px - ${(count - 1) * 4}px) / ${count})`,
            transform: `translateX(calc(${chosenIndex} * (100% + 4px)))`,
          }}
        />
      )}
      {options.map((option, index) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            ref={(element) => {
              buttons.current[index] = element
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (!chosen && index === 0) ? 0 : -1}
            aria-label={option.label}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative flex min-h-11 flex-1 items-center justify-center rounded-lg border-2 border-transparent px-2 text-body text-chestnut-900 outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900',
              selected ? 'font-semibold' : 'font-medium hover:bg-white/60',
              option.className,
            )}
          >
            {option.content}
          </button>
        )
      })}
    </div>
  )
}
