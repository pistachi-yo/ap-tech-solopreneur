import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Header } from '@/components/landing/Header'

const auth = vi.hoisted(() => ({
  user: null as { id: string } | null,
  signOut: vi.fn(async () => {}),
}))
vi.mock('@/lib/auth', () => ({ useAuth: () => auth }))

function setup() {
  render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>,
  )
}

describe('Header', () => {
  beforeEach(() => {
    auth.user = null
    auth.signOut.mockClear()
  })

  it('signed out: Projects and one Sign in link, no account menu', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects')
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in')
    expect(screen.queryByRole('button', { name: 'Account' })).not.toBeInTheDocument()
  })

  it('signed in: an account button opens a menu with Sign out', async () => {
    auth.user = { id: 'u1' }
    setup()
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
    const account = screen.getByRole('button', { name: 'Account' })
    expect(account).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()

    await userEvent.click(account)
    expect(account).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(auth.signOut).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
  })

  it('Escape closes the menu and returns focus to the account button', async () => {
    auth.user = { id: 'u1' }
    setup()
    const account = screen.getByRole('button', { name: 'Account' })
    await userEvent.click(account)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
    expect(account).toHaveFocus()
  })

  it('a click outside closes the menu', async () => {
    auth.user = { id: 'u1' }
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Account' }))
    await userEvent.click(document.body)
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
  })
})
