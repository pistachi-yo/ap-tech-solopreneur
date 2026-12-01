import { afterEach, describe, expect, it } from 'vitest'
import { readTextSize, TEXT_SIZE_PX, writeTextSize } from '@/lib/textSize'

// Newer Node versions define their own `localStorage` global, which can hide
// jsdom's. These tests install a small in-memory stand-in instead, so they do
// not depend on which one the machine has.
const original = Object.getOwnPropertyDescriptor(window, 'localStorage')

function installStorage(overrides: Partial<Storage> = {}) {
  const data = new Map<string, string>()
  const fake = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    clear: () => data.clear(),
    ...overrides,
  }
  Object.defineProperty(window, 'localStorage', {
    value: fake,
    configurable: true,
  })
}

afterEach(() => {
  if (original) Object.defineProperty(window, 'localStorage', original)
  else Reflect.deleteProperty(window, 'localStorage')
})

describe('text size', () => {
  it('maps the three sizes to 16, 18 and 22 pixels', () => {
    expect(TEXT_SIZE_PX).toEqual({ sm: 16, md: 18, lg: 22 })
  })

  it('defaults to medium when nothing is stored', () => {
    installStorage()
    expect(readTextSize()).toBe('md')
  })

  it('reads a stored size', () => {
    installStorage()
    writeTextSize('lg')
    expect(readTextSize()).toBe('lg')
  })

  it('falls back to medium when storage throws on read', () => {
    installStorage({
      getItem: () => {
        throw new Error('blocked')
      },
    })
    expect(readTextSize()).toBe('md')
  })

  it('does not throw when storage throws on write', () => {
    installStorage({
      setItem: () => {
        throw new Error('blocked')
      },
    })
    expect(() => writeTextSize('sm')).not.toThrow()
  })
})
