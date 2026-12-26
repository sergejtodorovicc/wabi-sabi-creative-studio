'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { PlayFilm } from '@/components/film-dialog'
import { reduced, scrollToY, useScene } from '@/lib/scene'
import { films, steps } from '@/lib/site'

const N = steps.length

const lines = [
  ['– Pitaću te još jednom. Odakle ti kola?', 'I’ll ask you one more time. Where did you get the cars?'],
  ['– Mercedes, Porsche, BMW…', ''],
  ['– Preko Amata, bre!', 'Through Amato, man!'],
  ['– Čekaj… amato.rs?', 'Hold on… amato.rs?'],
]

// Where each prop lands, in percent of the stage
const props = [
  { src: 'prop-merc', alt: 'Print of a grey Mercedes', x: 48, y: 24, w: 21, r: -7, mx: 6, my: 16, mw: 46 },
  { src: 'prop-porsche', alt: 'Print of a silver Porsche', x: 66, y: 34, w: 22, r: 4, mx: 46, my: 23, mw: 48 },
  { src: 'prop-bmw', alt: 'Print of a green BMW', x: 47, y: 52, w: 21, r: 3, mx: 10, my: 33, mw: 46 },
  { src: 'prop-hammer', alt: 'An old hammer', x: 87, y: 14, w: 9.5, r: 8, mx: 68, my: 10, mw: 24 },
  { src: 'prop-pliers', alt: 'A pair of pliers', x: 72, y: 60, w: 9.5, r: -9, mx: 62, my: 40, mw: 24 },
  { src: 'prop-phone', alt: 'A phone with a green screen', x: 85.5, y: 54, w: 9.5, r: 6, mx: 34, my: 43, mw: 24 },
]

