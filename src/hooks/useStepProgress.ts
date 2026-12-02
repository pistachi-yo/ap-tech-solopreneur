import { useCallback, useMemo, useState } from 'react'
import { readGuest, updateGuest } from '@/lib/guestStore'

interface UseStepProgressResult {
  completedIds: Set<number>
  toggle: (stepId: number) => Promise<void>
  // Clears every step's progress for this project. Resolves to whether it saved.
  reset: () => Promise<boolean>
  // Always null: saving to this browser cannot fail in a way the reader can fix.
  // Kept so the callers that read it stay as they are.
  error: string | null
}

// Progress is kept in this browser (see guestStore).
export function useStepProgress(stepIds: number[]): UseStepProgressResult {
  const stepKey = stepIds.join(',')
  const [savedSteps, setSavedSteps] = useState<Record<number, string>>(
    () => readGuest().steps,
  )

  // Only this project's steps.
  const completedIds = useMemo(
    () => new Set(stepIds.filter((id) => id in savedSteps)),
    // stepKey stands for stepIds.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stepKey, savedSteps],
  )

  const toggle = useCallback(
    async (stepId: number) => {
      const on = !(stepId in savedSteps)
      const completedAt = new Date().toISOString()
      const flip = (steps: Record<number, string>) => {
        const next = { ...steps }
        if (on) next[stepId] = completedAt
        else delete next[stepId]
        return next
      }
      // State first, so it works even when the browser will not store it.
      setSavedSteps((current) => flip(current))
      // Only this change is written, on top of what is stored now, so steps
      // another tab saved since this one loaded are kept.
      updateGuest((guest) => ({ ...guest, steps: flip(guest.steps) }))
    },
    [savedSteps],
  )

  const reset = useCallback(async () => {
    if (stepKey === '') return false
    const own = new Set(stepKey.split(',').map(Number))
    const withoutOwn = (steps: Record<number, string>) =>
      Object.fromEntries(
        Object.entries(steps).filter(([id]) => !own.has(Number(id))),
      )
    setSavedSteps((current) => withoutOwn(current))
    updateGuest((guest) => ({ ...guest, steps: withoutOwn(guest.steps) }))
    return true
  }, [stepKey])

  return { completedIds, toggle, reset, error: null }
}
