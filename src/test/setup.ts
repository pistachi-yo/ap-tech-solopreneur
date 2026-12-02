import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { clearQueryCache } from '@/lib/queryCache'

// Every test starts with nothing cached from an earlier one.
beforeEach(() => {
  clearQueryCache()
})

// Globals are off, so Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup()
})

// Newer Node versions define their own experimental `localStorage`, which is
// undefined unless Node is started with --localstorage-file, and it hides the
// one jsdom provides. Give tests a working in-memory one in that case.
class MemoryStorage {
  private readonly items = new Map<string, string>()
  get length() {
    return this.items.size
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null
  }
  getItem(key: string) {
    return this.items.get(key) ?? null
  }
  setItem(key: string, value: string) {
    this.items.set(key, String(value))
  }
  removeItem(key: string) {
    this.items.delete(key)
  }
  clear() {
    this.items.clear()
  }
}

if (typeof window.localStorage?.clear !== 'function') {
  const storage = new MemoryStorage()
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true })
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
}
