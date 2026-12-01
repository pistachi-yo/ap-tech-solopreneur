import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router'

// The overview's bar: one way back, in the same place and style as the
// reader's "Overview" link. Nothing else competes with the project.
export function OverviewBar() {
  return (
    <header className="bg-paper">
      <div className="mx-auto flex h-12 w-full max-w-[720px] items-center px-1">
        <Link
          to="/projects"
          aria-label="Back to projects"
          className="inline-flex h-11 items-center rounded-control pr-2.5 pl-1 text-body font-medium text-chestnut-primary outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
          Projects
        </Link>
      </div>
    </header>
  )
}
