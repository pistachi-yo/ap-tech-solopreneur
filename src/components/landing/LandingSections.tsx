// The sections under the hero: what Unpicked is, how a project works, the
// mission, and a closing action. Each is a hairline-topped band on paper; from
// 1024px the heading sits in the left third and the content to its right.

import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

const STEPS = [
  {
    title: 'Gather what you need',
    body: 'Every project starts with a checklist of the tools and materials you’ll need.',
  },
  {
    title: 'Follow one step at a time',
    body: 'Each step has its own photo and plain instructions, and nothing moves you on until you choose.',
  },
  {
    title: 'Learn why as you go',
    body: 'Notes explain why you’re doing each step, with tips and things to watch out for.',
  },
  {
    title: 'Pick up where you left off',
    body: 'Your progress is saved, with or without an account.',
  },
]

const sectionHeading =
  'font-heading text-[30px] leading-[38px] font-normal tracking-[-0.005em] text-balance text-chestnut-900 lg:text-[34px] lg:leading-[42px]'

function Section({
  id,
  heading,
  children,
}: {
  id?: string
  heading: string
  children: ReactNode
}) {
  return (
    <section id={id} className="mx-6">
      <div className="mx-auto max-w-page border-t border-hairline py-10 lg:grid lg:grid-cols-12 lg:gap-x-6 lg:py-14">
        <h2 className={`${sectionHeading} lg:col-span-4`}>{heading}</h2>
        <div className="mt-4 flex flex-col gap-4 lg:col-span-7 lg:mt-0">
          {children}
        </div>
      </div>
    </section>
  )
}

export function WhatItIs() {
  return (
    <Section heading="What Unpicked is">
      <p className="text-body text-chestnut-900">
        Unpicked teaches sewing through super simple projects, like a Cat Kicker
        Toy. Each one takes you from setup to a finished item in small,
        explained steps, with a photo for every step.
      </p>
    </Section>
  )
}

export function HowItWorks() {
  return (
    <Section heading="How a project works">
      <ol className="flex flex-col">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col gap-1 border-t border-hairline py-5 first:border-t-0 first:pt-0 lg:flex-row lg:gap-6 lg:py-6 lg:first:pt-0"
          >
            <div className="flex items-baseline gap-3 lg:contents">
              <span
                aria-hidden="true"
                className="font-heading text-[25px] leading-[30px] text-numeral lg:w-10 lg:flex-none"
              >
                {index + 1}
              </span>
              <h3 className="font-heading text-[22px] leading-7 font-normal text-chestnut-900 lg:hidden">
                {step.title}
              </h3>
            </div>
            <div className="flex flex-col gap-1 pl-7 lg:pl-0">
              <h3 className="hidden font-heading text-[22px] leading-7 font-normal text-chestnut-900 lg:block">
                {step.title}
              </h3>
              <p className="text-body text-chestnut-900">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function Mission() {
  return (
    <Section id="mission" heading="Our mission">
      <p className="font-heading text-[26px] leading-9 font-normal text-chestnut-900 lg:text-[30px] lg:leading-10">
        We want every beginner to finish a project, understand what they did,
        and feel ready to start another.
      </p>
      <p className="text-body text-chestnut-900">
        So we explain the why behind every step, keep the instructions front and
        centre, and never move you on until you choose. If you already sew,
        Experienced mode hides the beginner notes and shows just the standard
        steps.
      </p>
    </Section>
  )
}

export function ClosingBand() {
  return (
    <section className="border-y border-hairline bg-chestnut-tertiary px-6 py-10 lg:py-14">
      <div className="mx-auto flex max-w-page flex-col gap-5 lg:items-center">
        <h2 className={sectionHeading}>Ready when you are.</h2>
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link to="/projects">Start sewing</Link>
        </Button>
      </div>
    </section>
  )
}
