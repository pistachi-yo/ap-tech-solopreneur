import { beforeEach, describe, expect, it, vi } from 'vitest'
import { startMerge, whenMerged } from '@/lib/guestMerge'
import { isGuestEmpty, readGuest, updateGuest } from '@/lib/guestStore'

const db = vi.hoisted(() => ({
  existing: {} as Record<string, number[]>,
  lookupError: null as string | null,
  upsertError: null as string | null,
  upserts: [] as { table: string; rows: unknown[]; options: unknown }[],
  lookups: [] as string[],
}))

vi.mock('@/lib/supabaseClient', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({
        in: async (_column: string, ids: number[]) => {
          db.lookups.push(table)
          if (db.lookupError) return { data: null, error: { message: db.lookupError } }
          return {
            data: (db.existing[table] ?? []).filter((id) => ids.includes(id)).map((id) => ({ id })),
            error: null,
          }
        },
      }),
      upsert: async (rows: unknown[], options: unknown) => {
        db.upserts.push({ table, rows, options })
        return { error: db.upsertError ? { message: db.upsertError } : null }
      },
    }),
  },
}))

function seed() {
  updateGuest(() => ({
    steps: { 10: '2026-12-02T01:00:00.000Z', 99: '2026-12-02T02:00:00.000Z' },
    bookmarks: [1],
    checklist: [7],
  }))
}

beforeEach(() => {
  window.localStorage.clear()
  db.existing = { pattern_instructions: [10], patterns: [1], pattern_checklist_items: [7] }
  db.lookupError = null
  db.upsertError = null
  db.upserts = []
  db.lookups = []
})

describe('startMerge', () => {
  it('writes steps, bookmarks and ticks to the account, leaving existing rows, then clears the guest data', async () => {
    seed()
    await startMerge('u1')
    const byTable = Object.fromEntries(db.upserts.map((u) => [u.table, u]))
    expect(byTable.instruction_progress.rows).toEqual([
      { user_id: 'u1', instruction_id: 10, completed: true, completed_at: '2026-12-02T01:00:00.000Z' },
    ])
    expect(byTable.instruction_progress.options).toEqual({
      onConflict: 'user_id,instruction_id',
      ignoreDuplicates: true,
    })
    expect(byTable.bookmarks.rows).toEqual([{ user_id: 'u1', pattern_id: 1 }])
    expect(byTable.checklist_progress.rows).toEqual([{ user_id: 'u1', item_id: 7, checked: true }])
    expect(isGuestEmpty(readGuest())).toBe(true)
  })

  it('drops a stale id, writes the rest, and still clears the guest data', async () => {
    seed()
    await startMerge('u1')
    const steps = db.upserts.find((u) => u.table === 'instruction_progress')!
    expect(steps.rows).toHaveLength(1)
    expect(isGuestEmpty(readGuest())).toBe(true)
  })

  it('does nothing when there is no guest data', async () => {
    await startMerge('u1')
    expect(db.lookups).toEqual([])
    expect(db.upserts).toEqual([])
  })

  it('keeps the guest data and does not reject when a lookup fails', async () => {
    seed()
    db.lookupError = 'offline'
    await expect(startMerge('u1')).resolves.toBeUndefined()
    expect(db.upserts).toEqual([])
    expect(isGuestEmpty(readGuest())).toBe(false)
  })

  it('keeps the guest data and does not reject when a write fails', async () => {
    seed()
    db.upsertError = 'denied'
    await expect(startMerge('u1')).resolves.toBeUndefined()
    expect(isGuestEmpty(readGuest())).toBe(false)
  })

  it('reuses a merge already running for the same user', async () => {
    seed()
    const first = startMerge('u1')
    const second = startMerge('u1')
    await Promise.all([first, second])
    expect(db.upserts.filter((u) => u.table === 'bookmarks')).toHaveLength(1)
  })

  it('whenMerged resolves only after an in-flight merge settles', async () => {
    seed()
    let settled = false
    const merging = startMerge('u1')
    void whenMerged().then(() => {
      settled = true
    })
    expect(settled).toBe(false)
    await merging
    await whenMerged()
    expect(settled).toBe(true)
  })
})
