'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { gsap } from 'gsap'
import type Lenis from 'lenis'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const out = (t: number) => 1 - Math.pow(1 - t, 3)

export const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The one Lenis instance, so buttons can scroll the page the same way the wheel does */
export const scroller: { lenis: Lenis | null } = { lenis: null }

export function scrollToY(y: number) {
  if (scroller.lenis) scroller.lenis.scrollTo(y, { duration: 1.1 })
  else window.scrollTo({ top: y })
}

/**
 * Calls draw(progress) while a .scene crosses the screen, 0 when its stage sticks
 * and 1 when it lets go. With reduced motion it draws the `still` frame once.
 */
export function useScene(ref: RefObject<HTMLElement>, draw: (p: number) => void, still = 1) {
  const fn = useRef(draw)
  fn.current = draw

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced()) {
      const paint = () => fn.current(still)
      paint()
      window.addEventListener('resize', paint)
      return () => window.removeEventListener('resize', paint)
    }

    let last = -1
    let near = true
    const read = () => {
      const stage = el.firstElementChild as HTMLElement
      const r = el.getBoundingClientRect()
      const span = r.height - stage.offsetHeight
      const p = span > 1 ? clamp(-r.top / span) : 0
      if (Math.abs(p - last) < 0.00002) return
      last = p
      fn.current(p)
    }
    const tick = () => { if (near) read() }
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting }, { rootMargin: '60% 0px' })
    const resize = () => { last = -1; read() }

    read()
    io.observe(el)
    gsap.ticker.add(tick)
    window.addEventListener('resize', resize)
    return () => {
      io.disconnect()
      gsap.ticker.remove(tick)
      window.removeEventListener('resize', resize)
    }
  }, [ref, still])
}
