import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BookmarkButton } from '@/components/patterns/BookmarkButton'

describe('BookmarkButton', () => {
  it('names the project, and keeps that name whether or not it is bookmarked', () => {
    const { rerender } = render(
      <BookmarkButton patternId={2} projectName="Scrunchie" bookmarked={false} onToggle={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: 'Bookmark Scrunchie' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    rerender(<BookmarkButton patternId={2} projectName="Scrunchie" bookmarked onToggle={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Bookmark Scrunchie' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('bookmarks and removes a bookmark directly', async () => {
    const onToggle = vi.fn(async () => {})
    render(
      <BookmarkButton patternId={2} projectName="Scrunchie" bookmarked onToggle={onToggle} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Bookmark Scrunchie' }))
    expect(onToggle).toHaveBeenCalledWith(2)
  })
})
