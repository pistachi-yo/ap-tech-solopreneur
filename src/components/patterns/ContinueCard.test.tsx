import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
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

  it('has no restart link when nothing is done', () => {
    setup({ mode: 'start' })
    expect(screen.queryByRole('button', { name: 'Restart project' })).not.toBeInTheDocument()
  })

  it('puts the restart link below the main button', () => {
    setup({ onRestart: async () => true })
    const main = screen.getByRole('link', { name: 'Continue project' })
    const restart = screen.getByRole('button', { name: 'Restart project' })
    expect(main.compareDocumentPosition(restart) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('asks before clearing, and does nothing if you cancel', async () => {
    const onRestart = vi.fn(async () => true)
    setup({ onRestart })
    await userEvent.click(screen.getByRole('button', { name: 'Restart project' }))
    expect(screen.getByText('Clear your progress on every step?')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onRestart).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Restart project' })).toHaveFocus()
  })

  it('clears the progress once confirmed', async () => {
    const onRestart = vi.fn(async () => true)
    setup({ onRestart })
    await userEvent.click(screen.getByRole('button', { name: 'Restart project' }))
    await userEvent.click(screen.getByRole('button', { name: 'Clear progress' }))
    expect(onRestart).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('status')).toHaveTextContent('Progress cleared.')
  })

  it('says so, and keeps the question open, when clearing fails', async () => {
    setup({ onRestart: async () => false })
    await userEvent.click(screen.getByRole('button', { name: 'Restart project' }))
    await userEvent.click(screen.getByRole('button', { name: 'Clear progress' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not clear your progress')
    expect(screen.getByRole('button', { name: 'Clear progress' })).toBeEnabled()
  })
})
