import { afterEach, describe, expect, it, vi } from 'vitest'
import { readTextSize, TEXT_SIZE_PX, writeTextSize } from '@/lib/textSize'

afterEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
})

describe('text size', () => {
  it('maps the three sizes to 16, 18 and 22 pixels', () => {
    expect(TEXT_SIZE_PX).toEqual({ sm: 16, md: 18, lg: 22 })
  })

  it('defaults to medium when nothing is stored', () => {
    expect(readTextSize()).toBe('md')
  })

  it('reads a stored size', () => {
    writeTextSize('lg')
    expect(readTextSize()).toBe('lg')
  })

  it('falls back to medium when storage throws on read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(readTextSize()).toBe('md')
  })

  it('does not throw when storage throws on write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(() => writeTextSize('sm')).not.toThrow()
  })
})
