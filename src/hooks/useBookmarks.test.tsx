import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useBookmarks } from '@/hooks/useBookmarks'
import { readGuest, updateGuest } from '@/lib/guestStore'

beforeEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
})

describe('useBookmarks', () => {
  it('bookmarks, keeps it after a reload, and removes it', async () => {
    const first = renderHook(() => useBookmarks())
    await act(() => first.result.current.toggle(2))
    expect(first.result.current.bookmarkedIds.has(2)).toBe(true)
    expect(readGuest().bookmarks).toEqual([2])
    first.unmount()

    const second = renderHook(() => useBookmarks())
    expect(second.result.current.bookmarkedIds.has(2)).toBe(true)
    await act(() => second.result.current.toggle(2))
    expect(second.result.current.bookmarkedIds.has(2)).toBe(false)
    expect(readGuest().bookmarks).toEqual([])
  })

  it('shows bookmarks saved in the browser before accounts were removed', () => {
    window.localStorage.setItem(
      'unpicked:guest-progress:v1',
      JSON.stringify({ steps: {}, bookmarks: [2], checklist: [] }),
    )
    const { result } = renderHook(() => useBookmarks())
    expect(result.current.bookmarkedIds.has(2)).toBe(true)
  })

  it('still works for this visit when the browser will not store it', async () => {
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    const { result } = renderHook(() => useBookmarks())
    await act(() => result.current.toggle(2))
    expect(result.current.bookmarkedIds.has(2)).toBe(true)
  })

  it('keeps bookmarks another tab saved after this tab loaded', async () => {
    const { result } = renderHook(() => useBookmarks())
    // Another tab bookmarks project 7 while this one is open.
    updateGuest((guest) => ({ ...guest, bookmarks: [7] }))
    await act(() => result.current.toggle(2))
    expect(readGuest().bookmarks.sort()).toEqual([2, 7])
    await act(() => result.current.toggle(2))
    expect(readGuest().bookmarks).toEqual([7])
  })
})
