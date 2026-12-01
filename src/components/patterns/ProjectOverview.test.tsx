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
  { id: 1, pattern_id: 1, kind: 'tool', name: 'Scissors', note: null, optional: false, position: 0, recommendations: null, tip_note_id: null, resource_id: null, resource: null, tip: null },
  { id: 2, pattern_id: 1, kind: 'material', name: 'Thread', note: null, optional: false, position: 1, recommendations: null, tip_note_id: null, resource_id: null, resource: null, tip: null },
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
  { id: 2, pattern_id: 1, label: 'Ladder stitch', position: 1, recommendations: null, tip_note_id: null, resource_id: null, resource: null, tip: null },
]

function setup({ experienced = false, items = checklist, skillList = skills } = {}) {
  return render(
    <MemoryRouter>
      <ProjectOverview
        slug="cat-kicker-toy"
        checklist={items}
        skills={skillList}
        checkedIds={new Set([1])}
        onToggleItem={async () => {}}
        experienced={experienced}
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
    note: null,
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

  it('counts the items, and says ticks need an account, when signed out', () => {
    stubWide(true)
    setup()
    expect(screen.getByText('2 items')).toBeInTheDocument()
    expect(screen.getByText('Tap to tick things off. Sign in to keep your ticks.')).toBeInTheDocument()
  })

  it('names the two guides', () => {
    stubWide(true)
    setup()
    expect(screen.getByRole('link', { name: 'Tools guide' })).toHaveAttribute('href', '/resources/sewing-tools-guide')
    expect(screen.getByRole('link', { name: 'Materials guide' })).toHaveAttribute('href', '/resources/materials-guide')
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

  it('keeps Skills you’ll learn closed on every screen, with the count in its header', () => {
    stubWide(true)
    setup()
    const skillsCard = screen.getByRole('heading', { name: 'Skills you’ll learn' }).closest('details')
    expect(skillsCard).not.toHaveAttribute('open')
    expect(screen.getByText('2 skills · tap one for a short guide')).toBeInTheDocument()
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
    expect(screen.getByText('1 skill · tap it for a short guide')).toBeInTheDocument()
  })

  it('shows a recommendation under the item, without a prefix', () => {
    setup({ items: withTips })
    expect(screen.getByText('Universal, size 90/14')).toBeInTheDocument()
    expect(screen.queryByText(/Recommended/)).not.toBeInTheDocument()
  })

  it('keeps the tip from the step behind a Tips link for beginners, with links to its resource and step', async () => {
    setup({ items: withTips })
    expect(screen.queryByText(/eight hours/)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tips' }))
    expect(screen.getByText(/eight hours/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Needles' })).toHaveAttribute('href', '/resources/needles')
    expect(screen.getByRole('link', { name: 'Step 14' })).toHaveAttribute(
      'href',
      '/projects/cat-kicker-toy/instructions/14',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Hide tips' }))
    expect(screen.queryByText(/eight hours/)).not.toBeInTheDocument()
  })

  it('hides tips for experienced readers but keeps the recommendation', () => {
    setup({ items: withTips, experienced: true })
    expect(screen.queryByRole('button', { name: 'Tips' })).not.toBeInTheDocument()
    expect(screen.getByText('Universal, size 90/14')).toBeInTheDocument()
  })
})
