import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StepAction } from '@/components/reader/StepAction'

describe('StepAction', () => {
  it('marks complete directly', async () => {
    const onToggle = vi.fn(async () => {})
    render(<StepAction stepId={150} stepNumber={15} completed={false} onToggle={onToggle} />)
    await userEvent.click(screen.getByRole('button', { name: 'Mark complete' }))
    expect(onToggle).toHaveBeenCalledWith(150)
  })

  it('undoes a completed step', async () => {
    const onToggle = vi.fn(async () => {})
    render(<StepAction stepId={150} stepNumber={15} completed onToggle={onToggle} />)
    await userEvent.click(screen.getByRole('button', { name: /Step 15 complete/ }))
    expect(onToggle).toHaveBeenCalledWith(150)
  })

  it('does not animate a step that is already complete when the reader arrives', () => {
    render(<StepAction stepId={150} stepNumber={15} completed onToggle={async () => {}} />)
    expect(screen.getByRole('button', { name: /Step 15 complete/ })).not.toHaveClass('complete-settle')
  })

  it('settles into Completed after the reader taps Mark complete', async () => {
    const { rerender } = render(
      <StepAction stepId={150} stepNumber={15} completed={false} onToggle={async () => {}} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Mark complete' }))
    rerender(<StepAction stepId={150} stepNumber={15} completed onToggle={async () => {}} />)
    expect(screen.getByRole('button', { name: /Step 15 complete/ })).toHaveClass('complete-settle')
  })

  it('settles back into Mark complete after Undo', async () => {
    const { rerender } = render(
      <StepAction stepId={150} stepNumber={15} completed onToggle={async () => {}} />,
    )
    await userEvent.click(screen.getByRole('button', { name: /Step 15 complete/ }))
    rerender(<StepAction stepId={150} stepNumber={15} completed={false} onToggle={async () => {}} />)
    expect(screen.getByRole('button', { name: 'Mark complete' })).toHaveClass('undo-settle')
  })

  it('does not animate the next step just because it differs from the last one tapped', async () => {
    const { rerender } = render(
      <StepAction stepId={150} stepNumber={15} completed={false} onToggle={async () => {}} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Mark complete' }))
    rerender(<StepAction stepId={160} stepNumber={16} completed onToggle={async () => {}} />)
    expect(screen.getByRole('button', { name: /Step 16 complete/ })).not.toHaveClass('complete-settle')
  })
})
