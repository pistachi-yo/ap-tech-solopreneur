import type { PatternStep } from '@/types/database'

export function overviewPath(slug: string): string {
  return `/projects/${slug}/instructions`
}

export function stepPath(slug: string, stepNumber: number): string {
  return `${overviewPath(slug)}/${stepNumber}`
}

export const FINISHED_SEGMENT = 'finished'

export function finishedPath(slug: string): string {
  return `${overviewPath(slug)}/${FINISHED_SEGMENT}`
}

// Only plain positive whole numbers are valid step numbers in a URL.
export function parseStepParam(param: string | undefined): number | null {
  if (!param || !/^[1-9]\d*$/.test(param)) return null
  return Number(param)
}

export interface LocatedStep {
  index: number
  prev: PatternStep | null
  next: PatternStep | null
}

// `steps` must be sorted by step_number. Neighbours come from list position,
// never from arithmetic on step numbers, so gaps cannot break navigation.
export function locateStep(
  steps: PatternStep[],
  stepNumber: number,
): LocatedStep | null {
  const index = steps.findIndex((step) => step.step_number === stepNumber)
  if (index === -1) return null
  return {
    index,
    prev: steps[index - 1] ?? null,
    next: steps[index + 1] ?? null,
  }
}

export function firstUnfinished(
  steps: PatternStep[],
  completedIds: Set<number>,
): PatternStep | null {
  return steps.find((step) => !completedIds.has(step.id)) ?? null
}
