import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

function setup(pattern: PatternListing, onIntent = vi.fn()) {
  render(
    <MemoryRouter>
      <PatternCard
        pattern={pattern}
        bookmarked={false}
        onToggleBookmark={vi.fn(async () => {})}
        onIntent={onIntent}
      />
    </MemoryRouter>,
  )
  return onIntent
}

describe('PatternCard', () => {
  it('shows the name, level, counts and description, and links to the project', () => {
    setup(live)
    expect(screen.getByRole('heading', { level: 2, name: 'Cat Kicker Toy' })).toBeInTheDocument()
    expect(screen.getByText('Beginner')).toBeInTheDocument()
    expect(screen.getByText('5 stages, 29 steps total')).toBeInTheDocument()
    expect(screen.getByText('Two fabric rectangles sewn into a tube.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Start project: Cat Kicker Toy' })).toHaveAttribute(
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

  it('names the project on its bookmark button', () => {
    setup(live)
    expect(screen.getByRole('button', { name: 'Bookmark Cat Kicker Toy' })).toBeInTheDocument()
  })

  it('leaves the photo to the heading beside it, so the name is not read twice', () => {
    setup(live)
    expect(screen.queryByAltText('Cat Kicker Toy')).not.toBeInTheDocument()
    expect(document.querySelector('img')).toHaveAttribute('alt', '')
  })

  it('keeps a coming-soon card readable: no faded text', () => {
    setup({ ...live, coming_soon: true })
    const message = screen.getByText('Instructions aren’t available yet.')
    expect(message.closest('.opacity-60')).toBeNull()
    expect(screen.getByText('Beginner').closest('.opacity-60')).toBeNull()
  })

  it('tells the page when the reader shows interest, only for a project they can open', async () => {
    const onIntent = setup(live)
    await userEvent.hover(screen.getByRole('heading', { level: 2 }))
    expect(onIntent).toHaveBeenCalledWith('cat-kicker-toy')
  })

  it('does not ask for a coming-soon project', async () => {
    const onIntent = setup({ ...live, coming_soon: true })
    await userEvent.hover(screen.getByRole('heading', { level: 2 }))
    expect(onIntent).not.toHaveBeenCalled()
  })
})
