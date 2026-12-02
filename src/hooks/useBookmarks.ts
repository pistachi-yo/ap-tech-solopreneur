import { useCallback, useState } from 'react'
import { readGuest, updateGuest } from '@/lib/guestStore'

interface UseBookmarksResult {
  bookmarkedIds: Set<number>
  toggle: (patternId: number) => Promise<void>
  // Always null: saving to this browser cannot fail in a way the reader can fix.
  // Kept so the callers that read it stay as they are.
  error: string | null
}

// Bookmarks are kept in this browser (see guestStore).
export function useBookmarks(): UseBookmarksResult {
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(
    () => new Set(readGuest().bookmarks),
  )

  const toggle = useCallback(
    async (patternId: number) => {
      const next = new Set(bookmarkedIds)
      if (next.has(patternId)) next.delete(patternId)
      else next.add(patternId)
      // State first, so it works even when the browser will not store it.
      setBookmarkedIds(next)
      updateGuest((guest) => ({ ...guest, bookmarks: [...next] }))
    },
    [bookmarkedIds],
  )

  return { bookmarkedIds, toggle, error: null }
}
