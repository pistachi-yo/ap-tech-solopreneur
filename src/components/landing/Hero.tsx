// The top of the home page, on paper: the headline, a short intro, one action
// and a line saying no account is needed, with the photo beside it from 1024px
// (below it on phones). The button is full width on phones. The copy is about
// how Unpicked teaches, not about any one project.

import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section className="px-6 pt-2 pb-12 lg:pt-10 lg:pb-18">
      <div className="mx-auto grid max-w-page gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-6">
        <div className="flex flex-col gap-5 lg:col-span-5">
          <h1 className="font-heading text-[40px] leading-[46px] font-normal tracking-[-0.015em] text-balance text-chestnut-900 lg:text-[56px] lg:leading-[62px]">
            When we say step-by-step, we mean it.
          </h1>

          <p className="text-body text-chestnut-900">
            Beginner sewing projects, explained one step at a time. Each step
            comes with a photo and the reason behind it, so you finish something
            real.
          </p>

          <Button
            asChild
            size="lg"
            className="mt-1 w-full sm:w-auto sm:self-start"
          >
            <Link to="/projects">Start sewing</Link>
          </Button>

          <p className="-mt-3 text-body-sm text-chestnut-label">
            Start without signing in.
          </p>
        </div>

        <picture className="block lg:col-span-6 lg:col-start-7">
          <source srcSet="/landing/hero.webp" type="image/webp" />
          <img
            src="/landing/hero.png"
            alt="Hands sewing a pink patterned fabric"
            width={604}
            height={453}
            fetchPriority="high"
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
        </picture>
      </div>
    </section>
  )
}
