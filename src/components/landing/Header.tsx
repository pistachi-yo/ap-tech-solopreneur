// The site header: the logo and a Projects link. Paper with a hairline under
// it, 68px tall.
// Assets are expected in /public/landing/.

import { Link, NavLink } from 'react-router'
import { Button } from '@/components/ui/button'

export function Header() {
  return (
    <header className="border-b border-hairline bg-paper">
      <div className="mx-auto flex h-17 max-w-page items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="Unpicked home" className="block h-6 w-24">
          <img src="/landing/logo.svg" alt="Unpicked" className="size-full" />
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1">
          {/* NavLink sets aria-current="page" on the page you are on, which
              the ghost style underlines. */}
          <Button asChild variant="ghost">
            <NavLink to="/projects">Projects</NavLink>
          </Button>
        </nav>
      </div>
    </header>
  )
}
