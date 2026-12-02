import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ReaderBar } from '@/components/reader/ReaderBar'

function Harness({ withSheet = true }: { withSheet?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <MemoryRouter>
      <ReaderBar
        projectName="Cat Kicker Toy"
        percent={68}
        overviewHref="/projects/cat-kicker-toy/instructions"
        sheet={withSheet ? <p>Panel content</p> : null}
        sheetOpen={open}
        onSheetOpenChange={setOpen}
      />
    </MemoryRouter>
  )
}

describe('ReaderBar', () => {
  it('shows Back, the project name as the page title, a menu button and progress', () => {
    render(<Harness />)
    expect(screen.getByRole('link', { name: 'Back to overview' })).toHaveAttribute(
      'href',
      '/projects/cat-kicker-toy/instructions',
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Cat Kicker Toy' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '68')
    expect(screen.getByText('68%')).toBeInTheDocument()
  })

  it('does not write a step count or "steps" next to the menu button', () => {
    render(<Harness />)
    expect(screen.queryByText(/of \d+/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveTextContent('')
  })

  it('opens the Reading options sheet from the menu button and closes it with Close', async () => {
    render(<Harness />)
    expect(screen.queryByRole('dialog', { name: 'Reading options' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(screen.getByRole('dialog', { name: 'Reading options' })).toHaveTextContent('Panel content')
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog', { name: 'Reading options' })).not.toBeInTheDocument()
  })

  it('has no menu button when the options live in the rail', () => {
    render(<Harness withSheet={false} />)
    expect(screen.queryByRole('button', { name: 'Menu' })).not.toBeInTheDocument()
  })
})
