import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useBookmarks } from '@/hooks/useBookmarks'
import { readGuest } from '@/lib/guestStore'

const auth = vi.hoisted(() => ({ user: null as null | { id: string } }))
const merge = vi.hoisted(() => ({ release: null as null | (() => void), gate: null as null | Promise<void> }))
const queried = vi.hoisted(() => ({ count: 0 }))

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: auth.user }) }))
vi.mock('@/lib/guestMerge', () => ({ whenMerged: () => merge.gate ?? Promise.resolve() }))
vi.mock('@/lib/supabaseClient', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: async () => {
          queried.count += 1
          return { data: [{ pattern_id: 3 }], error: null }
        },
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

describe('useBookmarks signed out', () => {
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

  it('still works for this visit when the browser will not store it', async () => {
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    const { result } = renderHook(() => useBookmarks())
    await act(() => result.current.toggle(2))
    expect(result.current.bookmarkedIds.has(2)).toBe(true)
  })
})

describe('useBookmarks signed in', () => {
  it('waits for the guest merge before loading the account', async () => {
    auth.user = { id: 'u1' }
    merge.gate = new Promise<void>((resolve) => {
      merge.release = resolve
    })
    const { result } = renderHook(() => useBookmarks())
    await Promise.resolve()
    expect(queried.count).toBe(0)
    await act(async () => {
      merge.release!()
    })
    await waitFor(() => expect(result.current.bookmarkedIds.has(3)).toBe(true))
  })
})
