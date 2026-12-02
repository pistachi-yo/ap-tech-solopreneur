import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStepProgress } from '@/hooks/useStepProgress'
import { readGuest, updateGuest } from '@/lib/guestStore'

const auth = vi.hoisted(() => ({ user: null as null | { id: string } }))
const merge = vi.hoisted(() => ({ release: null as null | (() => void), gate: null as null | Promise<void> }))
const queried = vi.hoisted(() => ({ count: 0 }))

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: auth.user }) }))
vi.mock('@/lib/guestMerge', () => ({ whenMerged: () => merge.gate ?? Promise.resolve() }))
vi.mock('@/lib/supabaseClient', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          in: async () => {
            queried.count += 1
            return { data: [{ instruction_id: 1, completed: true }], error: null }
          },
        }),
      }),
    }),
  },
}))

beforeEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
  auth.user = null
  merge.gate = null
  queried.count = 0
})

describe('useStepProgress signed out', () => {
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
})

describe('useStepProgress signed in', () => {
  it('waits for the guest merge before loading the account', async () => {
    auth.user = { id: 'u1' }
    merge.gate = new Promise<void>((resolve) => {
      merge.release = resolve
    })
    const { result } = renderHook(() => useStepProgress([1, 2]))
    await Promise.resolve()
    expect(queried.count).toBe(0)
    await act(async () => {
      merge.release!()
    })
    await waitFor(() => expect(result.current.completedIds.has(1)).toBe(true))
    expect(queried.count).toBe(1)
  })
})
