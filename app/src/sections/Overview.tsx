import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const stats = [
  { value: '47', label: 'avg. tools per team' },
  { value: '6h', label: 'to identify critical signals' },
  { value: '23%', label: 'of issues never escalated' },
]

export default function Overview() {
  const sectionRef = useRef<HTMLElement>(null)
  const leftRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(leftRef.current, {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      })

      gsap.from(rightRef.current, {
        scale: 0.95,
        opacity: 0,
        duration: 0.8,
        delay: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="overview"
      ref={sectionRef}
      className="relative bg-stone"
      style={{ zIndex: 2 }}
    >
      <div className="max-w-[1200px] mx-auto px-6 py-[120px] md:py-[120px]">
        <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-12 lg:gap-16 items-center">
          {/* Left column — text */}
          <div ref={leftRef}>
            <p className="label-mono text-signal mb-6">THE CHALLENGE</p>
            <h2 className="heading-section text-ink mb-6">
              Your customer data is everywhere and nowhere
            </h2>
            <p className="body-text text-ink-light max-w-[480px] mb-12">
              Support tickets in Zendesk. Feedback in Slack. Alerts in
              PagerDuty. Feature requests in Notion. Conversations in email.
              Each tool captures a fragment, but no one sees the full picture.
              Decisions get made in the dark. Customers fall through the
              cracks.
            </p>

            {/* Stats row */}
            <div className="flex flex-wrap gap-10">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-heading text-4xl font-semibold text-ink mb-1">
                    {stat.value}
                  </p>
                  <p className="label-mono text-ink-light">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right column — image */}
          <div ref={rightRef}>
            <img
              src="/images/overview-dashboard.jpg"
              alt="SignalFlow unified dashboard showing customer signals from multiple tools"
              className="w-full rounded-lg shadow-card"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
