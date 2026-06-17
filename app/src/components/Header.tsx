import { useEffect, useRef, useState } from 'react'

interface HeaderProps {
  onNavigate: (id: string) => void
}

const navLinks = [
  { label: 'Product', id: 'overview' },
  { label: 'Platform', id: 'platform' },
  { label: 'Pricing', id: 'pricing' },
]

export default function Header({ onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.5)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(242, 240, 233, 0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
      }}
    >
      <div className="w-full max-w-[1200px] mx-auto px-6 flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-heading text-lg font-semibold transition-colors duration-200"
          style={{ color: scrolled ? '#1A1A24' : '#F2F0E9' }}
        >
          SignalFlow
        </button>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => onNavigate(link.id)}
              className="text-sm font-medium transition-colors duration-200 hover:opacity-70"
              style={{ color: scrolled ? '#1A1A24' : '#F2F0E9' }}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <a
            href="#pricing"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('pricing')
            }}
            className="hidden sm:inline-flex text-sm font-medium transition-colors duration-200 hover:opacity-70"
            style={{ color: scrolled ? '#1A1A24' : '#F2F0E9' }}
          >
            Pricing
          </a>
          <button
            onClick={() => onNavigate('pricing')}
            className="btn-primary text-sm py-2 px-4"
          >
            Start free
          </button>
        </div>
      </div>
    </header>
  )
}
