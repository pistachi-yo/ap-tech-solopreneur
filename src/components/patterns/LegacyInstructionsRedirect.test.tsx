import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation, useParams } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LegacyInstructionsRedirect } from '@/components/patterns/LegacyInstructionsRedirect'
import { setTables } from '@/test/supabaseMock'

vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: null, signOut: async () => {} }),
}))
vi.mock('@/lib/supabaseClient', async () => ({
  supabase: (await import('@/test/supabaseMock')).supabaseMock,
}))

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

// One route, like the real app: the old numeric URL and the new name URL share
// the same shape, so the element decides which one it is.
function Page() {
  const { id } = useParams()
  return id === '1' ? <LegacyInstructionsRedirect id={1} /> : <Where />
}

function renderAt(entry: string) {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/projects/:id/instructions" element={<Page />} />
        <Route path="/projects/:id/instructions/:step" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('LegacyInstructionsRedirect', () => {
  beforeEach(() => {
    setTables({
      patterns: [{ id: 1, slug: 'cat-kicker-toy' }],
      pattern_instructions: [{ id: 42, pattern_id: 1, step_number: 15 }],
    })
  })

  it('sends a #step-<id> link to that step in the reader', async () => {
    renderAt('/projects/1/instructions#step-42')
    expect(await screen.findByTestId('where')).toHaveTextContent(
      '/projects/cat-kicker-toy/instructions/15',
    )
  })

  it('sends a plain link to the overview', async () => {
    renderAt('/projects/1/instructions')
    expect(await screen.findByTestId('where')).toHaveTextContent(
      '/projects/cat-kicker-toy/instructions',
    )
  })

  it('shows not-found for an unknown project id', async () => {
    setTables({ patterns: [], pattern_instructions: [] })
    renderAt('/projects/1/instructions')
    expect(
      await screen.findByText('We couldn’t find that project'),
    ).toBeInTheDocument()
  })
})
