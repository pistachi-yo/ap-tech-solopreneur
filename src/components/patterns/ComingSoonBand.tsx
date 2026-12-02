import { Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ComingSoonBandProps {
  className?: string
}

// A quiet band that marks a project as not available yet: Label Brown text on
// paper with a hairline under it, so it informs without competing with the
// project.
export function ComingSoonBand({ className }: ComingSoonBandProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 border-b border-hairline bg-paper px-5 py-2.5 text-body-sm font-medium text-chestnut-label',
        className,
      )}
    >
      <Clock className="size-4" aria-hidden="true" />
      Coming soon
    </div>
  )
}
