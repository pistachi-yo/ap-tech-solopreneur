import { useCallback, useState } from 'react'

const STORAGE_KEY = 'unpicked:stay-awake'

function readStored(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

// Whether the reader keeps the screen on. On unless the reader turns it off.
export function useStayAwake(): [boolean, (value: boolean) => void] {
  const [stayAwake, setStayAwake] = useState<boolean>(readStored)
  const update = useCallback((value: boolean) => {
    setStayAwake(value)
    try {
      window.localStorage.setItem(STORAGE_KEY, String(value))
    } catch {
      // Not remembered, but the page still works for this visit.
    }
  }, [])
  return [stayAwake, update]
}
