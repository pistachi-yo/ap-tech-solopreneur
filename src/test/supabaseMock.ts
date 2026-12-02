// A tiny in-memory stand-in for the Supabase query builder, enough for the
// read queries the app makes: select, eq, in, order, range, maybeSingle.
type Row = Record<string, unknown>

interface Result {
  data: unknown
  error: { message: string } | null
}

let tables: Record<string, Row[]> = {}
let failing = new Set<string>()

export function setTables(next: Record<string, Row[]>, failTables: string[] = []) {
  tables = next
  failing = new Set(failTables)
}

function query(table: string) {
  const filters: ((row: Row) => boolean)[] = []
  let orderBy: string | null = null
  let single = false
  let window: [number, number] | null = null

  const run = (): Result => {
    if (failing.has(table)) return { data: null, error: { message: 'failed' } }
    let rows = (tables[table] ?? []).filter((row) => filters.every((f) => f(row)))
    if (orderBy) {
      const key = orderBy
      rows = [...rows].sort((a, b) => Number(a[key]) - Number(b[key]))
    }
    // Like the database, range(from, to) is inclusive at both ends.
    if (window) rows = rows.slice(window[0], window[1] + 1)
    return { data: single ? (rows[0] ?? null) : rows, error: null }
  }

  const builder = {
    select: () => builder,
    eq: (column: string, value: unknown) => {
      filters.push((row) => row[column] === value)
      return builder
    },
    in: (column: string, values: unknown[]) => {
      filters.push((row) => values.includes(row[column]))
      return builder
    },
    order: (column: string) => {
      orderBy = column
      return builder
    },
    range: (from: number, to: number) => {
      window = [from, to]
      return builder
    },
    maybeSingle: () => {
      single = true
      return builder
    },
    then: (
      resolve: (value: Result) => unknown,
      reject?: (reason: unknown) => unknown,
    ) => Promise.resolve(run()).then(resolve, reject),
  }
  return builder
}

export const supabaseMock = {
  from: (table: string) => query(table),
}
