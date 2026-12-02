import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StepAction } from '@/components/reader/StepAction'

describe('StepAction', () => {
  it('marks complete directly, with no sign-in needed', async () => {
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
})
