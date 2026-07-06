'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function FinalCTA() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const [sent, setSent] = useState(false)

  // ── Particle starfield ──
  useEffect(() => {
    if (window.innerWidth < 768) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let stars: { x: number; y: number; r: number; speed: number; opacity: number }[] = []

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      stars = Array.from({ length: 120 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.2 + 0.2,
        speed: Math.random() * 0.3 + 0.05,
        opacity: Math.random() * 0.6 + 0.1,
      }))
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      stars.forEach((s) => {
        s.y -= s.speed
        if (s.y < 0) { s.y = canvas.height; s.x = Math.random() * canvas.width }
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(212,137,26,${s.opacity})`
        ctx.fill()
      })
      animRef.current = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animRef.current)
    }
  }, [])

  // ── Scroll animations ──
  useEffect(() => {
    if (window.innerWidth < 768) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.cta-line-red',
        { opacity: 0, y: 60, color: 'var(--danger)' },
        {
          opacity: 1, y: 0, color: 'var(--text-primary)',
          duration: 1.4,
          ease: 'power4.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
        }
      )

      gsap.fromTo('.cta-line-2',
        { opacity: 0, y: 60 },
        {
          opacity: 1, y: 0,
          duration: 1.2,
          ease: 'power4.out',
          delay: 0.2,
          scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
        }
      )

      gsap.fromTo('.cta-sub',
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.6,
          scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
        }
      )

      gsap.fromTo('.cta-buttons',
        { opacity: 0, y: 20 },
        {
          opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', delay: 0.9,
          scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
        }
      )

      gsap.fromTo('.cta-glow',
        { opacity: 0, scale: 0.8 },
        {
          opacity: 0.06, scale: 1.3, duration: 2, ease: 'power2.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative min-h-screen flex items-center border-t border-border overflow-hidden"
    >
      {/* Particle starfield canvas */}
      <canvas ref={canvasRef} className="particle-canvas" />

      {/* Accent glow */}
      <div
        className="cta-glow absolute inset-0 opacity-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 100%, var(--accent), transparent 60%)' }}
      />

      {/* Grid */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
        }}
      />

      <div className="container relative z-10 pt-20 md:pt-32 pb-28 md:pb-56">
        <div className="max-w-5xl">
          {/* Headline */}
          <div className="mb-8">
            <div className="overflow-hidden">
              <h2
                className="cta-line-red font-display font-bold opacity-0"
                style={{
                  fontSize: 'clamp(32px, 9vw, 150px)',
                  letterSpacing: '-0.04em',
                  lineHeight: '0.95',
                  color: 'var(--danger)',
                }}
              >
                Your Competitors
              </h2>
            </div>
            <div className="overflow-hidden">
              <h2
                className="cta-line-2 font-display font-bold opacity-0 text-accent"
                style={{
                  fontSize: 'clamp(32px, 9vw, 150px)',
                  letterSpacing: '-0.04em',
                  lineHeight: '0.95',
                }}
              >
                Are Still Shooting.
              </h2>
            </div>
          </div>

          {/* Sub */}
          <p className="cta-sub opacity-0 text-text-muted text-xl md:text-2xl mb-12 max-w-xl leading-relaxed">
            We&apos;re already building. 30 creatives per month. Delivered in 72 hours. No shoots. No contracts. Pause anytime.
          </p>

          {/* Contact form */}
          {sent ? (
            <div
              className="cta-buttons max-w-lg glass rounded-2xl p-8 border"
              style={{ borderColor: 'rgba(212,137,26,0.3)' }}
              role="status"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0">
                  <span className="text-accent text-sm font-bold">✓</span>
                </div>
                <span className="text-text-primary font-semibold">Message sent.</span>
              </div>
              <p className="text-text-muted text-sm leading-relaxed">
                We reply within 24 hours. Your first séance could be live this week.
              </p>
            </div>
          ) : (
          <form
            className="cta-buttons opacity-0 flex flex-col gap-4 max-w-lg"
            onSubmit={(e) => { e.preventDefault(); setSent(true) }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                name="name"
                autoComplete="name"
                aria-label="Your name"
                placeholder="Your name"
                required
                className="bg-transparent border border-border text-text-primary px-4 py-3.5 text-sm placeholder:text-text-muted focus:border-accent focus:outline-none transition-colors"
              />
              <input
                type="email"
                name="email"
                autoComplete="email"
                aria-label="Work email"
                placeholder="Work email"
                required
                className="bg-transparent border border-border text-text-primary px-4 py-3.5 text-sm placeholder:text-text-muted focus:border-accent focus:outline-none transition-colors"
              />
            </div>
            <select
              name="ad-spend"
              aria-label="Monthly ad spend"
              className="bg-bg border border-border text-text-muted px-4 py-3.5 text-sm focus:border-accent focus:outline-none transition-colors appearance-none"
            >
              <option value="">Monthly ad spend</option>
              <option value="<10k">Under €10K/month</option>
              <option value="10-50k">€10K – €50K/month</option>
              <option value="50-100k">€50K – €100K/month</option>
              <option value="100k+">€100K+ / month</option>
            </select>
            <button
              type="submit"
              className="ripple-container pulse-cta inline-flex items-center justify-center gap-3 px-8 py-5 bg-accent text-bg font-bold text-base hover:opacity-90 transition-opacity"
            >
              Book a Session →
            </button>
            <p className="text-text-muted text-xs mt-2">
              Or email us directly:{' '}
              <a href="mailto:hello@seance.studio" className="underline underline-offset-2 hover:text-text-primary transition-colors">hello@seance.studio</a>
              {' '}· We reply within 24h
            </p>
          </form>
          )}
        </div>
      </div>
    </section>
  )
}
