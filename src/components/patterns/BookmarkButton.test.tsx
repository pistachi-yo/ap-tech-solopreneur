import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BookmarkButton } from '@/components/patterns/BookmarkButton'

describe('BookmarkButton', () => {
  it('bookmarks directly, with no sign-in needed', async () => {
    const onToggle = vi.fn(async () => {})
    render(<BookmarkButton patternId={2} bookmarked={false} onToggle={onToggle} />)
    await userEvent.click(screen.getByRole('button', { name: 'Bookmark this project' }))
    expect(onToggle).toHaveBeenCalledWith(2)
  })

  it('removes a bookmark', async () => {
    const onToggle = vi.fn(async () => {})
    render(<BookmarkButton patternId={2} bookmarked onToggle={onToggle} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove bookmark' }))
    expect(onToggle).toHaveBeenCalledWith(2)
  })
})
