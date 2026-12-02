// The top of the home page, on paper: the headline and a short intro with one
// action, and the photo beside it from 1024px (below it on phones). The button
// is full width on phones.

import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section className="px-6 pt-6 pb-10 lg:pt-6 lg:pb-14">
      <div className="mx-auto grid max-w-page gap-8 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-[34px] leading-[42px] font-normal tracking-[-0.005em] text-balance text-chestnut-900 lg:text-[44px] lg:leading-[54px] lg:tracking-[-0.01em]">
            Learn to sew from simple projects
          </h1>

          <p className="text-body text-chestnut-900">
            At Unpicked, you’ll find super simple projects to kick off your
            sewing skills.
          </p>

          <p className="text-body text-chestnut-900">
            When we say step-by-step, <em>we mean it.</em>
          </p>

          <Button
            asChild
            size="lg"
            className="mt-2 w-full sm:w-auto sm:self-start"
          >
            <Link to="/projects">Start sewing</Link>
          </Button>
        </div>

        <img
          src="/landing/hero.png"
          alt="Hands sewing a pink patterned fabric"
          width={604}
          height={453}
          className="aspect-[4/3] w-full rounded-2xl object-cover"
        />
      </div>
    </section>
  )
}
