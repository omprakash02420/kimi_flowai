import { useCallback, useEffect, useRef } from 'react'
import { useLenis } from './hooks/useLenis'
import ParticleCanvas from './components/ParticleCanvas'
import Header from './components/Header'
import Hero from './sections/Hero'
import Overview from './sections/Overview'
import Features from './sections/Features'
import Platform from './sections/Platform'
import Pricing from './sections/Pricing'
import Testimonials from './sections/Testimonials'
import Footer from './sections/Footer'

export default function App() {
  useLenis() // Initialize Lenis smooth scroll
  const canvasWrapRef = useRef<HTMLDivElement>(null)

  const handleNavigate = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  // Fade out particle canvas when scrolling past hero
  useEffect(() => {
    const handleScroll = () => {
      if (!canvasWrapRef.current) return
      const heroHeight = window.innerHeight
      const scrollY = window.scrollY
      if (scrollY > heroHeight * 0.5) {
        canvasWrapRef.current.style.opacity = '0'
        canvasWrapRef.current.style.pointerEvents = 'none'
      } else {
        canvasWrapRef.current.style.opacity = '1'
        canvasWrapRef.current.style.pointerEvents = 'auto'
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="relative">
      {/* Particle canvas — fixed behind hero */}
      <div
        ref={canvasWrapRef}
        className="fixed inset-0 transition-opacity duration-500"
        style={{ zIndex: 0 }}
      >
        <ParticleCanvas />
      </div>

      {/* Navigation */}
      <Header onNavigate={handleNavigate} />

      {/* Content */}
      <main className="relative" style={{ zIndex: 1 }}>
        <Hero />
        <Overview />
        <Features />
        <Platform />
        <Pricing />
        <Testimonials />
        <Footer />
      </main>
    </div>
  )
}
