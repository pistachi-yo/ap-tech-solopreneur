import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useWakeLock } from '@/hooks/useWakeLock'

function setWakeLock(value: unknown) {
  Object.defineProperty(navigator, 'wakeLock', { value, configurable: true })
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'wakeLock')
})

describe('useWakeLock', () => {
  it('does nothing when the browser has no wake lock', () => {
    expect(() => renderHook(() => useWakeLock())).not.toThrow()
  })

  it('requests a screen lock on mount and releases it on unmount', async () => {
    const release = vi.fn().mockResolvedValue(undefined)
    const request = vi.fn().mockResolvedValue({ released: false, release })
    setWakeLock({ request })
    const { unmount } = renderHook(() => useWakeLock())
    await waitFor(() => expect(request).toHaveBeenCalledWith('screen'))
    unmount()
    await waitFor(() => expect(release).toHaveBeenCalled())
  })

  it('stays quiet when the request is refused', async () => {
    const request = vi.fn().mockRejectedValue(new Error('NotAllowedError'))
    setWakeLock({ request })
    expect(() => renderHook(() => useWakeLock())).not.toThrow()
    await waitFor(() => expect(request).toHaveBeenCalled())
  })
})
