import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { ReaderBar } from '@/components/reader/ReaderBar'

function setup(stageTitle: string | null, onExperiencedChange = vi.fn()) {
  render(
    <MemoryRouter>
      <ReaderBar
        position={15}
        total={22}
        stageTitle={stageTitle}
        percent={68}
        experienced={false}
        onExperiencedChange={onExperiencedChange}
        overviewHref="/projects/cat-kicker-toy/instructions"
      />
    </MemoryRouter>,
  )
  return onExperiencedChange
}

describe('ReaderBar', () => {
  it('shows the step position and stage', () => {
    setup('Sew the toy')
    expect(screen.getByText('Step 15 of 22 · Sew the toy')).toBeInTheDocument()
  })

  it('omits the stage when the project has none', () => {
    setup(null)
    expect(screen.getByText('Step 15 of 22')).toBeInTheDocument()
  })

  it('exposes progress to assistive tech', () => {
    setup(null)
    expect(screen.getByRole('progressbar', { name: 'Steps completed' })).toHaveAttribute(
      'aria-valuenow',
      '68',
    )
  })

  it('has the beginner/experienced toggle right in the bar', async () => {
    const onChange = setup(null)
    await userEvent.click(screen.getByRole('radio', { name: 'Experienced' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })
})
