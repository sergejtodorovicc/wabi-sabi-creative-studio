'use client'

import { useRef, useState } from 'react'
import LoopVideo from '@/components/loop-video'
import { PlayFilm } from '@/components/film-dialog'
import { inOut, scrollToY, seg, useScene } from '@/lib/scene'
import { services, type Service } from '@/lib/site'

const N = services.length

function Frame({ item, second = false }: { item: Service; second?: boolean }) {
  const box = 'absolute inset-0 h-full w-full object-cover'
  if (item.media.kind === 'video')
    return <LoopVideo src={item.media.src} poster={item.media.poster} alt={item.media.alt} className={box} />
  return (
    <>
      {item.media.src.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={i === 0 ? item.media.alt : ''}
          loading="lazy"
          className={`${box} transition-opacity duration-300 ease-out ${i === 1 && !second ? 'opacity-0' : ''}`}
        />
      ))}
    </>
  )
}

function Get({ item }: { item: Service }) {
  return (
    <ul className="space-y-1 text-[16px] leading-6">
      {item.get.map((g) => (
        <li key={g} className="flex gap-3">
          <span aria-hidden className="mt-[9px] h-[6px] w-[9px] shrink-0 rounded-[2px] bg-carbon" />
          {g}
        </li>
      ))}
    </ul>
  )
}

/** Four services on one strip of film. Scrolling pulls the strip through the gate one frame at a time, like a projector does. */
export default function Services() {
  const section = useRef<HTMLElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const pointer = useRef<HTMLSpanElement>(null)
  const rows = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [second, setSecond] = useState(false)

  useScene(
    section,
    (p) => {
      // Hold on a frame, then pull down to the next one
      const t = Math.min(p * N, N - 0.0001)
      const i = Math.floor(t)
      const pull = i < N - 1 ? inOut(seg(t - i, 0.72, 1)) : 0
      const f = i + pull
      strip.current?.style.setProperty('--f', f.toFixed(4))
      const a = Math.round(f)
      setActive(a)
      setSecond(i === 2 && t - i > 0.38)
      const from = rows.current[i]
      const to = rows.current[Math.min(N - 1, i + 1)]
      if (pointer.current && from && to) {
        const mid = (el: HTMLElement) => el.offsetTop + el.offsetHeight / 2
        pointer.current.style.transform = `translateY(${mid(from) + (mid(to) - mid(from)) * pull - 10}px)`
      }
    },
    0
  )

  const go = (i: number) => {
    const el = section.current!
    const stage = el.firstElementChild as HTMLElement
    const top = el.getBoundingClientRect().top + window.scrollY
    scrollToY(top + ((el.offsetHeight - stage.offsetHeight) * (i + 0.3)) / N)
  }

  return (
    <div id="services" data-nav="light" className="bg-cream text-carbon">
      {/* Desktop */}
      <section ref={section} aria-label="Services" className="scene hidden h-[520vh] lg:block lg:motion-reduce:hidden">
        <div className="stage">
          <div className="wrap relative z-10 flex h-full flex-col justify-center pt-10">
            <div className="w-[54%]">
              <h2 className="text-[19px] font-medium text-ink-2">What we make</h2>
              <div className="relative mt-4 pl-10">
                <span ref={pointer} aria-hidden className="absolute left-0 top-0 text-lamp">
                  <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor">
                    <path d="M3 2.4v15.2c0 .8.9 1.3 1.6.8l12-7.6c.6-.4.6-1.2 0-1.6l-12-7.6C3.9 1.2 3 1.6 3 2.4Z" />
                  </svg>
                </span>
                {services.map((s, i) => (
                  <button
                    key={s.id}
                    ref={(el) => { rows.current[i] = el }}
                    type="button"
                    aria-current={active === i ? 'true' : undefined}
                    onClick={() => go(i)}
                    className={`block text-left text-[min(6vw,10.4vh,96px)] font-semibold leading-[1.04] tracking-[-0.035em] transition-colors duration-200 ease-out ${
                      active === i ? 'text-carbon' : 'text-ink-idle/70 hover:text-ink-2'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
              <div className="mt-8 grid pl-10">
                {services.map((s, i) => (
                  <div
                    key={s.id}
                    aria-hidden={active !== i}
                    className={`grid grid-cols-[1.15fr_1fr] gap-8 [grid-area:1/1] transition-[opacity,visibility] duration-200 ease-out ${
                      active === i ? 'visible opacity-100' : 'invisible opacity-0'
                    }`}
                  >
                    <div>
                      <p className="text-[17px] leading-[26px] text-ink-2">{s.text}</p>
                      {s.films && (
                        <div className="mt-5 flex flex-wrap gap-2">
                          {s.films.map((id, k) => (
                            <PlayFilm key={id} id={id} className={`btn h-11 px-4 ${k ? 'btn-line-ink' : 'btn-ink'}`} />
                          ))}
                        </div>
                      )}
                    </div>
                    <Get item={s} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* The strip. One frame and its gap measure 66svh, exactly ten perforations */}
          <div className="absolute inset-y-0 right-[4vw] w-[64svh] rotate-[3deg] [--pitch:6.6svh]">
            <div
              ref={strip}
              className="absolute inset-x-0 top-[-66svh] bg-carbon py-[66svh] will-change-transform"
              style={{ transform: 'translateY(calc((18.5 - var(--f, 0) * 66) * 1svh))' }}
            >
              <div aria-hidden className="perf absolute inset-y-0 left-[2.4svh] w-[3svh]" />
              <div aria-hidden className="perf absolute inset-y-0 right-[2.4svh] w-[3svh]" />
              {services.map((s, i) => (
                <div key={s.id} className="relative h-[66svh] px-[7svh]">
                  <div className="relative h-[62.5svh] overflow-hidden rounded-frame bg-carbon-raised">
                    <Frame item={s} second={second} />
                  </div>
                  <span aria-hidden className="edge-print absolute left-[0.2svh] top-[6svh] text-[1.5svh] leading-[2svh] text-lamp">
                    Wabi Sabi 72 {i + 1}A
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Phone and tablet, the same frames in normal flow */}
      <section aria-label="Services" className="pb-8 pt-24 lg:hidden lg:motion-reduce:block">
        <h2 className="wrap text-[17px] font-medium text-ink-2">What we make</h2>
        {services.map((s) => (
          <article key={s.id} className="pt-4 [&+&]:pt-16">
            <div className="wrap grid gap-6 md:grid-cols-2 md:items-end">
              <div>
                <h3 className="text-[44px] font-semibold leading-[48px] tracking-[-0.035em] md:text-[56px] md:leading-[56px]">{s.name}</h3>
                <p className="mt-3 text-[17px] leading-[26px] text-ink-2">{s.text}</p>
              </div>
              <Get item={s} />
            </div>
            {s.films && (
              <div className="wrap mt-5 flex flex-wrap gap-2">
                {s.films.map((id, k) => (
                  <PlayFilm key={id} id={id} className={`btn px-4 ${k ? 'btn-line-ink' : 'btn-ink'}`} />
                ))}
              </div>
            )}
            <div className="relative mt-6 bg-carbon px-12 py-4 [--pitch:32px] md:px-[22%] lg:px-[34%]">
              <div aria-hidden className="perf absolute inset-y-0 left-4 w-4 md:left-[16%] lg:left-[30%]" />
              <div aria-hidden className="perf absolute inset-y-0 right-4 w-4 md:right-[16%] lg:right-[30%]" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-frame bg-carbon-raised">
                <Frame item={s} />
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
