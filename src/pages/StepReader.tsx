import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ZoomIn } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { markStepDirection } from '@/lib/stepTransition'
import { Header } from '@/components/landing/Header'
import { ReaderBar } from '@/components/reader/ReaderBar'
import { FinishedScreen } from '@/components/reader/FinishedScreen'
import { ReaderPanel } from '@/components/reader/ReaderPanel'
import { StepAction } from '@/components/reader/StepAction'
import { StepNotes } from '@/components/reader/StepNotes'
import { StepPhoto } from '@/components/reader/StepPhoto'
import { StepReaderView } from '@/components/reader/StepReaderView'
import { FinishedSnippet, StepSnippet } from '@/components/reader/StepSnippet'
import { Button } from '@/components/ui/button'
import { useExperiencedMode } from '@/hooks/useExperiencedMode'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { usePatternSteps } from '@/hooks/usePatternSteps'
import { useStepProgress } from '@/hooks/useStepProgress'
import { useTextSize } from '@/hooks/useTextSize'
import {
  FINISHED_SEGMENT,
  finishedPath,
  locateStep,
  overviewPath,
  parseStepParam,
  stepPath,
} from '@/lib/stepNav'
import type { PatternStep } from '@/types/database'

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)
  )
}

// One step at a time, chosen by the URL. Marking a step complete never moves
// the reader; only Previous, Next, the steps list and the arrow keys do. After
// the last step, Next leads to the Finished screen (/instructions/finished).
export default function StepReader() {
  const { slug, step: stepParam } = useParams()
  const navigate = useNavigate()
  const [experienced, setExperienced] = useExperiencedMode()
  const [textSize, setTextSize] = useTextSize()
  const { pattern, steps, sections, stepLinks, notes, loading, error, notFound, reload } =
    usePatternSteps(slug ?? null)
  const stepIds = useMemo(() => steps.map((step) => step.id), [steps])
  const { completedIds, toggle, error: progressError } = useStepProgress(stepIds)
  // From 1024px up the options and steps sit in a rail; below, in a sheet.
  const wide = useMediaQuery('(min-width: 1024px)')
  const [sheetOpen, setSheetOpen] = useState(false)

  const isFinished = stepParam === FINISHED_SEGMENT
  const stepNumber = parseStepParam(stepParam)
  const located = stepNumber === null ? null : locateStep(steps, stepNumber)
  const step = located ? steps[located.index] : null
  const comingSoon = pattern?.coming_soon === true
  const ready = !loading && !error && !notFound && pattern !== null && !comingSoon

  // The viewer is remembered with the step it belongs to, so it closes on its
  // own when the step changes.
  const stepId = step?.id ?? null
  const [viewerFor, setViewerFor] = useState<number | null>(null)
  const viewerOpen = stepId !== null && viewerFor === stepId
  const onViewerChange = useCallback(
    (open: boolean) => setViewerFor(open ? stepId : null),
    [stepId],
  )

  const headingRef = useRef<HTMLHeadingElement>(null)
  const goTo = useCallback(
    (target: PatternStep | null) => {
      if (!target || !slug) return
      // Forward slides in from the right, back from the left. From the Finished
      // screen the only way is back.
      const forward = !isFinished && target.step_number > (stepNumber ?? 0)
      markStepDirection(forward ? 'next' : 'prev')
      navigate(stepPath(slug, target.step_number), { viewTransition: true })
    },
    [navigate, slug, isFinished, stepNumber],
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

  // On the Finished screen the previous step is the last one.
  const lastStep = steps[steps.length - 1] ?? null
  const prevStep = isFinished ? lastStep : (located?.prev ?? null)
  const nextStep = located?.next ?? null
  const onLastStep = located !== null && nextStep === null
  const goNext = useCallback(() => {
    if (nextStep) goTo(nextStep)
    else if (slug) {
      markStepDirection('next')
      navigate(finishedPath(slug), { viewTransition: true })
    }
  }, [goTo, navigate, nextStep, slug])
  const canGoNext = !isFinished && located !== null
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      if (isTypingTarget(event.target) || document.querySelector('dialog[open]')) return
      if (event.key === 'ArrowLeft') goTo(prevStep)
      else if (event.key === 'ArrowRight' && canGoNext) goNext()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goTo, goNext, prevStep, canGoNext])

  const overview = slug ? overviewPath(slug) : '/projects'

  if (ready && isFinished && pattern) return <FinishedScreen projectName={pattern.pattern_name} overviewPath={overview} />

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
              <Button type="button" variant="secondary" onClick={reload}>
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
                <Link viewTransition to={notFound || pattern === null || comingSoon ? '/projects' : overview}>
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

  const panelProps = {
    slug,
    steps,
    sections,
    currentStepId: step.id,
    finishedCurrent: false,
    completedIds,
    experienced,
    onExperiencedChange: setExperienced,
    textSize,
    onTextSizeChange: setTextSize,
    onNavigate: () => setSheetOpen(false),
  }

  return (
    <StepReaderView
      contentKey={step.id}
      textSize={textSize}
      bar={
        <ReaderBar
          projectName={pattern.pattern_name}
          percent={percent}
          overviewHref={overview}
          sheet={wide ? null : <ReaderPanel {...panelProps} />}
          sheetOpen={sheetOpen}
          onSheetOpenChange={setSheetOpen}
        />
      }
      aside={wide ? <ReaderPanel {...panelProps} showTitle /> : null}
      prev={
        prevStep ? (
          <StepSnippet
            direction="prev"
            step={prevStep}
            completed={completedIds.has(prevStep.id)}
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
        ) : onLastStep ? (
          <FinishedSnippet onSelect={goNext} />
        ) : null
      }
      photo={
        <StepPhoto
          key={step.id}
          src={step.image_url}
          alt={step.image_alt ?? title ?? ''}
          credit={step.image_credit}
          open={viewerOpen}
          onOpenChange={onViewerChange}
          // Experienced mode starts with the photo folded into the row, except on
          // desktop, where the photo always shows.
          inline={!experienced || wide}
        />
      }
      photoRow={
        hasPhoto ? (
          <button
            type="button"
            onClick={() => onViewerChange(true)}
            className={
              // Always shown in Experienced mode below 1024px; otherwise only on a short
              // phone or tablet, where the photo itself folds away. Desktop keeps
              // the photo open.
              (experienced ? 'flex min-[1024px]:hidden' : 'hidden [@media(max-height:640px)_and_(max-width:1023px)]:flex') +
              ' mode-in h-14 shrink-0 items-center gap-3 rounded-xl border border-hairline bg-chestnut-tertiary pr-3 pl-2 text-left text-body font-semibold text-chestnut-900 outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chestnut-900'
            }
          >
            <img
              src={step.image_url ?? undefined}
              alt=""
              className="h-10 w-14 rounded-lg object-contain"
            />
            <span className="flex-1">Tap to enlarge</span>
            <ZoomIn className="size-5 text-chestnut-label" aria-hidden="true" />
          </button>
        ) : null
      }
      heading={
        // The number and title are one line of text, so a long title wraps back
        // under the number.
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="font-heading text-[30px] leading-[38px] font-normal tracking-[-0.005em] text-balance text-chestnut-900 outline-none @3xl:text-[34px] @3xl:leading-[42px]"
        >
          <span
            aria-hidden="true"
            className="mr-4 text-numeral [font-feature-settings:'lnum']"
          >
            {step.step_number}
          </span>
          <span className="sr-only">Step {step.step_number}:</span>{' '}
          {title}
          {completed && <span className="sr-only"> (completed)</span>}
        </h2>
      }
      watchOut={
        <StepNotes
          key={`watch-${step.id}`}
          kinds={['watch_out']}
          notes={notes.get(step.id) ?? []}
          links={stepLinks.get(step.id) ?? []}
          experienced={experienced}
          textSize={textSize}
          returnTo={here}
        />
      }
      extras={
        <StepNotes
          key={`more-${step.id}`}
          kinds={['why', 'tip']}
          notes={notes.get(step.id) ?? []}
          links={stepLinks.get(step.id) ?? []}
          experienced={experienced}
          textSize={textSize}
          returnTo={here}
        />
      }
      content={
        <>
          {/* One paragraph per line of the description, all one size. */}
          {step.description
            .split(/\n+/)
            .filter((line) => line.trim() !== '')
            .map((line, index) => (
              <p key={index}>{line}</p>
            ))}
          {progressError && (
            <p role="alert" className="text-body text-chestnut-primary">
              {progressError}
            </p>
          )}
        </>
      }
      actions={
        <StepAction
          stepId={step.id}
          stepNumber={step.step_number}
          completed={completed}
          onToggle={toggle}
        />
      }
    />
  )
}
