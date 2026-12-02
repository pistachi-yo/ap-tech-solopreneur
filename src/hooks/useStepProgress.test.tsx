import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStepProgress } from '@/hooks/useStepProgress'
import { readGuest, updateGuest } from '@/lib/guestStore'

beforeEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
})

describe('useStepProgress', () => {
  it('marks a step complete, keeps it after a reload, and undoes it', async () => {
    const first = renderHook(() => useStepProgress([5, 6]))
    await act(() => first.result.current.toggle(5))
    expect(first.result.current.completedIds.has(5)).toBe(true)
    expect(readGuest().steps[5]).toEqual(expect.any(String))
    first.unmount()

    const second = renderHook(() => useStepProgress([5, 6]))
    expect(second.result.current.completedIds.has(5)).toBe(true)
    await act(() => second.result.current.toggle(5))
    expect(second.result.current.completedIds.has(5)).toBe(false)
    expect(readGuest().steps[5]).toBeUndefined()
  })

  it('shows steps saved in the browser before accounts were removed', () => {
    window.localStorage.setItem(
      'unpicked:guest-progress:v1',
      JSON.stringify({ steps: { 5: '2026-11-30T10:00:00.000Z' }, bookmarks: [], checklist: [] }),
    )
    const { result } = renderHook(() => useStepProgress([5, 6]))
    expect(result.current.completedIds.has(5)).toBe(true)
  })

  it('still works for this visit when the browser will not store it', async () => {
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    const { result } = renderHook(() => useStepProgress([5, 6]))
    await act(() => result.current.toggle(5))
    expect(result.current.completedIds.has(5)).toBe(true)
  })

  it('only reports steps of this project', () => {
    updateGuest(() => ({ steps: { 5: 'x', 50: 'y' }, bookmarks: [], checklist: [] }))
    const { result } = renderHook(() => useStepProgress([5, 6]))
    expect([...result.current.completedIds]).toEqual([5])
  })

  it('reset clears only this project and resolves true', async () => {
    updateGuest(() => ({ steps: { 5: 'x', 50: 'y' }, bookmarks: [], checklist: [] }))
    const { result } = renderHook(() => useStepProgress([5, 6]))
    let saved = false
    await act(async () => {
      saved = await result.current.reset()
    })
    expect(saved).toBe(true)
    expect(result.current.completedIds.size).toBe(0)
    expect(Object.keys(readGuest().steps)).toEqual(['50'])
  })

  it('keeps steps another tab saved after this tab loaded', async () => {
    const { result } = renderHook(() => useStepProgress([5, 6]))
    // Another tab completes a step of another project while this one is open.
    updateGuest((guest) => ({ ...guest, steps: { 50: 'y' } }))
    await act(() => result.current.toggle(5))
    expect(Object.keys(readGuest().steps).sort()).toEqual(['5', '50'])
    await act(() => result.current.toggle(5))
    expect(Object.keys(readGuest().steps)).toEqual(['50'])
  })

  it('reset keeps steps another tab saved after this tab loaded', async () => {
    updateGuest(() => ({ steps: { 5: 'x' }, bookmarks: [], checklist: [] }))
    const { result } = renderHook(() => useStepProgress([5, 6]))
    updateGuest((guest) => ({ ...guest, steps: { ...guest.steps, 50: 'y' } }))
    await act(async () => {
      await result.current.reset()
    })
    expect(Object.keys(readGuest().steps)).toEqual(['50'])
  })
})
