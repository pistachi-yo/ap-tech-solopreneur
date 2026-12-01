// Figma: "Header" — 412px (6005:3620) and 1280px (6017:370); identical layout.
// The border runs the full width of the screen; the content stays within 1440px (max-w-page).
// Assets are expected in /public/landing/.

import { CircleUserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'

export function Header() {
  const { user, signOut } = useAuth()

  return (
    <header className="border-b border-brand-border">
      <div className="mx-auto flex max-w-page items-center justify-between px-4 pt-12 pb-2 sm:px-6">
        <Link to="/" aria-label="Unpicked home" className="block h-6 w-24">
          <img src="/landing/logo.svg" alt="Unpicked" className="size-full" />
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1">
          {/* Ghost buttons, no icon. NavLink sets aria-current="page" on the
              page you are on, which the ghost style underlines. */}
          <Button asChild variant="ghost">
            <NavLink to="/projects">Projects</NavLink>
          </Button>

          {user ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => void signOut()}
            >
              Sign out
            </Button>
          ) : (
            <Button asChild variant="ghost">
              <NavLink to="/sign-in">Sign in</NavLink>
            </Button>
          )}

          {/* The profile icon has no page behind it yet. It steps aside on
              the narrowest phones so the menu stays on one line. */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Profile"
            className="max-[400px]:hidden"
          >
            <CircleUserRound className="size-6" aria-hidden="true" />
          </Button>
        </nav>
      </div>
    </header>
  )
}
