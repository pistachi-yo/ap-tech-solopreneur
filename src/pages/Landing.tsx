import { useEffect } from 'react'
import { Header } from '@/components/landing/Header'
import { Hero } from '@/components/landing/Hero'
import { prefetchPatterns } from '@/hooks/usePatterns'
import {
  ClosingBand,
  Mission,
  NoSignUp,
} from '@/components/landing/LandingSections'

export default function Landing() {
  // Both actions lead to the projects page, so have its list ready.
  useEffect(() => {
    prefetchPatterns()
  }, [])

  return (
    <div className="min-h-svh bg-paper">
      <Header />
      <main>
        <Hero />
        <NoSignUp />
        <Mission />
        <ClosingBand />
      </main>
    </div>
  )
}
