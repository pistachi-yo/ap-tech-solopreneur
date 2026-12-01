import { useEffect } from 'react'

// Keeps the screen awake while the reader is open and `enabled` is true. Best effort: where the
// browser does not support it, or refuses, nothing happens and nothing shows.
export function useWakeLock(enabled = true): void {
  useEffect(() => {
    if (!enabled) return
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return
    let active = true
    let sentinel: WakeLockSentinel | null = null

    async function request() {
      if (sentinel && !sentinel.released) return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (!active) {
          void next.release().catch(() => {})
          return
        }
        sentinel = next
      } catch {
        // Refused (for example battery saver); the reader still works.
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'visible') void request()
    }

    void request()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVisibilityChange)
      void sentinel?.release().catch(() => {})
    }
  }, [enabled])
}
