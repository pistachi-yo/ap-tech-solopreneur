import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { ReaderBar } from '@/components/reader/ReaderBar'

function setup(stageTitle: string | null, onTextSizeChange = vi.fn()) {
  render(
    <MemoryRouter>
      <ReaderBar
        position={15}
        total={22}
        stageTitle={stageTitle}
        percent={68}
        experienced={false}
        onExperiencedChange={() => {}}
        textSize="md"
        onTextSizeChange={onTextSizeChange}
        overviewHref="/projects/cat-kicker-toy/instructions"
      />
    </MemoryRouter>,
  )
  return onTextSizeChange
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

  it('reports the chosen text size from the display options', async () => {
    const onChange = setup(null)
    await userEvent.click(screen.getByRole('button', { name: 'Aa, display options' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Large text' }))
    expect(onChange).toHaveBeenCalledWith('lg')
  })
})
