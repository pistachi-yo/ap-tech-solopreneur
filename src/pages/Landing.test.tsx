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

  it('the band has three one-sentence features, with no bold lead and no sign-in line', () => {
    setup()
    const items = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(items).toEqual([
      'Every step is explained simply, for absolute beginners.',
      'Tap any term to learn more without losing your place.',
      'Start right away, with no sign ups required.',
    ])
    expect(screen.queryByText('Sign in when you like.')).not.toBeInTheDocument()
  })

  it('describes the hero illustration and starts it once it is on screen', () => {
    setup()
    const hero = screen.getByRole('img', { name: /Two pieces of fabric being sewn together/ })
    // Without IntersectionObserver (jsdom) the hook plays it straight away.
    expect(hero).toHaveAttribute('data-play')
  })

  it('gives each feature a decorative icon that screen readers skip', () => {
    setup()
    const icons = document.querySelectorAll('li svg')
    expect(icons).toHaveLength(3)
    icons.forEach((icon) => expect(icon).toHaveAttribute('aria-hidden', 'true'))
  })

  it('has the mission section the page can jump to', () => {
    setup()
    expect(document.getElementById('mission')).toHaveTextContent(
      'We want every beginner to finish a project',
    )
    expect(screen.queryByText('Our mission')).not.toBeInTheDocument()
  })
})
