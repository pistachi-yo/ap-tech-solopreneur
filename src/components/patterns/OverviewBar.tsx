import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

// The overview's bar: one way back, in the same place and style as the
// reader's "Overview" link. Nothing else competes with the project.
export function OverviewBar() {
  return (
    <header className="bg-paper">
      <div className="mx-auto flex h-12 w-full max-w-[720px] items-center px-1">
        <Button asChild variant="ghost" className="pr-2.5 pl-1">
          <Link to="/projects" aria-label="Back to projects">
            <ChevronLeft className="size-6" aria-hidden="true" />
            Projects
          </Link>
        </Button>
      </div>
    </header>
  )
}
