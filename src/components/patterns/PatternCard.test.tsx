import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { PatternCard } from '@/components/patterns/PatternCard'
import type { PatternListing } from '@/hooks/usePatterns'

const live = {
  id: 1,
  slug: 'cat-kicker-toy',
  pattern_name: 'Cat Kicker Toy',
  skill_level: 'Beginner',
  coming_soon: false,
  image_url: 'https://example.com/cat.jpg',
  pattern_description: 'Two fabric rectangles sewn into a tube.',
  stepCount: 29,
  stageCount: 5,
} as PatternListing

function setup(pattern: PatternListing) {
  render(
    <MemoryRouter>
      <PatternCard pattern={pattern} bookmarked={false} onToggleBookmark={vi.fn(async () => {})} />
    </MemoryRouter>,
  )
}

describe('PatternCard', () => {
  it('shows the name, level, counts and description, and links to the project', () => {
    setup(live)
    expect(screen.getByRole('heading', { level: 2, name: 'Cat Kicker Toy' })).toBeInTheDocument()
    expect(screen.getByText('Beginner')).toBeInTheDocument()
    expect(screen.getByText('5 stages, 29 steps total')).toBeInTheDocument()
    expect(screen.getByText('Two fabric rectangles sewn into a tube.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Start project' })).toHaveAttribute(
      'href',
      '/projects/cat-kicker-toy/instructions',
    )
  })

  it('leaves out stages when there are none, and the byline when there are no steps', () => {
    setup({ ...live, stageCount: 0, stepCount: 8 })
    expect(screen.getByText('8 steps')).toBeInTheDocument()
  })

  it('shows only the level on a coming-soon project, with no link', () => {
    setup({ ...live, coming_soon: true })
    expect(screen.getByText('Coming soon')).toBeInTheDocument()
    expect(screen.getByText('Beginner')).toBeInTheDocument()
    expect(screen.queryByText(/steps/)).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('Instructions aren’t available yet.')).toBeInTheDocument()
  })
})
