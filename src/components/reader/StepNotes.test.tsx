import { render, screen, within } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { StepNotes } from '@/components/reader/StepNotes'
import type { StepNote } from '@/types/database'

const notes: StepNote[] = [
  { id: 1, instruction_id: 10, kind: 'why', body: 'Why body', position: 0 },
  { id: 2, instruction_id: 10, kind: 'tip', body: 'Tip body', position: 0 },
  { id: 3, instruction_id: 10, kind: 'watch_out', body: 'Watch body', position: 0 },
]

function renderNotes(props: Partial<ComponentProps<typeof StepNotes>> = {}) {
  return render(
    <MemoryRouter>
      <StepNotes
        kinds={['why', 'tip']}
        notes={notes}
        links={[]}
        experienced={false}
        textSize="md"
        returnTo="/projects/cat-kicker-toy/instructions/15"
        {...props}
      />
    </MemoryRouter>,
  )
}

describe('StepNotes', () => {
  it('writes the notes of its kinds out in the step, each under its label', () => {
    renderNotes()
    expect(screen.getByRole('heading', { name: 'Why' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tip' })).toBeInTheDocument()
    expect(screen.getByText('Why body')).toBeVisible()
    expect(screen.getByText('Tip body')).toBeVisible()
    // Watch out belongs to the other group.
    expect(screen.queryByText('Watch body')).not.toBeInTheDocument()
    // No chips, sheet or popover any more.
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('lists several tips under one "Tips" label', () => {
    renderNotes({
      notes: [
        ...notes,
        { id: 4, instruction_id: 10, kind: 'tip', body: 'Second tip', position: 1 },
      ],
    })
    expect(screen.getByRole('heading', { name: 'Tips' })).toBeInTheDocument()
    expect(screen.getByText('Tip body')).toBeInTheDocument()
    expect(screen.getByText('Second tip')).toBeInTheDocument()
  })

  it('sets the notes one step below the instructions at the reader’s text size', () => {
    renderNotes({ textSize: 'lg' })
    expect(screen.getByText('Why body').closest('ul')).toHaveStyle({
      fontSize: '22px',
      lineHeight: '33px',
    })
  })

  it('shows Watch out on its own when it is the group', () => {
    renderNotes({ kinds: ['watch_out'] })
    expect(screen.getByRole('heading', { name: 'Watch out' })).toBeInTheDocument()
    expect(screen.getByText('Watch body')).toBeVisible()
    expect(screen.queryByText('Why body')).not.toBeInTheDocument()
  })

  it('renders nothing with no notes of its kinds', () => {
    const { container } = renderNotes({ notes: [notes[2]] })
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing in experienced mode', () => {
    const { container } = renderNotes({ experienced: true })
    expect(container).toBeEmptyDOMElement()
  })

  it('shows a link under the note it belongs to', () => {
    renderNotes({
      links: [
        { slug: 'backstitching', title: 'Backstitching', summary: null, label: 'How to backstitch', noteId: 2 },
        { slug: 'pins', title: 'Pins', summary: null, label: null, noteId: 1 },
      ],
    })
    const tip = screen.getByText('Tip body').closest('li')!
    expect(within(tip).getByRole('link', { name: 'How to backstitch' })).toHaveAttribute(
      'href',
      '/resources/backstitching',
    )
    expect(within(tip).queryByRole('link', { name: 'Pins' })).not.toBeInTheDocument()
    const why = screen.getByText('Why body').closest('li')!
    expect(within(why).getByRole('link', { name: 'Pins' })).toBeInTheDocument()
  })

  it('puts a link with no note under the step’s first note', () => {
    renderNotes({
      links: [{ slug: 'backstitching', title: 'Backstitching', summary: null, label: null, noteId: null }],
    })
    const first = screen.getByText('Why body').closest('li')!
    expect(within(first).getByRole('link', { name: 'Backstitching' })).toBeInTheDocument()
  })
})
