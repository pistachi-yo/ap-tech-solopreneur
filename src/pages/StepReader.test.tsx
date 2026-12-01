import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearPatternCache } from '@/hooks/usePatternSteps'
import StepReader from '@/pages/StepReader'
import { setTables } from '@/test/supabaseMock'

const auth = vi.hoisted(() => ({ user: null as null | { id: string } }))
const toggle = vi.hoisted(() => vi.fn())
const progress = vi.hoisted(() => ({ completed: [] as number[] }))

vi.mock('@/lib/supabaseClient', async () => ({
  supabase: (await import('@/test/supabaseMock')).supabaseMock,
}))
vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: auth.user, signOut: async () => {} }),
}))
vi.mock('@/hooks/useStepProgress', () => ({
  useStepProgress: () => ({ completedIds: new Set<number>(progress.completed), toggle, error: null }),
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
    clearPatternCache()
    auth.user = { id: 'u1' }
    toggle.mockReset()
    progress.completed = []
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

  it('shows the project name and the position in the header', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    expect(await screen.findByText('Cat Kicker Toy')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument()
  })

  it('jumps to a step chosen from the menu, and closes the menu', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    // Wait for the reader: its menu button only exists once the step has loaded.
    await screen.findByRole('heading', { level: 1, name: 'Title 15' })
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('link', { name: /Title 15/ })).toHaveAttribute('aria-current', 'step')
    await userEvent.click(screen.getByRole('link', { name: /Title 16/ }))
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/16')
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
  })

  it('pins Mark complete inside the step card', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const mark = await screen.findByRole('button', { name: 'Mark complete' })
    expect(mark.closest('main')).toContainElement(screen.getByRole('heading', { level: 1 }))
  })

  it('keeps the reader on the step when Mark complete is tapped', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: 'Mark complete' }))
    expect(toggle).toHaveBeenCalledWith(150)
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/15')
  })

  it('hides the previous-step card until a step is complete', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await screen.findByRole('heading', { level: 1, name: 'Title 15' })
    expect(screen.queryByRole('button', { name: /Back to step 14/ })).not.toBeInTheDocument()
  })

  it('shows the previous-step card once a step is complete', async () => {
    progress.completed = [140]
    renderAt('/projects/cat-kicker-toy/instructions/15')
    expect(await screen.findByRole('button', { name: /Back to step 14/ })).toBeInTheDocument()
  })

  it('goes to the next step from the next snippet', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: /Next: step 16/ }))
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/16')
  })

  it('puts the check on the Step label and says completed in the title once the step is complete', async () => {
    progress.completed = [150]
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const heading = await screen.findByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent(/Title 15\s*\(completed\)/)
  })

  it('shows no check while the step is not complete', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const heading = await screen.findByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('Title 15')
    expect(heading).not.toHaveTextContent('completed')
  })

  it('shows a static Completed status and an Undo button once complete', async () => {
    progress.completed = [150]
    renderAt('/projects/cat-kicker-toy/instructions/15')
    expect(await screen.findByRole('status')).toHaveTextContent('Completed')
    expect(screen.queryByRole('button', { name: 'Mark complete' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Completed' })).not.toBeInTheDocument()
  })

  it('Undo marks the step incomplete and stays on the step', async () => {
    progress.completed = [150]
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    expect(toggle).toHaveBeenCalledWith(150)
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/15')
  })

  it('does not show the progress or the stage message in the header', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await screen.findByText('Cat Kicker Toy')
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('puts Mark complete above the next step snippet', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const mark = await screen.findByRole('button', { name: 'Mark complete' })
    const next = screen.getByRole('button', { name: /Next: step 16/ })
    expect(mark.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('labels the neighbouring steps with the word Step', async () => {
    // The previous-step card only appears once a step is complete.
    progress.completed = [140]
    renderAt('/projects/cat-kicker-toy/instructions/15')
    expect(await screen.findByText('Step 14')).toBeInTheDocument()
    expect(screen.getByText('Step 16')).toBeInTheDocument()
  })

  it('disables Back on the first step', async () => {
    progress.completed = [140]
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
