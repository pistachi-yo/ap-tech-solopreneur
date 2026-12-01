import { describe, expect, it } from 'vitest'
import { getProgressMessage } from '@/lib/progressMessage'

describe('getProgressMessage', () => {
  it('has no message below 25%', () => {
    expect(getProgressMessage(0)).toBeNull()
    expect(getProgressMessage(24)).toBeNull()
  })

  it.each([25, 50, 75, 100])('has a message at %i%', (percent) => {
    expect(getProgressMessage(percent)).not.toBeNull()
  })

  it('gives a different message at each of the four milestones', () => {
    const messages = [25, 50, 75, 100].map(getProgressMessage)
    expect(new Set(messages).size).toBe(4)
  })

  it('keeps the same message between milestones', () => {
    expect(getProgressMessage(40)).toBe(getProgressMessage(25))
    expect(getProgressMessage(99)).toBe(getProgressMessage(75))
  })
})
