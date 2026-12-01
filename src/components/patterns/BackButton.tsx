import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface BackButtonProps {
  to: string
  children: ReactNode
  // On chestnut-primary: white text with the same hover fill and white focus
  // ring as the reader's bar. Pressed is one step stronger.
  onDark?: boolean
  className?: string
}

// "Back to ..." as a ghost button: no underline, a fill on hover and pressed.
// The negative left margin lines the arrow up with the content edge.
export function BackButton({ to, children, onDark = false, className }: BackButtonProps) {
  return (
    <Button
      asChild
      variant="ghost"
      className={cn(
        '-ml-2.5 min-h-11 rounded-control text-body font-semibold',
        onDark &&
          'text-white hover:bg-white/15 active:bg-white/20 focus-visible:ring-white focus-visible:ring-offset-0',
        className,
      )}
    >
      <Link to={to}>
        <ArrowLeft className="size-5" aria-hidden="true" />
        {children}
      </Link>
    </Button>
  )
}
