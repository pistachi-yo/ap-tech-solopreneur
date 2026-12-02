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
  it('has only the logo, which links home', () => {
    setup()
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAccessibleName('Unpicked home')
    expect(links[0]).toHaveAttribute('href', '/')
  })

  it('has no Projects link and no navigation', () => {
    setup()
    expect(screen.queryByRole('link', { name: 'Projects' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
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
