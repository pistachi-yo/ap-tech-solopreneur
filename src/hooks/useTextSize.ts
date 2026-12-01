import { useCallback, useState } from 'react'
import { readTextSize, writeTextSize, type TextSize } from '@/lib/textSize'

// Remembered per browser, like the beginner/experienced mode.
export function useTextSize(): [TextSize, (size: TextSize) => void] {
  const [size, setSize] = useState<TextSize>(readTextSize)

  const update = useCallback((next: TextSize) => {
    setSize(next)
    writeTextSize(next)
  }, [])

  return [size, update]
}
