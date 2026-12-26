'use client'

import { useRef } from 'react'
import { inOut, out, seg, useScene } from '@/lib/scene'

/** The lamp switches on, then its light fills the page and turns it from carbon to cream */
export default function Lamp() {
  const section = useRef<HTMLElement>(null)
  const lit = useRef<HTMLImageElement>(null)
  const flood = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLParagraphElement>(null)
  const second = useRef<HTMLParagraphElement>(null)

  useScene(
    section,
    (p) => {
      // Two short flickers, then it stays on
      const on = p < 0.24 ? 0 : p < 0.26 ? 0.85 : p < 0.285 ? 0.08 : p < 0.3 ? 0.6 : p < 0.32 ? 0.2 : 1
      if (lit.current) lit.current.style.opacity = String(on)
      if (first.current) first.current.style.opacity = String(0.42 + 0.58 * on)
      if (second.current) {
        const e = out(seg(p, 0.34, 0.48))
        second.current.style.opacity = String(e)
        second.current.style.transform = `translateY(${(1 - e) * 32}px)`
      }
      const f = inOut(seg(p, 0.64, 0.98))
      if (flood.current) flood.current.style.transform = `translate(-50%, -50%) scale(${f})`
      if (section.current) section.current.dataset.nav = f > 0.55 ? 'light' : 'dark'
    },
    0.6
  )

  return (
    <section ref={section} data-nav="dark" className="scene h-[280vh] bg-carbon">
      <div className="stage">
        <div
          className="absolute bottom-0 right-1/2 h-[max(62svh,100vw)] w-[max(62svh,100vw)] translate-x-1/2 lg:right-0 lg:h-[100svh] lg:w-[100svh] lg:translate-x-0"
          style={{ WebkitMaskImage: 'var(--fade)', maskImage: 'var(--fade)', ['--fade' as string]: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.12) 6%, rgba(0,0,0,0.5) 15%, rgba(0,0,0,0.88) 24%, #000 32%)' }}
        >
          <img src="/media/img/lamp-off.webp" alt="An orange desk lamp with scratched paint" width={1800} height={1800} className="absolute inset-0 h-full w-full" loading="lazy" />
          <img ref={lit} src="/media/img/lamp-on.webp" alt="" width={1800} height={1800} className="absolute inset-0 h-full w-full opacity-0" loading="lazy" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-carbon to-transparent lg:hidden" />
        </div>
        <div className="wrap relative flex h-full flex-col justify-start pt-28 lg:justify-center lg:pt-0">
          <h2 className="statement lg:w-[44%]">
            <span ref={first} className="block">Perfect looks fake</span>
            <span ref={second} className="mt-4 block text-cream opacity-0 lg:mt-6">So we leave the scratches in</span>
          </h2>
        </div>
        <div
          ref={flood}
          aria-hidden
          className="absolute left-[calc(50%-2.5svh)] top-[74svh] h-[320vmax] w-[320vmax] rounded-full bg-cream lg:left-[calc(100%-54svh)] lg:top-[58svh]"
          style={{ transform: 'translate(-50%, -50%) scale(0)' }}
        />
      </div>
    </section>
  )
}
