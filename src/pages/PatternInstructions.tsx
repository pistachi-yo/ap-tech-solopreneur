import { ArrowLeft } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { Header } from '@/components/landing/Header'
import { ComingSoonBand } from '@/components/patterns/ComingSoonBand'
import { LegacyInstructionsRedirect } from '@/components/patterns/LegacyInstructionsRedirect'
import { ContinueCard, type ContinueMode } from '@/components/patterns/ContinueCard'
import { ProjectHero } from '@/components/patterns/ProjectHero'
import { ProjectOverview } from '@/components/patterns/ProjectOverview'
import { Button } from '@/components/ui/button'
import { useChecklistProgress } from '@/hooks/useChecklistProgress'
import { useExperiencedMode } from '@/hooks/useExperiencedMode'
import { usePatternSteps } from '@/hooks/usePatternSteps'
import { useStepProgress } from '@/hooks/useStepProgress'
import { useAuth } from '@/lib/auth'
import { firstUnfinished } from '@/lib/stepNav'

// The project overview: where you are, a way into the reader, what you need
// and the skills you'll pick up.
// Old links used the numeric project id; those are sent to the name URL.
export default function PatternInstructions() {
  const { slug } = useParams()
  if (slug && /^\d+$/.test(slug)) {
    return <LegacyInstructionsRedirect id={Number(slug)} />
  }
  return <Overview slug={slug ?? null} />
}

function Overview({ slug }: { slug: string | null }) {
  const { user } = useAuth()
  const [experienced, setExperienced] = useExperiencedMode()
  const {
    pattern,
    steps,
    checklist,
    skills,
    loading,
    error,
    notFound,
    reload,
  } = usePatternSteps(slug)
  const stepIds = useMemo(() => steps.map((step) => step.id), [steps])
  const itemIds = useMemo(() => checklist.map((item) => item.id), [checklist])
  const { completedIds, reset } = useStepProgress(stepIds)
  const { checkedIds, toggle: toggleItem } = useChecklistProgress(itemIds)

  const completedCount = steps.filter((step) => completedIds.has(step.id)).length
  const percent = steps.length > 0 ? (completedCount / steps.length) * 100 : 0
  const ready = !loading && !error && !notFound
  // Projects marked "coming soon" never show their steps, even via a direct link.
  const comingSoon = pattern?.coming_soon === true
  const instructionsView = ready && pattern !== null && !comingSoon
  const showProgress = instructionsView && !!user && steps.length > 0

  // Start / Continue / Start again. Progress only exists for signed-in readers.
  const allDone = steps.length > 0 && completedCount === steps.length
  const resumeStep = user ? firstUnfinished(steps, completedIds) : null
  const startStep = resumeStep ?? steps[0] ?? null
  let mode: ContinueMode = 'start'
  if (user && allDone) mode = 'again'
  else if (user && completedCount > 0 && resumeStep) mode = 'continue'

  return (
    <div className="min-h-svh bg-chestnut-tertiary">
      <Header />
      {instructionsView && pattern && slug && (
        <main>
          <ProjectHero
            pattern={pattern}
            percent={showProgress ? percent : null}
            experienced={experienced}
            onExperiencedChange={setExperienced}
          />
          <div className="relative mx-auto -mt-8 flex max-w-4xl flex-col gap-4 px-4 pb-12 sm:px-6 md:-mt-10 md:gap-6">
            <ContinueCard
              slug={slug}
              step={startStep}
              mode={mode}
              onRestart={user && completedCount > 0 ? reset : undefined}
            />
            <ProjectOverview
              checklist={checklist}
              skills={skills}
              checkedIds={checkedIds}
              onToggleItem={toggleItem}
              experienced={experienced}
            />
          </div>
        </main>
      )}

      {!instructionsView && (
        <main className="mx-auto max-w-4xl px-3 pt-8 pb-6 sm:px-6">
          <Link
            to="/projects"
            className="mb-6 inline-flex items-center gap-2 text-body-sm font-medium text-chestnut-900 hover:underline"
          >
            <ArrowLeft className="size-4" />
            Back to projects
          </Link>

          {loading && (
            <div className="flex flex-col gap-6" aria-busy="true">
              <div className="h-12 w-2/3 animate-pulse rounded-lg bg-brand-border/30" />
              {[0, 1, 2].map((key) => (
                <div
                  key={key}
                  className="h-40 animate-pulse rounded-lg bg-brand-border/30"
                />
              ))}
            </div>
          )}

          {!loading && error && (
            <div role="alert" className="flex flex-col items-start gap-4">
              <p className="text-body text-chestnut-primary">{error}</p>
              <Button type="button" variant="outline" onClick={reload}>
                Try again
              </Button>
            </div>
          )}

          {!loading && !error && notFound && (
            <div className="flex flex-col items-start gap-4">
              <h1 className="font-heading text-h1 font-normal tracking-[-1.5px] text-chestnut-900">
                We couldn’t find that project
              </h1>
              <p className="text-body text-chestnut-900">
                It may have been moved or the link may be wrong.
              </p>
              <Button asChild>
                <Link to="/projects">Browse projects</Link>
              </Button>
            </div>
          )}

          {ready && pattern && comingSoon && (
            <div className="overflow-hidden rounded-lg border border-brand-border bg-white">
              <ComingSoonBand className="py-4" />
              <div className="flex flex-col items-start gap-4 p-6">
                <h1 className="font-heading text-h1 font-normal tracking-[-1.5px] text-chestnut-900">
                  {pattern.pattern_name}
                </h1>
                <p className="text-body text-chestnut-900">
                  We’re still working on the instructions for this project. Check
                  back soon, or start with another one.
                </p>
                <Button asChild>
                  <Link to="/projects">Browse projects</Link>
                </Button>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  )
}
