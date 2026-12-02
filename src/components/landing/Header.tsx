// The site header: the logo, a Projects link, and either an outlined Sign in
// button or, once signed in, an account button that opens a small menu with
// Sign out. Paper with a hairline under it, 68px tall.
// Assets are expected in /public/landing/.

import { CircleUserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'

// A disclosure menu: the button shows or hides the panel. Escape and a click
// outside close it, and Escape returns focus to the button.
function AccountMenu({ onSignOut }: { onSignOut: () => void }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (root.current && !root.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={root} className="relative">
      <Button
        ref={trigger}
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Account"
        aria-expanded={open}
        aria-controls="account-menu"
        onClick={() => setOpen((current) => !current)}
      >
        <CircleUserRound className="size-6 text-chestnut-900" aria-hidden="true" />
      </Button>
      {open && (
        <div
          id="account-menu"
          className="absolute top-full right-0 z-20 mt-2 w-58 rounded-xl border border-hairline bg-paper p-2"
        >
          <Button
            type="button"
            variant="ghost"
            className="h-12 w-full justify-start px-4 text-chestnut-900"
            onClick={() => {
              setOpen(false)
              onSignOut()
            }}
          >
            Sign out
          </Button>
        </div>
      )}
    </div>
  )
}

export function Header() {
  const { user, signOut } = useAuth()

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

          {user ? (
            <AccountMenu onSignOut={() => void signOut()} />
          ) : (
            <Button
              asChild
              variant="secondary"
              className="border border-chestnut-control text-chestnut-900"
            >
              <NavLink to="/sign-in">Sign in</NavLink>
            </Button>
          )}
        </nav>
      </div>
    </header>
  )
}
