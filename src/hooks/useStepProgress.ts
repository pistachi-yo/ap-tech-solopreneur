import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '@/lib/auth'
import { whenMerged } from '@/lib/guestMerge'
import { readGuest, updateGuest } from '@/lib/guestStore'
import { supabase } from '@/lib/supabaseClient'

interface UseStepProgressResult {
  completedIds: Set<number>
  toggle: (stepId: number) => Promise<void>
  // Clears every step's progress for this project. Resolves to whether it saved.
  reset: () => Promise<boolean>
  error: string | null
}

const NO_STEPS: Set<number> = new Set()

export function useStepProgress(stepIds: number[]): UseStepProgressResult {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const stepKey = stepIds.join(',')
  const [loadedIds, setLoadedIds] = useState<Set<number>>(NO_STEPS)
  // Signed-out readers keep their progress in this browser (see guestStore).
  const [guestSteps, setGuestSteps] = useState<Record<number, string>>(() => readGuest().steps)
  const [error, setError] = useState<string | null>(null)
  // Step ids with a save in flight: a second tap on the same one is ignored.
  const pending = useRef<Set<number>>(new Set())

  // Signing out leaves the store empty (it joined the account), so read it again.
  useEffect(() => {
    if (!userId) setGuestSteps(readGuest().steps)
  }, [userId])

  useEffect(() => {
    if (!userId || stepKey === '') return
    let active = true

    async function load() {
      // After any guest progress has joined the account.
      await whenMerged()
      if (!active) return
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
      setLoadedIds(
        new Set(
          data.filter((row) => row.completed).map((row) => row.instruction_id),
        ),
      )
    }

    void load()
    return () => {
      active = false
    }
  }, [userId, stepKey])

  const guestCompleted = useMemo(
    () => new Set(stepIds.filter((id) => id in guestSteps)),
    // stepKey stands for stepIds.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stepKey, guestSteps],
  )
  const completedIds = userId ? loadedIds : guestCompleted

  const toggle = useCallback(
    async (stepId: number) => {
      if (!userId) {
        const on = !(stepId in guestSteps)
        // State first, so it works even when the browser will not store it.
        const steps = { ...guestSteps }
        if (on) steps[stepId] = new Date().toISOString()
        else delete steps[stepId]
        setGuestSteps(steps)
        updateGuest((guest) => ({ ...guest, steps }))
        return
      }
      if (pending.current.has(stepId)) return
      pending.current.add(stepId)
      setError(null)

      const wasCompleted = loadedIds.has(stepId)
      const flip = (ids: Set<number>, on: boolean) => {
        const next = new Set(ids)
        if (on) next.add(stepId)
        else next.delete(stepId)
        return next
      }

      // Optimistic update, reverted below if the save fails.
      setLoadedIds((current) => flip(current, !wasCompleted))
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
        setLoadedIds((current) => flip(current, wasCompleted))
        setError('Could not save your progress. Please try again.')
      } finally {
        pending.current.delete(stepId)
      }
    },
    [userId, loadedIds, guestSteps],
  )

  const reset = useCallback(async () => {
    if (stepKey === '') return false
    setError(null)
    if (!userId) {
      const own = new Set(stepKey.split(',').map(Number))
      const steps = Object.fromEntries(
        Object.entries(guestSteps).filter(([id]) => !own.has(Number(id))),
      )
      setGuestSteps(steps)
      updateGuest((guest) => ({ ...guest, steps }))
      return true
    }
    try {
      const { error: dbError } = await supabase
        .from('instruction_progress')
        .delete()
        .eq('user_id', userId)
        .in('instruction_id', stepKey.split(',').map(Number))
      if (dbError) throw dbError
      // Cleared only once it has saved, so a failure leaves the page as it was.
      setLoadedIds(NO_STEPS)
      return true
    } catch {
      setError('Could not clear your progress. Please try again.')
      return false
    }
  }, [userId, stepKey, guestSteps])

  return { completedIds, toggle, reset, error }
}
