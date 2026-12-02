import { Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface BookmarkButtonProps {
  patternId: number
  projectName: string
  bookmarked: boolean
  onToggle: (patternId: number) => Promise<void>
}

export function BookmarkButton({
  patternId,
  projectName,
  bookmarked,
  onToggle,
}: BookmarkButtonProps) {
  // Bookmarks are saved in this browser.
  function handleClick() {
    void onToggle(patternId)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-pressed={bookmarked}
      // One name for both states: aria-pressed says whether it is on, so the
      // label must not flip too.
      aria-label={`Bookmark ${projectName}`}
      onClick={handleClick}
    >
      <Bookmark
        className={cn(
          'size-5',
          bookmarked && 'fill-chestnut-primary text-chestnut-primary',
        )}
      />
    </Button>
  )
}
