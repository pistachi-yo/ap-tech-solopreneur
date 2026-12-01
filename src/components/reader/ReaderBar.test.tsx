import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ReaderBar } from '@/components/reader/ReaderBar'

function setup(onExperiencedChange = vi.fn()) {
  render(
    <MemoryRouter>
      <ReaderBar
        position={15}
        total={22}
        projectName="Cat Kicker Toy"
        percent={68}
        experienced={false}
        onExperiencedChange={onExperiencedChange}
        overviewHref="/projects/cat-kicker-toy/instructions"
      />
    </MemoryRouter>,
  )
  return onExperiencedChange
}

function stubWide(wide: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) => ({
      matches: wide,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('ReaderBar on a phone', () => {
  it('shows the way back, the project name and a "15 of 22" button, with the rest folded', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Back to project overview' })).toBeInTheDocument()
    expect(screen.getByText('Cat Kicker Toy')).toBeInTheDocument()
    const button = screen.getByRole('button', { name: '15 of 22' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  })

  it('opens a panel with progress above the toggle, and closes it again', async () => {
    setup()
    const button = screen.getByRole('button', { name: '15 of 22' })
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('progressbar', { name: 'Steps completed' })).toHaveAttribute(
      'aria-valuenow',
      '68',
    )
    expect(screen.getByText('68% complete')).toBeInTheDocument()
    await userEvent.click(button)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('closes the panel with Escape and returns focus to the button', async () => {
    setup()
    const button = screen.getByRole('button', { name: '15 of 22' })
    await userEvent.click(button)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
  })

  it('changes mode from the panel', async () => {
    const onChange = setup()
    await userEvent.click(screen.getByRole('button', { name: '15 of 22' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Experienced' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })
})

describe('ReaderBar from 768px up', () => {
  it('is always open on one row, with no button to fold it', () => {
    stubWide(true)
    setup()
    expect(screen.getByText('Cat Kicker Toy')).toBeInTheDocument()
    expect(screen.getByText('15 of 22')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '15 of 22' })).not.toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Steps completed' })).toBeInTheDocument()
    expect(screen.getByText('68%')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Beginner' })).toBeChecked()
  })
})
