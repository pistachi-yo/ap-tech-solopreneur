import { cn } from '@/lib/utils'
import type { TextSize } from '@/lib/textSize'

interface TextSizeControlProps {
  value: TextSize
  onChange: (size: TextSize) => void
}

const OPTIONS: { value: TextSize; label: string; fontSize: string }[] = [
  { value: 'sm', label: 'Small text', fontSize: '14px' },
  { value: 'md', label: 'Medium text', fontSize: '18px' },
  { value: 'lg', label: 'Large text', fontSize: '22px' },
]

export function TextSizeControl({ value, onChange }: TextSizeControlProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Text size"
      className="inline-flex overflow-hidden rounded-lg border border-chestnut-primary"
    >
      {OPTIONS.map((option) => {
        const selected = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            onClick={() => onChange(option.value)}
            style={{ fontSize: option.fontSize }}
            className={cn(
              'min-h-11 min-w-11 px-3 font-medium outline-none focus-visible:ring-2 focus-visible:ring-chestnut-primary focus-visible:ring-inset',
              selected
                ? 'bg-chestnut-primary text-white'
                : 'bg-white text-chestnut-900 hover:bg-chestnut-tertiary',
            )}
          >
            A
          </button>
        )
      })}
    </div>
  )
}
