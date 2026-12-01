// Figma: "Header" — 412px (6005:3620) and 1280px (6017:370); identical layout.
// The border runs the full width of the screen; the content stays within 1440px (max-w-page).
// Assets are expected in /public/landing/.

import { CircleUserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { ICON_BUTTON } from '@/components/landing/iconButton'
import { ProfileMenu } from '@/components/landing/ProfileMenu'
import { useAuth } from '@/lib/auth'

export function Header() {
  const { user } = useAuth()
  const location = useLocation()

  return (
    <header className="border-b border-brand-border">
      <div className="mx-auto flex max-w-page items-center justify-between px-6 pt-12 pb-2">
        <Link to="/" aria-label="Unpicked home" className="block h-6 w-24">
          <img src="/landing/logo.svg" alt="Unpicked" className="size-full" />
        </Link>

        <nav className="flex items-center gap-2">
          {/* Figma: "Button - Nova" (ghost) */}
          <Link
            to="/projects"
            className="flex items-center justify-center rounded-lg px-2.5 py-2 text-body-sm font-medium text-chestnut-900 nav-link"
          >
            Projects
          </Link>

          {user ? (
            <ProfileMenu />
          ) : (
            // Signed out, the icon is the way in: no separate Sign in link.
            <Link
              to="/sign-in"
              state={{ from: location.pathname }}
              aria-label="Sign in"
              className={ICON_BUTTON}
            >
              <CircleUserRound className="size-6" aria-hidden="true" />
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
