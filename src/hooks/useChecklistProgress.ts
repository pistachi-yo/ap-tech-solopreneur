import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabaseClient'

interface UseChecklistProgressResult {
  checkedIds: Set<number>
  toggle: (itemId: number) => Promise<void>
  error: string | null
}

const NO_ITEMS: Set<number> = new Set()

// Last known ticks for each reader and project this visit, shown at once while
// the request runs again. See useStepProgress.
const cache = new Map<string, Set<number>>()

export function clearChecklistProgressCache(): void {
  cache.clear()
}

export function useChecklistProgress(
  itemIds: number[],
): UseChecklistProgressResult {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const itemKey = itemIds.join(',')
  const cacheKey = userId && itemKey !== '' ? `${userId}|${itemKey}` : null
  const [, setVersion] = useState(0)
  const [error, setError] = useState<string | null>(null)
  // Item ids with a save in flight: a second tap on the same one is ignored.
  const pending = useRef<Set<number>>(new Set())

  const write = useCallback((key: string, ids: Set<number>) => {
    cache.set(key, ids)
    setVersion((version) => version + 1)
  }, [])

  useEffect(() => {
    if (!userId || !cacheKey) return
    let active = true

    async function load() {
      const { data, error: dbError } = await supabase
        .from('checklist_progress')
        .select('item_id, checked')
        .eq('user_id', userId!)
        .in('item_id', itemKey.split(',').map(Number))
      if (!active) return
      if (dbError) {
        setError('Could not load your checklist.')
        return
      }
      write(
        cacheKey!,
        new Set(data.filter((row) => row.checked).map((row) => row.item_id)),
      )
    }

    void load()
    return () => {
      active = false
    }
  }, [userId, itemKey, cacheKey, write])

  const checkedIds = cacheKey ? (cache.get(cacheKey) ?? NO_ITEMS) : NO_ITEMS

  const toggle = useCallback(
    async (itemId: number) => {
      if (!userId || !cacheKey || pending.current.has(itemId)) return
      pending.current.add(itemId)
      setError(null)

      const wasChecked = (cache.get(cacheKey) ?? NO_ITEMS).has(itemId)
      const flip = (on: boolean) => {
        const next = new Set(cache.get(cacheKey) ?? NO_ITEMS)
        if (on) next.add(itemId)
        else next.delete(itemId)
        write(cacheKey, next)
      }

      // Optimistic update, reverted below if the save fails.
      flip(!wasChecked)
      try {
        const { error: dbError } = wasChecked
          ? await supabase
              .from('checklist_progress')
              .delete()
              .eq('user_id', userId)
              .eq('item_id', itemId)
          : await supabase.from('checklist_progress').upsert(
              { user_id: userId, item_id: itemId, checked: true },
              { onConflict: 'user_id,item_id' },
            )
        if (dbError) throw dbError
      } catch {
        flip(wasChecked)
        setError('Could not save your checklist. Please try again.')
      } finally {
        pending.current.delete(itemId)
      }
    },
    [userId, cacheKey, write],
  )

  return { checkedIds, toggle, error }
}
