import { Link } from 'react-router'
import { BookmarkButton } from '@/components/patterns/BookmarkButton'
import { ComingSoonBand } from '@/components/patterns/ComingSoonBand'
import { Button } from '@/components/ui/button'
import type { PatternListing } from '@/hooks/usePatterns'
import { cn } from '@/lib/utils'

interface PatternCardProps {
  pattern: PatternListing
  bookmarked: boolean
  onToggleBookmark: (patternId: number) => Promise<void>
  // The reader is going for this project (pointer over it, or keyboard on it):
  // the page can start loading its steps.
  onIntent: (slug: string) => void
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

// A project in the list, flat like the overview and reader: a hairline edge,
// no shadow, no lift. The photo sits in the reader's 3:2 frame on Blush with
// the whole picture shown, then the name, a byline, and a short description.
export function PatternCard({
  pattern,
  bookmarked,
  onToggleBookmark,
  onIntent,
}: PatternCardProps) {
  const { stepCount, stageCount } = pattern
  // "5 stages, 29 steps total", or "8 steps" without stages. Projects that
  // are not available yet show their level only.
  const hasSteps = !pattern.coming_soon && stepCount > 0
  const counts =
    !hasSteps
      ? null
      : stageCount > 0
        ? `${plural(stageCount, 'stage')}, ${plural(stepCount, 'step')} total`
        : plural(stepCount, 'step')

  return (
    <div
      onPointerEnter={hasSteps ? () => onIntent(pattern.slug) : undefined}
      onFocus={hasSteps ? () => onIntent(pattern.slug) : undefined}
      className={cn(
        'relative flex flex-col overflow-hidden rounded-2xl border border-hairline bg-paper',
        !pattern.coming_soon && [
          // The whole card is the link target (see the stretched link below),
          // so hover, pressed and focus are driven by that link.
          'transition-colors duration-150 motion-reduce:transition-none',
          'has-[a:hover]:bg-chestnut-tertiary',
          'has-[a:active]:bg-tint-pressed',
          'has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-chestnut-900',
        ],
      )}
    >
      {pattern.image_url && (
        <img
          src={pattern.image_url}
          // The heading below names the project, so the photo adds nothing to
          // read out.
          alt=""
          loading="lazy"
          className={cn(
            'aspect-[3/2] w-full border-b border-hairline bg-chestnut-tertiary object-contain',
            pattern.coming_soon && 'grayscale',
          )}
        />
      )}
      {pattern.coming_soon && <ComingSoonBand />}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h2 className="font-heading text-section font-normal text-chestnut-900">
          {pattern.pattern_name}
        </h2>
        <div className="text-body-sm text-chestnut-label">
          <p className="font-medium">{pattern.skill_level}</p>
          {counts && <p>{counts}</p>}
        </div>
        <p className="line-clamp-4 text-body text-chestnut-900">
          {pattern.pattern_description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          {pattern.coming_soon ? (
            <p className="text-body-sm font-medium text-chestnut-label">
              Instructions aren’t available yet.
            </p>
          ) : (
            // The card draws the focus ring, so the button does not.
            <Button asChild className="focus-visible:outline-0">
              <Link
                viewTransition
                to={`/projects/${pattern.slug}/instructions`}
                className="after:absolute after:inset-0 after:content-['']"
              >
                Start project
                <span className="sr-only">: {pattern.pattern_name}</span>
              </Link>
            </Button>
          )}
          <div className="relative z-10">
            <BookmarkButton
              patternId={pattern.id}
              projectName={pattern.pattern_name}
              bookmarked={bookmarked}
              onToggle={onToggleBookmark}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