/** One real ad put together in front of you: script, cast, room, props, then the film itself */
export default function Build() {
  const section = useRef<HTMLElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const film = useRef<HTMLVideoElement>(null)
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  const tl = useRef<gsap.core.Timeline | null>(null)
  const at = useRef(0)
  const rolling = useRef(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add({ wide: '(min-width: 768px)', small: '(max-width: 767px)' }, (c) => {
      const wide = c.conditions!.wide
      const t = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })

      // 1. Script (0 to 1)
      t.fromTo('.b-line', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.14, stagger: 0.13 }, 0.05)
      t.to('.b-script', { yPercent: -140, rotate: -9, duration: 0.45, ease: 'power2.in' }, 0.9)

      // 2. Cast (1 to 2)
      t.fromTo('.b-cast', { xPercent: 60, x: '60vw', autoAlpha: 0 }, { xPercent: 0, x: 0, autoAlpha: 1, duration: 0.4, stagger: 0.12 }, 1.05)

      // 3. Room (2 to 3)
      t.to('.b-cast', { y: wide ? '-24vh' : '-16vh', scale: 0.7, autoAlpha: 0, duration: 0.35, stagger: 0.05, ease: 'power2.in' }, 1.95)
      t.fromTo(
        '.b-room',
        { clipPath: wide ? 'inset(30% 8% 30% 56% round 12px)' : 'inset(24% 8% 48% 8% round 12px)', autoAlpha: 0 },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', autoAlpha: 1, duration: 0.65, ease: 'power2.inOut' },
        2.1
      )
      t.fromTo('.b-room img', { scale: 1.25 }, { scale: 1.02, duration: 1.7, ease: 'none' }, 2.1)

      // 4. Props (3 to 4), dropped on the table one by one
      t.fromTo(
        '.b-prop',
        { scale: 1.7, autoAlpha: 0, rotate: (i) => props[i].r * 3 },
        { scale: 1, autoAlpha: 1, rotate: (i) => props[i].r, duration: 0.22, stagger: 0.1, ease: 'power3.in' },
        3.02
      )

      // 5. Action (4 to 5)
      t.to('.b-prop', { scale: 0.6, autoAlpha: 0, duration: 0.2, stagger: 0.02, ease: 'power2.in' }, 3.95)
      t.fromTo('.b-film', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: 'none' }, 4.16)
      t.fromTo('.b-play', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 4.3)
      t.set({}, {}, N)

      tl.current = t
      t.progress(at.current)
      return () => { tl.current = null }
    })
    return () => mm.revert()
  }, [])

  const draw = (p: number) => {
    at.current = p
    tl.current?.progress(p)
    const t = p * N
    setActive(Math.min(N - 1, Math.floor(t)))
    bars.current.forEach((b, i) => b && (b.style.transform = `scaleX(${Math.min(1, Math.max(0, t - i))})`))
    // Roll from the first frame, which is the empty room with the cast now in it
    const v = film.current
    const roll = t > 4.1
    if (v && roll !== rolling.current && !reduced()) {
      rolling.current = roll
      if (roll) {
        if (!v.src) v.src = films.amato.src
        v.currentTime = 0
        v.play().catch(() => {})
      } else v.pause()
    }
  }
  useScene(section, draw, 0.99)

  // Have the film ready before its cue, and stop it once the scene is off screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      const v = film.current
      if (!v) return
      if (!e.isIntersecting) return v.pause()
      if (!v.src) {
        v.preload = 'auto'
        v.src = films.amato.src
      }
      if (rolling.current) v.play().catch(() => {})
    })
    io.observe(section.current!)
    return () => io.disconnect()
  }, [])

  const go = (i: number) => {
    if (reduced()) return draw((i + 0.72) / N)
    const el = section.current!
    const stage = el.firstElementChild as HTMLElement
    const top = el.getBoundingClientRect().top + window.scrollY
    scrollToY(top + ((el.offsetHeight - stage.offsetHeight) * (i + 0.72)) / N)
  }

  return (
    <section ref={section} id="how" data-nav="dark" aria-label="How it works" className="scene h-[700vh] bg-carbon text-cream">
      <div className="stage" ref={root}>
        <div className="b-room invisible absolute inset-0 overflow-hidden">
          <img src="/media/img/room.webp" alt="An empty basement room with a table, three chairs and one lamp" loading="lazy" width={1920} height={1080} className="h-full w-full object-cover object-[60%_50%]" />
        </div>
        <div className="b-film invisible absolute inset-0">
          <video ref={film} poster={films.amato.poster} muted loop playsInline preload="none" aria-label="The finished Amato ad, playing without sound" className="h-full w-full object-cover object-[60%_50%]" />
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-carbon via-carbon/75 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-carbon/70 to-transparent" />

        {/* Script page */}
        <div className="absolute inset-x-0 top-[13%] flex origin-top justify-center md:left-auto md:right-[8%] md:top-[12%] md:block md:w-[500px] md:origin-top-right [@media(max-height:740px)]:top-[11%] [@media(max-height:740px)]:scale-[0.8]">
        <div className="b-script w-[84vw] max-w-[440px] rotate-[-2deg] bg-cream p-6 text-carbon md:w-full md:max-w-none md:p-10" style={{ fontFamily: '"Courier New", Courier, monospace' }}>
          <p className="b-line text-[15px] font-bold leading-5">INT. BASEMENT, NIGHT</p>
          <p className="b-line mt-3 text-[14px] leading-5 md:mt-4 md:text-[15px]">A table, one lamp, three men. The one in the sweater is sweating.</p>
          {lines.map(([sr, en]) => (
            <div key={sr} className="b-line mt-3 md:mt-5">
              <p lang="sr-Latn" className="text-[14px] font-bold leading-5 md:text-[16px] md:leading-6">{sr}</p>
              {en && <p className="text-[13px] leading-5 text-ink-2 md:text-[14px]">{en}</p>}
            </div>
          ))}
        </div>
        </div>

        {/* Cast sheets */}
        <div className="max-md:[@media(max-height:740px)]:origin-top max-md:[@media(max-height:740px)]:scale-[0.8] absolute inset-x-5 top-[12%] flex flex-col gap-3 md:inset-x-auto md:right-8 md:top-[10%] md:w-[46%] md:gap-3">
          {[1, 2, 3].map((n) => (
            <img
              key={n}
              src={`/media/img/cast-${n}.webp`}
              alt={['Character sheet, man in a leather coat', 'Character sheet, man in a green tracksuit and yellow glasses', 'Character sheet, man in a patterned sweater'][n - 1]}
              loading="lazy"
              width={1200}
              height={675}
              className="b-cast invisible w-[62%] rounded-frame md:h-[23svh] md:w-auto md:self-start md:[&:nth-child(2)]:self-center md:[&:nth-child(3)]:self-end max-md:[&:nth-child(2)]:self-end"
            />
          ))}
        </div>

        {/* Props */}
        {props.map((o) => (
          <img
            key={o.src}
            src={`/media/img/${o.src}.webp`}
            alt={o.alt}
            loading="lazy"
            className="b-prop invisible absolute left-[var(--mx)] top-[var(--my)] w-[var(--mw)] rounded-[3px] shadow-[0_16px_32px_rgba(16,15,13,0.5)] md:left-[var(--x)] md:top-[var(--y)] md:w-[var(--w)]"
            style={{ '--x': `${o.x}%`, '--y': `${o.y}%`, '--w': `${o.w}%`, '--mx': `${o.mx}%`, '--my': `${o.my}%`, '--mw': `${o.mw}%` } as React.CSSProperties}
          />
        ))}

        <div className="wrap absolute inset-x-0 bottom-0 pb-6 md:pb-10">
          <h2 className="text-[17px] font-medium text-bone-2 md:text-[19px]">How an ad gets made</h2>
          <div className="mt-2 grid">
            {steps.map((s, i) => (
              <div
                key={s.name}
                aria-hidden={active !== i}
                className={`transition-[opacity,visibility] duration-200 ease-out [grid-area:1/1] ${active === i ? 'visible opacity-100' : 'invisible opacity-0'}`}
              >
                <div className="flex items-end justify-between gap-4">
                  <h3 className="statement">{s.name}</h3>
                  {i === N - 1 && <PlayFilm id="amato" className="btn btn-cream h-11 shrink-0 px-4 md:hidden" />}
                </div>
                <p className="mt-3 min-h-[78px] max-w-[30rem] text-[17px] leading-[26px] text-cream/85 md:mt-4">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-end gap-6 md:mt-8">
            <ol className="grid flex-1 grid-cols-5 gap-1.5 md:gap-2">
              {steps.map((s, i) => (
                <li key={s.name}>
                  <button type="button" onClick={() => go(i)} aria-current={active === i ? 'step' : undefined} className="block w-full py-2 text-left">
                    <span className="block h-1.5 overflow-hidden rounded-[2px] bg-cream/20">
                      <span ref={(el) => { bars.current[i] = el }} className="block h-full origin-left scale-x-0 bg-lamp" />
                    </span>
                    <span className={`mt-2 block text-[13px] transition-colors duration-200 md:text-[15px] ${active === i ? 'text-cream' : 'text-bone-2'}`}>{s.name}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="b-play invisible hidden pb-2 md:block">
              <PlayFilm id="amato" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
