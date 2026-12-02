import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { markStepDirection } from '@/lib/stepTransition'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  delete document.documentElement.dataset.stepDir
})

describe('markStepDirection', () => {
  it('sets the direction on the page, for the transition styles to read', () => {
    markStepDirection('next')
    expect(document.documentElement.dataset.stepDir).toBe('next')
    markStepDirection('prev')
    expect(document.documentElement.dataset.stepDir).toBe('prev')
  })

  it('clears it once the transition is over', () => {
    markStepDirection('next')
    vi.advanceTimersByTime(1000)
    expect(document.documentElement.dataset.stepDir).toBeUndefined()
  })

  it('a later call is not cleared by an earlier one', () => {
    markStepDirection('next')
    vi.advanceTimersByTime(400)
    markStepDirection('prev')
    vi.advanceTimersByTime(400)
    expect(document.documentElement.dataset.stepDir).toBe('prev')
  })
})
