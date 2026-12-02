import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearGuest, GUEST_KEY, isGuestEmpty, readGuest, updateGuest } from '@/lib/guestStore'

afterEach(() => {
  window.localStorage.clear()
  vi.restoreAllMocks()
})

describe('guestStore', () => {
  it('is empty when nothing is stored', () => {
    expect(readGuest()).toEqual({ steps: {}, bookmarks: [], checklist: [] })
    expect(isGuestEmpty(readGuest())).toBe(true)
  })

  it('round-trips steps, bookmarks and checklist items', () => {
    updateGuest((g) => ({
      steps: { ...g.steps, 5: '2026-12-02T00:00:00.000Z' },
      bookmarks: [...g.bookmarks, 2],
      checklist: [...g.checklist, 9],
    }))
    expect(readGuest()).toEqual({
      steps: { 5: '2026-12-02T00:00:00.000Z' },
      bookmarks: [2],
      checklist: [9],
    })
    expect(isGuestEmpty(readGuest())).toBe(false)
  })

  it('clears everything', () => {
    updateGuest((g) => ({ ...g, bookmarks: [1] }))
    clearGuest()
    expect(isGuestEmpty(readGuest())).toBe(true)
  })

  it('reads corrupt or wrong-shaped data as empty', () => {
    window.localStorage.setItem(GUEST_KEY, '{not json')
    expect(isGuestEmpty(readGuest())).toBe(true)
    window.localStorage.setItem(GUEST_KEY, JSON.stringify({ steps: 5, bookmarks: 'x' }))
    expect(isGuestEmpty(readGuest())).toBe(true)
  })

  it('keeps only numeric ids and string times', () => {
    window.localStorage.setItem(
      GUEST_KEY,
      JSON.stringify({ steps: { 1: 'ok', 2: 7, x: 'bad', '': 'blank' }, bookmarks: [1, '2', null], checklist: [3] }),
    )
    expect(readGuest()).toEqual({ steps: { 1: 'ok' }, bookmarks: [1], checklist: [3] })
  })

  it('does not throw when storage is unavailable', () => {
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(isGuestEmpty(readGuest())).toBe(true)
    expect(() => updateGuest((g) => g)).not.toThrow()
  })
})
