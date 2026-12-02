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
})
