import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PatternListing } from '@/hooks/usePatterns'
import Patterns from '@/pages/Patterns'

const { usePatternsMock, prefetchMock } = vi.hoisted(() => ({
  usePatternsMock: vi.fn(),
  prefetchMock: vi.fn(),
}))

vi.mock('@/hooks/usePatterns', () => ({ usePatterns: usePatternsMock }))
vi.mock('@/hooks/usePatternSteps', () => ({ prefetchPatternSteps: prefetchMock }))
vi.mock('@/hooks/useBookmarks', () => ({
  useBookmarks: () => ({ bookmarkedIds: new Set<number>(), toggle: vi.fn(), error: null }),
}))

function listing(id: number, name: string, level: string, extra: Partial<PatternListing> = {}) {
  return {
    id,
    slug: name.toLowerCase().replace(/ /g, '-'),
    pattern_name: name,
    skill_level: level,
    coming_soon: false,
    image_url: null,
    pattern_description: `About ${name}.`,
    stepCount: 8,
    stageCount: 0,
    ...extra,
  } as PatternListing
}

function setup(patterns: PatternListing[], state: { loading?: boolean; error?: string | null } = {}) {
  usePatternsMock.mockReturnValue({
    patterns,
    loading: state.loading ?? false,
    error: state.error ?? null,
    reload: vi.fn(),
  })
  render(
    <MemoryRouter>
      <Patterns />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  prefetchMock.mockClear()
  document.title = 'Unpicked'
})

describe('Projects page', () => {
  it('has a title of its own', () => {
    setup([listing(1, 'Scrunchie', 'Beginner')])
    expect(document.title).toBe('Projects · Unpicked')
  })

  it('lists the projects as a list the reader can count', () => {
    setup([listing(1, 'Scrunchie', 'Beginner'), listing(2, 'Cat Kicker Toy', 'Beginner')])
    expect(screen.getByRole('list')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('says how many projects are shown, and what is happening while they load', () => {
    setup([listing(1, 'Scrunchie', 'Beginner'), listing(2, 'Cat Kicker Toy', 'Beginner')])
    expect(screen.getByRole('status')).toHaveTextContent('2 projects')
  })

  it('says it is loading', () => {
    setup([], { loading: true })
    expect(screen.getByRole('status')).toHaveTextContent('Loading projects')
  })

  it('does not show a skill level control until there is a level to choose', () => {
    setup([listing(1, 'Scrunchie', 'Beginner'), listing(2, 'Cat Kicker Toy', 'Beginner')])
    expect(screen.queryByLabelText('Skill level')).not.toBeInTheDocument()
  })

  it('filters by skill level and says what is shown', async () => {
    setup([listing(1, 'Scrunchie', 'Beginner'), listing(2, 'Tote bag', 'Intermediate')])
    await userEvent.selectOptions(screen.getByLabelText('Skill level'), 'Intermediate')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('1 project for Intermediate')
  })

  it('loads a project only when the reader shows interest, not for every project on arrival', async () => {
    setup([listing(1, 'Scrunchie', 'Beginner'), listing(2, 'Cat Kicker Toy', 'Beginner')])
    expect(prefetchMock).not.toHaveBeenCalled()
    await userEvent.hover(screen.getByRole('heading', { level: 2, name: 'Scrunchie' }))
    expect(prefetchMock).toHaveBeenCalledWith('scrunchie')
  })
})
