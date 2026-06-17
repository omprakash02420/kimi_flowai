import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const slides = [
  {
    step: '01',
    title: 'Connect',
    description:
      'Plug into your existing stack in minutes. 80+ native integrations, custom API connectors, and webhook ingestion. No engineering required.',
    image: '/images/platform-slide-1.jpg',
  },
  {
    step: '02',
    title: 'Ingest',
    description:
      'Every signal — ticket, mention, error log, survey response — flows into a unified stream. Deduplicated, timestamped, and contextualized automatically.',
    image: '/images/platform-slide-2.jpg',
  },
  {
    step: '03',
    title: 'Process',
    description:
      'AI agents classify, prioritize, and enrich each signal with customer history, business impact, and recommended actions.',
    image: '/images/platform-slide-3.jpg',
  },
  {
    step: '04',
    title: 'Act',
    description:
      'Signals reach the right person with full context. Automated responses for routine issues. Escalation paths for critical signals.',
    image: '/images/platform-slide-4.jpg',
  },
]

export default function Platform() {
  const sectionRef = useRef<HTMLElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const container = containerRef.current
      const progress = progressRef.current
      if (!container || !progress) return

      // Horizontal scroll animation
      const scrollTween = gsap.to(container, {
        x: () => -(container.scrollWidth - window.innerWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${container.scrollWidth - window.innerWidth}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            gsap.set(progress, { scaleX: self.progress })
          },
        },
      })

      // Entrance animation for each slide
      const slideElements = container.querySelectorAll('.platform-slide')
      slideElements.forEach((slide) => {
        gsap.from(slide.querySelector('.slide-content'), {
          opacity: 0,
          y: 30,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: slide,
            containerAnimation: scrollTween,
            start: 'left 80%',
            toggleActions: 'play none none reverse',
          },
        })
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="platform"
      ref={sectionRef}
      className="relative bg-stone overflow-hidden"
      style={{ zIndex: 2 }}
    >
      {/* Progress bar */}
      <div
        ref={progressRef}
        className="fixed bottom-0 left-0 h-[3px] bg-signal origin-left"
        style={{ zIndex: 40, width: '100%', transform: 'scaleX(0)' }}
      />

      {/* Header */}
      <div className="max-w-[1200px] mx-auto px-6 pt-[120px] pb-16">
        <p className="label-mono text-signal mb-4">HOW IT WORKS</p>
        <h2 className="heading-section text-ink">
          The signal processing pipeline
        </h2>
      </div>

      {/* Horizontal scrolling container */}
      <div
        ref={containerRef}
        className="flex will-change-transform"
        style={{ width: 'fit-content' }}
      >
        {slides.map((slide) => (
          <div
            key={slide.step}
            className="platform-slide flex-shrink-0 w-screen h-[calc(100vh-280px)] min-h-[500px] flex items-center"
          >
            <div className="max-w-[1200px] mx-auto px-6 w-full">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center slide-content">
                {/* Text */}
                <div className="relative">
                  <span
                    className="absolute -top-8 -left-4 font-heading font-bold select-none pointer-events-none"
                    style={{
                      fontSize: 'clamp(120px, 15vw, 200px)',
                      color: 'rgba(26, 26, 36, 0.05)',
                      lineHeight: 1,
                    }}
                  >
                    {slide.step}
                  </span>
                  <p className="label-mono text-signal mb-4 relative">
                    STEP {slide.step}
                  </p>
                  <h3 className="font-heading text-4xl md:text-5xl font-medium text-ink mb-6 relative">
                    {slide.title}
                  </h3>
                  <p className="body-text text-ink-light max-w-[480px] relative">
                    {slide.description}
                  </p>
                </div>

                {/* Image */}
                <div className="relative">
                  <img
                    src={slide.image}
                    alt={`${slide.title} workflow`}
                    className="w-full rounded-lg shadow-card"
                    loading="lazy"
                    style={{ aspectRatio: '16/10', objectFit: 'cover' }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
