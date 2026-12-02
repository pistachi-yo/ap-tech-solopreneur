// The database returns at most 1,000 rows a request, and says nothing when it
// cuts a longer table short. This reads a table a page at a time until it has
// all of it, or returns null if any page fails.
type Page<T> = PromiseLike<{ data: T[] | null; error: unknown }>

export async function fetchAllRows<T>(
  page: (from: number, to: number) => Page<T>,
  pageSize = 1000,
): Promise<T[] | null> {
  const rows: T[] = []
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await page(from, from + pageSize - 1)
    if (error || data === null) return null
    rows.push(...data)
    if (data.length < pageSize) return rows
  }
}
