import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { StepsList } from '@/components/reader/StepsList'
import { groupSteps } from '@/lib/stepGroups'
import type { PatternSection, PatternStep } from '@/types/database'

function step(n: number, sectionId: number | null, title: string | null = `Title ${n}`) {
  return { id: n * 10, step_number: n, section_id: sectionId, title } as PatternStep
}

const sections = [
  { id: 1, title: 'Cut', position: 1 },
  { id: 2, title: 'Sew', position: 2 },
] as PatternSection[]

const steps = [step(1, 1), step(2, 1), step(3, 2), step(4, 2), step(5, null, null)]

function setup(onNavigate = vi.fn(), completed: number[] = [10, 20]) {
  render(
    <MemoryRouter>
      <StepsList
        slug="cat-kicker-toy"
        steps={steps}
        sections={sections}
        currentId={30}
        completedIds={new Set(completed)}
        onNavigate={onNavigate}
      />
    </MemoryRouter>,
  )
  return onNavigate
}

describe('groupSteps', () => {
  it('groups consecutive steps by stage and leaves steps with no stage ungrouped', () => {
    const groups = groupSteps(steps, sections)
    expect(groups.map((g) => [g.title, g.steps.length])).toEqual([
      ['Cut', 2],
      ['Sew', 2],
      [null, 1],
    ])
  })
})

describe('StepsList', () => {
  it('owns its title and the position', () => {
    setup()
    expect(screen.getByRole('heading', { name: 'All steps' })).toBeInTheDocument()
    expect(screen.getByText('3 of 5')).toBeInTheDocument()
  })

  it('shows how many steps are done in each stage', () => {
    setup()
    expect(screen.getByRole('heading', { name: /Cut/ })).toHaveTextContent('2 of 2 done')
    expect(screen.getByRole('heading', { name: /Sew/ })).toHaveTextContent('0 of 2 done')
  })

  it('marks only the current step with aria-current, and has no "Now" label', () => {
    setup()
    const rows = screen.getAllByRole('link')
    expect(rows.filter((row) => row.getAttribute('aria-current') === 'step')).toHaveLength(1)
    expect(screen.getByRole('link', { name: /Title 3/ })).toHaveAttribute('aria-current', 'step')
    expect(screen.queryByText('Now')).not.toBeInTheDocument()
  })

  it('says which steps are completed to screen readers', () => {
    setup()
    expect(screen.getByRole('link', { name: /Title 1/ })).toHaveTextContent('(completed)')
    expect(screen.getByRole('link', { name: /Title 4/ })).not.toHaveTextContent('completed')
  })

  it('falls back to "Step N" when a step has no title', () => {
    setup()
    expect(within(screen.getByRole('link', { name: /Step 5/ })).getByText('Step 5')).toBeInTheDocument()
  })

  it('links each row to its step and calls onNavigate when one is chosen', async () => {
    const onNavigate = setup()
    const row = screen.getByRole('link', { name: /Title 4/ })
    expect(row).toHaveAttribute('href', '/projects/cat-kicker-toy/instructions/4')
    await userEvent.click(row)
    expect(onNavigate).toHaveBeenCalledTimes(1)
  })

  it('ends with a Finished row that is not a numbered step', () => {
    setup()
    const rows = screen.getAllByRole('link')
    const last = rows[rows.length - 1]
    expect(last).toHaveTextContent('Finished')
    expect(last).toHaveAttribute('href', '/projects/cat-kicker-toy/instructions/finished')
  })

  it('starts with the current step focused', () => {
    setup()
    expect(screen.getByRole('link', { name: /Title 3/ })).toHaveFocus()
  })
})
