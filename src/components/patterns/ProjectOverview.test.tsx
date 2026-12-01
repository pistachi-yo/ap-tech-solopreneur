import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ProjectOverview } from '@/components/patterns/ProjectOverview'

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
})
