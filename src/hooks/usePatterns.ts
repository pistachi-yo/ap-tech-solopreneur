import { useEffect, useState } from 'react'
import { fetchAllRows } from '@/lib/fetchAllRows'
import { cacheGet, fetchAndCache, prefetch } from '@/lib/queryCache'
import { supabase } from '@/lib/supabaseClient'
import type { Pattern } from '@/types/database'

// A project with how much is in it, for the byline on its card.
export interface PatternListing extends Pattern {
  stepCount: number
  stageCount: number
}

interface UsePatternsResult {
  patterns: PatternListing[]
  loading: boolean
  error: string | null
  reload: () => void
}

const PATTERNS_KEY = 'patterns'

// The projects with their step and stage counts, or null if the list could not
// be read. If only the counts cannot be read the cards leave out the byline.
async function fetchPatterns(): Promise<PatternListing[] | null> {
  const [{ data, error }, steps] = await Promise.all([
    supabase.from('patterns').select('*').order('id'),
    // Paged, because the database cuts a long table off at 1,000 rows.
    fetchAllRows<{ pattern_id: number; section_id: number | null }>((from, to) =>
      supabase
        .from('pattern_instructions')
        .select('pattern_id, section_id')
        .order('id')
        .range(from, to),
    ),
  ])
  if (error) return null
  const stepCounts = new Map<number, number>()
  const stages = new Map<number, Set<number>>()
  for (const step of steps ?? []) {
    stepCounts.set(step.pattern_id, (stepCounts.get(step.pattern_id) ?? 0) + 1)
    if (step.section_id !== null) {
      const set = stages.get(step.pattern_id) ?? new Set<number>()
      set.add(step.section_id)
      stages.set(step.pattern_id, set)
    }
  }
  return data.map((pattern) => ({
    ...pattern,
    stepCount: stepCounts.get(pattern.id) ?? 0,
    stageCount: stages.get(pattern.id)?.size ?? 0,
  }))
}

// Starts reading the project list so the projects page opens with it ready.
export function prefetchPatterns() {
  prefetch(PATTERNS_KEY, fetchPatterns)
}

export function usePatterns(): UsePatternsResult {
  // A list seen before is shown at once and refreshed in the background.
  const [patterns, setPatterns] = useState<PatternListing[]>(
    () => cacheGet<PatternListing[]>(PATTERNS_KEY) ?? [],
  )
  const [loading, setLoading] = useState(
    () => cacheGet<PatternListing[]>(PATTERNS_KEY) === undefined,
  )
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true

    void fetchAndCache(PATTERNS_KEY, fetchPatterns).then((result) => {
      if (!active) return
      if (result !== null) {
        setPatterns(result)
      } else if (cacheGet(PATTERNS_KEY) === undefined) {
        setError('Could not load projects. Please try again.')
      }
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [version])

  function reload() {
    setLoading(true)
    setError(null)
    setVersion((current) => current + 1)
  }

  return { patterns, loading, error, reload }
}
