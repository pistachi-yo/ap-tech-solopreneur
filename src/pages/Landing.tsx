import { Header } from '@/components/landing/Header'
import { Hero } from '@/components/landing/Hero'
import {
  ClosingBand,
  HowItWorks,
  Mission,
  WhatItIs,
} from '@/components/landing/LandingSections'

export default function Landing() {
  return (
    <div className="min-h-svh bg-paper">
      <Header />
      <main>
        <Hero />
        <WhatItIs />
        <HowItWorks />
        <Mission />
        <ClosingBand />
      </main>
    </div>
  )
}
