import { Progress } from '@/components/reader/Progress'
import type { Pattern } from '@/types/database'

interface ProjectHeroProps {
  pattern: Pattern
  // null when there is nothing to show (signed out, or no steps yet).
  percent: number | null
  // For the byline under the name: how many steps in all, and how many stages
  // (the project's sections) they fall into. Zero stages leaves out the stage
  // count; zero steps leaves out the byline.
  stepCount?: number
  stageCount?: number
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

// The top of the overview, on paper like the reader: the photo of the finished
// project in the reader's own frame (3:2, never taller than 40% of the screen,
// the whole picture shown), then the project name with its short description
// under it, and how far along you are. Spacing groups what belongs together:
// the title and its byline sit 4px apart, the description 12px under them, and
// 20px separates those from the photo and the progress bar.
export function ProjectHero({
  pattern,
  percent,
  stepCount = 0,
  stageCount = 0,
}: ProjectHeroProps) {
  const photo = pattern.image_url
  const description = pattern.pattern_description?.trim()
  // "5 key steps, 29 steps in total", or just "8 steps" for a project without
  // stages.
  const byline =
    stepCount === 0
      ? null
      : stageCount > 0
        ? `${plural(stageCount, 'key step')}, ${plural(stepCount, 'step')} in total`
        : plural(stepCount, 'step')
  return (
    <section aria-labelledby="project-title" className="flex flex-col gap-5">
      {photo && (
        <div className="aspect-[3/2] max-h-[40svh] min-h-30 w-full overflow-hidden rounded-xl bg-chestnut-tertiary">
          <img
            src={photo}
            alt={`The finished ${pattern.pattern_name}`}
            className="size-full object-contain"
          />
        </div>
      )}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h1
            id="project-title"
            className="font-heading text-[30px] leading-[38px] font-normal tracking-[-0.005em] text-balance text-chestnut-900 md:text-[34px]"
          >
            {pattern.pattern_name}
          </h1>
          {byline && <p className="text-body-sm text-chestnut-label">{byline}</p>}
        </div>
        {description && <p className="text-body text-chestnut-900">{description}</p>}
      </div>
      {percent !== null && <Progress percent={percent} label="compact" tone="onLight" />}
    </section>
  )
}
