import { useCallback, useState } from 'react'

export type TextSize = 'sm' | 'md' | 'lg'

// Description size and line height in px. Medium is the default; every step is
// one size, so a larger setting only ever makes the whole description larger.
export const TEXT_SIZES: Record<TextSize, { size: number; leading: number }> = {
  sm: { size: 16, leading: 25 },
  md: { size: 20, leading: 31 },
  lg: { size: 24, leading: 36 },
}

// The notes (Watch out, Why, Tips) sit one step below the description, so the
// instruction stays the main voice. They follow the same Text size setting.
export const NOTE_SIZES: Record<TextSize, { size: number; leading: number }> = {
  sm: { size: 16, leading: 25 },
  md: { size: 18, leading: 28 },
  lg: { size: 22, leading: 33 },
}

const STORAGE_KEY = 'unpicked:text-size'

function readStored(): TextSize {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value === 'sm' || value === 'lg' ? value : 'md'
  } catch {
    return 'md'
  }
}

// Remembered per browser; storage may be unavailable, so every access is guarded.
export function useTextSize(): [TextSize, (value: TextSize) => void] {
  const [size, setSize] = useState<TextSize>(readStored)
  const update = useCallback((value: TextSize) => {
    setSize(value)
    try {
      window.localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // Not remembered, but the page still works for this visit.
    }
  }, [])
  return [size, update]
}
