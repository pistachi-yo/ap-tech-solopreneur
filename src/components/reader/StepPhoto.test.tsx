import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { StepPhoto } from '@/components/reader/StepPhoto'

function Harness({
  src,
  onVisibilityChange = () => {},
}: {
  src: string | null
  onVisibilityChange?: (visible: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <StepPhoto
      src={src}
      alt="Pinned fabric"
      credit="Photo by Someone"
      onVisibilityChange={onVisibilityChange}
      open={open}
      onOpenChange={setOpen}
    />
  )
}

describe('StepPhoto without the inline photo', () => {
  it('shows no photo or enlarge button, but still opens the viewer', () => {
    render(
      <StepPhoto
        src="https://example.com/x.jpg"
        alt="Pinned fabric"
        credit={null}
        onVisibilityChange={() => {}}
        open
        onOpenChange={() => {}}
        inline={false}
      />,
    )
    expect(screen.queryByRole('button', { name: 'Enlarge photo' })).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})

describe('StepPhoto', () => {
  it('renders nothing and reports nothing when there is no photo', () => {
    const spy = vi.fn()
    const { container } = render(<Harness src={null} onVisibilityChange={spy} />)
    expect(container).toBeEmptyDOMElement()
    expect(spy).not.toHaveBeenCalled()
  })

  it('removes the image block and the enlarge button when the image fails to load', () => {
    render(<Harness src="https://example.com/x.jpg" />)
    fireEvent.error(screen.getAllByRole('img', { hidden: true })[0])
    expect(screen.queryByRole('button', { name: 'Enlarge photo' })).not.toBeInTheDocument()
  })

  it('opens the viewer, shows the credit, and returns focus on close', async () => {
    render(<Harness src="https://example.com/x.jpg" />)
    const enlarge = screen.getByRole('button', { name: 'Enlarge photo' })
    await userEvent.click(enlarge)
    expect(screen.getByText('Photo by Someone')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(enlarge).toHaveFocus()
  })

  it('has a Close button with a visible "Close" label, like the reading options menu', async () => {
    render(<Harness src="https://example.com/x.jpg" />)
    await userEvent.click(screen.getByRole('button', { name: 'Enlarge photo' }))
    const close = screen.getByRole('button', { name: 'Close' })
    expect(close).toHaveTextContent('Close')
  })

  it('closes when the area outside the photo is clicked, and returns focus', async () => {
    render(<Harness src="https://example.com/x.jpg" />)
    const enlarge = screen.getByRole('button', { name: 'Enlarge photo' })
    await userEvent.click(enlarge)
    await userEvent.click(screen.getByRole('dialog'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(enlarge).toHaveFocus()
  })

  it('stays open when the photo itself is clicked', async () => {
    render(<Harness src="https://example.com/x.jpg" />)
    await userEvent.click(screen.getByRole('button', { name: 'Enlarge photo' }))
    const photos = screen.getAllByRole('img', { name: 'Pinned fabric', hidden: true })
    await userEvent.click(photos[photos.length - 1])
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
