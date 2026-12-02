import { lazy, Suspense, useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { Header } from '@/components/landing/Header'
import { BackButton } from '@/components/patterns/BackButton'
import { Button } from '@/components/ui/button'
import { useResource } from '@/hooks/useResource'

// The markdown renderer is the heaviest part of the site's code and only this
// page needs it, so it loads on its own, starting as soon as the page opens
// (alongside the text being fetched) rather than when the text arrives.
const loadMarkdownBody = () =>
  import('@/components/resources/MarkdownBody').then((module) => ({
    default: module.MarkdownBody,
  }))
const MarkdownBody = lazy(loadMarkdownBody)

function BodySkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="h-12 w-2/3 animate-pulse rounded-lg bg-brand-border/30" />
      <div className="h-64 animate-pulse rounded-lg bg-brand-border/30" />
    </div>
  )
}

// Only same-site paths are accepted as a "back" target.
function backTarget(state: unknown): string {
  const from =
    state && typeof state === 'object' && 'from' in state
      ? (state as { from: unknown }).from
      : null
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
    ? from
    : '/projects'
}

export default function Resource() {
  const { slug } = useParams()
  const location = useLocation()
  const { resource, loading, error, notFound, reload } = useResource(slug)
  const back = backTarget(location.state)

  useEffect(() => {
    void loadMarkdownBody()
  }, [])

  return (
    <div className="min-h-svh bg-chestnut-tertiary">
      <Header />
      <main className="mx-auto max-w-3xl px-3 py-8 sm:px-6">
        <BackButton to={back} className="mb-6">
          {back === '/projects' ? 'Back to projects' : 'Back to the project'}
        </BackButton>

        {loading && <BodySkeleton />}

        {!loading && error && (
          <div role="alert" className="flex flex-col items-start gap-4">
            <p className="text-body text-chestnut-primary">{error}</p>
            <Button type="button" variant="secondary" onClick={reload}>
              Try again
            </Button>
          </div>
        )}

        {!loading && !error && notFound && (
          <div className="flex flex-col items-start gap-4">
            <h1 className="font-heading text-h1 font-normal tracking-[-1.5px] text-chestnut-900">
              We couldn’t find that page
            </h1>
            <p className="text-body text-chestnut-900">
              It may have been moved or the link may be wrong.
            </p>
            <Button asChild>
              <Link to="/projects">Browse projects</Link>
            </Button>
          </div>
        )}

        {!loading && !error && resource && (
          <article>
            <h1 className="font-heading text-h1 font-normal tracking-[-1.5px] text-chestnut-900">
              {resource.title}
            </h1>
            {resource.summary && (
              <p className="mt-3 text-body text-chestnut-label">
                {resource.summary}
              </p>
            )}
            <div className="mt-6">
              <Suspense fallback={<BodySkeleton />}>
                <MarkdownBody markdown={resource.body_md} />
              </Suspense>
            </div>
          </article>
        )}
      </main>
    </div>
  )
}
