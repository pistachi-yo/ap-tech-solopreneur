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
})
