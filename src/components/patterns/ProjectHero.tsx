import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { ModeToggle } from '@/components/patterns/ModeToggle'
import { Progress } from '@/components/reader/Progress'
import { cn } from '@/lib/utils'
import type { Pattern } from '@/types/database'

interface ProjectHeroProps {
  pattern: Pattern
  // null when there is nothing to show (signed out, or no steps yet).
  percent: number | null
  experienced: boolean
  onExperiencedChange: (experienced: boolean) => void
}

// The chestnut band at the top of the overview: the way back, the project
// name, and how far along you are. The mode toggle lives here because it
// changes everything below and in the reader. White on chestnut-primary is
// well above AAA for all text sizes.
export function ProjectHero({
  pattern,
  percent,
  experienced,
  onExperiencedChange,
}: ProjectHeroProps) {
  const photo = pattern.image_url
  return (
    <section
      aria-labelledby="project-title"
      className="bg-chestnut-primary text-white"
    >
      <div
        className={cn(
          'mx-auto grid max-w-4xl px-4 pt-6 pb-14 sm:px-6 md:pt-8 md:pb-[72px]',
          photo && 'md:grid-cols-[minmax(0,1fr)_360px] md:gap-x-10',
        )}
      >
        <Link
          to="/projects"
          className="inline-flex min-h-11 items-center gap-2 justify-self-start rounded-control text-body font-semibold text-white outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white md:col-start-1"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
          Back to projects
        </Link>

        {photo && (
          // On a phone the photo sits between the way back and the title; from
          // 768px it moves to the right, beside the title and progress.
          <img
            src={photo}
            alt={`The finished ${pattern.pattern_name}`}
            className="mt-2 mb-4 aspect-video w-full rounded-card object-cover md:col-start-2 md:row-span-3 md:row-start-1 md:m-0 md:aspect-[4/3] md:self-center"
          />
        )}

        <h1
          id="project-title"
          className="font-heading text-step-lg font-semibold md:col-start-1 md:mt-2 md:text-h1"
        >
          {pattern.pattern_name}
        </h1>

        <div className="mt-4 flex flex-col gap-4 md:col-start-1 md:mt-5 md:items-start">
          {percent !== null && (
            <Progress
              percent={percent}
              label="compact"
              className="md:w-full md:max-w-[420px]"
            />
          )}
          <ModeToggle
            experienced={experienced}
            onChange={onExperiencedChange}
            onDark
            fullWidth
            className="text-body font-normal md:inline-flex md:w-auto"
          />
          {experienced && (
            <p className="text-body">
              Additional tips and hints for beginners are hidden.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
