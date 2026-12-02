import { Header } from '@/components/landing/Header'
import { Hero } from '@/components/landing/Hero'
import {
  ClosingBand,
  Mission,
  NoSignUp,
} from '@/components/landing/LandingSections'

export default function Landing() {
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
