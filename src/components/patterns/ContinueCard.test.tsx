import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ContinueCard } from '@/components/patterns/ContinueCard'
import type { PatternStep } from '@/types/database'

const step = { id: 160, step_number: 16, title: 'Turn right side out' } as PatternStep

function setup(props: Partial<ComponentProps<typeof ContinueCard>> = {}) {
  return render(
    <MemoryRouter>
      <ContinueCard slug="cat-kicker-toy" step={step} mode="continue" {...props} />
    </MemoryRouter>,
  )
}

describe('ContinueCard', () => {
  it('puts the step number and title on one line and links to that step', () => {
    setup()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Step 16: Turn right side out' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Continue where you left off')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue project' })).toHaveAttribute(
      'href',
      '/projects/cat-kicker-toy/instructions/16',
    )
  })

  it('has no "Step n of m" line', () => {
    setup()
    expect(screen.queryByText(/of 29/)).not.toBeInTheDocument()
  })

  it('offers Start project before any step is done', () => {
    setup({ mode: 'start' })
    expect(screen.getByRole('link', { name: 'Start project' })).toBeInTheDocument()
  })

  it('offers Start again once every step is done', () => {
    setup({ mode: 'again' })
    expect(screen.getByRole('link', { name: 'Start again' })).toBeInTheDocument()
  })

  it('shows just the step number when the step has no title', () => {
    setup({ step: { id: 1, step_number: 3, title: null } as PatternStep })
    expect(screen.getByRole('heading', { level: 2, name: 'Step 3' })).toBeInTheDocument()
  })

  it('says the steps are coming soon when there are none', () => {
    setup({ step: null })
    expect(screen.getByText('The steps for this project are coming soon.')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
