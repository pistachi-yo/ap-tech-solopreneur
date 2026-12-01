import type { PatternStep } from '@/types/database'

export function makeStep(
  stepNumber: number,
  overrides: Partial<PatternStep> = {},
): PatternStep {
  return {
    created_at: '2026-01-01T00:00:00Z',
    description: `Description of step ${stepNumber}.`,
    id: stepNumber * 10,
    image_credit: null,
    image_alt: null,
    image_url: null,
    pattern_id: 1,
    section_id: null,
    step_number: stepNumber,
    title: `Step title ${stepNumber}`,
    why: null,
    ...overrides,
  }
}
