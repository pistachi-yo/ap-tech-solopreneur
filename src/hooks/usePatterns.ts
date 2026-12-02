import { useEffect, useState } from 'react'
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

export function usePatterns(): UsePatternsResult {
  const [patterns, setPatterns] = useState<PatternListing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true

    async function load() {
      const [{ data, error: dbError }, { data: steps }] = await Promise.all([
        supabase.from('patterns').select('*').order('id'),
        supabase.from('pattern_instructions').select('pattern_id, section_id'),
      ])
      if (!active) return
      if (dbError) {
        setError('Could not load projects. Please try again.')
      } else {
        // If the counts cannot be read the cards simply leave out the byline.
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
        setPatterns(
          data.map((pattern) => ({
            ...pattern,
            stepCount: stepCounts.get(pattern.id) ?? 0,
            stageCount: stages.get(pattern.id)?.size ?? 0,
          })),
        )
      }
      setLoading(false)
    }

    void load()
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
