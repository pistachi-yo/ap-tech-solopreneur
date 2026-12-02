import { useEffect, useState } from 'react'
import { cacheGet, fetchAndCache } from '@/lib/queryCache'
import { supabase } from '@/lib/supabaseClient'
import type { Resource } from '@/types/database'

interface UseResourceResult {
  resource: Resource | null
  loading: boolean
  error: string | null
  notFound: boolean
  reload: () => void
}

interface Loaded {
  slug: string
  resource: Resource | null
}

const resourceKey = (slug: string) => `resource:${slug}`

async function fetchResource(slug: string): Promise<Loaded | null> {
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  if (error) return null
  return { slug, resource: data }
}

export function useResource(slug: string | undefined): UseResourceResult {
  // Results are stored with the slug they belong to, so navigating between
  // resources never shows the previous page's content. A page seen before is
  // shown at once from the cache and refreshed in the background.
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failedSlug, setFailedSlug] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!slug) return
    let active = true

    void fetchAndCache(resourceKey(slug), () => fetchResource(slug)).then(
      (result) => {
        if (!active) return
        if (result === null) setFailedSlug(slug)
        else setLoaded(result)
      },
    )

    return () => {
      active = false
    }
  }, [slug, version])

  function reload() {
    setFailedSlug(null)
    setVersion((current) => current + 1)
  }

  if (!slug) {
    return { resource: null, loading: false, error: null, notFound: true, reload }
  }

  const current =
    loaded?.slug === slug ? loaded : (cacheGet<Loaded>(resourceKey(slug)) ?? null)
  const error =
    failedSlug === slug && !current
      ? 'Could not load this page. Please try again.'
      : null

  return {
    resource: current?.resource ?? null,
    loading: !current && !error,
    error,
    notFound: current !== null && current.resource === null,
    reload,
  }
}
