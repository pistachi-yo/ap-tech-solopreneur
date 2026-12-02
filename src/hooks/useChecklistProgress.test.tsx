import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useChecklistProgress } from '@/hooks/useChecklistProgress'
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
            return { data: [{ item_id: 4, checked: true }], error: null }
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

describe('useChecklistProgress signed out', () => {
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
})

describe('useChecklistProgress signed in', () => {
  it('waits for the guest merge before loading the account', async () => {
    auth.user = { id: 'u1' }
    merge.gate = new Promise<void>((resolve) => {
      merge.release = resolve
    })
    const { result } = renderHook(() => useChecklistProgress([4, 5]))
    await Promise.resolve()
    expect(queried.count).toBe(0)
    await act(async () => {
      merge.release!()
    })
    await waitFor(() => expect(result.current.checkedIds.has(4)).toBe(true))
  })
})
