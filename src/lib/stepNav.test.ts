import { describe, expect, it } from 'vitest'
import {
  firstUnfinished,
  locateStep,
  overviewPath,
  parseStepParam,
  stepPath,
} from '@/lib/stepNav'
import { makeStep } from '@/test/fixtures'

describe('parseStepParam', () => {
  it('accepts plain positive whole numbers', () => {
    expect(parseStepParam('15')).toBe(15)
  })

  it.each([undefined, '0', '-1', 'abc', '15.5', '015', ''])(
    'rejects %s',
    (value) => {
      expect(parseStepParam(value)).toBeNull()
    },
  )
})

describe('paths', () => {
  it('builds overview and step paths from the slug', () => {
    expect(overviewPath('cat-kicker-toy')).toBe('/projects/cat-kicker-toy/instructions')
    expect(stepPath('cat-kicker-toy', 15)).toBe('/projects/cat-kicker-toy/instructions/15')
  })
})

describe('locateStep', () => {
  const steps = [makeStep(1), makeStep(2), makeStep(4)]

  it('returns null when the step number is not in the list', () => {
    expect(locateStep(steps, 3)).toBeNull()
  })

  it('has no prev on the first step and no next on the last', () => {
    expect(locateStep(steps, 1)?.prev).toBeNull()
    expect(locateStep(steps, 4)?.next).toBeNull()
  })

  it('uses list position, so a gap in numbers does not break navigation', () => {
    expect(locateStep(steps, 2)?.next?.step_number).toBe(4)
  })
})

describe('firstUnfinished', () => {
  const steps = [makeStep(1), makeStep(2), makeStep(3)]

  it('returns the lowest step not completed', () => {
    expect(firstUnfinished(steps, new Set([10, 30]))?.step_number).toBe(2)
  })

  it('returns null when everything is complete', () => {
    expect(firstUnfinished(steps, new Set([10, 20, 30]))).toBeNull()
  })
})
