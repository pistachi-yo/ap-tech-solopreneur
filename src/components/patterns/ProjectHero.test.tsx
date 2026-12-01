import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { ProjectHero } from '@/components/patterns/ProjectHero'
import type { Pattern } from '@/types/database'

const pattern = {
  id: 1,
  slug: 'cat-kicker-toy',
  pattern_name: 'Cat Kicker Toy',
  image_url: 'https://example.com/cat-kicker.jpg',
} as Pattern

function setup(
  props: Partial<ComponentProps<typeof ProjectHero>> = {},
  onChange = vi.fn(),
) {
  render(
    <MemoryRouter>
      <ProjectHero
        pattern={pattern}
        percent={52}
        experienced={false}
        onExperiencedChange={onChange}
        {...props}
      />
    </MemoryRouter>,
  )
  return onChange
}

describe('ProjectHero', () => {
  it('has the title and the photo', () => {
    setup()
    expect(screen.getByRole('heading', { level: 1, name: 'Cat Kicker Toy' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'The finished Cat Kicker Toy' })).toHaveAttribute(
      'src',
      'https://example.com/cat-kicker.jpg',
    )
  })

  it('shows the percentage beside the bar and the count under the name', () => {
    setup({ doneLabel: '14 of 22 steps done' })
    expect(screen.getByRole('progressbar', { name: 'Steps completed' })).toHaveAttribute('aria-valuenow', '52')
    expect(screen.getByText('52%')).toBeInTheDocument()
    expect(screen.getByText('14 of 22 steps done')).toBeInTheDocument()
  })

  it('leaves out the progress bar when there is no progress to show', () => {
    setup({ percent: null })
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('leaves out the photo when the project has none', () => {
    setup({ pattern: { ...pattern, image_url: null } })
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('changes the experience level from the control', async () => {
    const onChange = setup()
    await userEvent.click(screen.getByRole('radio', { name: 'Experienced' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('says what each level shows', () => {
    setup()
    expect(screen.getByText('Includes detailed instructions and additional tips to help understand each step.')).toBeInTheDocument()
  })

  it('says in experienced mode that the notes are hidden', () => {
    setup({ experienced: true })
    expect(screen.getByText('Instructions only for more experienced sewists.')).toBeInTheDocument()
  })
})
