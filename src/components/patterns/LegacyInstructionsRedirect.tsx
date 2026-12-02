import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { Header } from '@/components/landing/Header'
import { Button } from '@/components/ui/button'
import { overviewPath, stepPath } from '@/lib/stepNav'
import { supabase } from '@/lib/supabaseClient'

type Target = { state: 'loading' } | { state: 'missing' } | { state: 'ready'; to: string }

// Old links used the numeric project id (and `#step-<id>` for a step).
// They are sent to the project-name URL so nothing already shared breaks.
export function LegacyInstructionsRedirect({ id }: { id: number }) {
  const { hash } = useLocation()
  const [target, setTarget] = useState<Target>({ state: 'loading' })

  useEffect(() => {
    let active = true

    async function resolve() {
      const patternResult = await supabase
        .from('patterns')
        .select('id, slug')
        .eq('id', id)
        .maybeSingle()
      if (!active) return
      if (patternResult.error || !patternResult.data) {
        setTarget({ state: 'missing' })
        return
      }
      const slug = patternResult.data.slug

      const match = /^#step-(\d+)$/.exec(hash)
      if (match) {
        const stepResult = await supabase
          .from('pattern_instructions')
          .select('step_number')
          .eq('id', Number(match[1]))
          .eq('pattern_id', id)
          .maybeSingle()
        if (!active) return
        if (stepResult.data) {
          setTarget({ state: 'ready', to: stepPath(slug, stepResult.data.step_number) })
          return
        }
      }
      setTarget({ state: 'ready', to: overviewPath(slug) })
    }

    void resolve()
    return () => {
      active = false
    }
  }, [id, hash])

  if (target.state === 'ready') return <Navigate to={target.to} replace />

  return (
    <div className="min-h-svh bg-chestnut-tertiary">
      <Header />
      <main className="mx-auto max-w-4xl px-3 pt-8 pb-6 sm:px-6">
        {target.state === 'missing' && (
          <div className="flex flex-col items-start gap-4">
            <h1 className="font-heading text-h1 font-normal tracking-[-1.5px] text-chestnut-900">
              We couldn’t find that project
            </h1>
            <p className="text-body text-chestnut-900">
              It may have been moved or the link may be wrong.
            </p>
            <Button asChild>
              <Link viewTransition to="/projects">Browse projects</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
