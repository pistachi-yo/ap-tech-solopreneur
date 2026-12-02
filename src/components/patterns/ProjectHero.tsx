import { Progress } from '@/components/reader/Progress'
import type { Pattern } from '@/types/database'

interface ProjectHeroProps {
  pattern: Pattern
  // null when there is nothing to show (signed out, or no steps yet).
  percent: number | null
  // "14 of 22 steps done", shown under the name. Null with the bar.
  doneLabel?: string | null
}

// The top of the overview, on paper like the reader: the photo of the finished
// project in the reader's own frame (3:2, never taller than 40% of the screen,
// the whole picture shown), then the project name with its short description
// under it, and how far along you are. Spacing groups what belongs together:
// 12px inside the title and description, 8px inside the count and its bar, and
// 20px between those three groups and the photo.
export function ProjectHero({
  pattern,
  percent,
  doneLabel = null,
}: ProjectHeroProps) {
  const photo = pattern.image_url
  const description = pattern.pattern_description?.trim()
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
        <h1
          id="project-title"
          className="font-heading text-[30px] leading-[38px] font-normal tracking-[-0.005em] text-balance text-chestnut-900 md:text-[34px]"
        >
          {pattern.pattern_name}
        </h1>
        {description && <p className="text-body text-chestnut-900">{description}</p>}
      </div>
      {(doneLabel || percent !== null) && (
        <div className="flex flex-col gap-2">
          {doneLabel && (
            <p className="text-body-sm font-semibold text-chestnut-label">{doneLabel}</p>
          )}
          {percent !== null && <Progress percent={percent} label="compact" tone="onLight" />}
        </div>
      )}
    </section>
  )
}
