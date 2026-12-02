// The site header: the logo, centred. Paper with a hairline under it, 68px
// tall.
// Assets are expected in /public/landing/.

import { Link } from 'react-router'

export function Header() {
  return (
    <header className="border-b border-hairline bg-paper">
      <div className="mx-auto flex h-17 max-w-page items-center justify-center px-4 sm:px-6">
        <Link viewTransition to="/" aria-label="Unpicked home" className="block h-6 w-24">
          <img src="/landing/logo.svg" alt="Unpicked" className="size-full" />
        </Link>
      </div>
    </header>
  )
}
