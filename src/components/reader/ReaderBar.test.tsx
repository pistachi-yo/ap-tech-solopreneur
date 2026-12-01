import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ReaderBar } from '@/components/reader/ReaderBar'
import type { PatternSection, PatternStep } from '@/types/database'

const steps = [1, 2, 3].map(
  (n) => ({ id: n * 10, step_number: n, section_id: null, title: `Title ${n}` }) as PatternStep,
)

function setup(onExperiencedChange = vi.fn()) {
  render(
    <MemoryRouter>
      <ReaderBar
        slug="cat-kicker-toy"
        projectName="Cat Kicker Toy"
        percent={68}
        experienced={false}
        onExperiencedChange={onExperiencedChange}
        overviewHref="/projects/cat-kicker-toy/instructions"
        steps={steps}
        sections={[] as PatternSection[]}
        currentStepId={20}
        completedIds={new Set([10])}
      />
    </MemoryRouter>,
  )
  return onExperiencedChange
}

function stubWide(wide: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: wide,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

afterEach(() => vi.unstubAllGlobals())

describe('ReaderBar on a phone', () => {
  it('shows the way back, the project name and a menu button, with the rest folded away', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Back to project overview' })).toBeInTheDocument()
    expect(screen.getByText('Cat Kicker Toy')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Steps' })).not.toBeInTheDocument()
  })

  it('opens a menu with progress, the steps list and the toggle, and the button becomes a close button', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const close = screen.getByRole('button', { name: 'Close menu' })
    expect(close).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('progressbar', { name: 'Steps completed' })).toHaveAttribute(
      'aria-valuenow',
      '68',
    )
    expect(screen.getByText('68% complete')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Steps' })).toBeInTheDocument()
    expect(screen.getByText('2 of 3')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Beginner' })).toBeChecked()
    await userEvent.click(close)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('closes the menu with Escape and returns focus to the button', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus()
  })

  it('closes the menu when a step is chosen', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    await userEvent.click(screen.getByRole('link', { name: /Title 3/ }))
    expect(screen.queryByRole('heading', { name: 'Steps' })).not.toBeInTheDocument()
  })

  it('changes mode from the menu', async () => {
    const onChange = setup()
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Experienced' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })
})

describe('ReaderBar from 768px up', () => {
  it('shows everything on one row with a Steps button, and no hamburger menu', () => {
    stubWide(true)
    setup()
    expect(screen.getByText('Cat Kicker Toy')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Open menu' })).not.toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Steps completed' })).toBeInTheDocument()
    expect(screen.getByText('68%')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Beginner' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Steps' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens the steps list in a popover and closes it with the button', async () => {
    stubWide(true)
    setup()
    const button = screen.getByRole('button', { name: 'Steps' })
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('dialog', { name: 'Steps' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Title 2/ })).toHaveAttribute('aria-current', 'step')
    await userEvent.click(button)
    expect(screen.queryByRole('dialog', { name: 'Steps' })).not.toBeInTheDocument()
  })

  it('closes the popover with Escape and returns focus to the button', async () => {
    stubWide(true)
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Steps' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Steps' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Steps' })).toHaveFocus()
  })

  it('closes the popover when the page behind it is clicked', async () => {
    stubWide(true)
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Steps' }))
    const scrim = document.querySelector('[aria-hidden="true"].fixed') as HTMLElement
    await userEvent.click(scrim)
    expect(screen.queryByRole('dialog', { name: 'Steps' })).not.toBeInTheDocument()
  })

  it('closes the popover when a step is chosen', async () => {
    stubWide(true)
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Steps' }))
    await userEvent.click(screen.getByRole('link', { name: /Title 3/ }))
    expect(screen.queryByRole('dialog', { name: 'Steps' })).not.toBeInTheDocument()
  })
})
