import { Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface BookmarkButtonProps {
  patternId: number
  bookmarked: boolean
  onToggle: (patternId: number) => Promise<void>
}

export function BookmarkButton({
  patternId,
  bookmarked,
  onToggle,
}: BookmarkButtonProps) {
  // Works signed out too: bookmarks are saved in this browser.
  function handleClick() {
    void onToggle(patternId)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-pressed={bookmarked}
      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this project'}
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
