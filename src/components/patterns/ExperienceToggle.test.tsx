import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ExperienceToggle } from '@/components/patterns/ExperienceToggle'

function setup(experienced = false, onChange = vi.fn()) {
  render(<ExperienceToggle experienced={experienced} onExperiencedChange={onChange} />)
  return onChange
}

describe('ExperienceToggle', () => {
  it('changes the experience level from the control', async () => {
    const onChange = setup()
    await userEvent.click(screen.getByRole('radio', { name: 'Experienced' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('says what each level shows', () => {
    setup()
    expect(screen.getByText('Includes detailed instructions and extra tips to help understand each step.')).toBeInTheDocument()
  })

  it('says in experienced mode that the notes are hidden', () => {
    setup(true)
    expect(screen.getByText('Instructions only for more experienced sewists.')).toBeInTheDocument()
  })

  it('is one tab stop, and the arrow keys choose the neighbour', async () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <ExperienceToggle experienced={false} onExperiencedChange={onChange} />,
    )
    const beginner = screen.getByRole('radio', { name: 'Beginner' })
    const experienced = screen.getByRole('radio', { name: 'Experienced' })
    expect(beginner).toHaveAttribute('tabindex', '0')
    expect(experienced).toHaveAttribute('tabindex', '-1')

    beginner.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith(true)
    expect(experienced).toHaveFocus()

    // The parent applies the change; now Experienced is the tab stop.
    rerender(<ExperienceToggle experienced onExperiencedChange={onChange} />)
    expect(experienced).toHaveAttribute('tabindex', '0')
    expect(beginner).toHaveAttribute('tabindex', '-1')

    await userEvent.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenLastCalledWith(false)
    expect(beginner).toHaveFocus()
  })
})
