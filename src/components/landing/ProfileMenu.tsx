import { CircleUserRound } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ICON_BUTTON } from '@/components/landing/iconButton'
import { useAuth } from '@/lib/auth'

const ITEM =
  'flex min-h-11 w-full items-center rounded-lg px-3 text-left text-body-sm font-medium text-chestnut-900 hover:bg-chestnut-tertiary active:bg-chestnut-tertiary focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-chestnut-900'

// The signed-in profile icon. It opens a small popover with the way to the
// Profile page and Sign out. It closes on Escape, a tap outside, or when focus
// leaves it.
export function ProfileMenu() {
  const { signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        if (!root.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false)
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label="Profile"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((current) => !current)}
        className={ICON_BUTTON}
      >
        <CircleUserRound className="size-6" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute top-full right-0 z-30 mt-2 flex w-48 flex-col gap-1 rounded-card border border-brand-border bg-white p-2 shadow-sm"
        >
          <Link to="/profile" onClick={() => setOpen(false)} className={ITEM}>
            Profile
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              void signOut()
            }}
            className={ITEM}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
