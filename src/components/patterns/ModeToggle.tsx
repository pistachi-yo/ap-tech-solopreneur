import { cn } from '@/lib/utils'

interface ModeToggleProps {
  experienced: boolean
  onChange: (experienced: boolean) => void
  // For use on a chestnut bar: the selected option is white with dark text.
  onDark?: boolean
  // Stretch to the full width of the container, options sharing it equally.
  fullWidth?: boolean
  className?: string
}

const OPTIONS = [
  { label: 'Beginner', value: false },
  { label: 'Experienced', value: true },
] as const

export function ModeToggle({
  experienced,
  onChange,
  onDark = false,
  fullWidth = false,
  className,
}: ModeToggleProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Instruction mode"
      className={cn(
        'overflow-hidden rounded-lg border text-body-sm',
        fullWidth ? 'flex w-full' : 'inline-flex',
        onDark ? 'border-white' : 'border-chestnut-primary',
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const selected = experienced === option.value
        return (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset',
              onDark
                ? 'min-h-11 px-3 focus-visible:ring-chestnut-900'
                : 'px-3 py-1.5 focus-visible:ring-chestnut-primary',
              fullWidth && 'flex-1',
              onDark
                ? selected
                  ? 'bg-white text-chestnut-900'
                  : 'bg-transparent text-white hover:bg-white/15'
                : selected
                  ? 'bg-chestnut-primary text-white'
                  : 'bg-white text-chestnut-900 hover:bg-chestnut-tertiary',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
