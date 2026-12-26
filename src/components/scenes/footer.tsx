'use client'

import { useRef } from 'react'
import { letters, LOGO_H, LOGO_W } from '@/components/logo'
import { out, seg, useScene } from '@/lib/scene'

/** The wordmark stands up letter by letter as the page ends */
export default function Footer() {
  const scene = useRef<HTMLElement>(null)
  const marks = useRef<(SVGPathElement | null)[]>([])

  useScene(
    scene,
    (p) => {
      marks.current.forEach((el, i) => {
        if (!el) return
        const [x0, , x1, y1] = letters[i].box
        const g = out(seg(p, i * 0.07, i * 0.07 + 0.4))
        const cx = (x0 + x1) / 2
        el.setAttribute('transform', `translate(${cx} ${y1}) scale(${0.75 + 0.25 * g} ${g}) translate(${-cx} ${-y1})`)
      })
    },
    1
  )

  return (
    <footer ref={scene} data-nav="dark" className="scene h-[170vh] bg-carbon text-cream">
      <div className="stage">
        <div className="wrap flex h-full flex-col justify-between pb-8 pt-24">
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <svg viewBox={`0 0 ${LOGO_W} ${LOGO_H}`} role="img" aria-label="Wabi Sabi" className="h-full max-h-[76svh] w-full" fill="currentColor" fillRule="evenodd">
              {letters.map((l, i) => (
                <path key={i} ref={(el) => { marks.current[i] = el }} d={l.d} />
              ))}
            </svg>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-[15px] text-bone-2">
            <p>© 2026 Wabi Sabi Creative Studio, Belgrade</p>
            <nav aria-label="Footer" className="flex gap-6">
              <a className="hover:text-cream" href="#services">Services</a>
              <a className="hover:text-cream" href="#how">How it works</a>
              <a className="hover:text-cream" href="#contact">Contact</a>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  )
}
