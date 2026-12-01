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
// 2px chestnut border (5.97:1 on the track), so it never relies on tint alone.
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex gap-1 rounded-xl bg-[#f1e4df] p-1"
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex min-h-11 flex-1 items-center justify-center rounded-lg border-2 px-2 text-body font-semibold text-chestnut-900 outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900',
              selected
                ? 'border-chestnut-primary bg-paper'
                : 'border-transparent hover:bg-white/60',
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
