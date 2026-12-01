import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import StepReader from '@/pages/StepReader'
import { setTables } from '@/test/supabaseMock'

const auth = vi.hoisted(() => ({ user: null as null | { id: string } }))
const toggle = vi.hoisted(() => vi.fn())

vi.mock('@/lib/supabaseClient', async () => ({
  supabase: (await import('@/test/supabaseMock')).supabaseMock,
}))
vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: auth.user, signOut: async () => {} }),
}))
vi.mock('@/hooks/useStepProgress', () => ({
  useStepProgress: () => ({ completedIds: new Set<number>(), toggle, error: null }),
}))

function step(n: number) {
  return {
    id: n * 10,
    pattern_id: 1,
    section_id: null,
    step_number: n,
    title: `Title ${n}`,
    description: `Do thing ${n}.`,
    image_url: null,
    image_credit: null,
    why: null,
  }
}

function Where() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  return <p data-testid="where">{`${location.pathname}|${from ?? ''}`}</p>
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/projects/:slug/instructions/:step" element={<><StepReader /><Where /></>} />
        <Route path="/projects/:slug/instructions" element={<Where />} />
        <Route path="/sign-in" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('StepReader', () => {
  beforeEach(() => {
    auth.user = { id: 'u1' }
    toggle.mockReset()
    setTables({
      patterns: [{ id: 1, slug: 'cat-kicker-toy', pattern_name: 'Cat Kicker Toy', coming_soon: false }],
      pattern_instructions: [step(14), step(15), step(16)],
      pattern_sections: [],
      pattern_checklist_items: [],
      pattern_skills: [],
      resources: [],
      step_resources: [],
      step_notes: [],
    })
  })

  it.each(['999', '0', 'abc'])('shows not-found for step param %s', async (param) => {
    renderAt(`/projects/cat-kicker-toy/instructions/${param}`)
    expect(await screen.findByText('We couldn’t find that step')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to overview' })).toHaveAttribute(
      'href',
      '/projects/cat-kicker-toy/instructions',
    )
  })

  it('works for a project with no stages and omits the stage name', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    expect(await screen.findByText('Step 2 of 3')).toBeInTheDocument()
  })

  it('keeps the reader on the step when Mark complete is tapped', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: 'Mark complete' }))
    expect(toggle).toHaveBeenCalledWith(150)
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/15')
  })

  it('goes to the next step from the next snippet', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: /Next: step 16/ }))
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/16')
  })

  it('disables Back on the first step', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/14')
    expect(await screen.findByRole('button', { name: /first step/ })).toBeDisabled()
  })

  it('replaces Next with a link to the overview on the last step', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/16')
    expect(await screen.findByRole('link', { name: 'Back to overview' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Next:/ })).not.toBeInTheDocument()
  })

  it('sends a signed-out reader to sign-in and remembers this step', async () => {
    auth.user = null
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: 'Mark complete' }))
    expect(screen.getByTestId('where')).toHaveTextContent(
      '/sign-in|/projects/cat-kicker-toy/instructions/15',
    )
  })
})
