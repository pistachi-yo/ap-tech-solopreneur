import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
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

  it('shows the project name as the page title and a menu button', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    expect(await screen.findByRole('heading', { level: 1, name: 'Cat Kicker Toy' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  })

  it('shows the step number and title as the step heading', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const heading = await screen.findByRole('heading', { level: 2, name: /Step 15: Title 15/ })
    expect(heading).toHaveTextContent('Title 15')
  })

  it('jumps to a step chosen from the menu, and closes the menu', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await screen.findByRole('heading', { level: 2, name: /Title 15/ })
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    const dialog = screen.getByRole('dialog', { name: 'Reading options' })
    expect(within(dialog).getByRole('link', { name: /Title 15/ })).toHaveAttribute('aria-current', 'step')
    await userEvent.click(within(dialog).getByRole('link', { name: /Title 16/ }))
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/16')
    expect(screen.queryByRole('dialog', { name: 'Reading options' })).not.toBeInTheDocument()
  })

  it('puts the experience level above the text size in the menu', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: 'Menu' }))
    const experience = screen.getByRole('radiogroup', { name: 'Experience level' })
    const size = screen.getByRole('radiogroup', { name: 'Text size' })
    expect(experience.compareDocumentPosition(size) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Medium' })).toBeChecked()
  })

  it('keeps Mark complete in the footer, with Previous and Next beneath it', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const mark = await screen.findByRole('button', { name: 'Mark complete' })
    const prev = screen.getByRole('button', { name: /Back to step 14/ })
    const next = screen.getByRole('button', { name: /Next: step 16/ })
    expect(mark.closest('footer')).toContainElement(prev)
    expect(mark.closest('footer')).toContainElement(next)
    expect(mark.compareDocumentPosition(prev) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(mark.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('keeps the reader on the step when Mark complete is tapped', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: 'Mark complete' }))
    expect(toggle).toHaveBeenCalledWith(150)
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/15')
  })

  it('goes to the next step from Next, and never completes the step', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: /Next: step 16/ }))
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/16')
    expect(toggle).not.toHaveBeenCalled()
  })

  it('says completed in the title once the step is complete', async () => {
    progress.completed = [150]
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const heading = await screen.findByRole('heading', { level: 2 })
    expect(heading).toHaveTextContent(/Title 15\s*\(completed\)/)
  })

  it('shows no completed text while the step is not complete', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const heading = await screen.findByRole('heading', { level: 2 })
    expect(heading).not.toHaveTextContent('completed')
  })

  it('turns Mark complete into a pressed Completed toggle with Undo, in the same place', async () => {
    progress.completed = [150]
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const done = await screen.findByRole('button', { name: /Step 15 complete/ })
    expect(done).toHaveAttribute('aria-pressed', 'true')
    expect(done).toHaveTextContent('Completed')
    expect(done).toHaveTextContent('Undo')
    expect(screen.queryByRole('button', { name: 'Mark complete' })).not.toBeInTheDocument()
  })

  it('Undo marks the step incomplete and stays on the step', async () => {
    progress.completed = [150]
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: /Step 15 complete/ }))
    expect(toggle).toHaveBeenCalledWith(150)
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/15')
  })

  it('shows the neighbours as Step N over their title', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/15')
    const prev = await screen.findByRole('button', { name: /Back to step 14/ })
    const next = screen.getByRole('button', { name: /Next: step 16/ })
    expect(prev).toHaveTextContent('Step 14')
    expect(prev).toHaveTextContent('Title 14')
    expect(next).toHaveTextContent('Step 16')
    expect(next).toHaveTextContent('Title 16')
  })

  it('leaves the Previous slot empty on the first step', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/14')
    await screen.findByRole('button', { name: 'Mark complete' })
    expect(screen.queryByRole('button', { name: /Back to/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Next: step 15/ })).toBeInTheDocument()
  })

  it('makes Next lead to Finished on the last step, and keeps Previous', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/16')
    expect(await screen.findByRole('button', { name: /Back to step 15/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next: Finished' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/finished')
  })

  it('shows Finished as a splash: no header, no back link, one action', async () => {
    renderAt('/projects/cat-kicker-toy/instructions/finished')
    expect(await screen.findByRole('heading', { level: 1, name: /You made it/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View other projects' })).toHaveAttribute('href', '/projects')
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Back to overview' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Back to step/ })).not.toBeInTheDocument()
  })

  it('lets a signed-out reader mark a step complete without leaving the page', async () => {
    auth.user = null
    renderAt('/projects/cat-kicker-toy/instructions/15')
    await userEvent.click(await screen.findByRole('button', { name: 'Mark complete' }))
    expect(toggle).toHaveBeenCalledWith(150)
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/cat-kicker-toy/instructions/15')
  })
})
