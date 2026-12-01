import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { Header } from '@/components/landing/Header'
import { ReaderBar } from '@/components/reader/ReaderBar'
import { StepAction } from '@/components/reader/StepAction'
import { StepNotes } from '@/components/reader/StepNotes'
import { StepPhoto } from '@/components/reader/StepPhoto'
import { StepReaderView } from '@/components/reader/StepReaderView'
import { StepSnippet } from '@/components/reader/StepSnippet'
import { Button } from '@/components/ui/button'
import { useExperiencedMode } from '@/hooks/useExperiencedMode'
import { usePatternSteps } from '@/hooks/usePatternSteps'
import { useStepProgress } from '@/hooks/useStepProgress'
import { useWakeLock } from '@/hooks/useWakeLock'
import { locateStep, overviewPath, parseStepParam, stepPath } from '@/lib/stepNav'
import type { PatternStep } from '@/types/database'

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)
  )
}

// One step at a time, chosen by the URL. Marking a step complete never moves
// the reader; only Back, Next and the snippets do.
export default function StepReader() {
  const { slug, step: stepParam } = useParams()
  const navigate = useNavigate()
  const [experienced, setExperienced] = useExperiencedMode()
  const { pattern, steps, sections, stepLinks, notes, loading, error, notFound, reload } =
    usePatternSteps(slug ?? null)
  const stepIds = useMemo(() => steps.map((step) => step.id), [steps])
  const { completedIds, toggle, error: progressError } = useStepProgress(stepIds)

  useWakeLock()

  const stepNumber = parseStepParam(stepParam)
  const located = stepNumber === null ? null : locateStep(steps, stepNumber)
  const step = located ? steps[located.index] : null
  const comingSoon = pattern?.coming_soon === true
  const ready = !loading && !error && !notFound && pattern !== null && !comingSoon

  // Photo visibility and the viewer are remembered with the step they belong
  // to, so they reset on their own when the step changes.
  const stepId = step?.id ?? null
  const [visibility, setVisibility] = useState<{ id: number | null; visible: boolean } | null>(null)
  const [viewerFor, setViewerFor] = useState<number | null>(null)
  const photoVisible = visibility?.id === stepId ? visibility.visible : true
  const viewerOpen = stepId !== null && viewerFor === stepId
  const onVisibilityChange = useCallback(
    (visible: boolean) => setVisibility({ id: stepId, visible }),
    [stepId],
  )
  const onViewerChange = useCallback(
    (open: boolean) => setViewerFor(open ? stepId : null),
    [stepId],
  )

  const headingRef = useRef<HTMLHeadingElement>(null)
  const goTo = useCallback(
    (target: PatternStep | null) => {
      if (target && slug) navigate(stepPath(slug, target.step_number))
    },
    [navigate, slug],
  )

  // Screen readers hear the change: focus moves to the new step's heading.
  useEffect(() => {
    if (stepId !== null) headingRef.current?.focus({ preventScroll: true })
  }, [stepId])

  const title = step ? (step.title ?? `Step ${step.step_number}`) : null
  useEffect(() => {
    if (!step || !pattern || !title) return
    const previous = document.title
    document.title = `Step ${step.step_number}: ${title} · ${pattern.pattern_name}`
    return () => {
      document.title = previous
    }
  }, [step, pattern, title])

  const prevStep = located?.prev ?? null
  const nextStep = located?.next ?? null
  // Fetch the neighbouring steps' photos ahead, so moving to them shows the
  // picture at once.
  useEffect(() => {
    for (const neighbour of [prevStep, nextStep]) {
      if (neighbour?.image_url) new Image().src = neighbour.image_url
    }
  }, [prevStep, nextStep])
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      if (isTypingTarget(event.target) || document.querySelector('dialog[open]')) return
      if (event.key === 'ArrowLeft') goTo(prevStep)
      else if (event.key === 'ArrowRight') goTo(nextStep)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goTo, prevStep, nextStep])

  const overview = slug ? overviewPath(slug) : '/projects'

  if (!ready || !located || !step || !pattern || !slug) {
    return (
      <div className="min-h-svh bg-chestnut-tertiary">
        <Header />
        <main className="mx-auto max-w-4xl px-3 pt-8 pb-6 sm:px-6">
          {loading && (
            <div className="flex flex-col gap-6" aria-busy="true">
              <div className="h-12 w-2/3 animate-pulse rounded-lg bg-brand-border/30" />
              <div className="h-80 animate-pulse rounded-lg bg-brand-border/30" />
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
          {!loading && !error && (
            <div className="flex flex-col items-start gap-4">
              <h1 className="font-heading text-h1 font-normal tracking-[-1.5px] text-chestnut-900">
                {notFound || pattern === null
                  ? 'We couldn’t find that project'
                  : comingSoon
                    ? 'These instructions are coming soon'
                    : 'We couldn’t find that step'}
              </h1>
              <p className="text-body text-chestnut-900">
                It may have been moved or the link may be wrong.
              </p>
              <Button asChild>
                <Link to={notFound || pattern === null || comingSoon ? '/projects' : overview}>
                  {notFound || pattern === null || comingSoon
                    ? 'Browse projects'
                    : 'Back to overview'}
                </Link>
              </Button>
            </div>
          )}
        </main>
      </div>
    )
  }

  const total = steps.length
  const completedCount = steps.filter((s) => completedIds.has(s.id)).length
  const percent = total > 0 ? (completedCount / total) * 100 : 0
  const here = stepPath(slug, step.step_number)
  const hasPhoto = Boolean(step.image_url)
  const completed = completedIds.has(step.id)

  return (
    <StepReaderView
      contentKey={step.id}
      bar={
        <ReaderBar
          slug={slug}
          projectName={pattern.pattern_name}
          percent={percent}
          experienced={experienced}
          onExperiencedChange={setExperienced}
          overviewHref={overview}
          steps={steps}
          sections={sections}
          currentStepId={step.id}
          completedIds={completedIds}
        />
      }
      prev={
        // Not shown until at least one step is done, so a project that has not
        // been started opens straight on its step.
        completedCount > 0 ? (
          <StepSnippet
            direction="prev"
            step={prevStep}
            completed={prevStep ? completedIds.has(prevStep.id) : false}
            onSelect={() => goTo(prevStep)}
          />
        ) : null
      }
      next={
        nextStep ? (
          <StepSnippet
            direction="next"
            step={nextStep}
            completed={completedIds.has(nextStep.id)}
            onSelect={() => goTo(nextStep)}
          />
        ) : (
          <Link
            to={overview}
            className="flex min-h-11 shrink-0 items-center justify-center rounded-control border border-brand-border/60 bg-white/50 px-3 text-body font-semibold text-chestnut-primary underline underline-offset-2 outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
          >
            Back to overview
          </Link>
        )
      }
      photo={
        <StepPhoto
          key={step.id}
          src={step.image_url}
          alt={title ?? ''}
          credit={step.image_credit}
          onVisibilityChange={onVisibilityChange}
          open={viewerOpen}
          onOpenChange={onViewerChange}
          // Experienced mode starts with the photo folded into the strip.
          inline={!experienced}
        />
      }
      thumbnail={
        hasPhoto && (experienced || !photoVisible) ? (
          <button
            type="button"
            onClick={() => onViewerChange(true)}
            className="flex min-h-11 shrink-0 items-center gap-3 rounded-control border border-brand-border/60 bg-white px-1.5 py-1 text-left text-body text-chestnut-900 outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-chestnut-900"
          >
            <img
              src={step.image_url ?? undefined}
              alt=""
              className="h-8 w-11 rounded-control object-cover"
            />
            <span>
              <span className="font-semibold">Photo</span> · Tap to enlarge
            </span>
          </button>
        ) : null
      }
      heading={
        <div>
          <p className="flex items-center gap-2 text-body font-semibold text-chestnut-label">
            Step {step.step_number}
            {completed && (
              <span
                aria-hidden="true"
                className="flex size-[1.25em] shrink-0 items-center justify-center rounded-full bg-[#566a3a] text-white"
              >
                <Check className="size-[0.75em]" />
              </span>
            )}
          </p>
          {/* Decorative saffron accent. */}
          <span
            aria-hidden="true"
            className="mt-2 mb-3 block h-[3px] w-7 rounded-full bg-saffron-strong"
          />
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-heading text-step font-semibold text-chestnut-900 outline-none @3xl:text-step-lg"
          >
            {title}
            {completed && <span className="sr-only"> (completed)</span>}
          </h1>
        </div>
      }
      content={
        <>
          <p className="whitespace-pre-line text-reader text-chestnut-900">
            {step.description}
          </p>
          {progressError && (
            <p role="alert" className="text-body text-chestnut-primary">
              {progressError}
            </p>
          )}
          <StepNotes
            key={step.id}
            notes={notes.get(step.id) ?? []}
            links={stepLinks.get(step.id) ?? []}
            experienced={experienced}
            returnTo={here}
          />
        </>
      }
      actions={<StepAction stepId={step.id} completed={completed} onToggle={toggle} />}
    />
  )
}
