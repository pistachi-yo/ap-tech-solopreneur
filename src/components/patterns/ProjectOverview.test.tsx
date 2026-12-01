import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { ProjectOverview } from '@/components/patterns/ProjectOverview'

vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: null, signOut: async () => {} }),
}))

describe('ProjectOverview stage links', () => {
  it('links a stage to its first step in the reader', () => {
    render(
      <MemoryRouter>
        <ProjectOverview
          slug="cat-kicker-toy"
          sectionFirstStep={new Map([[7, 8]])}
          checklist={[]}
          skills={[]}
          sections={[{ id: 7, pattern_id: 1, position: 3, title: 'Prepare', summary: null }]}
          sectionProgress={new Map([[7, { done: 0, total: 6 }]])}
          checkedIds={new Set()}
          onToggleItem={async () => {}}
          experienced={false}
        />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: /Prepare/ })).toHaveAttribute(
      'href',
      '/projects/cat-kicker-toy/instructions/8',
    )
  })

  it('lists the stages before the checklist', () => {
    render(
      <MemoryRouter>
        <ProjectOverview
          slug="cat-kicker-toy"
          sectionFirstStep={new Map([[7, 8]])}
          checklist={[
            { id: 1, pattern_id: 1, kind: 'tool', name: 'Scissors', note: null, optional: false, position: 0, resource_id: null, resource: null },
          ]}
          skills={[]}
          sections={[{ id: 7, pattern_id: 1, position: 3, title: 'Prepare', summary: null }]}
          sectionProgress={new Map([[7, { done: 0, total: 6 }]])}
          checkedIds={new Set()}
          onToggleItem={async () => {}}
          experienced={false}
        />
      </MemoryRouter>,
    )
    const stages = screen.getByRole('heading', { name: 'Stages' })
    const needs = screen.getByRole('heading', { name: /What you’ll need/ })
    expect(stages.compareDocumentPosition(needs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
