import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
        notes={notes}
        links={[]}
        experienced={false}
        returnTo="/projects/cat-kicker-toy/instructions/15"
        {...props}
      />
    </MemoryRouter>,
  )
}

describe('StepNotes', () => {
  it('starts with every note open', () => {
    renderNotes()
    for (const name of ['Why', 'Tip', 'Watch out']) {
      expect(screen.getByRole('button', { name })).toHaveAttribute('aria-expanded', 'true')
    }
  })

  it('collapses and shows all with one button', async () => {
    renderNotes()
    await userEvent.click(screen.getByRole('button', { name: 'Collapse all' }))
    expect(screen.getByRole('button', { name: 'Why' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('button', { name: 'Show all' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Show all' }))
    expect(screen.getByRole('button', { name: 'Tip' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('has no collapse-all button for a single note', () => {
    renderNotes({ notes: [notes[0]] })
    expect(screen.queryByRole('button', { name: /all/i })).not.toBeInTheDocument()
  })

  it('renders nothing with no notes', () => {
    const { container } = renderNotes({ notes: [] })
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing in experienced mode', () => {
    const { container } = renderNotes({ experienced: true })
    expect(container).toBeEmptyDOMElement()
  })

  it('shows a link inside the note it belongs to', () => {
    renderNotes({
      links: [
        { slug: 'backstitching', title: 'Backstitching', summary: null, label: 'How to backstitch', noteId: 1 },
        { slug: 'pins', title: 'Pins', summary: null, label: null, noteId: 3 },
      ],
    })
    const why = screen.getByRole('button', { name: 'Why' }).closest('section')!
    const watch = screen.getByRole('button', { name: 'Watch out' }).closest('section')!
    expect(within(why).getByRole('link', { name: 'How to backstitch' })).toHaveAttribute(
      'href',
      '/resources/backstitching',
    )
    expect(within(why).queryByRole('link', { name: 'Pins' })).not.toBeInTheDocument()
    expect(within(watch).getByRole('link', { name: 'Pins' })).toBeInTheDocument()
  })

  it('puts a link with no note inside the first note', () => {
    renderNotes({
      links: [{ slug: 'backstitching', title: 'Backstitching', summary: null, label: null, noteId: null }],
    })
    const why = screen.getByRole('button', { name: 'Why' }).closest('section')!
    expect(within(why).getByRole('link', { name: 'Backstitching' })).toBeInTheDocument()
  })

  it('has no separate Learn more section', () => {
    renderNotes({
      links: [{ slug: 'backstitching', title: 'Backstitching', summary: null, label: null, noteId: 1 }],
    })
    expect(screen.queryByText('Learn more')).not.toBeInTheDocument()
  })

  it('hides links with the notes in experienced mode', () => {
    const { container } = renderNotes({
      experienced: true,
      links: [{ slug: 'backstitching', title: 'Backstitching', summary: null, label: null, noteId: 1 }],
    })
    expect(container).toBeEmptyDOMElement()
  })
})
