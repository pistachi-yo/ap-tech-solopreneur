// A small in-memory cache for the public content pages read from Supabase
// (the project list, a project's steps, a resource page). A page shows what is
// cached straight away and refreshes it in the background, so going back to a
// page you have already seen is instant. Nothing here is per-user, and it is
// cleared whenever the tab is reloaded.

const store = new Map<string, unknown>()
const inflight = new Map<string, Promise<unknown>>()
// Bumped by clearQueryCache so a request that was already running cannot put
// its result back afterwards.
let generation = 0

export function cacheGet<T>(key: string): T | undefined {
  return store.get(key) as T | undefined
}

// Runs `load` and keeps its result. A second call for the same key while the
// first is still running shares it, so a prefetch and the page that follows it
// make one request. `load` returns null when it failed, which is not kept.
export function fetchAndCache<T>(
  key: string,
  load: () => Promise<T | null>,
): Promise<T | null> {
  const running = inflight.get(key) as Promise<T | null> | undefined
  if (running) return running
  const startedIn = generation
  const promise = load()
    .then((value) => {
      if (value !== null && startedIn === generation) store.set(key, value)
      return value
    })
    .finally(() => {
      if (inflight.get(key) === promise) inflight.delete(key)
    })
  inflight.set(key, promise)
  return promise
}

// Warms the cache for a page the visitor is likely to open next. Does nothing
// when the page is already cached or already being fetched.
export function prefetch<T>(key: string, load: () => Promise<T | null>): void {
  if (store.has(key) || inflight.has(key)) return
  void fetchAndCache(key, load)
}

export function clearQueryCache() {
  generation += 1
  store.clear()
  inflight.clear()
}
