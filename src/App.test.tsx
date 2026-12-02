import { render, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '@/App'

vi.mock('@/lib/supabaseClient', async () => ({
  supabase: (await import('@/test/supabaseMock')).supabaseMock,
}))

describe('App', () => {
  it('sends a path that no longer exists, such as an old /sign-in link, to the home page', async () => {
    window.history.pushState({}, '', '/sign-in')
    render(<App />)
    await waitFor(() => expect(window.location.pathname).toBe('/'))
  })
})
