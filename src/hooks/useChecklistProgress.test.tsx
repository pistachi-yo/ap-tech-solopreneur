import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useChecklistProgress } from '@/hooks/useChecklistProgress'
import { readGuest, updateGuest } from '@/lib/guestStore'

beforeEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
})

describe('useChecklistProgress', () => {
  it('ticks, keeps it after a reload, and unticks', async () => {
    const first = renderHook(() => useChecklistProgress([4, 5]))
    await act(() => first.result.current.toggle(4))
    expect(first.result.current.checkedIds.has(4)).toBe(true)
    expect(readGuest().checklist).toEqual([4])
    first.unmount()

    const second = renderHook(() => useChecklistProgress([4, 5]))
    expect(second.result.current.checkedIds.has(4)).toBe(true)
    await act(() => second.result.current.toggle(4))
    expect(second.result.current.checkedIds.has(4)).toBe(false)
  })

  it('shows ticks saved in the browser before accounts were removed', () => {
    window.localStorage.setItem(
      'unpicked:guest-progress:v1',
      JSON.stringify({ steps: {}, bookmarks: [], checklist: [4] }),
    )
    const { result } = renderHook(() => useChecklistProgress([4, 5]))
    expect(result.current.checkedIds.has(4)).toBe(true)
  })

  it('still works for this visit when the browser will not store it', async () => {
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    const { result } = renderHook(() => useChecklistProgress([4, 5]))
    await act(() => result.current.toggle(4))
    expect(result.current.checkedIds.has(4)).toBe(true)
  })

  it('only reports items of this project', () => {
    updateGuest(() => ({ steps: {}, bookmarks: [], checklist: [4, 40] }))
    const { result } = renderHook(() => useChecklistProgress([4, 5]))
    expect([...result.current.checkedIds]).toEqual([4])
  })

  it('keeps ticks another tab saved after this tab loaded', async () => {
    const { result } = renderHook(() => useChecklistProgress([4, 5]))
    // Another tab ticks an item of another project while this one is open.
    updateGuest((guest) => ({ ...guest, checklist: [40] }))
    await act(() => result.current.toggle(4))
    expect(readGuest().checklist.sort((a, b) => a - b)).toEqual([4, 40])
    await act(() => result.current.toggle(4))
    expect(readGuest().checklist).toEqual([40])
  })
})
