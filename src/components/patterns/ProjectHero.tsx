import { Progress } from '@/components/reader/Progress'
import { Segmented } from '@/components/reader/Segmented'
import type { Pattern } from '@/types/database'

interface ProjectHeroProps {
  pattern: Pattern
  // null when there is nothing to show (signed out, or no steps yet).
  percent: number | null
  // "14 of 22 steps done", shown under the name. Null with the bar.
  doneLabel?: string | null
  experienced: boolean
  onExperiencedChange: (experienced: boolean) => void
}

// The top of the overview, on paper like the reader: a small photo beside the
// project name, how far along you are, and the experience level. The photo is
// a thumbnail so the way into the steps stays on the first screen.
export function ProjectHero({
  pattern,
  percent,
  doneLabel = null,
  experienced,
  onExperiencedChange,
}: ProjectHeroProps) {
  const photo = pattern.image_url
  return (
    <section aria-labelledby="project-title" className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-4">
          {photo && (
            <img
              src={photo}
              alt={`The finished ${pattern.pattern_name}`}
              className="h-[78px] w-[104px] shrink-0 rounded-xl border border-hairline bg-paper object-contain"
            />
          )}
          <div className="flex min-w-0 flex-col gap-1">
            <h1
              id="project-title"
              className="font-heading text-[30px] leading-[38px] font-normal tracking-[-0.005em] text-balance text-chestnut-900 md:text-[34px]"
            >
              {pattern.pattern_name}
            </h1>
            {doneLabel && (
              <p className="text-body-sm font-semibold text-chestnut-label">{doneLabel}</p>
            )}
          </div>
        </div>
        {percent !== null && <Progress percent={percent} label="compact" tone="onLight" />}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-body leading-6 font-semibold text-chestnut-label">Select instructions type</p>
        <Segmented
          label="Select instructions type"
          value={experienced ? 'experienced' : 'beginner'}
          onChange={(value) => onExperiencedChange(value === 'experienced')}
          options={[
            { value: 'beginner', content: 'Beginner' },
            { value: 'experienced', content: 'Experienced' },
          ]}
        />
        <p className="text-body text-chestnut-label">
          {experienced
            ? 'Instructions only for more experienced sewists.'
            : 'Includes detailed instructions and additional tips to help understand each step.'}
        </p>
      </div>
    </section>
  )
}
