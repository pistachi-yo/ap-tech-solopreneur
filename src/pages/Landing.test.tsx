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
      'Start with no experience.',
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

  it('the band has three features: explained simply, look it up, start with no sign ups', () => {
    setup()
    expect(screen.getByText('Explained simply.')).toBeInTheDocument()
    expect(screen.getByText('Plain steps for absolute beginners.')).toBeInTheDocument()
    expect(screen.getByText('Look it up.')).toBeInTheDocument()
    expect(
      screen.getByText('Tap any term to learn more without losing your place.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Start right away.')).toBeInTheDocument()
    expect(screen.getByText('No sign ups required.')).toBeInTheDocument()
    expect(screen.queryByText('Sign in when you like.')).not.toBeInTheDocument()
  })

  it('has the mission section the page can jump to', () => {
    setup()
    expect(document.getElementById('mission')).toHaveTextContent(
      'We want every beginner to finish a project',
    )
    expect(screen.queryByText('Our mission')).not.toBeInTheDocument()
  })
})
