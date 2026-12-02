import { describe, expect, it, vi } from 'vitest'
import { fetchAllRows } from '@/lib/fetchAllRows'

// A table of `total` rows, served in pages the way the database does.
function table(total: number) {
  const rows = Array.from({ length: total }, (_, index) => index)
  return vi.fn(async (from: number, to: number) => ({
    data: rows.slice(from, to + 1),
    error: null,
  }))
}

describe('fetchAllRows', () => {
  it('reads every row past the database page limit', async () => {
    const page = table(2500)
    const rows = await fetchAllRows(page, 1000)
    expect(rows).toHaveLength(2500)
    expect(page).toHaveBeenCalledTimes(3)
    expect(page).toHaveBeenNthCalledWith(2, 1000, 1999)
  })

  it('stops after a short page, and reads a table that fills the last page exactly', async () => {
    const short = table(40)
    expect(await fetchAllRows(short, 1000)).toHaveLength(40)
    expect(short).toHaveBeenCalledTimes(1)
    const exact = table(2000)
    expect(await fetchAllRows(exact, 1000)).toHaveLength(2000)
    expect(exact).toHaveBeenCalledTimes(3)
  })

  it('returns an empty list for an empty table', async () => {
    expect(await fetchAllRows(table(0), 1000)).toEqual([])
  })

  it('returns null if any page fails', async () => {
    const page = vi
      .fn()
      .mockResolvedValueOnce({ data: Array(1000).fill(1), error: null })
      .mockResolvedValueOnce({ data: null, error: { message: 'boom' } })
    expect(await fetchAllRows(page, 1000)).toBeNull()
  })
})
