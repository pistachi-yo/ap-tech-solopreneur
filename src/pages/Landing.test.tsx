import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import Landing from '@/pages/Landing'

vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: null, signOut: async () => {} }),
}))

function setup() {
  render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>,
  )
}

describe('Landing', () => {
  it('has one h1 and the sections in order', () => {
    setup()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings).toEqual([
      'What Unpicked is',
      'How a project works',
      'Our mission',
      'Ready when you are.',
    ])
  })

  it('both actions say Start sewing and go to the projects', () => {
    setup()
    const buttons = screen.getAllByRole('link', { name: 'Start sewing' })
    expect(buttons).toHaveLength(2)
    for (const button of buttons) expect(button).toHaveAttribute('href', '/projects')
    expect(screen.queryByText(/Learn about our Mission/)).not.toBeInTheDocument()
  })

  it('has the mission section the page can jump to', () => {
    setup()
    expect(document.getElementById('mission')).toContainElement(
      screen.getByRole('heading', { name: 'Our mission' }),
    )
  })
})
