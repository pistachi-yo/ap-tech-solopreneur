import { useState } from 'react'
import { Header } from '@/components/landing/Header'
import { PatternCard } from '@/components/patterns/PatternCard'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { useBookmarks } from '@/hooks/useBookmarks'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { prefetchPatternSteps } from '@/hooks/usePatternSteps'
import { usePatterns } from '@/hooks/usePatterns'

const ALL_LEVELS = 'All'
const LEVEL_ORDER = ['Beginner', 'Intermediate', 'Advanced']

export default function Patterns() {
  const { patterns, loading, error, reload } = usePatterns()
  const { bookmarkedIds, toggle, error: bookmarkError } = useBookmarks()
  const [skillLevel, setSkillLevel] = useState(ALL_LEVELS)

  useDocumentTitle('Projects · Unpicked')

  // Offer only the levels that exist, in a sensible order.
  const levels = Array.from(new Set(patterns.map((pattern) => pattern.skill_level)))
    .sort((a, b) => {
      const rank = (level: string) => {
        const index = LEVEL_ORDER.indexOf(level)
        return index === -1 ? LEVEL_ORDER.length : index
      }
      return rank(a) - rank(b) || a.localeCompare(b)
    })
  const visiblePatterns =
    skillLevel === ALL_LEVELS
      ? patterns
      : patterns.filter((pattern) => pattern.skill_level === skillLevel)

  // Read out by screen readers: what is loading, and how many projects the
  // list is showing after the skill level is changed.
  const count = visiblePatterns.length
  const status = loading
    ? 'Loading projects'
    : error || patterns.length === 0
      ? ''
      : `${count} project${count === 1 ? '' : 's'}${skillLevel === ALL_LEVELS ? '' : ` for ${skillLevel}`}`

  return (
    <div className="min-h-svh bg-paper">
      <Header />
      <main className="mx-auto flex max-w-page flex-col gap-6 px-6 pt-6 pb-10 lg:pt-10">
        <h1 className="font-heading text-title font-normal text-balance text-chestnut-900 md:text-title-lg">
          Find your next project here.
        </h1>

        <p role="status" className="sr-only">
          {status}
        </p>

        {/* Only worth showing when there is a level to choose. On a very
            narrow screen the label sits above the select. */}
        {levels.length > 1 && (
          <div className="flex flex-col items-start gap-2 min-[360px]:flex-row min-[360px]:items-center min-[360px]:gap-6">
            <Label htmlFor="skill-level" className="shrink-0 text-body min-[360px]:w-24">
              Skill level
            </Label>
            <div className="w-full max-w-52">
              <Select
                id="skill-level"
                className="h-12 border-chestnut-control bg-paper pl-4 text-body"
                value={skillLevel}
                onChange={(event) => setSkillLevel(event.target.value)}
              >
                <option value={ALL_LEVELS}>{ALL_LEVELS}</option>
                {levels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        )}

        {bookmarkError && (
          <p role="alert" className="text-body-sm text-chestnut-primary">
            {bookmarkError}
          </p>
        )}

        {loading && (
          <div
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            aria-busy="true"
          >
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="h-96 animate-pulse rounded-2xl bg-chestnut-tertiary"
              />
            ))}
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

        {!loading && !error && patterns.length === 0 && (
          <p className="text-body text-chestnut-900">
            No projects yet. Check back soon!
          </p>
        )}

        {!loading && !error && patterns.length > 0 && visiblePatterns.length === 0 && (
          <p className="text-body text-chestnut-900">
            No projects match this skill level yet.
          </p>
        )}

        {!loading && !error && visiblePatterns.length > 0 && (
          // role="list" keeps the list announced where the reset hides the bullets.
          <ul role="list" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visiblePatterns.map((pattern) => (
              <li key={pattern.id} className="grid">
                <PatternCard
                  pattern={pattern}
                  bookmarked={bookmarkedIds.has(pattern.id)}
                  onToggleBookmark={toggle}
                  onIntent={prefetchPatternSteps}
                />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
