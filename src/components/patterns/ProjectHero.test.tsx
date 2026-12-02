import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ProjectHero } from '@/components/patterns/ProjectHero'
import type { Pattern } from '@/types/database'

const pattern = {
  id: 1,
  slug: 'cat-kicker-toy',
  pattern_name: 'Cat Kicker Toy',
  image_url: 'https://example.com/cat-kicker.jpg',
  pattern_description: 'Two fabric rectangles sewn into a tube.',
} as Pattern

function setup(props: Partial<ComponentProps<typeof ProjectHero>> = {}) {
  render(
    <MemoryRouter>
      <ProjectHero
        pattern={pattern}
        percent={52}
        {...props}
      />
    </MemoryRouter>,
  )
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

  it('puts the short description under the title, with no heading of its own', () => {
    setup()
    const title = screen.getByRole('heading', { level: 1, name: 'Cat Kicker Toy' })
    const description = screen.getByText('Two fabric rectangles sewn into a tube.')
    expect(title.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.queryByRole('heading', { name: /about/i })).not.toBeInTheDocument()
  })

  it('leaves out the description when the project has none', () => {
    setup({ pattern: { ...pattern, pattern_description: null } })
    expect(screen.queryByText('Two fabric rectangles sewn into a tube.')).not.toBeInTheDocument()
  })

  it('shows the percentage beside the bar, with no "steps done" count', () => {
    setup()
    expect(screen.getByRole('progressbar', { name: 'Steps completed' })).toHaveAttribute('aria-valuenow', '52')
    expect(screen.getByText('52%')).toBeInTheDocument()
    expect(screen.queryByText(/steps done/)).not.toBeInTheDocument()
  })

  it('has a byline with the key steps and all the steps', () => {
    setup({ stageCount: 5, stepCount: 29 })
    expect(screen.getByText('5 key steps, 29 steps in total')).toBeInTheDocument()
  })

  it('says just the step count when the project has no stages', () => {
    setup({ stageCount: 0, stepCount: 8 })
    expect(screen.getByText('8 steps')).toBeInTheDocument()
  })

  it('uses the singular for one stage and one step', () => {
    setup({ stageCount: 1, stepCount: 1 })
    expect(screen.getByText('1 key step, 1 step in total')).toBeInTheDocument()
  })

  it('leaves out the byline when there are no steps', () => {
    setup({ stageCount: 0, stepCount: 0 })
    expect(screen.queryByText(/steps?\b/)).not.toBeInTheDocument()
  })

  it('leaves out the progress bar when there is no progress to show', () => {
    setup({ percent: null })
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('leaves out the photo when the project has none', () => {
    setup({ pattern: { ...pattern, image_url: null } })
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
