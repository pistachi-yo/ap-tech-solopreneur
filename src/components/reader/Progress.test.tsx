import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Progress } from '@/components/reader/Progress'

const sheen = (container: HTMLElement) => container.querySelector('span[aria-hidden="true"]')

describe('Progress', () => {
  it('shows the percentage', () => {
    const { getByText, getByRole } = render(<Progress percent={52.4} label="compact" />)
    expect(getByText('52%')).toBeInTheDocument()
    expect(getByRole('progressbar')).toHaveAttribute('aria-valuenow', '52')
  })

  it('does not play the light sweep until a step is completed', () => {
    const { container, rerender } = render(<Progress percent={40} label="compact" pulse={0} />)
    expect(sheen(container)).not.toBeInTheDocument()
    rerender(<Progress percent={60} label="compact" pulse={1} />)
    expect(sheen(container)).toBeInTheDocument()
  })

  it('does not play it for progress that was already counted when it mounted', () => {
    const { container } = render(<Progress percent={60} label="compact" pulse={3} />)
    expect(sheen(container)).not.toBeInTheDocument()
  })

  it('plays it again for the next step', () => {
    const { container, rerender } = render(<Progress percent={40} label="compact" pulse={0} />)
    rerender(<Progress percent={50} label="compact" pulse={1} />)
    const first = sheen(container)
    rerender(<Progress percent={60} label="compact" pulse={2} />)
    expect(sheen(container)).not.toBe(first)
  })
})
