import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import Landing from '@/pages/Landing'

vi.mock('@/lib/supabaseClient', async () => ({
  supabase: (await import('@/test/supabaseMock')).supabaseMock,
}))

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
      'Nothing to sign up for.',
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

  it('is not about one project and says you can start without signing in', () => {
    setup()
    expect(screen.queryByText(/Cat Kicker/)).not.toBeInTheDocument()
    expect(screen.getByText(/Start without signing in/)).toBeInTheDocument()
  })

  it('has the mission section the page can jump to', () => {
    setup()
    expect(document.getElementById('mission')).toHaveTextContent(
      'We want every beginner to finish a project',
    )
    expect(screen.queryByText('Our mission')).not.toBeInTheDocument()
  })
})
