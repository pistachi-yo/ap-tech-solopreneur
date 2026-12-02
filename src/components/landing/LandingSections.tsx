// The sections under the hero: what you can do without signing up, the mission
// as a plain statement, and a closing action. Nothing here is about one
// project, so the page stays true as projects are added.

import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

const FACTS = [
  {
    title: 'Read everything.',
    body: 'Every project and every step is open to read.',
  },
  {
    title: 'Keep your place.',
    body: 'Ticks, bookmarks and progress save on this device.',
  },
  {
    title: 'Sign in when you like.',
    body: 'Whatever you saved joins your account.',
  },
]

const sectionHeading =
  'font-heading text-[30px] leading-[38px] font-normal tracking-[-0.005em] text-balance text-chestnut-900 lg:text-[34px] lg:leading-[42px]'

export function NoSignUp() {
  return (
    <section className="border-y border-hairline bg-chestnut-tertiary px-6 py-12 lg:py-20">
      <div className="mx-auto flex max-w-page flex-col gap-5 lg:grid lg:grid-cols-12 lg:gap-x-6">
        <h2 className={`${sectionHeading} lg:col-span-4`}>
          Nothing to sign up for.
        </h2>
        <ul className="lg:col-span-7">
          {FACTS.map((fact) => (
            <li
              key={fact.title}
              className="flex flex-col gap-0.5 border-t border-hairline py-4 first:border-t-0 first:pt-0 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-x-6 lg:py-6 lg:first:pt-0"
            >
              <p className="text-body font-semibold text-chestnut-900">
                {fact.title}
              </p>
              <p className="text-body text-chestnut-900">{fact.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Mission() {
  return (
    <section id="mission" className="px-6 py-12 lg:pt-24 lg:pb-18">
      <div className="mx-auto flex max-w-page flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-x-6 lg:gap-y-4">
        <p className="font-heading text-[26px] leading-9 font-normal text-balance text-chestnut-900 lg:col-span-8 lg:text-[30px] lg:leading-10">
          We want every beginner to finish a project, understand what they did,
          and feel ready to start another.
        </p>
        <p className="max-w-[640px] text-body text-chestnut-900 lg:col-span-8">
          So we explain the why behind every step, keep the instructions front
          and centre, and never move you on until you choose. If you already
          sew, Experienced mode hides the beginner notes and shows just the
          standard steps.
        </p>
      </div>
    </section>
  )
}

export function ClosingBand() {
  return (
    <section className="border-y border-hairline bg-chestnut-tertiary px-6 py-12 lg:py-14">
      <div className="mx-auto flex max-w-page flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 className={sectionHeading}>Ready when you are.</h2>
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link to="/projects">Start sewing</Link>
        </Button>
      </div>
    </section>
  )
}
