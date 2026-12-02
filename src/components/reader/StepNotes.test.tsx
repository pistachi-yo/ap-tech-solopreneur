import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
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
  it('shows a chip for each kind in its group, closed to start', () => {
    renderNotes()
    for (const name of ['Why', 'Tip']) {
      expect(screen.getByRole('button', { name })).toHaveAttribute('aria-expanded', 'false')
    }
    expect(screen.queryByRole('button', { name: 'Watch out' })).not.toBeInTheDocument()
    expect(screen.queryByText('Why body')).not.toBeInTheDocument()
  })

  it('opens a sheet with the notes and closes it with the close button', async () => {
    renderNotes()
    await userEvent.click(screen.getByRole('button', { name: 'Why' }))
    expect(screen.getByRole('button', { name: 'Why' })).toHaveAttribute('aria-expanded', 'true')
    const sheet = screen.getByRole('dialog', { name: 'Why' })
    expect(within(sheet).getByText('Why body')).toBeInTheDocument()
    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }))
    // The text stays in the page while the drawer slides away, but the dialog
    // itself is closed.
    expect(screen.queryByRole('dialog', { name: 'Why' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Why' })).toHaveFocus()
  })

  it('lists several tips in one sheet and counts them on the chip', async () => {
    renderNotes({
      notes: [
        ...notes,
        { id: 4, instruction_id: 10, kind: 'tip', body: 'Second tip', position: 1 },
      ],
    })
    const chip = screen.getByRole('button', { name: /^Tips/ })
    expect(chip).toHaveTextContent('2')
    await userEvent.click(chip)
    const sheet = screen.getByRole('dialog', { name: 'Tips' })
    expect(within(sheet).getByText('Tip body')).toBeInTheDocument()
    expect(within(sheet).getByText('Second tip')).toBeInTheDocument()
  })

  it('sets the notes in the reader’s text size', async () => {
    renderNotes({ textSize: 'lg' })
    await userEvent.click(screen.getByRole('button', { name: 'Why' }))
    const body = screen.getByText('Why body').closest('ul')!
    expect(body).toHaveStyle({ fontSize: '24px', lineHeight: '36px' })
  })

  it('shows Watch out on its own when it is the group', () => {
    renderNotes({ kinds: ['watch_out'] })
    expect(screen.getByRole('button', { name: 'Watch out' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Why' })).not.toBeInTheDocument()
  })

  it('renders nothing with no notes of its kinds', () => {
    const { container } = renderNotes({ notes: [notes[2]] })
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing in experienced mode', () => {
    const { container } = renderNotes({ experienced: true })
    expect(container).toBeEmptyDOMElement()
  })

  it('shows a link inside the sheet of the note it belongs to', async () => {
    renderNotes({
      links: [
        { slug: 'backstitching', title: 'Backstitching', summary: null, label: 'How to backstitch', noteId: 1 },
        { slug: 'pins', title: 'Pins', summary: null, label: null, noteId: 3 },
      ],
    })
    await userEvent.click(screen.getByRole('button', { name: 'Why' }))
    const sheet = screen.getByRole('dialog', { name: 'Why' })
    expect(within(sheet).getByRole('link', { name: 'How to backstitch' })).toHaveAttribute(
      'href',
      '/resources/backstitching',
    )
    expect(within(sheet).queryByRole('link', { name: 'Pins' })).not.toBeInTheDocument()
  })

  it('puts a link with no note inside the step’s first note', async () => {
    renderNotes({
      links: [{ slug: 'backstitching', title: 'Backstitching', summary: null, label: null, noteId: null }],
    })
    await userEvent.click(screen.getByRole('button', { name: 'Why' }))
    expect(screen.getByRole('link', { name: 'Backstitching' })).toBeInTheDocument()
  })

  it('hides links with the notes in experienced mode', () => {
    const { container } = renderNotes({
      experienced: true,
      links: [{ slug: 'backstitching', title: 'Backstitching', summary: null, label: null, noteId: 1 }],
    })
    expect(container).toBeEmptyDOMElement()
  })

  describe('from 1024px up', () => {
    afterEach(() => vi.unstubAllGlobals())

    function stubWide() {
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query.includes('min-width: 1024px'),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }))
    }

    it('opens a popover beside the chip, not a sheet', async () => {
      stubWide()
      renderNotes()
      await userEvent.click(screen.getByRole('button', { name: 'Why' }))
      const popover = screen.getByRole('dialog', { name: 'Why' })
      expect(popover).toHaveClass('anchored')
      expect(popover).not.toHaveClass('drawer')
      expect(popover.style.left).not.toBe('')
    })

    it('closes with Escape and returns focus to the chip', async () => {
      stubWide()
      renderNotes()
      await userEvent.click(screen.getByRole('button', { name: 'Why' }))
      await userEvent.keyboard('{Escape}')
      expect(screen.queryByRole('dialog', { name: 'Why' })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Why' })).toHaveFocus()
    })

    it('closes on a click elsewhere and when the chip is clicked again', async () => {
      stubWide()
      renderNotes()
      const chip = screen.getByRole('button', { name: 'Why' })
      await userEvent.click(chip)
      await userEvent.click(document.body)
      expect(screen.queryByRole('dialog', { name: 'Why' })).not.toBeInTheDocument()
      await userEvent.click(chip)
      await userEvent.click(chip)
      expect(chip).toHaveAttribute('aria-expanded', 'false')
    })
  })
})
