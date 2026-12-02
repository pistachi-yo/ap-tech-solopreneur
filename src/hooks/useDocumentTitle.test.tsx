import { render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

function Page({ title }: { title: string }) {
  useDocumentTitle(title)
  return null
}

afterEach(() => {
  document.title = ''
})

describe('useDocumentTitle', () => {
  it('sets the title while the page is shown', () => {
    document.title = 'Unpicked'
    render(<Page title="Projects · Unpicked" />)
    expect(document.title).toBe('Projects · Unpicked')
  })

  it('puts the previous title back when the page goes', () => {
    document.title = 'Unpicked'
    const { unmount } = render(<Page title="Projects · Unpicked" />)
    unmount()
    expect(document.title).toBe('Unpicked')
  })

  it('follows a changed title', () => {
    document.title = 'Unpicked'
    const { rerender } = render(<Page title="Projects · Unpicked" />)
    rerender(<Page title="Resource · Unpicked" />)
    expect(document.title).toBe('Resource · Unpicked')
  })
})
