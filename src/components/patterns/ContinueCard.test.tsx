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
  it('names the step and links to it with a short button', () => {
    setup()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Step 16: Turn right side out' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      '/projects/cat-kicker-toy/instructions/16',
    )
  })

  it('has no label above the heading and no "Step n of m" line', () => {
    setup()
    expect(screen.queryByText('Continue where you left off')).not.toBeInTheDocument()
    expect(screen.queryByText(/of 29/)).not.toBeInTheDocument()
  })

  it('offers Start before any step is done', () => {
    setup({ mode: 'start' })
    expect(screen.getByRole('link', { name: 'Start' })).toBeInTheDocument()
  })

  it('asks a signed-out reader to sign in to save progress', () => {
    setup({ mode: 'start', signedIn: false })
    expect(screen.getByText('Sign in to save your progress.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in')
  })

  it('does not ask a signed-in reader to sign in', () => {
    setup({ mode: 'start' })
    expect(screen.queryByText('Sign in to save your progress.')).not.toBeInTheDocument()
  })

  it('when every step is done, says so and has only a Start over link, no button', () => {
    setup({ mode: 'again', projectName: 'Cat Kicker Toy', onRestart: async () => true })
    expect(
      screen.getByRole('heading', { level: 2, name: 'You finished Cat Kicker Toy' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /continue|start$|read again/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start over' })).toBeInTheDocument()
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

  it('has no Start over link when nothing is done', () => {
    setup({ mode: 'start' })
    expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument()
  })

  it('puts the Start over link below the main button', () => {
    setup({ onRestart: async () => true })
    const main = screen.getByRole('link', { name: 'Continue' })
    const restart = screen.getByRole('button', { name: 'Start over' })
    expect(main.compareDocumentPosition(restart) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('asks before clearing, and does nothing if you cancel', async () => {
    const onRestart = vi.fn(async () => true)
    setup({ onRestart, stepCount: 22 })
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(
      screen.getByText('Start over? This clears progress on all 22 steps and can’t be undone.'),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onRestart).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Start over' })).toHaveFocus()
  })

  it('clears the progress once confirmed', async () => {
    const onRestart = vi.fn(async () => true)
    setup({ onRestart })
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(onRestart).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('status')).toHaveTextContent('Progress cleared.')
  })

  it('says so, and keeps the question open, when clearing fails', async () => {
    setup({ onRestart: async () => false })
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t clear your progress')
    expect(screen.getByRole('button', { name: 'Start over' })).toBeEnabled()
  })
})
