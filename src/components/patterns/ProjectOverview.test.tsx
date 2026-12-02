import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ProjectOverview } from '@/components/patterns/ProjectOverview'
import type { ChecklistEntry, SkillEntry } from '@/hooks/usePatternSteps'

let signedIn = false
vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: signedIn ? { id: 'u1' } : null, signOut: async () => {} }),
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
  { id: 1, pattern_id: 1, kind: 'tool', name: 'Scissors', optional: false, position: 0, recommendations: null, tip_note_id: null, resource_id: null, resource: null, tip: null },
  { id: 2, pattern_id: 1, kind: 'material', name: 'Thread', optional: false, position: 1, recommendations: null, tip_note_id: null, resource_id: null, resource: null, tip: null },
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

function setup({
  experienced = false,
  items = checklist,
  skillList = skills,
  onToggle = async () => {},
  description = undefined as string | null | undefined,
} = {}) {
  return render(
    <MemoryRouter>
      <ProjectOverview
        checklist={items}
        skills={skillList}
        checkedIds={new Set([1])}
        onToggleItem={onToggle}
        experienced={experienced}
        description={description}
      />
    </MemoryRouter>,
  )
}

const withTips: ChecklistEntry[] = [
  {
    id: 3,
    pattern_id: 1,
    kind: 'material',
    name: 'Sewing machine needle',
    optional: false,
    position: 2,
    recommendations: 'Universal, size 90/14',
    tip_note_id: 9,
    resource_id: 7,
    resource: { slug: 'needles', title: 'Needles', summary: null },
    tip: {
      body: 'Change the needle after about eight hours of sewing.',
      stepNumber: 14,
      links: [{ slug: 'needles', title: 'Needles', summary: null, label: null, noteId: 9 }],
    },
  },
]

afterEach(() => {
  vi.unstubAllGlobals()
  signedIn = false
})

describe('ProjectOverview', () => {
  it('shows the short description under an About this project heading', () => {
    setup({ description: 'Two fabric rectangles sewn into a tube.' })
    expect(screen.getByRole('heading', { level: 2, name: 'About this project' })).toBeInTheDocument()
    expect(screen.getByText('Two fabric rectangles sewn into a tube.')).toBeInTheDocument()
  })

  it('leaves out the About section when the project has no description', () => {
    setup({ description: null })
    expect(screen.queryByRole('heading', { name: 'About this project' })).not.toBeInTheDocument()
    setup({ description: '' })
    expect(screen.queryByRole('heading', { name: 'About this project' })).not.toBeInTheDocument()
  })

  it('has no stages section', () => {
    setup()
    expect(screen.queryByRole('heading', { name: 'Stages' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Go to a stage' })).not.toBeInTheDocument()
  })

  it('counts the items that are ready when signed in', () => {
    signedIn = true
    setup()
    expect(screen.getByText('1 of 2 ready')).toBeInTheDocument()
  })

  it('counts the items ready when signed out, with no note about ticks', () => {
    stubWide(true)
    setup()
    expect(screen.getByText('1 of 2 ready')).toBeInTheDocument()
    expect(screen.queryByText(/Tap to tick things off/)).not.toBeInTheDocument()
    expect(screen.queryByText(/saved on this device/)).not.toBeInTheDocument()
  })

  it('lets a signed-out reader tick items without leaving the page', async () => {
    stubWide(true)
    const onToggle = vi.fn(async () => {})
    setup({ onToggle })
    await userEvent.click(screen.getByRole('checkbox', { name: 'Scissors' }))
    expect(onToggle).toHaveBeenCalledWith(1)
  })

  it('has no Tools or Materials guide links', () => {
    stubWide(true)
    setup()
    expect(screen.queryByRole('link', { name: 'Tools guide' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Materials guide' })).not.toBeInTheDocument()
  })

  it('opens What you’ll need on every screen', () => {
    stubWide(true)
    const wide = setup()
    expect(wide.container.querySelector('details')).toHaveAttribute('open')
    wide.unmount()

    stubWide(false)
    const phone = setup()
    expect(phone.container.querySelector('details')).toHaveAttribute('open')
  })

  it('opens Skills you’ll learn on every screen, with the count in its header', () => {
    stubWide(true)
    setup()
    const skillsCard = screen.getByRole('heading', { name: 'Skills you’ll learn' }).closest('details')
    expect(skillsCard).toHaveAttribute('open')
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

  it('shows a recommendation under the item, without a prefix', () => {
    setup({ items: withTips })
    expect(screen.getByText('Universal, size 90/14')).toBeInTheDocument()
    expect(screen.queryByText(/Recommended/)).not.toBeInTheDocument()
  })

  it('has no Tips link, for beginners or experienced readers', () => {
    setup({ items: withTips })
    expect(screen.queryByRole('button', { name: 'Tips' })).not.toBeInTheDocument()
    expect(screen.queryByText(/eight hours/)).not.toBeInTheDocument()
  })
})
