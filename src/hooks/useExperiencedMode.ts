import { useCallback, useState } from 'react'

const STORAGE_KEY = 'unpicked:experienced-mode'

// Whatever the new mode brings onto the page fades in (the .mode-in class in
// index.css), but only while this flag is up: just after the reader changes the
// setting, never on page load or when moving between steps.
function flagModeChange() {
  const root = document.documentElement
  root.dataset.modeChanged = 'true'
  window.setTimeout(() => {
    delete root.dataset.modeChanged
  }, 400)
}

function readStored(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

// Remembered per browser; storage may be unavailable, so every access is guarded.
export function useExperiencedMode(): [boolean, (value: boolean) => void] {
  const [experienced, setExperienced] = useState<boolean>(readStored)

  const update = useCallback((value: boolean) => {
    flagModeChange()
    setExperienced(value)
    try {
      window.localStorage.setItem(STORAGE_KEY, String(value))
    } catch {
      // Not remembered, but the page still works for this visit.
    }
  }, [])

  return [experienced, update]
}
