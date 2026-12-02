import { useCallback, useMemo, useState } from 'react'
import { readGuest, updateGuest } from '@/lib/guestStore'

interface UseChecklistProgressResult {
  checkedIds: Set<number>
  toggle: (itemId: number) => Promise<void>
  // Always null: saving to this browser cannot fail in a way the reader can fix.
  // Kept so the callers that read it stay as they are.
  error: string | null
}

// Ticks are kept in this browser (see guestStore).
export function useChecklistProgress(
  itemIds: number[],
): UseChecklistProgressResult {
  const itemKey = itemIds.join(',')
  const [savedIds, setSavedIds] = useState<Set<number>>(
    () => new Set(readGuest().checklist),
  )

  // Only this project's items.
  const checkedIds = useMemo(
    () => new Set(itemIds.filter((id) => savedIds.has(id))),
    // itemKey stands for itemIds.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itemKey, savedIds],
  )

  const toggle = useCallback(
    async (itemId: number) => {
      const next = new Set(savedIds)
      if (next.has(itemId)) next.delete(itemId)
      else next.add(itemId)
      // State first, so it works even when the browser will not store it.
      setSavedIds(next)
      updateGuest((guest) => ({ ...guest, checklist: [...next] }))
    },
    [savedIds],
  )

  return { checkedIds, toggle, error: null }
}
