import { useEffect, useRef } from 'react'

export default function Hero() {
  const hintRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleInteraction = () => {
      if (hintRef.current) {
        hintRef.current.style.opacity = '0'
        hintRef.current.style.transition = 'opacity 0.5s ease'
        setTimeout(() => {
          if (hintRef.current) hintRef.current.style.display = 'none'
        }, 500)
      }
    }
    window.addEventListener('pointerdown', handleInteraction, { once: true })
    return () => window.removeEventListener('pointerdown', handleInteraction)
  }, [])

  const scrollToOverview = () => {
    const el = document.getElementById('overview')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="hero"
      className="relative min-h-[100dvh] flex items-end"
      style={{ zIndex: 1 }}
    >
      <div className="relative w-full max-w-[1200px] mx-auto px-6 pb-20 pt-32">
        <div className="max-w-[640px]">
          <p
            className="label-mono text-signal mb-6"
            style={{ textShadow: '0 2px 10px rgba(0,0,0,0.4)' }}
          >
            CUSTOMER SIGNAL INTELLIGENCE
          </p>

          <h1
            className="heading-hero mb-6"
            style={{
              color: '#F2F0E9',
              textShadow: '0 2px 30px rgba(0,0,0,0.6)',
            }}
          >
            Turn scattered signals into{' '}
            <span className="text-signal">unified</span> intelligence
          </h1>

          <p
            className="text-lg leading-relaxed mb-10 max-w-[520px]"
            style={{
              color: 'rgba(242, 240, 233, 0.75)',
              textShadow: '0 1px 10px rgba(0,0,0,0.5)',
            }}
          >
            SignalFlow unifies conversations, tickets, feedback, and alerts from
            every tool your team uses — then uses AI to surface what matters,
            automate responses, and keep everyone in sync.
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={scrollToOverview}
              className="btn-primary"
            >
              Start free
            </button>
            <button
              onClick={scrollToOverview}
              className="btn-outline"
              style={{
                color: '#F2F0E9',
                borderColor: 'rgba(242, 240, 233, 0.4)',
              }}
            >
              View demo
            </button>
          </div>
        </div>
      </div>

      {/* Interaction hint */}
      <div
        ref={hintRef}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-pulse-subtle"
      >
        <p
          className="font-mono text-xs"
          style={{ color: 'rgba(242, 240, 233, 0.4)' }}
        >
          Click to create signal nodes · Drag to reposition
        </p>
      </div>
    </section>
  )
}
