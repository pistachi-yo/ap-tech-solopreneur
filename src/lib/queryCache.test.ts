import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cacheGet,
  clearQueryCache,
  fetchAndCache,
  prefetch,
} from '@/lib/queryCache'

describe('queryCache', () => {
  beforeEach(() => clearQueryCache())

  it('keeps a result and shares a request that is already running', async () => {
    const load = vi.fn(async () => 'a')
    const [first, second] = await Promise.all([
      fetchAndCache('k', load),
      fetchAndCache('k', load),
    ])
    expect(first).toBe('a')
    expect(second).toBe('a')
    expect(load).toHaveBeenCalledTimes(1)
    expect(cacheGet('k')).toBe('a')
  })

  it('does not keep a failed load', async () => {
    await fetchAndCache('k', async () => null)
    expect(cacheGet('k')).toBeUndefined()
  })

  it('prefetch skips a key that is already cached', async () => {
    await fetchAndCache('k', async () => 'a')
    const load = vi.fn(async () => 'b')
    prefetch('k', load)
    expect(load).not.toHaveBeenCalled()
  })

  it('a request running when the cache is cleared does not put its result back', async () => {
    const pending = fetchAndCache('k', async () => 'late')
    clearQueryCache()
    await pending
    expect(cacheGet('k')).toBeUndefined()
  })
})
