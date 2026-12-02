// Progress for readers who are not signed in, kept in this browser. It joins
// the account when they sign in (see guestMerge.ts). Every storage access is
// guarded: storage can be unavailable, and bad data is treated as empty.
export const GUEST_KEY = 'unpicked:guest-progress:v1'

export interface GuestProgress {
  // Step id -> ISO time it was marked complete.
  steps: Record<number, string>
  bookmarks: number[]
  checklist: number[]
}

function empty(): GuestProgress {
  return { steps: {}, bookmarks: [], checklist: [] }
}

function ids(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter((id): id is number => typeof id === 'number' && Number.isFinite(id))
    : []
}

export function readGuest(): GuestProgress {
  try {
    const raw = window.localStorage.getItem(GUEST_KEY)
    if (!raw) return empty()
    const data: unknown = JSON.parse(raw)
    if (typeof data !== 'object' || data === null) return empty()
    const { steps, bookmarks, checklist } = data as Record<string, unknown>
    const cleanSteps: Record<number, string> = {}
    if (typeof steps === 'object' && steps !== null && !Array.isArray(steps)) {
      for (const [key, time] of Object.entries(steps)) {
        const id = Number(key)
        if (key !== '' && Number.isFinite(id) && typeof time === 'string') cleanSteps[id] = time
      }
    }
    return { steps: cleanSteps, bookmarks: ids(bookmarks), checklist: ids(checklist) }
  } catch {
    return empty()
  }
}

export function updateGuest(change: (current: GuestProgress) => GuestProgress): void {
  try {
    window.localStorage.setItem(GUEST_KEY, JSON.stringify(change(readGuest())))
  } catch {
    // Not saved, but the page still works for this visit.
  }
}

export function clearGuest(): void {
  try {
    window.localStorage.removeItem(GUEST_KEY)
  } catch {
    // Nothing to clear.
  }
}

export function isGuestEmpty(guest: GuestProgress): boolean {
  return (
    Object.keys(guest.steps).length === 0 &&
    guest.bookmarks.length === 0 &&
    guest.checklist.length === 0
  )
}
