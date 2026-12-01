import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ProjectOverview } from '@/components/patterns/ProjectOverview'
import type { ChecklistEntry, SkillEntry } from '@/hooks/usePatternSteps'

vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: null, signOut: async () => {} }),
}))

function stubWide(wide: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: wide,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

const checklist: ChecklistEntry[] = [
  { id: 1, pattern_id: 1, kind: 'tool', name: 'Scissors', note: null, optional: false, position: 0, resource_id: null, resource: null },
  { id: 2, pattern_id: 1, kind: 'material', name: 'Thread', note: null, optional: false, position: 1, resource_id: null, resource: null },
]
const skills: SkillEntry[] = [
  {
    id: 1,
    pattern_id: 1,
    label: 'Pinning',
    position: 0,
    resource_id: 5,
    resource: { slug: 'pinning', title: 'Pinning', summary: null },
  },
  { id: 2, pattern_id: 1, label: 'Ladder stitch', position: 1, resource_id: null, resource: null },
]

function setup({ experienced = false, items = checklist, skillList = skills } = {}) {
  return render(
    <MemoryRouter>
      <ProjectOverview
        checklist={items}
        skills={skillList}
        checkedIds={new Set([1])}
        onToggleItem={async () => {}}
        experienced={experienced}
      />
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ProjectOverview', () => {
  it('has no stages section', () => {
    setup()
    expect(screen.queryByRole('heading', { name: 'Stages' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Go to a stage' })).not.toBeInTheDocument()
  })

  it('counts the items that are ready', () => {
    setup()
    expect(screen.getByText('1 of 2 ready')).toBeInTheDocument()
  })

  it('opens What you’ll need on a wide screen and closes it on a phone', () => {
    stubWide(true)
    const wide = setup()
    expect(wide.container.querySelector('details')).toHaveAttribute('open')
    wide.unmount()

    stubWide(false)
    const phone = setup()
    expect(phone.container.querySelector('details')).not.toHaveAttribute('open')
  })

  it('keeps Skills you’ll learn closed on every screen, with the count in its header', () => {
    stubWide(true)
    setup()
    const skillsCard = screen.getByRole('heading', { name: 'Skills you’ll learn' }).closest('details')
    expect(skillsCard).not.toHaveAttribute('open')
    expect(screen.getByText('2 skills')).toBeInTheDocument()
  })

  it('links a skill to its page and leaves a skill without one as plain text', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Pinning', hidden: true })).toHaveAttribute('href', '/resources/pinning')
    expect(screen.queryByRole('link', { name: 'Ladder stitch', hidden: true })).not.toBeInTheDocument()
    expect(screen.getByText('Ladder stitch')).toBeInTheDocument()
  })

  it('hides the skills in experienced mode', () => {
    setup({ experienced: true })
    expect(screen.queryByRole('heading', { name: 'Skills you’ll learn' })).not.toBeInTheDocument()
  })

  it('says "1 skill" for a single skill', () => {
    setup({ skillList: [skills[0]] })
    expect(screen.getByText('1 skill')).toBeInTheDocument()
  })
})
