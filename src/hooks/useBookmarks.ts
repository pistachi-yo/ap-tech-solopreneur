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
      const on = !bookmarkedIds.has(patternId)
      const flip = (ids: Iterable<number>) => {
        const next = new Set(ids)
        if (on) next.add(patternId)
        else next.delete(patternId)
        return next
      }
      // State first, so it works even when the browser will not store it.
      setBookmarkedIds((current) => flip(current))
      // Only this change is written, on top of what is stored now, so
      // bookmarks another tab saved since this one loaded are kept.
      updateGuest((guest) => ({ ...guest, bookmarks: [...flip(guest.bookmarks)] }))
    },
    [bookmarkedIds],
  )

  return { bookmarkedIds, toggle, error: null }
}
