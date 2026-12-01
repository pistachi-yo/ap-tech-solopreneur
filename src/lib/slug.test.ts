import { describe, expect, it } from 'vitest'
import { slugify } from '@/lib/slug'

describe('slugify', () => {
  it('lowercases and joins words with hyphens', () => {
    expect(slugify('Cat Kicker Toy')).toBe('cat-kicker-toy')
  })

  it('trims and drops punctuation', () => {
    expect(slugify('  Scrunchie! ')).toBe('scrunchie')
  })
})
