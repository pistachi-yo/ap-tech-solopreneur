import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { Header } from '@/components/landing/Header'
import { StepToggle } from '@/components/patterns/StepToggle'
import { ReaderBar } from '@/components/reader/ReaderBar'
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
  const stage =
    sections.length > 0 && step.section_id !== null
      ? (sections.find((section) => section.id === step.section_id)?.title ?? null)
      : null
  const here = stepPath(slug, step.step_number)
  const hasPhoto = Boolean(step.image_url)
  const completed = completedIds.has(step.id)

  return (
    <StepReaderView
      contentKey={step.id}
      bar={
        <ReaderBar
          position={located.index + 1}
          total={total}
          stageTitle={stage}
          percent={percent}
          experienced={experienced}
          onExperiencedChange={setExperienced}
          overviewHref={overview}
        />
      }
      prev={
        <StepSnippet
          direction="prev"
          step={prevStep}
          completed={prevStep ? completedIds.has(prevStep.id) : false}
          onSelect={() => goTo(prevStep)}
        />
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
            className="flex min-h-11 w-full shrink-0 items-center justify-center border-t border-brand-border/60 bg-white px-3 text-body-sm font-semibold text-chestnut-primary underline underline-offset-2"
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
        />
      }
      thumbnail={
        hasPhoto && !photoVisible ? (
          <button
            type="button"
            onClick={() => onViewerChange(true)}
            className="flex min-h-11 w-full shrink-0 items-center gap-3 border-b border-brand-border/60 bg-white px-3 py-1 text-left text-body-sm text-chestnut-900 outline-none focus-visible:ring-2 focus-visible:ring-chestnut-primary focus-visible:ring-inset"
          >
            <img
              src={step.image_url ?? undefined}
              alt=""
              className="h-8 w-11 rounded object-cover"
            />
            <span>
              <span className="font-semibold">Step {step.step_number} photo</span> · Tap to enlarge
            </span>
          </button>
        ) : null
      }
      heading={
        <div>
          <p className="text-body-sm font-semibold text-chestnut-primary">
            Step {step.step_number}
          </p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="flex items-start gap-2 font-heading font-normal text-chestnut-900 outline-none text-[length:calc(var(--reader-text)*1.45)] leading-tight @3xl:text-[length:calc(var(--reader-text)*1.65)]"
          >
            {completed && (
              <span
                aria-hidden="true"
                className="mt-[0.15em] flex size-[1em] shrink-0 items-center justify-center rounded-full bg-[#566a3a] text-white"
              >
                <Check className="size-[0.7em]" />
              </span>
            )}
            <span>
              {title}
              {completed && <span className="sr-only"> (completed)</span>}
            </span>
          </h1>
        </div>
      }
      content={
        <>
          <p className="whitespace-pre-line text-chestnut-900 text-[length:var(--reader-text)] leading-relaxed @3xl:text-[length:calc(var(--reader-text)*1.11)]">
            {step.description}
          </p>
          {progressError && (
            <p role="alert" className="text-body-sm text-chestnut-primary">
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
      actions={
        <div className="shrink-0 border-t border-brand-border/60 bg-white p-3">
          <StepToggle
            stepId={step.id}
            completed={completed}
            onToggle={toggle}
            className="min-h-11 w-full text-body"
          />
        </div>
      }
    />
  )
}
