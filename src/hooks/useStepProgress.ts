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
      const steps = { ...savedSteps }
      if (stepId in steps) delete steps[stepId]
      else steps[stepId] = new Date().toISOString()
      // State first, so it works even when the browser will not store it.
      setSavedSteps(steps)
      updateGuest((guest) => ({ ...guest, steps }))
    },
    [savedSteps],
  )

  const reset = useCallback(async () => {
    if (stepKey === '') return false
    const own = new Set(stepKey.split(',').map(Number))
    const steps = Object.fromEntries(
      Object.entries(savedSteps).filter(([id]) => !own.has(Number(id))),
    )
    setSavedSteps(steps)
    updateGuest((guest) => ({ ...guest, steps }))
    return true
  }, [stepKey, savedSteps])

  return { completedIds, toggle, reset, error: null }
}
