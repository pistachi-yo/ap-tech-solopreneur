import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface OverviewBarProps {
  // Where the bar goes back to, and its name. The overview goes back to the
  // projects list; the projects list goes back to the home page.
  to?: string
  label?: string
  className?: string
  // Overrides the bar's Paper ground, for a page that sits on another tint.
  barClassName?: string
}

// The back bar: one way back, in the same place and style as the reader's
// "Overview" link. Nothing else competes with the page.
export function OverviewBar({
  to = '/projects',
  label = 'Projects',
  className,
  barClassName,
}: OverviewBarProps) {
  return (
    <header className={cn('bg-paper', barClassName)}>
      <div
        className={cn(
          'mx-auto flex h-12 w-full max-w-[720px] items-center px-1',
          className,
        )}
      >
        <Button asChild variant="ghost" className="pr-2.5 pl-1">
          <Link viewTransition to={to} aria-label={`Back to ${label.toLowerCase()}`}>
            <ChevronLeft className="size-6" aria-hidden="true" />
            {label}
          </Link>
        </Button>
      </div>
    </header>
  )
}
