import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { ProfileMenu } from '@/components/landing/ProfileMenu'

const signOut = vi.hoisted(() => vi.fn())
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' }, signOut }) }))

function setup() {
  render(
    <MemoryRouter>
      <ProfileMenu />
      <button>elsewhere</button>
    </MemoryRouter>,
  )
}

describe('ProfileMenu', () => {
  it('opens with a Profile link and Sign out, and closes on Escape', async () => {
    setup()
    const trigger = screen.getByRole('button', { name: 'Profile' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/profile')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('link', { name: 'Profile' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes on a tap outside', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Profile' }))
    await userEvent.click(screen.getByRole('button', { name: 'elsewhere' }))
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
  })

  it('signs out from the popover', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Profile' }))
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(signOut).toHaveBeenCalled()
  })
})
