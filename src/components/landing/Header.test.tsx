import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { Header } from '@/components/landing/Header'

function setup() {
  render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>,
  )
}

describe('Header', () => {
  it('has the logo home and a Projects link', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Unpicked home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects')
  })

  it('has no Sign in link', () => {
    setup()
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })

  it('has no Account button', () => {
    setup()
    expect(screen.queryByRole('button', { name: 'Account' })).not.toBeInTheDocument()
  })
})
