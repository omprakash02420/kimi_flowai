import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const features = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="9" stroke="#E85D2B" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="5" stroke="#E85D2B" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="2" fill="#E85D2B" />
      </svg>
    ),
    title: 'Signal Ingestion',
    description:
      'Connect any data source — APIs, webhooks, databases, message queues. Normalizes 200+ formats in real-time.',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path
          d="M4 16L10 4L16 16M7 12H13"
          stroke="#E85D2B"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
    title: 'AI Classification',
    description:
      'Auto-categorizes by urgency, sentiment, topic, and customer tier. Learns from your team\'s past decisions.',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path
          d="M11 3L3 11H9L9 17L17 9H11L11 3Z"
          stroke="#E85D2B"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
    title: 'Intelligent Routing',
    description:
      'Routes signals to the right person with full context — not just another notification, but a ready-to-act briefing.',
  },
]

export default function Features() {
  const sectionRef = useRef<HTMLElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = cardsRef.current?.children
      if (!cards) return

      gsap.from(Array.from(cards), {
        y: 60,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative bg-stone"
      style={{ zIndex: 2 }}
    >
      <div className="max-w-[1200px] mx-auto px-6 py-[120px] md:py-[120px]">
        <p className="label-mono text-signal mb-4 text-center">CAPABILITIES</p>
        <h2 className="heading-section text-ink mb-16 text-center">
          From raw signal to resolved action
        </h2>

        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-stone-dark rounded-lg p-12 pb-10 transition-all duration-300 hover:bg-white hover:shadow-card-hover hover:-translate-y-1"
            >
              <div className="mb-6">{feature.icon}</div>
              <h3 className="font-heading text-[22px] font-medium text-ink mb-3">
                {feature.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-ink-light">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
