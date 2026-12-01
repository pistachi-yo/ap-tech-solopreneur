import { ArrowLeft } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { Header } from '@/components/landing/Header'
import { ComingSoonBand } from '@/components/patterns/ComingSoonBand'
import { LegacyInstructionsRedirect } from '@/components/patterns/LegacyInstructionsRedirect'
import { ModeToggle } from '@/components/patterns/ModeToggle'
import { ProjectOverview } from '@/components/patterns/ProjectOverview'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useChecklistProgress } from '@/hooks/useChecklistProgress'
import { useExperiencedMode } from '@/hooks/useExperiencedMode'
import { usePatternSteps } from '@/hooks/usePatternSteps'
import { useStepProgress } from '@/hooks/useStepProgress'
import { useAuth } from '@/lib/auth'
import { getProgressMessage } from '@/lib/progressMessage'
import { firstUnfinished, stepPath } from '@/lib/stepNav'

// The project overview: what you need, the stages, and a way into the reader.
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
    sections,
    checklist,
    skills,
    loading,
    error,
    notFound,
    reload,
  } = usePatternSteps(slug)
  const stepIds = useMemo(() => steps.map((step) => step.id), [steps])
  const itemIds = useMemo(() => checklist.map((item) => item.id), [checklist])
  const { completedIds } = useStepProgress(stepIds)
  const { checkedIds, toggle: toggleItem } = useChecklistProgress(itemIds)

  const completedCount = steps.filter((step) => completedIds.has(step.id)).length
  const percent = steps.length > 0 ? (completedCount / steps.length) * 100 : 0
  const progressMessage = getProgressMessage(percent)
  const ready = !loading && !error && !notFound
  // Projects marked "coming soon" never show their steps, even via a direct link.
  const comingSoon = pattern?.coming_soon === true
  const instructionsView = ready && pattern !== null && !comingSoon
  const showProgress = instructionsView && !!user && steps.length > 0

  const sectionProgress = new Map(
    sections.map((section) => {
      const inSection = steps.filter((step) => step.section_id === section.id)
      return [
        section.id,
        {
          done: inSection.filter((step) => completedIds.has(step.id)).length,
          total: inSection.length,
        },
      ] as const
    }),
  )
  const sectionFirstStep = new Map<number, number>()
  for (const step of steps) {
    if (step.section_id !== null && !sectionFirstStep.has(step.section_id)) {
      sectionFirstStep.set(step.section_id, step.step_number)
    }
  }

  // Start / Continue / Start again. Progress only exists for signed-in readers.
  const allDone = steps.length > 0 && completedCount === steps.length
  const resumeStep = user ? firstUnfinished(steps, completedIds) : null
  const startStep = resumeStep ?? steps[0] ?? null
  let startLabel = 'Start'
  if (user && allDone) startLabel = 'Start again'
  else if (user && completedCount > 0 && resumeStep) {
    startLabel = `Continue at step ${resumeStep.step_number}`
  }

  return (
    <div className="min-h-svh bg-chestnut-tertiary">
      <Header />
      {instructionsView && pattern && (
        // White on chestnut-primary (#953623) is well above AAA for all text sizes.
        <section className="bg-chestnut-primary">
          <div className="mx-auto max-w-4xl px-3 pt-6 pb-10 sm:px-6">
            <Link
              to="/projects"
              className="mb-6 inline-flex items-center gap-2 text-body-sm font-medium text-white hover:underline"
            >
              <ArrowLeft className="size-4" />
              All projects
            </Link>
            <h1 className="font-heading text-h1 font-normal tracking-[-1.5px] text-white">
              {pattern.pattern_name}
            </h1>
          </div>
        </section>
      )}

      {!instructionsView && (
        <main className="mx-auto max-w-4xl px-3 pt-8 pb-6 sm:px-6">
          <Link
            to="/projects"
            className="mb-6 inline-flex items-center gap-2 text-body-sm font-medium text-chestnut-900 hover:underline"
          >
            <ArrowLeft className="size-4" />
            All projects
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

      {showProgress && (
        <div className="w-full border-y border-brand-border bg-white">
          <div className="mx-auto max-w-4xl px-3 py-5 sm:px-6">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <p className="font-heading text-2xl font-normal text-chestnut-900">
                {allDone
                  ? `All ${steps.length} steps done. Take a bow, you did it!`
                  : `${completedCount} of ${steps.length} steps done`}
              </p>
              <p className="text-body font-medium text-chestnut-primary">
                {Math.round(percent)}%
              </p>
            </div>
            <Progress
              value={percent}
              className="h-4"
              aria-label="Steps completed"
            />
            {progressMessage && (
              <p
                aria-live="polite"
                className="mt-3 text-body-sm font-medium text-chestnut-primary"
              >
                {progressMessage}
              </p>
            )}
          </div>
        </div>
      )}

      {instructionsView && pattern && slug && (
        <div className="mx-auto flex max-w-4xl flex-col gap-6 px-3 pt-8 pb-8 sm:px-6">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            {startStep ? (
              <Button asChild className="min-h-11 px-5 text-body">
                <Link to={stepPath(slug, startStep.step_number)}>
                  {startLabel}
                </Link>
              </Button>
            ) : (
              <p className="text-body text-chestnut-900">
                The steps for this project are coming soon.
              </p>
            )}
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <ModeToggle experienced={experienced} onChange={setExperienced} />
              {experienced && (
                <p className="text-body-sm text-mushroom-primary">
                  Additional tips and hints for beginners are hidden.
                </p>
              )}
            </div>
          </div>

          <ProjectOverview
            slug={slug}
            sectionFirstStep={sectionFirstStep}
            checklist={checklist}
            skills={skills}
            sections={sections}
            sectionProgress={sectionProgress}
            checkedIds={checkedIds}
            onToggleItem={toggleItem}
            experienced={experienced}
          />
        </div>
      )}
    </div>
  )
}
