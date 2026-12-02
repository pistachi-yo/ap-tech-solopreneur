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

  it('has no "Continue where you left off" line', () => {
    setup()
    expect(screen.queryByText('Continue where you left off')).not.toBeInTheDocument()
  })

  it('offers Start before any step is done', () => {
    setup({ mode: 'start' })
    expect(screen.getByRole('link', { name: 'Start project' })).toBeInTheDocument()
  })

  it('tells a signed-out reader where progress is saved, under the band, with an inline Sign in link', () => {
    setup({ mode: 'start', signedIn: false })
    const note = screen.getByText(/Your progress is saved on this device\./)
    expect(note).toHaveTextContent(
      'Your progress is saved on this device. Sign in to keep it on every device.',
    )
    expect(screen.getByRole('region', { name: 'Continue' })).not.toContainElement(note)
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in')
  })

  it('puts nothing between Continue and Start over for a signed-out reader', () => {
    setup({ mode: 'continue', signedIn: false, onRestart: async () => true })
    const band = screen.getByRole('region', { name: 'Continue' })
    expect(band).toContainElement(screen.getByRole('link', { name: 'Continue' }))
    expect(band).toContainElement(screen.getByRole('button', { name: 'Start over' }))
    expect(band).not.toHaveTextContent(/saved on this device/)
  })

  it('shows the same note under the green finished band for a signed-out reader', () => {
    setup({ mode: 'again', signedIn: false, onRestart: async () => true })
    expect(screen.getByText(/Your progress is saved on this device\./)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in')
  })

  it('does not ask a signed-in reader to sign in', () => {
    setup({ mode: 'start' })
    expect(screen.queryByText(/saved on this device/)).not.toBeInTheDocument()
  })

  it('when every step is done, congratulates and offers only Start over', () => {
    setup({ mode: 'again', onRestart: async () => true })
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Congratulations, you finished this project.',
      }),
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

  it('has no Start over button when nothing is done', () => {
    setup({ mode: 'start' })
    expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument()
  })

  it('puts the Start over button below the main button', () => {
    setup({ onRestart: async () => true })
    const main = screen.getByRole('link', { name: 'Continue' })
    const restart = screen.getByRole('button', { name: 'Start over' })
    expect(main.compareDocumentPosition(restart) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('clears the progress straight away', async () => {
    const onRestart = vi.fn(async () => true)
    setup({ onRestart })
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(onRestart).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('status')).toHaveTextContent('Progress cleared.')
  })

  it('says so, and stays ready to try again, when clearing fails', async () => {
    setup({ onRestart: async () => false })
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t clear your progress')
    expect(screen.getByRole('button', { name: 'Start over' })).toBeEnabled()
  })
})
