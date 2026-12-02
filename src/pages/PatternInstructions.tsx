import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { OverviewBar } from '@/components/patterns/OverviewBar'
import { ComingSoonBand } from '@/components/patterns/ComingSoonBand'
import { LegacyInstructionsRedirect } from '@/components/patterns/LegacyInstructionsRedirect'
import { ContinueCard, type ContinueMode } from '@/components/patterns/ContinueCard'
import { ExperienceToggle } from '@/components/patterns/ExperienceToggle'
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
  const showProgress = instructionsView && steps.length > 0
  // The stages a project's steps fall into, for the byline under its name.
  const stageCount = new Set(
    steps.flatMap((step) => (step.section_id === null ? [] : [step.section_id])),
  ).size

  // Start / Continue / Start again, from the account or, signed out, this browser.
  const allDone = steps.length > 0 && completedCount === steps.length
  const resumeStep = firstUnfinished(steps, completedIds)
  const startStep = resumeStep ?? steps[0] ?? null
  let mode: ContinueMode = 'start'
  if (allDone) mode = 'again'
  else if (completedCount > 0 && resumeStep) mode = 'continue'

  // The tab and screen readers name the project, like the reader pages do.
  const projectName = instructionsView && pattern ? pattern.pattern_name : null
  useEffect(() => {
    if (!projectName) return
    const previous = document.title
    document.title = projectName
    return () => {
      document.title = previous
    }
  }, [projectName])

  return (
    <div className="min-h-svh bg-paper text-chestnut-900">
      <OverviewBar />
      {instructionsView && pattern && slug && (
        <main>
          <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-6 pb-10">
            <ProjectHero
              pattern={pattern}
              percent={showProgress ? percent : null}
              stepCount={steps.length}
              stageCount={stageCount}
            />
            {/* The instructions type and the way in belong together: the setting
                decides what the steps show, so they sit 24px apart, not 32. */}
            <div className="flex flex-col gap-6">
              <ExperienceToggle
                experienced={experienced}
                onExperiencedChange={setExperienced}
              />
              <ContinueCard
                slug={slug}
                step={startStep}
                mode={mode}
                onRestart={completedCount > 0 ? reset : undefined}
                signedIn={!!user}
              />
            </div>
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
        <main className="mx-auto w-full max-w-[720px] px-6 pt-4 pb-10">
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
              <Button type="button" variant="secondary" onClick={reload}>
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
            <div className="overflow-hidden rounded-xl border border-hairline bg-paper">
              <ComingSoonBand className="px-6 py-3" />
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
