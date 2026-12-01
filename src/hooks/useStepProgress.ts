import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabaseClient'

interface UseStepProgressResult {
  completedIds: Set<number>
  toggle: (stepId: number) => Promise<void>
  // Clears every step's progress for this project. Resolves to whether it saved.
  reset: () => Promise<boolean>
  error: string | null
}

const NO_STEPS: Set<number> = new Set()

// The last known progress for each reader and project this visit, so the
// overview and the reader show ticks at once instead of waiting for the
// request. The request still runs and replaces it.
const cache = new Map<string, Set<number>>()

export function clearStepProgressCache(): void {
  cache.clear()
}

export function useStepProgress(stepIds: number[]): UseStepProgressResult {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const stepKey = stepIds.join(',')
  const cacheKey = userId && stepKey !== '' ? `${userId}|${stepKey}` : null
  const [, setVersion] = useState(0)
  const [error, setError] = useState<string | null>(null)
  // Step ids with a save in flight: a second tap on the same one is ignored.
  const pending = useRef<Set<number>>(new Set())

  // Every change goes through the cache, then asks for a re-render.
  const write = useCallback((key: string, ids: Set<number>) => {
    cache.set(key, ids)
    setVersion((version) => version + 1)
  }, [])

  useEffect(() => {
    if (!userId || !cacheKey) return
    let active = true

    async function load() {
      const { data, error: dbError } = await supabase
        .from('instruction_progress')
        .select('instruction_id, completed')
        .eq('user_id', userId!)
        .in('instruction_id', stepKey.split(',').map(Number))
      if (!active) return
      if (dbError) {
        setError('Could not load your progress.')
        return
      }
      write(
        cacheKey!,
        new Set(
          data.filter((row) => row.completed).map((row) => row.instruction_id),
        ),
      )
    }

    void load()
    return () => {
      active = false
    }
  }, [userId, stepKey, cacheKey, write])

  const completedIds = cacheKey ? (cache.get(cacheKey) ?? NO_STEPS) : NO_STEPS

  const toggle = useCallback(
    async (stepId: number) => {
      if (!userId || !cacheKey || pending.current.has(stepId)) return
      pending.current.add(stepId)
      setError(null)

      const wasCompleted = (cache.get(cacheKey) ?? NO_STEPS).has(stepId)
      const flip = (on: boolean) => {
        const next = new Set(cache.get(cacheKey) ?? NO_STEPS)
        if (on) next.add(stepId)
        else next.delete(stepId)
        write(cacheKey, next)
      }

      // Optimistic update, reverted below if the save fails.
      flip(!wasCompleted)
      try {
        const { error: dbError } = wasCompleted
          ? await supabase
              .from('instruction_progress')
              .delete()
              .eq('user_id', userId)
              .eq('instruction_id', stepId)
          : await supabase.from('instruction_progress').upsert(
              {
                user_id: userId,
                instruction_id: stepId,
                completed: true,
                completed_at: new Date().toISOString(),
              },
              { onConflict: 'user_id,instruction_id' },
            )
        if (dbError) throw dbError
      } catch {
        flip(wasCompleted)
        setError('Could not save your progress. Please try again.')
      } finally {
        pending.current.delete(stepId)
      }
    },
    [userId, cacheKey, write],
  )

  const reset = useCallback(async () => {
    if (!userId || !cacheKey) return false
    setError(null)
    try {
      const { error: dbError } = await supabase
        .from('instruction_progress')
        .delete()
        .eq('user_id', userId)
        .in('instruction_id', stepKey.split(',').map(Number))
      if (dbError) throw dbError
      // Cleared only once it has saved, so a failure leaves the page as it was.
      write(cacheKey, new Set())
      return true
    } catch {
      setError('Could not clear your progress. Please try again.')
      return false
    }
  }, [userId, cacheKey, stepKey, write])

  return { completedIds, toggle, reset, error }
}
