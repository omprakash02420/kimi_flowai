import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Check } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

const plans = [
  {
    name: 'Starter',
    priceMonthly: 29,
    priceYearly: 24,
    description: 'For small teams getting started',
    features: [
      '2 integrations',
      '1,000 signals/mo',
      '7-day retention',
      'Email support',
    ],
    highlighted: false,
  },
  {
    name: 'Team',
    priceMonthly: 79,
    priceYearly: 66,
    description: 'For growing teams',
    features: [
      '10 integrations',
      '10,000 signals/mo',
      '90-day retention',
      'Priority support',
      'Custom routing rules',
    ],
    highlighted: true,
  },
  {
    name: 'Business',
    priceMonthly: 199,
    priceYearly: 165,
    description: 'For organizations at scale',
    features: [
      'Unlimited integrations',
      'Unlimited signals',
      '1-year retention',
      'SLA guarantee',
      'SSO & SAML',
      'Dedicated onboarding',
    ],
    highlighted: false,
  },
]

export default function Pricing() {
  const sectionRef = useRef<HTMLElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const [isYearly, setIsYearly] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = cardsRef.current?.children
      if (!cards) return

      gsap.from(Array.from(cards), {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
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
      id="pricing"
      ref={sectionRef}
      className="relative bg-stone"
      style={{ zIndex: 2 }}
    >
      <div className="max-w-[1200px] mx-auto px-6 py-[120px] md:py-[120px]">
        <p className="label-mono text-signal mb-4 text-center">PRICING</p>
        <h2 className="heading-section text-ink mb-6 text-center">
          Simple, transparent pricing
        </h2>
        <p className="body-text text-ink-light text-center max-w-[480px] mx-auto mb-10">
          Start free, scale as you grow. No hidden fees, no surprises.
        </p>

        {/* Toggle */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <span
            className={`text-sm font-medium ${!isYearly ? 'text-ink' : 'text-ink-light'}`}
          >
            Monthly
          </span>
          <button
            onClick={() => setIsYearly(!isYearly)}
            className="relative w-12 h-6 rounded-full transition-colors duration-200"
            style={{ backgroundColor: isYearly ? '#E85D2B' : '#D6D3CC' }}
          >
            <span
              className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200"
              style={{
                transform: isYearly ? 'translateX(24px)' : 'translateX(0)',
              }}
            />
          </button>
          <span
            className={`text-sm font-medium ${isYearly ? 'text-ink' : 'text-ink-light'}`}
          >
            Yearly
          </span>
          {isYearly && (
            <span className="label-mono text-signal text-xs">SAVE 20%</span>
          )}
        </div>

        {/* Cards */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-lg p-10 transition-all duration-300 ${
                plan.highlighted
                  ? 'bg-white shadow-card scale-[1.02] md:scale-[1.02]'
                  : 'bg-stone-dark'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-signal rounded-t-lg" />
              )}

              <h3 className="font-heading text-xl font-medium text-ink mb-2">
                {plan.name}
              </h3>
              <p className="text-sm text-ink-light mb-6">{plan.description}</p>

              <div className="mb-8">
                <span className="font-heading text-4xl font-semibold text-ink">
                  ${isYearly ? plan.priceYearly : plan.priceMonthly}
                </span>
                <span className="text-ink-light text-sm">/mo</span>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-signal mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-ink">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`w-full py-3 px-6 rounded-lg text-sm font-medium transition-all duration-200 ${
                  plan.highlighted
                    ? 'bg-signal text-white hover:bg-signal-dark'
                    : 'border border-stone-dark text-ink hover:border-ink hover:bg-ink/5'
                }`}
              >
                {plan.name === 'Business' ? 'Contact Sales' : 'Get started'}
              </button>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-ink-light mt-10">
          Need enterprise pricing?{' '}
          <a href="#" className="text-signal hover:underline">
            Contact us
          </a>
        </p>
      </div>
    </section>
  )
}
