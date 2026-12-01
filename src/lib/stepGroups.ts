import type { PatternSection, PatternStep } from '@/types/database'

export interface StepGroup {
  key: string
  sectionId: number | null
  title: string | null
  steps: PatternStep[]
}

// Consecutive steps in the same stage share a group; steps with no stage sit in
// a group with no heading.
export function groupSteps(steps: PatternStep[], sections: PatternSection[]): StepGroup[] {
  const titles = new Map(sections.map((section) => [section.id, section.title]))
  const groups: StepGroup[] = []
  for (const step of steps) {
    const last = groups[groups.length - 1]
    if (last && last.sectionId === step.section_id) {
      last.steps.push(step)
    } else {
      groups.push({
        key: `${step.section_id ?? 'none'}-${step.id}`,
        sectionId: step.section_id,
        title: step.section_id === null ? null : (titles.get(step.section_id) ?? null),
        steps: [step],
      })
    }
  }
  return groups
}
