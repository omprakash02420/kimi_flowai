import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const logos = [
  { name: 'Mercurial', svg: (
    <svg width="100" height="28" viewBox="0 0 100 28" fill="currentColor">
      <circle cx="14" cy="14" r="8" opacity="0.8" />
      <circle cx="14" cy="14" r="4" opacity="0.5" />
      <text x="30" y="18" fontSize="13" fontWeight="500" fontFamily="IBM Plex Sans, sans-serif">Mercurial</text>
    </svg>
  )},
  { name: 'Vertex', svg: (
    <svg width="80" height="28" viewBox="0 0 80 28" fill="currentColor">
      <polygon points="14,4 24,24 4,24" opacity="0.8" />
      <text x="32" y="18" fontSize="13" fontWeight="500" fontFamily="IBM Plex Sans, sans-serif">Vertex</text>
    </svg>
  )},
  { name: 'Prism Labs', svg: (
    <svg width="95" height="28" viewBox="0 0 95 28" fill="currentColor">
      <rect x="6" y="6" width="16" height="16" rx="3" opacity="0.8" />
      <rect x="10" y="10" width="8" height="8" rx="2" opacity="0.5" />
      <text x="28" y="18" fontSize="13" fontWeight="500" fontFamily="IBM Plex Sans, sans-serif">Prism Labs</text>
    </svg>
  )},
  { name: 'Orbit', svg: (
    <svg width="70" height="28" viewBox="0 0 70 28" fill="currentColor">
      <ellipse cx="14" cy="14" rx="10" ry="6" opacity="0.8" />
      <circle cx="14" cy="14" r="3" opacity="0.5" />
      <text x="30" y="18" fontSize="13" fontWeight="500" fontFamily="IBM Plex Sans, sans-serif">Orbit</text>
    </svg>
  )},
  { name: 'Axiom', svg: (
    <svg width="80" height="28" viewBox="0 0 80 28" fill="currentColor">
      <path d="M4 24L14 4L24 24M8 18H20" stroke="currentColor" strokeWidth="2.5" fill="none" opacity="0.8" />
      <text x="30" y="18" fontSize="13" fontWeight="500" fontFamily="IBM Plex Sans, sans-serif">Axiom</text>
    </svg>
  )},
]

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(contentRef.current, {
        y: 30,
        opacity: 0,
        duration: 1,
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
      <div className="max-w-[720px] mx-auto px-6 py-[120px] md:py-[120px]">
        <div ref={contentRef} className="text-center">
          {/* Quote */}
          <blockquote className="mb-10">
            <p className="font-sans text-2xl md:text-[28px] font-normal italic text-ink leading-relaxed">
              "SignalFlow turned our chaos into clarity. We went from discovering
              critical customer issues days late to resolving them within hours.
              It's not just a tool — it's a competitive advantage."
            </p>
          </blockquote>

          {/* Attribution */}
          <div className="flex items-center justify-center gap-4 mb-16">
            <img
              src="/images/testimonial-avatar.jpg"
              alt="Jordan Lee, VP Engineering at Mercurial"
              className="w-10 h-10 rounded-full object-cover"
              loading="lazy"
            />
            <p className="font-mono text-sm text-ink-light">
              Jordan Lee, VP Engineering at Mercurial
            </p>
          </div>

          {/* Logo row */}
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-50">
            {logos.map((logo) => (
              <div
                key={logo.name}
                className="text-ink transition-opacity duration-200 hover:opacity-100"
                title={logo.name}
              >
                {logo.svg}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
