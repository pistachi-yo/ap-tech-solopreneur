export type TextSize = 'sm' | 'md' | 'lg'

// Body text size in pixels for each choice. Headings and notes scale from it.
export const TEXT_SIZE_PX: Record<TextSize, number> = { sm: 16, md: 18, lg: 22 }

const STORAGE_KEY = 'unpicked:text-size'

export function readTextSize(): TextSize {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored === 'sm' || stored === 'lg' ? stored : 'md'
  } catch {
    return 'md'
  }
}

export function writeTextSize(size: TextSize): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, size)
  } catch {
    // Not remembered, but the page still works for this visit.
  }
}
