import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearPatternCache, usePatternSteps } from '@/hooks/usePatternSteps'
import { setTables } from '@/test/supabaseMock'

vi.mock('@/lib/supabaseClient', async () => ({
  supabase: (await import('@/test/supabaseMock')).supabaseMock,
}))

const base = {
  patterns: [{ id: 1, slug: 'cat-kicker-toy', pattern_name: 'Cat Kicker Toy' }],
  pattern_instructions: [{ id: 10, pattern_id: 1, step_number: 1 }],
  pattern_sections: [],
  pattern_checklist_items: [],
  pattern_skills: [],
  resources: [],
  step_resources: [],
}

describe('usePatternSteps', () => {
  beforeEach(() => {
    clearPatternCache()
    setTables({
      ...base,
      step_notes: [
        { id: 3, instruction_id: 10, kind: 'watch_out', body: 'c', position: 0 },
        { id: 2, instruction_id: 10, kind: 'tip', body: 'b', position: 0 },
        { id: 1, instruction_id: 10, kind: 'why', body: 'a', position: 0 },
      ],
    })
  })

  it('returns notes in kind order: why, tip, watch out', async () => {
    const { result } = renderHook(() => usePatternSteps('cat-kicker-toy'))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.notes.get(10)?.map((note) => note.kind)).toEqual([
      'why',
      'tip',
      'watch_out',
    ])
  })

  it('shows a project at once when it was fetched before', async () => {
    const first = renderHook(() => usePatternSteps('cat-kicker-toy'))
    await waitFor(() => expect(first.result.current.loading).toBe(false))
    first.unmount()
    const second = renderHook(() => usePatternSteps('cat-kicker-toy'))
    expect(second.result.current.loading).toBe(false)
    expect(second.result.current.steps.length).toBeGreaterThan(0)
  })

  it('is notFound for an unknown slug', async () => {
    const { result } = renderHook(() => usePatternSteps('nope'))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.notFound).toBe(true)
  })

  it('reports an error when the notes query fails', async () => {
    setTables({ ...base, step_notes: [] }, ['step_notes'])
    const { result } = renderHook(() => usePatternSteps('cat-kicker-toy'))
    await waitFor(() => expect(result.current.error).not.toBeNull())
  })
})
