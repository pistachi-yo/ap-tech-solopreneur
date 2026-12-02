import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import Landing from '@/pages/Landing'

vi.mock('@/lib/supabaseClient', async () => ({
  supabase: (await import('@/test/supabaseMock')).supabaseMock,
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

  it('is not about one project and has no sign-in line', () => {
    setup()
    expect(screen.queryByText(/Cat Kicker/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Start without signing in/)).not.toBeInTheDocument()
  })

  it('the band has two facts, saved in this browser, and no sign-in fact', () => {
    setup()
    expect(screen.getByText('Read everything.')).toBeInTheDocument()
    expect(screen.getByText('Keep your place.')).toBeInTheDocument()
    expect(screen.getByText('Ticks, bookmarks and progress save in this browser.')).toBeInTheDocument()
    expect(screen.queryByText('Sign in when you like.')).not.toBeInTheDocument()
    expect(screen.queryByText(/this device/)).not.toBeInTheDocument()
  })

  it('has the mission section the page can jump to', () => {
    setup()
    expect(document.getElementById('mission')).toHaveTextContent(
      'We want every beginner to finish a project',
    )
    expect(screen.queryByText('Our mission')).not.toBeInTheDocument()
  })
})
