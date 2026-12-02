// The sections under the hero: the key features in a blush band, the mission
// as a plain statement, and a closing action. Nothing here is about one
// project, so the page stays true as projects are added.

import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  StartIcon,
  StepIcon,
  TermIcon,
} from '@/components/landing/FeatureIcons'
import { usePlayOnView } from '@/hooks/usePlayOnView'

const FACTS = [
  {
    text: 'Every step is explained simply, for absolute beginners.',
    Icon: StepIcon,
  },
  {
    text: 'Tap any term to learn more without losing your place.',
    Icon: TermIcon,
  },
  { text: 'Start right away, with no sign ups required.', Icon: StartIcon },
]

// One feature: a small illustration that plays once, the first time the row is seen.
function Fact({ text, Icon }: (typeof FACTS)[number]) {
  const ref = usePlayOnView<HTMLLIElement>()
  return (
    <li
      ref={ref}
      className="flex items-center gap-5 border-t border-hairline py-4 text-body text-chestnut-900 first:border-t-0 first:pt-0 lg:py-6 lg:first:pt-0"
    >
      <Icon className="aspect-[7/5] w-28 shrink-0 lg:w-36" />
      {text}
    </li>
  )
}

const sectionHeading =
  'font-heading text-heading font-normal text-balance text-chestnut-900 lg:text-heading-lg'

export function NoSignUp() {
  return (
    <section className="border-y border-hairline bg-chestnut-tertiary px-6 py-12 lg:py-20">
      <div className="mx-auto flex max-w-page flex-col gap-5 lg:grid lg:grid-cols-12 lg:gap-x-6 lg:gap-y-6">
        <h2 className={`${sectionHeading} lg:col-span-8`}>
          Start with no experience.
        </h2>
        <ul role="list" className="lg:col-span-8">
          {FACTS.map((fact) => (
            <Fact key={fact.text} {...fact} />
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
        <p className="font-heading text-statement font-normal text-balance text-chestnut-900 lg:col-span-8 lg:col-start-3 lg:text-center lg:text-statement-lg">
          We want every beginner to finish a project, understand what they did,
          and feel ready to start another.
        </p>
        <p className="max-w-[640px] text-body text-chestnut-900 lg:col-span-8 lg:col-start-3 lg:justify-self-center lg:text-center">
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
      <div className="mx-auto flex max-w-page flex-col gap-5 lg:items-center lg:text-center">
        <h2 className={sectionHeading}>Ready when you are.</h2>
        <Button asChild size="lg" className="w-full sm:w-auto sm:self-start lg:self-center">
          <Link viewTransition to="/projects">Start sewing</Link>
        </Button>
      </div>
    </section>
  )
}
